<template>
  <div style="padding: 30px; max-width: 700px; margin: 0 auto;">
    <div class="upload-box">
      <input style="display: none" type="file" ref="uploadBtn" accept=".pdf" multiple  @change="handleFileChange">
      <el-button type="primary" size="small" @click="handleUpload">选择文件</el-button>
      <span class="file-accept-tips" :title="acceptTips">{{ acceptTips }}</span>
    </div>

    <template>
      <div v-if="showType === 'list'" class="list-container">
        <div  class="list-file-item"
            v-for="(item, idx) in uploadList"
              :key="idx">
          <listView
              ref="listViewRef"
              :item="item"
              @remove="(val) =>handleRemove(val,idx)"
              @click="(val) =>handleClickFile(val, idx)"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import uploadApi from '@/api/minio';
import listView from './listView.vue';

export default {
  components: {
    listView
  },
  data () {
    return {
      attachmentId: '4081a8489cfa6188019cfa84ae560002',
      fileName: '',
      files: [],
      uploadList: [],
      chunkSize: 5 * 1024 * 1024, // 分片大小5MB
      maxNormalSize: 50 * 1024 * 1024 // 50MB 分界线
    };
  },
  props: {
    value: {
      type: String,
      default: ''
    },
    bucket: {
      type: String,
      default: 'yian'
    },
    acceptTips: {
      type: String,
      default: '所有类型'
    },
    showType: {
      type: String,
      default: 'list'
    }
  },
  mounted () {
    this.getFileList();
  },
  methods: {
    async getFileList () {
      const { code, data } = await uploadApi.listByAttachment({
        attachmentId: this.attachmentId
      });
      if (code === this.$constants.code.OK) {
        this.uploadList = data || [];
      }
    },
    handleUpload () {
      this.$refs.uploadBtn.value = '';
      this.$refs.uploadBtn.click();
    },
    // 选择文件
    handleFileChange (e) {
      const files = e.target.files;
      if (!files.length) return;

      for (let i = 0; i < files.length; i++) {
        this.createTask(files[i]);
      }
      e.target.value = '';
    },

    // 创建上传任务（自动判断大小）
    createTask (file) {
      const fileId = file.name + '-' + file.size + '-' + file.lastModified;
      const isBigFile = file.size > this.maxNormalSize;

      const task = {
        file,
        fileId,
        percent: 0,
        currentChunk: 0,
        totalChunks: isBigFile ? Math.ceil(file.size / this.chunkSize) : 1,
        paused: false,
        finalFileName: '',
        mode: isBigFile ? 'chunk' : 'normal' // 模式：chunk / normal
      };

      this.uploadList.push(task);

      // 根据大小选择上传方式
      if (isBigFile) {
        this.startChunkUpload(task); // 分片
      } else {
        this.startNormalUpload(task); // 普通
      }
    },

    // =============== 普通上传（≤50MB） ===============
    async startNormalUpload (task) {
      try {
        const fileData = new FormData();
        fileData.append('file', task.file);
        fileData.append('attachmentId', this.attachmentId);
        fileData.append('bucketName', this.bucket);
        const res = await uploadApi.uploadMinio2(task.file, (progress) => {
          task.percent = Math.floor((progress.loaded / progress.total) * 100);
        });

        if (res.code === 200) {
          task.percent = 100;
          task.finalFileName = res.fileName;
          this.$message.success('上传完成：' + task.file.name);
        }
      } catch (err) {
        console.error('普通上传失败', err);
      }
    },

    // =============== 分片上传（>50MB） ===============
    async startChunkUpload (task) {
      const {
        file,
        fileId,
        totalChunks
      } = task;

      for (let i = task.currentChunk; i < totalChunks; i++) {
        if (task.paused) return;

        const start = i * this.chunkSize;
        const end = Math.min(start + this.chunkSize, file.size);
        const chunk = file.slice(start, end);

        try {
          const fileData = new FormData();
          fileData.append('file', chunk);
          fileData.append('fileId', fileId);
          fileData.append('chunkIndex', i);
          fileData.append('totalSize', file.size);
          await uploadApi.uploadChunk(chunk, fileId, i, file.size);
          task.currentChunk = i + 1;
          task.percent = Math.round((task.currentChunk / task.totalChunks) * 100);

          if (task.currentChunk >= totalChunks) {
            const mergeParams = {
              fileId,
              fileName: file.name,
              totalChunks
            };
            const res = await uploadApi.mergeChunks(mergeParams);
            if (res.code === 200) {
              task.percent = 100;
              task.finalFileName = res.fileName;
              this.$message.success('上传完成：' + file.name);
            }
          }
        } catch (err) {
          console.error('分片上传失败', err);
        }
      }
    },

    // 暂停（仅分片）
    pause (task) {
      task.paused = true;
    },

    // 恢复（仅分片）
    resume (task) {
      task.paused = false;
      this.startChunkUpload(task);
    },

    // 删除
    async handleDelete (item, index) {
      item.paused = true;
      try {
        if (item.percent === 100 && item.finalFileName) {
          const params = {
            filename: item.finalFileName
          };
          await uploadApi.deleteMinio(params);
        }
        this.uploadList.splice(index, 1);
        this.$message.success('删除成功');
      } catch (err) {
        this.$message.error('删除失败');
      }
    },

    handleRemove (item, index) {
      this.$confirm('确定删除吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const params = {
          filename: item.filename
        };
        const { code } = await uploadApi.deleteMinio(params);
        if (code === this.$constants.code.OK) {
          this.uploadList.splice(index, 1);
          this.$message.success('删除成功');
        }
      }).catch(() => {
        console.log('取消删除');
      });
    },
    handleClickFile (item, index) {
      console.log('item', item);
      console.log('index', index);
    }
  }
};
</script>
<style  lang="scss" scoped>
.upload-box {
  .file-accept-tips {
    font-size: 12px;
    margin-left: 8px;
    color: #ccc;
  }
}
.list-container {
  width: 100%;
  display: flex;
  /* 允许自动换行 */
  flex-wrap: wrap;
  /* 水平方向两个元素之间间隔 16px */
  gap: 16px;
  padding-top: 16px;

  .list-file-item {
    width: calc(50% - 8px);
    padding: 8px;
    box-sizing: border-box;
    border: 1px solid #409EFF;
    border-radius: 4px;
  }
}
</style>
