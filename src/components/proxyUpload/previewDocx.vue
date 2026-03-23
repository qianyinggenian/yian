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
    <vue-office-docx
        :src="previewUrl"
        @rendered="renderedHandler"
        @error="errorHandler"
    />
  </proxy-dialog>
</template>

<script>
// 引入VueOfficeDocx组件
import VueOfficeDocx from '@vue-office/docx';
// 引入相关样式
import '@vue-office/docx/lib/index.css';
import proxyDialog from '@/components/proxyDialog/index.vue';
export default {
  name: 'previewDocx',
  components: {
    proxyDialog,
    VueOfficeDocx
  },
  data () {
    return {
      previewUrl: '',
      isShow: false,
      title: 'Word预览'
    };
  },
  props: {
    fileUrl: String,
    fileName: String
  },
  methods: {
    setUrl () {
      this.isShow = true;
      if (this.fileName) {
        this.title = `${this.fileName}-预览`;
      }
      this.previewUrl = this.fileUrl;
    },
    renderedHandler () {
      console.log('渲染完成');
    },
    errorHandler () {
      console.log('渲染失败');
    },
    handleClose () {
      this.$emit('update:visible', false);
      this.$emit('close');
    }
  }
};
</script>

<style scoped>
.word-modal {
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
.word-box {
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
