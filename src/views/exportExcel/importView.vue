<template>
  <proxy-dialog
      ref="dialog"
      :visible.sync="isShowDialog"
      @close="handleClose"
      height="90%"
      width="80%"
      :is-show-footer="type !== 'show'"
  >
    <div class="dialog-form" v-loading="loading">
      <div class="tool-container">
        <div class="tool-item">
          <input type="text" class="ct-input" :value="filePath">
          <label class="ui-upload">浏览<input ref="file" type="file" style="display: none;" @change="handleChange"/></label>
        </div>
<!--        <div class="tool-item">-->
<!--         <el-input v-model="roadSection"  placeholder="观测点编号"></el-input>-->
<!--        </div>-->
         <div class="tool-item">
          <el-select v-model="city" placeholder="请选择城市" class="ct-select">
            <el-option
                v-for="item in cityList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
            ></el-option>
          </el-select>
        </div>
         <div class="tool-item">
           <el-date-picker
               v-model="date"
               type="daterange"
               range-separator="至"
               value-format="yyyy-MM"
               format="yyyy-MM"
               start-placeholder="开始日期"
               end-placeholder="结束日期">
           </el-date-picker>
         </div>
        <div class="tool-item">
          <span style="color: white">路线编号位数：</span>
          <el-input-number v-model="number"></el-input-number>
        </div>
      </div>
      <div class="custom-table-container">
        <proxyTable
            ref="proxyTable"
            :table-btns="[]"
            :showCheckbox="false"
            :table-data="tableData"
            :columns="columns"
            :operations="[]"
            :pageSize="50"
            :total="tableData.length"
            :is-show-operations="false"
            :isCheckboxFixed="true"
            :is-index-fixed="true"
            :is-show-default-tool-bar="false"
        >
        </proxyTable>
      </div>
    </div>
    <div slot="footer">
      <div class="footer-container">

        <div class="selected-value">
          <el-select v-model="selectValue" placeholder="请选择" class="ct-select">
            <el-option
                v-for="item in selectList"
                :key="item.observatoryNumber"
                :label="item.observatoryName"
                :value="item.observatoryNumber"
            ></el-option>
          </el-select>
          <div style="margin: 0 16px">{{selectValue}}</div>

          <el-button size="small"
                     type="primary"
                     @click="copyFn(selectValue)">复制</el-button>
        </div>
        <el-button size="small"
                   type="primary"
                   @click="handleReset">重置</el-button>
        <el-button
            size="small"
            type="primary"
            @click="setData"
        >导出</el-button>
      </div>

<!--      <el-button-->
<!--          size="small"-->
<!--          type="primary"-->
<!--          @click="handleSave"-->
<!--      >确认</el-button>-->
    </div>
  </proxy-dialog>
</template>

