<template>
  <div class="apply-container">
    <h3>发起流程申请</h3>
    <el-form :model="apply" label-width="100px">
      <el-form-item label="申请人">
        <el-input v-model="apply.applyUser" />
      </el-form-item>
      <el-form-item label="申请内容">
        <el-input v-model="apply.applyContent" type="textarea" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="startProcess">发起申请</el-button>
      </el-form-item>
    </el-form>

    <h3 style="margin-top:20px">我的待办</h3>
    <el-table :data="todoList" border>
      <el-table-column prop="name" label="任务名称" />
      <el-table-column prop="assignee" label="审批人" />
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button type="success" size="mini" @click="completeTask(scope.row.id, true)">通过</el-button>
          <el-button type="danger" size="mini" @click="completeTask(scope.row.id, false)">拒绝</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import flowableApi from '@/api/flowable/definition';
export default {
  data () {
    return {
      apply: { applyUser: 'zhangsan', applyContent: '请假3天' },
      todoList: [],
      modelId: 1 // 已部署的流程ID
    };
  },
  mounted () {
    this.getTodoList();
  },
  methods: {
    // 发起流程
    async startProcess () {
      await flowableApi.startProcess(this.modelId, this.apply);
      this.$message.success('发起成功');
      this.getTodoList();
    },

    // 查询待办
    async getTodoList () {
      const res = await flowableApi.getTodoTasks(this.applyUser);
      this.todoList = res.data;
    },

    // 审批任务
    async completeTask (taskId, approved) {
      await flowableApi.completeTask(taskId, approved);
      this.$message.success('审批成功');
      this.getTodoList();
    }
  }
};
</script>
<style lang="scss" scoped>
.apply-container {
  padding: 20px;
  background: black;
}
</style>
