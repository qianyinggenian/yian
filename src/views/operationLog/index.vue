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
          @select="handleSelect"
          @size-change="onSizeChange"
          @current-change="onCurrentChange"
          @search="handleSearch"
          @export="handleExport"
          @useTemplateExport="handleUseTemplateExport"
          @exportPdf="handleExportPdf"
          :isShowOperations="false"
          :showCheckbox="false"
      >
        <template v-slot:roles="{row}">
          <span>{{roleDic(row.roles, roleList)}}</span>
        </template>
        <template v-slot:userStatus="{row}">
          <span>{{dic(row.userStatus, userStatusList)}}</span>
        </template>
      </proxy-table>
    </div>
  </layout>
</template>

<script>
import api from '@/api/operationLog';
import proxyTable from '@/components/proxyTable/index.vue';
import tableMixin from '@/common/mixin/tableMixin';
import { downloadFile, getMatchedNames } from '@/utils/util';
// , sortUpDate
export default {
  name: 'index',
  components: {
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
      tableBtns: [],
      operations: [
        {
          value: 'export',
          label: '导出excel'
        },
        {
          value: 'exportPdf',
          label: '导出pdf'
        },
        {
          value: 'useTemplateExport',
          label: '使用模版导出Excel'
        }
      ],
      columns: [
        {
          prop: 'title',
          label: '业务模块'
        },
        {
          prop: 'businessType',
          label: '业务类型'
        },
        {
          prop: 'method',
          label: '请求方法'
        },
        {
          prop: 'requestMethod',
          label: '请求方式'
        },
        {
          prop: 'operName',
          label: '操作人'
        },
        {
          prop: 'operId',
          label: '操作人Id'
        },
        {
          prop: 'operIp',
          label: 'IP'
        },
        {
          prop: 'operUrl',
          label: '请求接口'
        },
        {
          prop: 'operParam',
          label: '请求参数值'
        },
        {
          prop: 'status',
          label: '状态'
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
      const {
        code,
        data,
        message
      } = res;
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
    handleExport () {
      const params = {
        searchValue: this.search,
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        sort: 'createDate',
        direction: 'DESC'
      };
      api.exportExcel(params).then(res => {
        const { data, headers } = res;
        const { filename = '操作日志.xlsx' } = headers;
        const name = decodeURIComponent(filename);
        downloadFile(data, name);
      });
    },
    handleUseTemplateExport () {
      const params = {
        searchValue: this.search,
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        sort: 'createDate',
        direction: 'DESC'
      };
      api.templateExportExcel(params).then(res => {
        const { data, headers } = res;
        const { filename = '操作日志.pdf' } = headers;
        const name = decodeURIComponent(filename);
        downloadFile(data, name);
      });
    },
    handleExportPdf () {
      const params = {
        searchValue: this.search,
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        sort: 'createDate',
        direction: 'DESC'
      };
      api.exportPdf(params).then(res => {
        const { data, headers } = res;
        const { filename1 = '操作日志.pdf' } = headers;
        const name = decodeURIComponent(filename1);
        downloadFile(data, name);
      });
    }
  }
};
</script>

<style lang="scss" scoped>

</style>
