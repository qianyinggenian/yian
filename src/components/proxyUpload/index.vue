<template>
  <div style="padding: 30px; margin: 0 auto;">
    <div class="upload-box" v-if="!disabled">
      <input style="display: none" type="file" ref="uploadBtn" :accept="accept" :multiple="multiple"  @change="handleFileChange">
      <el-button type="primary" size="small" @click="handleUpload">选择文件</el-button>
      <span class="file-accept-tips" :title="acceptTips">{{ acceptTips }}</span>
    </div>

    <template>
      <div v-if="showType === 'list'" class="list-container">
        <div class="list-file-item" :class="`list-${direction}`"
            v-for="(item, idx) in uploadList"
              :key="idx">
          <listView
              ref="listViewRef"
              :item="item"
              @remove="(val) =>handleRemove(val,idx)"
              @click="(val) =>handleClickFile(val, idx)"
              @download="(val) =>downloadFile(val)"
            />
        </div>
      </div>
      <div v-else class="grid-container">
        <div class="grid-file-item"
            v-for="(item, idx) in uploadList"
            :key="idx">
          <cardView
              ref="cardViewRef"
              :item="item"
              @remove="(val) =>handleRemove(val,idx)"
              @click="(val) =>handleClickFile(val, idx)"
              @download="(val) =>downloadFile(val)"
            />
        </div>
      </div>
    </template>
    <previewPdf
        ref="pdfModal"
        :fileName="fileName"
        v-if="pdfVisible"
        :fileUrl="previewUrl"
        @close="handleClosePreview"
    />
    <previewDocx
        ref="docxModal"
        :fileName="fileName"
        v-if="docxVisible"
        :fileUrl="previewUrl"
        @close="handleClosePreview"
    />
    <previewExcel
        ref="excelModal"
        :fileName="fileName"
        v-if="excelVisible"
        :fileUrl="previewUrl"
        @close="handleClosePreview"
    />
    <previewImage
        ref="imageModal"
        :fileName="fileName"
        v-if="imageVisible"
        :fileUrl="previewUrl"
        @close="handleClosePreview"
    />
  </div>
</template>

