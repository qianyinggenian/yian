<script>

import proxyTable from '@/components/proxyTable/index.vue';
import api from '@/api/dictionary';
export default {
  components: { proxyTable },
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
          minWidth: '150px'
        },
        {
          prop: 'code',
          label: '编码值',
          minWidth: '250px'
        },
        {
          prop: 'displayName',
          label: '显示值',
          minWidth: '250px'
        },
        {
          prop: 'displayValue',
          label: '隐藏值',
          minWidth: '350px'
        },
        {
          prop: 'effectiveFlag',
          label: '是否有效',
          minWidth: '250px'
        }
      ],
      tableData: [],
      tableBtns: [
        {
          label: '查看',
          value: 'show',
          svg: 'show',
          color: '#0af1f1'
        },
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
      ]
    };
  },
  props: {},
  computed: {},
  watch: {},
  created () {},
  mounted () {},
  methods: {
    async getListJson (obj) {
      const { treeNode, page } = obj;
      const params = {
        page: page || page === 0 ? page : this.page, // 第1页 → 传 0（Spring 0-based）
        size: 2,
        code: treeNode.code,
        sort: 'createDate,asc' // 注意：合并为一个字符串
      };
      const { code, data } = await api.listJson(params);
      if (code === 200) {
        this.tableData = data.data || [];
      }
    },
    handleEdit (row) {
      console.log('row', row);
    },
    handleAdd () {}
  }
};
</script>

<template>
  <proxyTable
      ref="proxyTable"
      :table-btns="tableBtns"
      :table-data="tableData"
      table-title="表格标题（注：表中数据均为MockJs随机生成的数据）"
      :columns="columns"
      :operations="operations"
      :pageSize="50"
      :total="tableData.length"
      :isCheckboxFixed="true"
      :is-index-fixed="true"
      :is-show-default-tool-bar="true"
      @edit="handleEdit"
      @add="handleAdd"
  >
    <template v-slot:operation="{row}">
      <!--操作列插槽-->
      <div class="btns">
        <span @click="handleEdit(row)">编辑</span>
      </div>
    </template>
  </proxyTable>
</template>

<style scoped lang="scss">

</style>
