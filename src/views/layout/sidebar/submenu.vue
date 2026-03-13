<template>
  <div>
    <router-link :to="menu.path" v-if="!hasChildren(menu)">
      <el-menu-item :index="getIndex(menu)" :route="menu && menu.path">
        <item :title="menu && menu.meta.title"/>
      </el-menu-item>
    </router-link>

    <el-submenu v-else ref="subMenu" :index="getIndex(menu)" popper-append-to-body>
      <template v-slot:title>
        <item v-if="menu && menu.meta" :svgClass="menu && menu.meta && menu.meta.svgClass"
              :title="menu && menu.meta.title"/>
      </template>
      <submenu
          v-for="child in menu.children"
          :key="child.path"
          :menu="child"
          class="next-menu"
      />
    </el-submenu>
  </div>
</template>

<script>
import item from './item.vue';

export default {
  name: 'submenu',
  components: {
    item
  },
  data () {
    return {};
  },
  props: {
    menu: {
      type: Object,
      required: true
    }
  },
  watch: {},
  computed: {},
  mounted () {
  },
  methods: {
    hasChildren (item) {
      if (item && item.children) {
        return item && item.children.length !== 0;
      } else {
        return false;
      }
    },
    getIndex (item) {
      if (!item) return '';
      // 如果 path 存在且有效，使用 path (这样能和高亮 default-active 匹配)
      if (item.path) {
        return item.path;
      }
      // 如果 path 为空 (例如 "基础设置" 这种只负责展开的节点)，使用 id 作为唯一标识
      return item.id || '';
    }
  }
};
</script>

<style lang="scss" scoped>
a {
  text-decoration: none;
}
</style>
