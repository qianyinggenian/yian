<script>

import proxyTable from '@/components/proxyTable/index.vue';
import api from '@/api/dictionary';
import tableMixin from '@/common/mixin/tableMixin';
import AddEdit from './add-edit.vue';
export default {
  components: { AddEdit, proxyTable },
  mixins: [tableMixin],
  data () {
    return {
      value: '',
      input: '',
      operations: [
        {
          value: 'add',
          label: '新增'
        },
        {
          value: 'remove',
          label: '删除'
        }
      ],
      columns: [
        {
          prop: 'name',
          label: '名称',
          width: '200px'
        },
        {
          prop: 'code',
          label: '编码值',
          width: '150px'
        },
        {
          prop: 'displayName',
          label: '显示值'
        },
        {
          prop: 'displayValue',
          label: '隐藏值'
        },
        {
          prop: 'effectiveFlag',
          label: '是否有效',
          width: '120px'
        }
      ],
      tableBtns: [
        {
          label: '编辑',
          value: 'edit',
          svg: 'edit',
          color: '#2abfd9',
          fill: 'red'
        },
        {
          label: '删除',
          value: 'remove',
          svg: 'remove',
          color: 'red'
        }
      ],
      isShowAddEdit: false,
      actionParams: {},
      treeNode: {},
      selections: []
    };
  },
  props: {},
  computed: {},
  watch: {},
  created () {},
  mounted () {
  },
  methods: {

    async getListJson (obj) {
      try {
        this.loading = true;
        const { treeNode, pageNum } = obj;
        this.actionParams = obj;
        this.treeNode = treeNode;
        const params = {
          pageNum: pageNum || pageNum === 0 ? pageNum : this.pageNum, // 第1页 → 传 0（Spring 0-based）
          pageSize: this.pageSize,
          code: treeNode.code,
          sort: 'createDate',
          direction: 'DESC'
        };
        const { code, data } = await api.listJson(params);
        if (code === this.$constants.code.OK) {
          this.tableData = data.list || [];
          this.total = data.total;
        }
      } catch (e) {
        console.log(`error:${e}`);
      } finally {
        this.loading = false;
      }
    },
    onEdit (row) {
      this.isShowAddEdit = true;
      const params = {
        type: 'edit',
        id: row.id
      };
      this.$nextTick(() => {
        this.$refs.addEditRef.getFormData(params);
      });
    },
    handleAdd () {
      this.isShowAddEdit = true;
      const params = {
        type: 'add',
        id: this.treeNode.id,
        treeNode: this.treeNode
      };
      this.$nextTick(() => {
        this.$refs.addEditRef.getFormData(params);
      });
    },
    handleClose (flag) {
      this.isShowAddEdit = false;
      if (flag) {
        this.getListJson(this.actionParams);
      }
    },

    handleRemove () {
      const ids = this.selections.map(item => item.id);
      if (ids.length === 0) {
        this.$message.info('请选择要删除的项');
        return;
      }
      this.$confirm('确定删除选中的数据吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { code } = await api.remove({ ids: ids.toString() });
        if (code === this.$constants.code.OK) {
          await this.getListJson(this.actionParams);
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
    onRemove (row) {
      this.$confirm('确定该条数据吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { code } = await api.remove({ ids: row.id });
        if (code === this.$constants.code.OK) {
          await this.getListJson(this.actionParams);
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
    }
  }
};
</script>

<template>
  <div class="container" v-loading="loading">
    <proxyTable
        ref="proxyTable"
        :table-btns="tableBtns"
        :table-data="tableData"
        table-title="数据字典"
        :columns="columns"
        :operations="operations"
        :page-size="pageSize"
        :page-num="pageNum"
        :total="total"
        operation-width="150px"
        :is-show-tool-bar="false"
        @on-edit="onEdit"
        @on-remove="onRemove"
        @select="handleSelect"
        @size-change="onSizeChange"
        @current-change="onCurrentChange"
    >
      <template #toolBar>
        <my-button label="新增" type="primary" :disabled="treeNode.type !=='1'" iconClass="新增"  @onClick="handleAdd">
        </my-button>
        <my-button label="删除" type="danger"  iconClass="删除"  @onClick="handleRemove">
        </my-button>
      </template>
    </proxyTable>
    <add-edit ref="addEditRef" v-if="isShowAddEdit" @close="handleClose"/>
  </div>
</template>

<style scoped lang="scss">
.container {
  height: 100%;
}
</style>
