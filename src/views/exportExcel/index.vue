<template>
  <layout :is-show-left="false">
    <div slot="right">
      <proxyTable
          ref="proxyTable"
          :table-btns="tableBtns"
          :table-data="tableData"
          table-title="表格标题"
          :columns="columns"
          :operations="operations"
          :pageSize="50"
          :total="tableData.length"
          :is-show-operations="false"
          :isCheckboxFixed="true"
          :is-index-fixed="true"
          :diy-get-list="diyGetList"
          :is-show-default-tool-bar="true"
          @edit="handleEdit"
          @add="handleAdd"
          @export="handleExport"
          @import="handleImport"
      >
        <div slot="search-box" class="search-box">
          <el-select size="small" v-model="value" placeholder="请选择">
            <el-option
                v-for="item in operations"
                :key="item.value"
                :label="item.label"
                :value="item.value">
            </el-option>
          </el-select>
        </div>
        <template v-slot:operation="{row}">
          <!--操作列插槽-->
          <div class="btns">
            <span @click="handleEdit(row)">编辑</span>
          </div>
        </template>
      </proxyTable>
      <importView ref="importViewRef" v-if="isShowImportView" @close="handleClose"/>
    </div>
  </layout>
</template>

<script>
import proxyTable from '@/components/proxyTable/index.vue';
// import { list } from './data';
import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import importView from './importView.vue';
export default {
  name: 'demo',
  components: {
    proxyTable,
    importView
  },
  data () {
    return {
      value: '',
      input: '',
      isShowImportView: false,
      operations: [
        {
          value: 'import',
          label: '导入'
        },
        {
          value: 'export',
          label: '导出'
        }
      ],
      columns: [
        {
          prop: 'routeNumber',
          label: '路线编号',
          minWidth: '150px'
        },
        {
          prop: 'observatoryName',
          label: '观测站名称',
          minWidth: '250px'
        },
        {
          prop: 'observatoryNumber',
          label: '观测站编号',
          minWidth: '180px'
        },
        {
          prop: 'yearMonth',
          label: '年月',
          minWidth: '180px'
        },
        {
          prop: 'date',
          label: '日期',
          minWidth: '180px'
        },
        {
          prop: 'smallGoods',
          label: '小货',
          minWidth: '150px'
        },
        {
          prop: 'chineseGoods',
          label: '中货',
          minWidth: '150px'
        },
        {
          prop: 'bigStuff',
          label: '大货',
          minWidth: '150px'
        },
        {
          prop: 'extraLarge',
          label: '特大货',
          minWidth: '150px'
        },
        {
          prop: 'container',
          label: '集装箱',
          minWidth: '150px'
        },
        {
          prop: 'customer',
          label: '小客',
          minWidth: '150px'
        },
        {
          prop: 'bigCustomer',
          label: '大客',
          minWidth: '150px'
        },
        {
          prop: 'motorcycle',
          label: '摩托车(辆)',
          minWidth: '150px'
        },
        {
          prop: 'tractor',
          label: '拖拉机(辆)',
          minWidth: '150px'
        },
        {
          prop: 'naturalQuantity',
          label: '自然量',
          minWidth: '150px'
        },
        {
          prop: 'equivalent',
          label: '当量',
          minWidth: '150px'
        }
      ],
      tableData: [],
      tableBtns: []
    };
  },
  props: {},
  watch: {},
  computed: {},
  mounted () {
  },
  methods: {
    /**
     * @Description 点击新增按钮触发
     * @author qianyinggenian
     * @date 2023/10/9
     */
    handleAdd () {
      console.log('asdad');
    },
    handleClose (fileList) {
      this.isShowImportView = false;
      if (fileList && fileList.length > 0) {
        this.tableData = fileList;
      }
    },
    handleImport () {
      console.log(125);
      this.isShowImportView = true;
      this.$nextTick(() => {
        this.$refs.importViewRef.getInfo();
      });
    },
    handleExport () {
      const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Me';
      workbook.lastModifiedBy = 'Me';
      workbook.created = new Date();
      workbook.modified = new Date();
      workbook.lastPrinted = new Date();

      const worksheet = workbook.addWorksheet('My Sheet', {
        views: [{ state: 'frozen', xSplit: 1, ySplit: 2 }]
      });

      // 添加标题行（第1行）
      const titleRow = worksheet.addRow(['月交通量基本状况卡片']);
      titleRow.font = { bold: true, size: 16 };
      worksheet.mergeCells(`A1:${String.fromCharCode(64 + this.columns.length)}1`);
      titleRow.alignment = { vertical: 'middle', horizontal: 'center' };

      // 设置列定义但不包含header属性，因为我们已经手动设置了标题和表头
      const columns = JSON.parse(JSON.stringify(this.columns));
      worksheet.columns = columns.map(item => ({
        key: item.prop,
        width: 20
      }));

      // 手动添加表头到第二行
      const headerRow = worksheet.getRow(2);
      columns.forEach((col, index) => {
        headerRow.getCell(index + 1).value = col.label;
        headerRow.getCell(index + 1).font = { bold: true }; // 表头字体加粗
      });

      // 添加数据行（从第3行开始）
      this.tableData.forEach((rowData, rowIndex) => {
        const row = worksheet.addRow([]);
        columns.forEach((column, colIndex) => {
          row.getCell(colIndex + 1).value = rowData[column.prop];
        });
      });

      // 导出Excel文件
      workbook.xlsx.writeBuffer().then((buffer) => {
        const blob = new Blob([buffer], { type: EXCEL_TYPE });
        saveAs(blob, 'excel导出测试.xlsx');
      });
    },

    /**
     * @Description 点击编辑按钮触发
     * @author qianyinggenian
     * @date 2023/10/9
     */
    handleEdit (row) {
      console.log('rowrow', row);
    },
    /**
     * @Description 点击搜索按钮触发
     * @author qianyinggenian
     * @date 2023/10/7
     */
    diyGetList (searchValue) {
      console.log('搜索搜索', searchValue);
    }
  }
};
</script>

<style lang="scss" scoped>
.search-box {
  display: flex;
  margin-right: 10px;
}
</style>
