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
      if (!this.imageTypes.includes(this.item.type)) {
        this.$emit('click', this.item);
      }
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
<div class="file"  @click="handleFileClick">
  <div class="file-item">
    <el-image
        style="width: 120px;height: 120px"
        fit="fill"
        v-if="imageTypes.includes(item.type)"
        :src="item.previewUrl"
        :preview-src-list="[item.previewUrl]"
    >
    </el-image>
    <div class="file-item-icon" v-else>
      <svg-icon :iconClass="iconClassFn(item.type)" :size="80"></svg-icon>
    </div>
    <div class="file-name" :title="item.fileName">
      <span>{{item.fileName}}</span>
    </div>
    <div class="file-item-operate">
      <svg-icon icon-class="下载" @click.stop="downloadFile($event)" title="下载"/>
      <svg-icon :size="16" icon-class="删除" title="删除" @click="handleDelete($event)" />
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
    //border: 1px solid var(--border-color);
    overflow: hidden;
    position: relative;

    /* 1. 背景色：极淡的白色/蓝色，透明度很低 (0.05 - 0.15) */
    /* 在深色背景下，一点点白色就能形成明显的磨砂感 */
    background: rgba(255, 255, 255, 0.08);

    /* 2. 核心模糊：数值可以大一些，效果更柔和 */
    backdrop-filter: blur(25px);
    -webkit-backdrop-filter: blur(25px);

    /* 3. 边框：深色背景下的灵魂 */
    /* 顶部和左侧更亮，模拟光源从左上角照射 */
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-top: 1px solid rgba(255, 255, 255, 0.3);
    border-left: 1px solid rgba(255, 255, 255, 0.3);

    /* 4. 阴影：深色阴影 + 内部微光 */
    box-shadow:
        0 20px 50px rgba(0, 0, 0, 0.5), /* 深色投影，增加悬浮感 */
        0 0 0 1px rgba(255, 255, 255, 0.05) inset; /* 内部微弱描边 */

    transition: transform 0.4s ease, background 0.4s ease;

    .file-name {
      width: 100%;
      position: absolute;
      bottom: 0;
      left: 0;
      height: 32px;
      color: #fff;
      font-weight: bold;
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
    .file-item-icon {
      width: 100%;
      height: 100%;
      text-align: center;
    }

    &:hover {
      transform: translateY(-8px) scale(1.02);
      /* 悬停时稍微变亮一点 */
      background: rgba(255, 255, 255, 0.12);
      border-top: 1px solid rgba(255, 255, 255, 0.5);
      border-left: 1px solid rgba(255, 255, 255, 0.5);

      .file-item-operate {
        display: flex;
        align-items: center;
        justify-content: center;
        svg {
          cursor: pointer;
          margin-left: 8px;
        }
      }
    }
    .file-item-operate {
      display: none;
      position: absolute;
      right: 0;
      top: 0;
      background: white;
      border-radius: $border-radius;
      opacity: 0.8;
      padding: 4px;
      box-sizing: border-box;
    }
  }
}
</style>