<script>
import * as XLSX from 'xlsx';
import proxyDialog from '@/components/proxyDialog';
import proxyTable from '@/components/proxyTable/index.vue';
import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { copyText } from '@/utils/util';
export default {
  name: 'importView',
  components: {
    proxyDialog,
    proxyTable
  },
  data () {
    return {
      roadSection: '',
      selectValue: '',
      city: '南城',
      date: ['2025-01', '2025-05'],
      cityList: [
        {
          label: '南城',
          value: '南城'
        },
        {
          label: '东城',
          value: '东城'
        },
        {
          label: '北城',
          value: '北城'
        },
        {
          label: '花都',
          value: '花都'
        },
        {
          label: '从化',
          value: '从化'
        },
        {
          label: '增城',
          value: '增城'
        }
      ],
      type: 'add',
      filePath: '',
      fileName: '',
      files: [],
      number: 4,
      fileList: [],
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
        // {
        //   prop: 'drivingDirection',
        //   label: '行驶方向',
        //   minWidth: '180px'
        // },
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
      selectList: [],
      exportDataDate: '',
      tableData: [],
      loading: false,
      isShowDialog: false
    };
  },
  props: {},
  watch: {},
  computed: {
  },
  mounted () {
  },
  methods: {
    copyFn (val) {
      copyText(val);
    },
    handleReset () {
      this.filePath = '';
      this.fileName = '';
      this.files = [];
      this.selectList = [];
      this.selectValue = '';
      this.fileList = [];
      this.tableData = [];
      if (this.$refs.file) {
        this.$refs.file.value = '';
      }
    },
    /**
     * @Description 选择文件触发
     * @author wangkangzhang
     * @date 2025/5/22
     */
    handleChange (e) {
      this.filePath = e.target.files[0].name;
      this.fileName = this.filePath.split('.')[0];
      console.log('filePath', this.filePath);
      this.files = e.target.files;
      let flag = true;
      for (let i = 0; i < this.files.length; i++) {
        const arr = this.files[i].name.split('.');
        const fileType = arr[arr.length - 1];
        if (!['xls', 'xlsx'].includes(fileType)) {
          flag = false;
        }
      }
      if (!flag) {
        this.$message.error('请选择正确文件类型(.xls，.xlsx)导入！');
        if (this.$refs.file) {
          this.filePath = '';
          this.$refs.file.value = '';
        }
      }
      if (this.files && this.files.length) {
        this.getFileData(e);
        this.$nextTick(() => {
          e.target.value = null;
        });
      }
    },
    getFileData (e) {
      this.loading = true;
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // 处理数据
        const result = this.processExcelData(jsonData);
        this.fileList = result.fileList;
        console.log('fileList', this.fileList);
        this.tableData = this.fileList;
        this.loading = false;
      };
      reader.readAsArrayBuffer(file);
    },
    processExcelData (data) {
      const headers = data[0]; // 假设表头在第4行（索引从0开始）
      const res = {
        successTable: [],
        errorTable: [],
        fileList: []
      };
      for (let i = 1; i < data.length; i++) {
        const dataRow = data[i];
        if (!dataRow || !dataRow.length) continue; // 跳过空行
        let routeNumber = ''; // 路线编号
        let observatoryName = ''; // 观测站名称
        let observatoryNumber = ''; // 观测站编号
        let yearMonth = ''; // 年月
        let date = ''; //  日期
        let smallGoods = ''; // 小货
        let chineseGoods = ''; // 中货
        let bigStuff = ''; // 大货
        let extraLarge = ''; // 特大货
        let container = ''; // 集装箱
        let customer = ''; // 小客
        let bigCustomer = ''; // 大客
        let motorcycle = ''; // 摩托车(辆)
        let tractor = ''; // 拖拉机(辆)
        let naturalQuantity = ''; // 自然量
        let equivalent = ''; // 当量
        let drivingDirection = '';
        // const drivingDirectionObj = {
        //   上行: 'S',
        //   下行: 'X',
        //   断面: 'D'
        // };
        if (dataRow[headers.indexOf('路线编号')]) {
          const str = dataRow[headers.indexOf('路线编号')] || '';
          routeNumber = str.substring(0, this.number);
        }
        if (dataRow[headers.indexOf('观测站名称')]) {
          observatoryName = dataRow[headers.indexOf('观测站名称')];
        }
        if (dataRow[headers.indexOf('行驶方向')]) {
          drivingDirection = dataRow[headers.indexOf('行驶方向')];
        }
        if (dataRow[headers.indexOf('观测站编号')]) {
          const str = dataRow[headers.indexOf('观测站编号')] || '';
          // const res = drivingDirectionObj[drivingDirection] || '';
          // observatoryNumber = `${str}${res}`;
          observatoryNumber = str;
        }
        // observatoryName = `${observatoryName}（${drivingDirection}）`;
        let tempDate = '';
        if (dataRow[headers.indexOf('观测日期')]) {
          tempDate = dataRow[headers.indexOf('观测日期')];
          yearMonth = tempDate.split('-')[0] + '-' + tempDate.split('-')[1];
          // date = tempDate;

          const dateStr = new Date(tempDate);
          date = `${dateStr.getFullYear()}/${dateStr.getMonth() + 1}/${dateStr.getDate()}`;
        }
        if (dataRow[headers.indexOf('小货车流量')]) {
          smallGoods = dataRow[headers.indexOf('小货车流量')];
        } else {
          smallGoods = 0;
        }
        if (dataRow[headers.indexOf('中货车流量')]) {
          chineseGoods = dataRow[headers.indexOf('中货车流量')];
        } else {
          chineseGoods = 0;
        }
        if (dataRow[headers.indexOf('大货车流量')]) {
          bigStuff = dataRow[headers.indexOf('大货车流量')];
        } else {
          bigStuff = 0;
        }

        if (dataRow[headers.indexOf('特大货流量')]) {
          extraLarge = dataRow[headers.indexOf('特大货流量')];
        } else {
          extraLarge = 0;
        }

        if (dataRow[headers.indexOf('集装箱流量')]) {
          container = dataRow[headers.indexOf('集装箱流量')];
        } else {
          container = 0;
        }

        if (dataRow[headers.indexOf('中小客流量')]) {
          customer = dataRow[headers.indexOf('中小客流量')];
        } else {
          customer = 0;
        }

        if (dataRow[headers.indexOf('大客车流量')]) {
          bigCustomer = dataRow[headers.indexOf('大客车流量')];
        } else {
          bigCustomer = 0;
        }

        if (dataRow[headers.indexOf('摩托车流量')]) {
          motorcycle = dataRow[headers.indexOf('摩托车流量')];
        } else {
          motorcycle = 0;
        }

        if (dataRow[headers.indexOf('拖拉机流量')]) {
          tractor = dataRow[headers.indexOf('拖拉机流量')];
        } else {
          tractor = 0;
        }
        naturalQuantity = smallGoods + chineseGoods + bigStuff + extraLarge + container + customer + bigCustomer + motorcycle + tractor;
        equivalent = 0;
        const item = {
          routeNumber,
          observatoryName,
          observatoryNumber,
          yearMonth,
          drivingDirection,
          date,
          smallGoods,
          chineseGoods,
          bigStuff,
          extraLarge,
          container,
          customer,
          bigCustomer,
          motorcycle,
          tractor,
          naturalQuantity,
          equivalent
        };
        res.fileList.push(item);
      }
      return res;
    },
    /**
     * @Description 关闭弹窗
     * @author qianyinggenian
     * @date 2023/10/10
     */
    handleClose () {
      this.isShowDialog = false;
      this.handleReset();
      this.$emit('close', []);
    },
    /**
     * @Description 获取信息
     * @author qianyinggenian
     * @date 2023/10/10
     */
    async getInfo () {
      this.isShowDialog = true;
      console.log(11111);
    },
    /**
     * @Description 保存
     * @author qianyinggenian
     * @date 2023/10/10
     */
    handleSave () {
      this.isShowDialog = false;
      this.$emit('close', this.fileList);
    },

    setData () {
      const list = groupByName(this.tableData);
      this.selectList = list;
      function groupByName (arr) {
        return Object.values(
          arr.reduce((acc, item) => {
            const key = item.observatoryName;
            const routeNumber = item.routeNumber;
            const observatoryNumber = item.observatoryNumber;

            if (!acc[key]) {
              acc[key] = {
                observatoryName: key,
                routeNumber,
                observatoryNumber,
                children: []
              };
            }

            acc[key].children.push(item);

            return acc;
          }, {})
        );
      }
      for (const key of list) {
        this.handleExport(key.children, key.routeNumber, key.observatoryName);
      }
      console.log('list', list);
    },
    handleExport (exportData = [], routeNumber = '', siteName = 'excel导出数据') {
      const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Me';
      workbook.lastModifiedBy = 'Me';
      workbook.created = new Date();
      workbook.modified = new Date();
      workbook.lastPrinted = new Date();

      const worksheet = workbook.addWorksheet('月交通量', {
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
      // this.tableData.forEach((rowData, rowIndex) => {
      exportData.forEach((rowData, rowIndex) => {
        const row = worksheet.addRow([]);
        columns.forEach((column, colIndex) => {
          row.getCell(colIndex + 1).value = rowData[column.prop];
        });
        // 设置整行左对齐:ml-citation{ref="9,10" data="citationList"}
        row.eachCell(cell => {
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        });
      });

      // 导出Excel文件
      workbook.xlsx.writeBuffer().then((buffer) => {
        const blob = new Blob([buffer], { type: EXCEL_TYPE });
        const [startDate, endDate] = this.date || ['', ''];
        const fileName = `${routeNumber}-${this.city}-${siteName}-${startDate}至${endDate}`;
        saveAs(blob, `${fileName}.xlsx`);
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.dialog-form {
  height: calc(100% - 34px);
  .custom-table-container {
    margin-top: 10px;
    height: calc(100% - 52px);
  }
  .tool-container {
    display: flex;
    justify-content: space-around;
    align-items: center;
    .ui-upload {
      cursor: pointer;
      padding: 3px 5px;
      margin-left: 10px;
      color: #ffffff;
      background-color: #0051ff;
    }
    .tip {
      display: inline-block;
      margin-left: 5px;
      font-weight: 700;
    }
    .template-download {
      cursor: pointer;
      color: #0000cc;
    }
    .ct-input {
      height: 20px;
      width: 250px;
    }
    .tool-item {
      flex-shrink: 0;
      display: flex;
      align-items: center;

      &:first-child {
        width: 315px;
      }
      &:nth-child(2) {
        width: 120px;
      }

      &:nth-child(3) {
        width: 350px;
      }
      &:nth-child(4) {
        width: 300px;
        .el-input-number {
          width: 140px;
        }
      }
    }
  }
}
::v-deep .el-input-number__increase {
  background: #153552 !important;
  border-left: 1px solid #409eff !important;
}
::v-deep .el-input-number__decrease {
  background: #153552 !important;
  border-right: 1px solid #409eff !important;
}

::v-deep .el-color-picker__trigger {
  border: 1px solid #409eff !important;
}
::v-deep .dialog-title {
  .title {
    color: white;
  }
}

</style>
<style lang="scss">
.el-picker-panel {
  background: #153552 !important;
  border-color:#153552 !important;
  .el-date-table td.in-range div
  {
      background-color: #526f9a;
  }
  .el-date-table td.prev-month {
    color: #94979c;
    //color: #0d5fe7;
  }
  .el-picker-panel__icon-btn {
    color: #ffffff;
  }
}

.el-range-editor {
  .el-range-input {
    background: transparent;
  }
}
.el-date-editor {

  .el-range-separator {
    color: #ffffff;
  }
}
.footer-container {
  display: flex;
  .selected-value {
    display: flex;
    color: white;
    align-items: center;
    margin-right: 150px;
  }
}
</style>
