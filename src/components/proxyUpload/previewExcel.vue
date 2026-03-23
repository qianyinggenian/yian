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
    <vue-office-excel
        :src="previewUrl"
        :options="options"
        @rendered="renderedHandler"
        @error="errorHandler"
    />
  </proxy-dialog>
</template>

<script>
import VueOfficeExcel from '@vue-office/excel';
// 引入相关样式
import '@vue-office/excel/lib/index.css';
import proxyDialog from '@/components/proxyDialog/index.vue';
export default {
  name: 'previewDocx',
  components: {
    proxyDialog,
    VueOfficeExcel
  },
  data () {
    return {
      previewUrl: '',
      isShow: false,
      title: 'Excel预览',
      options: {
        xls: false, // 预览xlsx文件设为false；预览xls文件设为true
        // minColLength: 0, // excel最少渲染多少列，如果想实现xlsx文件内容有几列，就渲染几列，可以将此值设置为0.
        // minRowLength: 0, // excel最少渲染多少行，如果想实现根据xlsx实际函数渲染，可以将此值设置为0.
        // widthOffset: 10, // 如果渲染出来的结果感觉单元格宽度不够，可以在默认渲染的列表宽度上再加 Npx宽
        // heightOffset: 10, // 在默认渲染的列表高度上再加 Npx高
        beforeTransformData: (workbookData) => { return workbookData; }, // 底层通过exceljs获取excel文件内容，通过该钩子函数，可以对获取的excel文件内容进行修改，比如某个单元格的数据显示不正确，可以在此自行修改每个单元格的value值。
        transformData: (workbookData) => { return workbookData; } // 将获取到的excel数据进行处理之后且渲染到页面之前，可通过transformData对即将渲染的数据及样式进行修改，此时每个单元格的text值就是即将渲染到页面上的内容
      }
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
