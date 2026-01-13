export default {
  data () {
    return {
      tableData: [],
      selections: [],
      total: 0,
      pageSize: 20,
      pageNum: 1,
      actionParams: {},
      loading: false
    };
  },
  methods: {
    onSizeChange (size) {
      this.pageSize = size;
      this.pageNum = 1;
      this.getListJson(this.actionParams);
    },
    onCurrentChange (currentPage) {
      this.pageNum = currentPage;
      this.getListJson(this.actionParams);
    },
    handleSelect (selection) {
      this.selections = selection;
    }
  }
};
