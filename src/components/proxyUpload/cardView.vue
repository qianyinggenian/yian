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
  <div class="file-item">
    <el-image
        style="width: 120px;height: 120px"
        fit="fill"
        v-if="imageTypes.includes(item.type)"
        :src="item.previewUrl">
    </el-image>
    <div class="file-name" :title="item.fileName" @click="handleFileClick">
      <span>{{item.fileName}}{{item.fileName}}{{item.fileName}}</span>
    </div>
  </div>
</div>
</template>

<style scoped lang="scss">
$border-radius: 4px;
.file {
  width: 100%;
  height: 100%;
  cursor: pointer;
  .file-item {
    width: 100%;
    height: 100%;
    border-radius: $border-radius;
    background: var(--border-color);
    border: 1px solid var(--border-color);
    overflow: hidden;
    position: relative;

    .file-name {
      width: 100%;
      position: absolute;
      bottom: 0;
      left: 0;
      height: 32px;
      color: #000;
      border-radius: 0 0 $border-radius $border-radius;
      /* 毛玻璃核心代码 */
      backdrop-filter: blur(2px);            /* 模糊背景 (毛玻璃效果) */
      -webkit-backdrop-filter: blur(2px);    /* 兼容 Safari */

      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      padding: 0 8px;
      box-shadow: 0 0 30px 10px rgba(0,0,0,.3);
      span {

        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
    }
  }
}
</style>
