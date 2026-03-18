<template>
  <div v-if="isShow" class="word-modal">
    <div class="word-box">
      <button class="close" @click="close">×</button>
      <!-- 🔥 这一行直接预览 Word -->
      <iframe
          :src="`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`"
          width="100%"
          height="100%"
          frameborder="0"
      ></iframe>
    </div>
  </div>
</template>

<script>
export default {
  name: 'WordPreviewModal',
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
      this.previewUrl = `/pdfjs/web/viewer.html?file=${encodeURIComponent(this.fileUrl)}`;
    },
    close () {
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