<script>
import uploadApi from '@/api/minio';
import listView from './listView.vue';
import previewPdf from './previewPdf.vue';
import previewDocx from './previewDocx.vue';
import previewExcel from './previewExcel.vue';
import previewImage from './previewImage.vue';
import cardView from './cardView.vue';
import { getFileExtension, generateRandomNumbers } from '@/utils/util';
export default {
  components: {
    cardView,
    listView,
    previewPdf,
    previewDocx,
    previewExcel,
    previewImage
  },
  data () {
    return {
      srcList: [],
      attachmentId: '',
      fileName: '',
      files: [],
      uploadList: [],
      pdfVisible: false,
      docxVisible: false,
      excelVisible: false,
      imageVisible: false,
      previewUrl: '',
      chunkSize: 5 * 1024 * 1024, // 分片大小5MB
      maxNormalSize: 50 * 1024 * 1024 // 50MB 分界线
    };
  },
  props: {
    value: {
      type: String,
      default: ''
    },
    /* 桶名 */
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
    },
    /* showType为list时生效，可取值为：horizontal、vertical */
    direction: {
      type: String,
      default: 'horizontal'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    multiple: {
      type: Boolean,
      default: true
    },
    accept: {
      type: String,
      default: '*'
    }
  },
  watch: {
    value: {
      handler (val) {
        // 情况 1: 父组件有值，且与当前内部值不同 -> 同步父组件的值
        if (val && val !== this.attachmentId) {
          this.attachmentId = val;
          this.getFileList();
        } else if (!val && !this.attachmentId) {
          const newId = generateRandomNumbers();
          this.attachmentId = newId;
          this.$emit('input', newId);
        } else {
          // 可选：调试用，生产环境建议删除
          // console.log('值未变化或无需操作', { val, current: this.attachmentId });
        }
      },
      immediate: true
    }
  },
  mounted () {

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
      const type = getFileExtension(file.name);
      const task = {
        type,
        file,
        fileId,
        fileName: file.name,
        percent: 0,
        currentChunk: 0,
        totalChunks: isBigFile ? Math.ceil(file.size / this.chunkSize) : 1,
        paused: false,
        finalFileName: '',
        mode: isBigFile ? 'chunk' : 'normal' // 模式：chunk / normal
      };
      // this.uploadList.push(task);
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
        const res = await uploadApi.uploadMinio2(fileData, (progress) => {
          task.percent = Math.floor((progress.loaded / progress.total) * 100);
        });

        if (res.code === 200) {
          task.percent = 100;
          task.finalFileName = res.fileName;
          this.$message.success('上传完成：' + task.file.name);
          this.$nextTick(() => {
            this.getFileList();
          });
          this.$emit('success');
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
              this.$nextTick(() => {
                this.getFileList();
              });
              this.$emit('success');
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

    handleRemove (item, index) {
      this.$confirm('确定删除吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const params = {
          id: item.id
        };
        const { code } = await uploadApi.deleteMinio(params);
        if (code === this.$constants.code.OK) {
          this.uploadList.splice(index, 1);
          this.$message.success('删除成功');
          if (this.uploadList.length === 0) {
            this.$emit('input', '');
          }
          this.$emit('remove');
        }
      }).catch(() => {
        console.log('取消删除');
      });
    },
    handleClickFile (item, index) {
      this.fileName = item.fileName;
      if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'png', 'jpeg'].includes(item.type)) {
        this.openPreview(item);
      }
    },

    async downloadFile (item) {
      try {
        const blob = await uploadApi.downloadFileApi({
          id: item.id,
          fileName: item.identifier
        });
        const a = document.createElement('a');
        const url = window.URL.createObjectURL(blob);
        a.href = url;
        a.download = item.fileName; // 原始文件名
        a.click();
        window.URL.revokeObjectURL(url);
        this.$message.success('下载成功');
      } catch (e) {
        this.$message.error('下载失败');
      }
    },
    reset () {
      this.fileName = '';
      this.previewUrl = '';
      this.pdfVisible = false;
      this.docxVisible = false;
      this.excelVisible = false;
      this.imageVisible = false;
    },
    handleClosePreview () {
      this.reset();
    },
    // 打开 PDF
    async openPreview (item) {
      const res = await uploadApi.getFilePreview({ id: item.id });
      if (res.code === 200) {
        this.previewUrl = res.url;

        if (['pdf'].includes(item.type)) {
          this.pdfVisible = true;
          this.$nextTick(() => {
            this.$refs.pdfModal.setUrl();
          });
        } else if (['doc', 'docx'].includes(item.type)) {
          this.docxVisible = true;
          this.$nextTick(() => {
            this.$refs.docxModal.setUrl();
          });
        } else if (['xls', 'xlsx'].includes(item.type)) {
          this.excelVisible = true;
          this.$nextTick(() => {
            this.$refs.excelModal.setUrl();
          });
        } else if (['jpg', 'png', 'jpeg'].includes(item.type)) {
          this.imageVisible = true;
          this.$nextTick(() => {
            this.$refs.imageModal.setUrl();
          });
        }
      }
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
    padding: 8px;
    box-sizing: border-box;
    border: 1px solid #409EFF;
    border-radius: 4px;
  }
  .list-horizontal {
    width: calc(33% - 8px);
  }

  .list-vertical {
    width: 100%;
  }
}
.grid-container {
  padding-top: 16px;
  display: flex;
  flex-wrap: wrap; /* 核心：允许换行 */

  /* 方案 A：使用 gap (推荐，现代浏览器支持良好，代码最简洁) */
  gap: 16px;
}

.grid-file-item {
  /* 固定宽高 */
  width: 120px;
  height: 120px;

  /* 防止子元素溢出或变形 */
  flex-shrink: 0;
  box-sizing: border-box; /* 确保 padding/border 包含在宽高内 */

  /* 可选：美化样式 */
  /* background: #f5f5f5; */
  /* border-radius: 8px; */
  /* overflow: hidden; */
}
</style>
