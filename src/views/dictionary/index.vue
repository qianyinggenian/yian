<script>
import api from '@/api/dictionary';
import list from './comp/list.vue';
import addNode from './comp/add-node.vue';
export default {
  components: { list, addNode },
  data () {
    return {
      defaultProps: {
        children: 'children',
        label: 'name',
        isLeaf: 'leaf'
      },
      treeData: [],
      defaultExpandedKeys: [],
      form: {},
      isShowAddNode: false
    };
  },
  props: {},
  computed: {},
  watch: {},
  created () {},
  mounted () {
    this.getTree();
  },
  methods: {
    async getTree () {
      const { code, data } = await api.getTree();
      if (code === 200) {
        this.treeData = data.list || [];
        this.defaultExpandedKeys = this.collectKeys(this.treeData);
        console.log('treeData', this.treeData);
      }
    },
    handleNodeClick (treeNode) {
      if (treeNode.type === '1') {
        this.$nextTick(() => {
          this.$refs.listRef.getListJson({ treeNode, page: 0 });
        });
      }
    },
    handleAdd (treeNode) {
      this.isShowAddNode = true;
      this.$nextTick(() => {
        this.$refs.addNodeRef.getInfo({ type: 'add', treeNode });
      });
    },
    collectKeys (nodes, depth = 1, maxDepth = 2) {
      const keys = [];
      if (depth > maxDepth || !nodes) return keys;

      for (const node of nodes) {
        keys.push(node.id); // 当前层级节点需要展开，才能看到下一级
        if (node.children && node.children.length) {
          this.collectKeys(node.children, depth + 1, maxDepth);
        }
      }
      return keys;
    },
    handleEdit (treeNode) {
      this.isShowAddNode = true;
      this.$nextTick(() => {
        this.$refs.addNodeRef.getInfo({ type: 'edit', treeNode });
      });
    },
    handleClose (flag) {
      this.isShowAddNode = false;
      if (flag) {
        this.getTree();
      }
    }
  }
};

</script>

<template>
  <layout>
    <div slot="left" class="left">
      <el-tree
          ref="tree"
          :data="treeData"
          :props="defaultProps"
          node-key="id"
          highlight-current
          :default-expanded-keys="defaultExpandedKeys"
          @node-click="handleNodeClick">
        <template #default="{ data }">
           <div class="custom-tree-node">
             <div class="text">{{data.text}}</div>
             <div class="btns-box">
               <i class="el-icon-plus" @click.stop="handleAdd(data)" v-if="data.type !=='1'"></i>
               <i class="el-icon-edit" v-if="data.type !=='root'" @click.stop="handleEdit(data)"></i>
             </div>
           </div>
        </template>
      </el-tree>
      <addNode ref="addNodeRef" v-if="isShowAddNode" @close="handleClose"/>
    </div>
    <div slot="right" class="right">
      <list ref="listRef"/>
    </div>
  </layout>
</template>

<style scoped lang="scss">
.custom-tree-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: calc(100% - 24px);
  padding-right: 8px;
  box-sizing: border-box;

  // 👇 关键：让 .text 能正确 ellipsis
  .text {
    width: calc(100% - 40px);;
    min-width: 0; /* ⭐ 必须加这一行！ */
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .btns-box {
    width: 40px;
    flex-shrink: 0;
    display: flex;
    i {
      margin-right: 8px;
      &:last-child {
        margin-right: 0;
      }
    }
  }
}
.right {
  height: 100%;
  color: #ffffff;
  .top-box {
    height: 32px;
    display: flex;
    align-items: center;
    margin-bottom: 5px;
    .title {
      font-size: 20px;
      font-weight: bold;
      margin-right: 100px;
    }
  }
  .right-content {
    height: calc(100% - 32px - 5px - 42px);
    width: 100%;
    overflow-y: auto;
    color: #ffffff;
    font-size: 18px;
    font-weight: bold;
  }
  .btns-box {
    height: 42px;
    display: flex;
    padding: 5px 0;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
  }
}
</style>
