<script>

import proxyTable from '@/components/proxyTable/index.vue';
import api from '@/api/role';
import AddEdit from './add-edit.vue';
import tableMixin from '@/common/mixin/tableMixin';
export default {
  components: { AddEdit, proxyTable },
  mixins: [tableMixin],
  data () {
    return {
      value: '',
      input: '',
      operations: [],
      columns: [
        {
          prop: 'name',
          label: '名称',
          minWidth: '150px'
        },
        {
          prop: 'code',
          label: '编码值',
          minWidth: '150px'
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
          label: '是否有效'
        }
      ],
      tableData: [],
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
      loading: false,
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

    async getListJson () {
      try {
        this.loading = true;
        const params = {
          pageNum: this.pageNum, // 第1页 → 传 0（Spring 0-based）
          pageSize: this.pageSize,
          sort: 'createDate',
          direction: 'DESC'
        };
        const { code, data } = await api.listJson(params);
        if (code === this.$constants.code.OK) {
          this.tableData = data.data || [];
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
        id: ''
      };
      this.$nextTick(() => {
        this.$refs.addEditRef.getFormData(params);
      });
    },
    handleClose (flag) {
      this.isShowAddEdit = false;
      if (flag) {
        this.getListJson();
      }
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
        table-title="角色管理"
        :columns="columns"
        :operations="operations"
        :pageSize="pageSize"
        :page-num="pageNum"
        operation-width="150px"
        :total="total"
        :is-show-tool-bar="false"
        @on-edit="onEdit"
        @on-remove="onRemove"
        @select="handleSelect"
    >
      <template #toolBar>
        <my-button label="新增" type="primary" iconClass="新增"  @onClick="handleAdd">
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
