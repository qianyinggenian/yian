<script>

import proxyTable from '@/components/proxyTable/index.vue';
export default {
  components: { proxyTable },
  data () {
    return {};
  },
  props: {},
  computed: {},
  watch: {},
  created () {},
  mounted () {},
  methods: {}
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
      :diy-get-list="diyGetList"
      :is-show-default-tool-bar="true"
      @edit="handleEdit"
      @add="handleAdd"
      @export="handleExport"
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
</template>

<style scoped lang="scss">

</style>
