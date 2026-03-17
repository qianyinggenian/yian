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
  computed: {
    iconClassFn () {
      return (type) => {
        if (this.imageTypes.includes(type)) {
          return 'images';
        } else if (this.pdf.includes(type)) {
          return 'pdf';
        } else if (this.doc.includes(type)) {
          return 'word';
        } else if (this.excel.includes(type)) {
          return 'excel';
        } else if (this.ppt.includes(type)) {
          return 'ppt';
        } else {
          return 'file';
        }
      };
    }
  },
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
    }
  }
};
</script>

<template>
  <!-- 整个区域点击 -->
  <div class="file" @click="handleFileClick">
    <svg-icon :icon-class="iconClassFn(item.type)" />
    <div class="file-name" :title="item.filename">{{ item.filename }}</div>

    <!-- 删除按钮：单独点击，不冒泡 -->
    <div class="remove-btn" @click="handleDelete($event)">
      <svg-icon :size="12" icon-class="删除" title="删除" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.file {
  width: 100%;
  display: flex;
  align-items: center;
  position: relative;
  cursor: pointer;

  .file-name {
    margin-left: 8px;
    flex: 1;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .remove-btn {
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    visibility: hidden;
    transition: all 0.2s ease;
    cursor: pointer;
  }

  &:hover {
    color: #409eff;
    .remove-btn {
      opacity: 1;
      visibility: visible;
    }
  }
}
</style>
