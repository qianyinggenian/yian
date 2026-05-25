<template>
  <div
      class="container"
       v-loading="loading"
       element-loading-text="拼命加载中"
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(10, 38, 63,0.6)"
       element-loading-custom-class="loading-icon"
  >
    <proxy-table
        ref="proxyTable"
        :operations="operations"
        :columns="columns"
        operationWidth="200px"
        :table-btns="tableBtns"
        :table-data="tableData"
        :total="total"
        @select="handleSelect"
        @size-change="onSizeChange"
        @current-change="onCurrentChange"
        @add="handleAdd"
        @on-edit="handleEdit"
        @on-show="handleShow"
        @remove="handleRemove"
        @on-delete="handleDelete"
        @search="handleSearch"
        :isShowOperations="false"
        :showCheckbox="false"
    >
      <template v-slot:sex="{row}">
        <span>{{dic(row.sex, sexList)}}</span>
      </template>
      <template v-slot:maritalStatus="{row}">
        <span>{{dic(row.maritalStatus, maritalStatusList)}}</span>
      </template>
    </proxy-table>
    <add-edit
        ref="addEdit"
        v-if="isShowAddEdit"
        @close="closeFn"
    />
  </div>
</template>

<script>
import api from '@/api/familyTree';
import proxyTable from '@/components/proxyTable/index.vue';
import tableMixin from '@/common/mixin/tableMixin';
import addEdit from './add-edit.vue';
// , sortUpDate
export default {
  name: 'index',
  components: {
    addEdit,
    proxyTable
  },
  mixins: [tableMixin],
  data () {
    return {
      loading: false,
      isShowAddEdit: false,
      tableData: [],
      selections: [],
      sexList: [],
      search: '',
      maritalStatusList: [],
      tableBtns: [
        {
          label: '查看',
          value: 'show'
        },
        {
          label: '编辑',
          value: 'edit'
        },
        {
          label: '删除',
          value: 'delete'
        }
      ],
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
          label: '姓名'
        },
        {
          prop: 'sex',
          label: '性别',
          slot: true,
          slotColumn: 'sex'
        },
        {
          prop: 'phone',
          label: '联系电话'
        },
        {
          prop: 'maritalStatus',
          label: '婚姻状态',
          slot: true,
          slotColumn: 'maritalStatus'
        },
        {
          prop: 'address',
          label: '地址'
        }
      ]
    };
  },
  computed: {
    dic () {
      return (value, list) => {
        const item = list.find(item => item.displayValue === value);
        return item ? item.displayName : '';
      };
    }
  },
  mounted () {
  },
  methods: {
    handleSearch (val) {
      this.search = val;
      this.pageNum = 1;
      this.getListJson();
    },
    /**
     * @Description 获取用户列表
     * @author qianyinggenian
     * @date 2023/10/10
     */
    async getListJson (obj) {
      this.loading = true;
      const { treeNode, pageNum } = obj;
      this.actionParams = obj;
      this.treeNode = treeNode;
      const params = {
        pageNum: pageNum || pageNum === 0 ? pageNum : this.pageNum,
        pageSize: this.pageSize,
        id: treeNode.id,
        sort: 'createDate',
        direction: 'DESC',
        search: this.search
      };
      const res = await api.listJson(params);
      const {
        code,
        data,
        message
      } = res;
      if (code === this.$constants.code.OK) {
        this.tableData = data.list || [];
        this.maritalStatusList = data.maritalStatusList || [];
        this.sexList = data.sexList || [];
        this.total = data.total;
      } else {
        this.$message.error(message);
      }
      this.loading = false;
    },
    /**
     * @Description 点击新增按钮触发
     * @author qianyinggenian
     * @date 2023/10/10
     */
    handleAdd () {
      this.isShowAddEdit = true;
      this.$nextTick(() => {
        this.$refs.addEdit.getInfo({ type: 'add' });
      });
    },
    /**
     * @Description 点击编辑按钮触发
     * @author qianyinggenian
     * @date 2023/10/11 011
     */
    handleEdit (row) {
      this.handleDetail({ type: 'edit', id: row.id });
    },
    handleDetail (params) {
      this.isShowAddEdit = true;
      this.$nextTick(() => {
        this.$refs.addEdit.getInfo(params);
      });
    },
    /**
     * @Description 点击查看触发
     * @author qianyinggenian
     * @date 2023/10/11 011
     */
    handleShow (row) {
      this.handleDetail({ type: 'show', id: row.id });
    },
    /**
     * @Description 点击列表删除触发
     * @author qianyinggenian
     * @date 2023/10/11 011
     */
    handleDelete (row) {
      if (row.isAdmin === '1') {
        this.$message.info('该条数据不可删除');
        return false;
      }
      this.$confirm('确定删除该条数据吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        this.loading = true;
        const res = await api.remove({ ids: row.id });
        const { code, message } = res;
        if (code === this.$constants.code.OK) {
          this.$message.success(message);
          this.$nextTick(() => {
            this.getListJson();
          });
        } else {
          this.$message.error(message);
        }
        this.loading = false;
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },
    /**
     * @Description
     * @author qianyinggenian
     * @date 2023/10/11 011
     */
    handleSelect (selections) {
      this.selections = selections;
    },
    /**
     * @Description 批量删除
     * @author qianyinggenian
     * @date 2023/10/11 011
     */
    handleRemove () {
      const index = this.selections.findIndex(item => item.isAdmin === '1');
      if (index !== -1) {
        this.$message.error('包含不可删除数据！');
        return false;
      }
      const ids = this.selections.map(value => value.id).toString();
      if (ids.length === 0) {
        this.$message.error('请选择数据！');
        return false;
      }
      this.$confirm('确定删除所选数据吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        this.loading = true;
        const res = await api.remove({ ids });
        const { code, message } = res;
        if (code === this.$constants.code.OK) {
          this.$message.success(message);
          this.$nextTick(() => {
            this.getListJson();
          });
        } else {
          this.$message.error(message);
        }
        this.loading = false;
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        });
      });
    },
    /**
     * @Description 关闭弹窗
     * @author qianyinggenian
     * @date 2023/10/10
     */
    closeFn (flag) {
      this.isShowAddEdit = false;
      if (flag) {
        this.getListJson();
      }
    }
  }
};
</script>
<style scoped lang="scss">
.container {
  height: 100%;
}
</style>
