<template>
  <proxy-dialog
      ref="dialog"
      :visible.sync="isShow"
      width="80%"
      height="80%"
      :title="title"
      @close="handleClose"
      :is-show-footer="false"
  >
    <iframe
        :src="previewUrl"
        width="100%"
        height="100%"
        frameborder="0"
    ></iframe>
  </proxy-dialog>
</template>

<script>
import proxyDialog from '@/components/proxyDialog/index.vue';

export default {
  name: 'PdfPreviewModal',
  components: { proxyDialog },
  data () {
    return {
      previewUrl: '',
      isShow: false,
      title: 'PDF预览'
    };
  },
  props: {
    fileUrl: String,
    fileName: String
  },
  watch: {},
  mounted () {
  },
  methods: {
    setUrl () {
      this.isShow = true;
      if (this.fileName) {
        this.title = `${this.fileName}-预览`;
      }
      this.previewUrl = `/pdfjs/web/viewer.html?file=${encodeURIComponent(this.fileUrl)}`;
    },
    handleClose () {
      this.isShow = false;
      this.$emit('update:visible', false);
      this.$emit('close');
    }
  }
};
</script>

<style scoped>
.pdf-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.8);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pdf-box {
  width: 90%;
  height: 90%;
  background: #fff;
  position: relative;
}

.close {
  position: absolute;
  right: -15px;
  top: -15px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: red;
  color: #fff;
  font-size: 20px;
  border: none;
  cursor: pointer;
  z-index: 10;
}
</style>
