<template>
  <div class="menu-container">
    <el-menu
        :default-active="$route.path"
        class="el-menu-vertical-demo"
        @open="handleOpen"
        @close="handleClose"
        background-color="#0a1a34"
        text-color="#fff"
        :router="true"
        :collapse="collapse"
        :unique-opened="true"
        active-text-color="#ffd04b">
      <submenu
          ref="submenu"
          v-for="menu in authRoutes"
          :key="menu.path"
          :base-path="menu.path"
          :menu="menu"></submenu>
    </el-menu>
    <div class="collapse-box" :class="{hidden: collapse}">
      <div v-if="!collapse">
        <img src="../../../assets/折叠.png" alt="" title="折叠" @click="handleClickCollapse(true)">
      </div>
      <div v-else>
        <img src="../../../assets/展开.png" alt="" title="展开" @click="handleClickCollapse(false)">
      </div>
    </div>
  </div>
</template>

<script>
import submenu from './submenu.vue';
import { config } from '@/router/config';
import { mapState } from 'vuex';

export default {
  name: 'indexView',
  components: {
    submenu
  },
  data () {
    return {
      authRoutes: config,
      collapse: false
    };
  },
  props: {},
  watch: {
    menuList: {
      handler (newVal) {
        this.setMenuList(newVal);
      },
      immediate: true
    }
  },
  computed: {
    activeMenu () {
      const route = this.$route;
      const { meta, path } = route;
      if (meta.activeMenu) {
        return meta.activeMenu;
      }
      return path;
    },
    ...mapState('router', ['menuList'])
  },
  mounted () {
  },
  methods: {
    setMenuList (menuList) {
      if (menuList && menuList.length > 0) {
        const list = menuList.filter(item => item.type === '0');
        this.authRoutes = this.listToTree(list);
        console.log('treeList', this.authRoutes);
      }
    },
    /**
     * 将扁平列表转换为树形结构
     * @param {Array} list - 原始扁平数组
     * @param {String} rootId - 根节点的 parentId 标识，默认为 'root'
     * @returns {Array} - 树形结构数组
     */
    /**
     * 将扁平列表转换为树形结构，并同时修正字段映射
     */
    listToTree (list, rootId = 'root') {
      const map = {};
      const tree = [];

      // 第一步：初始化 Map，并【原地】修正每个节点的字段格式
      list.forEach(item => {
        // 确保 children 是数组
        item.children = item.children || [];

        // 【关键修复】原地转换数据格式，适配您的 submenu.vue 和 router 需求
        // 如果后端字段名和前端组件需要的不一致，在这里统一

        // 1. 处理路径：后端可能是 path 或 router，统一赋值给 path
        // 根据您提供的数据，路径字段是 path
        if (!item.path && item.router) {
          item.path = item.router;
        }

        // 2. 处理 Meta 信息：确保 meta 对象存在且字段正确
        // 您的数据里已经有 meta 了，但为了保险，检查一下 title 是否对应 name
        if (!item.meta) {
          item.meta = {};
        }
        // 您的数据中：name="导航设置", code="menu"
        // 组件需要：meta.title="导航设置", name="menu"
        if (!item.meta.title && item.name) {
          item.meta.title = item.name;
        }
        // 如果组件依赖 item.name 做路由 name，确保它是 code
        // 注意：这里不要直接覆盖 item.name，因为后面可能还要用。
        // 建议：在传给组件前，或者在这里增加一个专门用于路由的 name 字段
        // 但看您的 submenu.vue，它用的是 menu.path 和 menu.meta.title
        // 所以只要保证 path 和 meta.title 对即可。

        // 将处理好的节点放入 Map
        map[item.id] = item;
      });

      // 第二步：构建树形关系
      list.forEach(item => {
        const parent = map[item.parentId];

        if (parent) {
          // 如果找到父节点，将自己加入父节点的 children
          // 注意：因为是引用传递，修改 item 或 parent.children 都会反映到 map 和最终结果
          parent.children.push(item);
        } else {
          // 没找到父节点，说明是根节点
          if (item.parentId === rootId || !item.parentId) {
            tree.push(item);
          } else {
            console.warn(`孤立节点：${item.id}, 父ID: ${item.parentId}`);
          }
        }
      });

      return tree;
    },

    handleOpen (key, keyPath) {
    },
    handleClose (key, keyPath) {
    },
    /**
     * @Description 展开或折叠触发
     * @author qianyinggenian
     * @date 2023/9/20
     */
    handleClickCollapse (flag) {
      this.collapse = flag;
      console.log('collapse', flag);
      this.$_store.commit('app/SET_COLLAPSE', flag);
    }
  }
};
</script>

<style lang="scss" scoped>
.menu-container {
  height: 100%;
  overflow-x: hidden;

  .el-menu {
    height: calc(100% - 45px);
    overflow-y: auto;
    width: 100%;
    border: none;
    transition: width .3s;
  }

  .collapse-box {
    height: 43px;
    background-color: #0a1a34;
    border: 1px solid;
    border-image: linear-gradient(180deg, rgba(81.01349964737892, 209.00092989206314, 255, 0.30000001192092896), rgba(81.01349964737892, 209.00092989206314, 255, 0.5), rgba(81.01349964737892, 209.00357455015182, 255, 0.30000001192092896)) 1 1;

    > div {
      margin-top: 12px;
      width: 22px;
      height: 22px;
      margin-left: 16px;

      img {
        cursor: pointer;
      }
    }
  }

  .hidden {
    width: 63px;
  }
}
</style>
