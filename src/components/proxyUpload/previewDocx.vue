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

<style scoped lang="scss">
</style>
