<template>
  <proxy-dialog
      ref="dialog"
      :visible.sync="isShow"
      width="50%"
      height="60%"
      :title="title"
      @close="handleClose"
      :is-show-footer="false"
  >
    <el-image
        style="width: 100%;height: 100%"
        :src="previewUrl"
        :preview-src-list="[]">
    </el-image>
  </proxy-dialog>
</template>

<script>
import proxyDialog from '@/components/proxyDialog/index.vue';

export default {
  name: 'previewImage',
  components: { proxyDialog },
  data () {
    return {
      srcList: [],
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
      this.srcList = [this.fileUrl];
      this.previewUrl = this.fileUrl;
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
