/**
 * 表格行合并 Mixin
 * @description 用于处理 ElementUI 表格的多列合并逻辑
 * @usage
 *   1. 引入 mixins: [tableSpanMixin]
 *   2. 设置 this.mergeFields = ['field1', 'field2']
 *   3. 绑定 :span-method="mergeSpanMethod"
 */
export default {
  data () {
    return {
      /**
       * 需要合并的字段列表 (必须在组件中赋值)
       * 例如: ['contractNo', 'contractName']
       */
      mergeFields: [],

      /**
       * 合并计算结果缓存
       * 结构: { fieldName: [1, 0, 2, 0, 1...] }
       * 1: 显示并占据1行, 2: 显示并占据2行, 0: 隐藏
       */
      mergeSpanData: {}
    };
  },
  methods: {
    /**
     * 核心算法：一次性计算所有字段的合并
     * @param {Array} tableData - 表格源数据
     * @description 在获取数据成功后调用此方法
     */
    calculateSpans (tableData) {
      // 1. 初始化结果对象
      const spanData = {};
      this.mergeFields.forEach(field => {
        spanData[field] = [];
      });

      if (!tableData || tableData.length === 0) {
        this.mergeSpanData = spanData;
        return;
      }

      // 2. 单次遍历计算
      // 逻辑：只有连续且值相同的行才会被合并
      this.mergeFields.forEach(field => {
        let startPos = 0; // 当前合并组的起始索引

        // 第一行总是显示的
        spanData[field].push(1);

        for (let i = 1; i < tableData.length; i++) {
          const currentVal = tableData[i][field];
          const startVal = tableData[startPos][field];

          // 判断：值存在 且 值相等
          if (currentVal && currentVal === startVal) {
            // 属于同一组：
            // 1. 起始行的 rowspan + 1
            spanData[field][startPos] += 1;
            // 2. 当前行设为 0 (隐藏)
            spanData[field].push(0);
          } else {
            // 新的一组：
            // 1. 当前行设为 1 (显示)
            spanData[field].push(1);
            // 2. 更新起始位置
            startPos = i;
          }
        }
      });

      this.mergeSpanData = spanData;
    },

    /**
     * ElementUI Table 的 span-method 回调
     * @param  row
     * @param  column
     * @param  rowIndex
     * @param  columnIndex
     * @returns {Object} { rowspan, colspan }
     */
    mergeSpanMethod (row, column, rowIndex) {
      const prop = column.property;

      // 如果当前列不在合并配置中，不处理
      if (!this.mergeFields.includes(prop)) return;

      const spanArr = this.mergeSpanData[prop];
      const rowspan = (spanArr && spanArr[rowIndex]) || 0;

      return {
        rowspan: rowspan,
        colspan: rowspan > 0 ? 1 : 0
      };
    }
  }
};
