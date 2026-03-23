<script>
import fileMixin from './fileMixin';
export default {
  components: {},
  mixins: [fileMixin],
  data () {
    return {};
  },
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {},
  methods: {
    // 点击整个文件项触发
    handleFileClick () {
      this.$emit('click', this.item);
      // 在这里写你的预览/打开逻辑
    },

    // 只点击删除按钮触发（不会触发上面的方法）
    handleDelete (e) {
      // 阻止事件冒泡 → 核心！
      e.stopPropagation();
      this.$emit('remove', this.item);
      // 在这里写删除逻辑
    },

    // 只点击删除按钮触发（不会触发上面的方法）
    downloadFile (e) {
      // 阻止事件冒泡 → 核心！
      e.stopPropagation();
      this.$emit('download', this.item);
      // 在这里写删除逻辑
    }
  }
};

</script>

<template>
<div class="file">
  <div class="file-item"></div>
</div>
</template>

<style scoped lang="scss">
.file {
  width: 100%;
  height: 100%;
  .file-item {
    width: 100%;
    height: 100%;
    border-radius: 4px;
    background: #409eff;
    overflow: hidden;
  }
}
</style>
