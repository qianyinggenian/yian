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
import { Base64 } from 'js-base64';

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
      chunkSize: 5 * 1024 * 1024,
      maxNormalSize: 50 * 1024 * 1024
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
    },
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
    },
    /* maxCount值为0时不限制文件数，其他值时为可上传文件的最大数量 */
    maxCount: {
      type: Number,
      default: 0
    },
    /* deleteType: 0-硬删除，1-软删除 */
    deleteType: {
      type: String,
      default: '0'
    },
    useKKFilePreview: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    value: {
      handler (val) {
        if (val && val !== this.attachmentId) {
          this.attachmentId = val;
          this.getFileList();
        } else if (!val && !this.attachmentId) {
          const newId = generateRandomNumbers();
          this.attachmentId = newId;
          this.$emit('input', newId);
        }
      },
      immediate: true
    }
  },
  mounted () {

  },
  methods: {
    async getFileList () {
      const {
        code,
        data
      } = await uploadApi.listByAttachment({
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

    // ====================== 修复：选择文件只触发一次 ======================
    handleFileChange (e) {
      const files = e.target.files;
      if (!files.length) return;

      let selectedFiles = Array.from(files);
      if (this.maxCount !== 0) {
        const alreadyCount = this.uploadList.length;
        const canAdd = this.maxCount - alreadyCount;
        if (canAdd <= 0) {
          this.$message.warning(`最多只能上传 ${this.maxCount} 个文件`);
          e.target.value = '';
          return;
        }
        selectedFiles = Array.from(files).slice(0, canAdd);
      }
      this.batchUpload(selectedFiles);
      e.target.value = '';
    },

    // ====================== 批量上传（只调用一次接口） ======================
    async batchUpload (files) {
      try {
        const formData = new FormData();
        files.forEach(file => {
          formData.append('files', file);
        });
        formData.append('attachmentId', this.attachmentId);
        formData.append('bucketName', this.bucket);

        const res = await uploadApi.uploadBatch(formData);
        if (res.code === 200) {
          this.$message.success('上传成功');
          this.$nextTick(() => {
            this.getFileList();
          });
          this.$emit('success');
          this.$emit('input', this.attachmentId);
        } else {
          this.$message.error(res.msg || '上传失败');
        }
      } catch (err) {
        console.error(err);
        this.$message.error('上传失败');
      }
    },

    // 以下原有逻辑保留，不影响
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
        mode: isBigFile ? 'chunk' : 'normal'
      };
      if (isBigFile) {
        this.startChunkUpload(task);
      } else {
        this.startNormalUpload(task);
      }
    },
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
          this.$emit('input', this.attachmentId);
        }
      } catch (err) {
        console.error('普通上传失败', err);
      }
    },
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
              this.$emit('input', this.attachmentId);
              this.$emit('success');
            }
          }
        } catch (err) {
          console.error('分片上传失败', err);
        }
      }
    },
    pause (task) {
      task.paused = true;
    },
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
          id: item.id,
          deleteType: this.deleteType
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
      if (this.useKKFilePreview) {
        this.openPreview(item, true);
      } else {
        this.fileName = item.fileName;
        if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'png', 'jpeg'].includes(item.type)) {
          this.openPreview(item, false);
        }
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
        a.download = item.fileName;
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
    async openPreview (item, isKKFilePreview = false) {
      const res = await uploadApi.getFilePreview({ id: item.id });
      if (res.code === 200) {
        this.previewUrl = res.url;
        if (isKKFilePreview) {
          const encodedUrl = Base64.encode(this.previewUrl);
          window.open('http://175.178.169.189:8012/onlinePreview?url=' + encodedUrl);
        } else {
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
  }
};
</script>

<style lang="scss" scoped>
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
  flex-wrap: wrap;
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
  flex-wrap: wrap;
  gap: 16px;
}

.grid-file-item {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  box-sizing: border-box;
}
</style>
