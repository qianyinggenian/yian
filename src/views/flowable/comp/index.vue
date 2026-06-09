<template>
  <div class="bpm-container">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="流程设计" name="design">
        <BpmnDesigner />
      </el-tab-pane>
      <el-tab-pane label="流程审批" name="approval">
        <ProcessApproval />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import BpmnDesigner from './BpmnDesigner';
import ProcessApproval from './ProcessApproval';

export default {
  name: 'App',
  components: { BpmnDesigner, ProcessApproval },
  data () {
    return { activeTab: 'design' };
  }
};
</script>
<style lang="scss" scoped>
.bpm-container {
  background: white;
}
</style>
