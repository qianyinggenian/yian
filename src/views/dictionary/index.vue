<script>
import api from '@/api/dictionary';
export default {
  components: {},
  data () {
    return {
      defaultProps: {
        children: 'children',
        label: 'name',
        isLeaf: 'leaf'
      },
      treeData: [],
      defaultExpandedKeys: [],
      form: {}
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
        console.log('treeData', this.treeData);
      }
    },
    handleNodeClick (treeNode) {}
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
        <template #default="{ node, data }">
           <div class="custom-tree-node">
             <div class="text">{{data.text}}{{data.text}}{{data.text}}{{data.text}}</div>
             <div class="btns-box">
               <i class="el-icon-plus"></i>
               <i class="el-icon-edit"></i>
             </div>
           </div>
        </template>

      </el-tree>
    </div>
    <div slot="right" class="right">
      <el-form ref="form" :model="form" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="form.name"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description"></el-input>
        </el-form-item>
        <el-form-item label="图标"></el-form-item>
      </el-form>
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
