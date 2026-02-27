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
      isShowAddNode: false,
      currentNode: {}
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
      if (code === this.$constants.code.OK) {
        this.treeData = data.list || [];
        this.defaultExpandedKeys = this.collectKeys(this.treeData);
        this.$nextTick(() => {
          this.$refs.tree.setCurrentKey(this.currentNode.id);
        });
      }
    },
    handleNodeClick (treeNode) {
      this.currentNode = treeNode;
      this.$nextTick(() => {
        this.$refs.listRef.getListJson({ treeNode, pageNum: 1 });
      });
    },
    handleAdd (treeNode) {
      this.currentNode = treeNode;
      this.isShowAddNode = true;
      this.$nextTick(() => {
        this.$refs.addNodeRef.getInfo({ type: 'add', treeNode });
      });
    },
    collectKeys (nodes, depth = 1) {
      if (depth > 2) return []; // 超过第2层，不再收集

      return nodes.reduce((acc, node) => {
        acc.push(node.id); // 当前层节点始终收集

        // 只有在 depth < 2 时才继续递归子节点（因为子节点是下一层）
        if (depth < 2 && node.children && node.children.length) {
          acc.push(...this.collectKeys(node.children, depth + 1));
        }

        return acc;
      }, []);
    },
    handleEdit (treeNode) {
      this.currentNode = treeNode;
      this.isShowAddNode = true;
      this.$nextTick(() => {
        this.$refs.addNodeRef.getInfo({ type: 'edit', treeNode });
      });
    },
    handleRemove (treeNode) {
      this.$confirm('确定删除该节点及其子节点吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { code } = await api.removeNode({ id: treeNode.id });
        if (code === this.$constants.code.OK) {
          await this.getTree();
          this.$message({
            type: 'success',
            message: '删除成功!'
          });
        }
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },
    handleClose (flag, treeNode) {
      this.isShowAddNode = false;
      if (flag) {
        this.getTree();
        this.$nextTick(() => {
          this.$refs.listRef.getListJson({ treeNode, pageNum: 1 });
        });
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
               <i class="el-icon-plus" title="新增" @click.stop="handleAdd(data)" v-if="data.type !=='1'"></i>
               <i class="el-icon-edit" title="编辑" v-if="data.type !=='root'" @click.stop="handleEdit(data)"></i>
               <i class="el-icon-close" title="删除" style="color: red" v-if="data.type !=='root'" @click.stop="handleRemove(data)"></i>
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
    width: calc(100% - 60px);;
    min-width: 0; /* ⭐ 必须加这一行！ */
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .btns-box {
    width: 60px;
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
