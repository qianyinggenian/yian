<template>
  <layout :is-show-left="false">
    <div slot="right"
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
          :diy-has-check-box="diyHasCheckBox"
          @add="handleAdd"
          @on-edit="handleEdit"
          @on-show="handleShow"
          @remove="handleRemove"
          @on-delete="handleDelete"
          @select="handleSelect"
          @size-change="onSizeChange"
          @current-change="onCurrentChange"
          @search="handleSearch"
      >
        <template v-slot:roles="{row}">
          <span>{{roleDic(row.roles, roleList)}}</span>
        </template>
        <template v-slot:userStatus="{row}">
          <span>{{dic(row.userStatus, userStatusList)}}</span>
        </template>
      </proxy-table>
      <add-edit
          ref="addEdit"
          v-if="isShowAddEdit"
          @close="closeFn"
      />
    </div>
  </layout>
</template>

<script>
import api from '@/api/user';
import addEdit from './add-edit.vue';
import proxyTable from '@/components/proxyTable/index.vue';
import tableMixin from '@/common/mixin/tableMixin';
import { getMatchedNames } from '@/utils/util';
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
      roleList: [],
      search: '',
      userStatusList: [],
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
          prop: 'username',
          label: '姓名'
        },
        {
          prop: 'loginName',
          label: '账号'
        },
        {
          prop: 'roles',
          label: '角色',
          slot: true,
          slotColumn: 'roles'
        },
        {
          prop: 'email',
          label: '邮箱'
        },
        {
          prop: 'userStatus',
          label: '状态',
          slot: true,
          slotColumn: 'userStatus'
        },
        {
          prop: 'createBy',
          label: '创建人'
        },
        {
          prop: 'createDate',
          label: '创建时间'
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
    },
    roleDic () {
      return (value, list) => {
        return getMatchedNames(value, list, 'roleName', 'id').nameString;
      };
    }
  },
  mounted () {
    this.$nextTick(() => {
      this.getListJson();
    });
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
    async getListJson () {
      this.loading = true;
      const params = {
        search: this.search,
        pageNum: this.pageNum, // 第1页 → 传 0（Spring 0-based）
        pageSize: this.pageSize,
        sort: 'createDate',
        direction: 'DESC'
      };
      const res = await api.listJson(params);
      const { code, data, message } = res;
      if (code === this.$constants.code.OK) {
        this.tableData = data.list || [];
        this.userStatusList = data.userStatusList || [];
        this.roleList = data.roleList || [];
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
    diyHasCheckBox (row, index) {
      return row.isAdmin !== '1';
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

<style lang="scss" scoped>

</style>
