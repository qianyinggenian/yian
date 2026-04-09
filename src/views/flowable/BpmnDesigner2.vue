<!--<template>-->
<!--  <div class="designer-container">-->
<!--    <div class="toolbar">-->
<!--      <el-button type="primary" @click="saveModel">保存流程</el-button>-->
<!--      <el-button type="success" @click="deployModel">部署流程</el-button>-->
<!--      <el-input v-model="modelName" placeholder="流程名称" style="width:200px;margin:0 10px" />-->
<!--      <el-input v-model="modelKey" placeholder="流程标识" style="width:200px" />-->
<!--    </div>-->

<!--    &lt;!&ndash; 画布 → 最新版 bpmn-js 会自动在这里显示工具栏！&ndash;&gt;-->
<!--    <div id="bpmn-canvas" class="bpmn-canvas"></div>-->
<!--  </div>-->
<!--</template>-->

<!--<script>-->
<!--import flowableApi from '@/api/flowable';-->
<!--import BpmnModeler from 'bpmn-js/lib/Modeler';-->

<!--export default {-->
<!--  name: 'BpmnDesigner',-->
<!--  data () {-->
<!--    return {-->
<!--      modeler: null,-->
<!--      modelName: '请假流程',-->
<!--      modelKey: 'leave_process',-->
<!--      modelId: null-->
<!--    };-->
<!--  },-->
<!--  mounted () {-->
<!--    this.initBpmn();-->
<!--  },-->
<!--  methods: {-->
<!--    async initBpmn () {-->
<!--      // ✅ 只保留最干净的初始化 → 自带工具栏-->
<!--      this.modeler = new BpmnModeler({-->
<!--        container: '#bpmn-canvas'-->
<!--      });-->

<!--      // ✅ 标准空白流程图-->
<!--      const blankXml = `<?xml version="1.0" encoding="UTF-8"?>-->
<!--<bpmn:definitions xmlns:bpmn="http://www.omn.org/spec/BPMN/20100524/MODEL"-->
<!--                  xmlns:bpmndi="http://www.omn.org/spec/BPMN/20100524/DI"-->
<!--                  xmlns:dc="http://www.omn.org/spec/DD/20100524/DC"-->
<!--                  id="Definitions_1"-->
<!--                  targetNamespace="http://example.org/sample/bpmn">-->
<!--  <bpmn:process id="Process_1" isExecutable="true">-->
<!--    <bpmn:startEvent id="StartEvent_1" />-->
<!--  </bpmn:process>-->
<!--  <bpmndi:BPMNDiagram id="BPMNDiagram_1">-->
<!--    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1">-->
<!--      <bpmndi:BPMNShape id="StartEvent_1_di" bpmnElement="StartEvent_1">-->
<!--        <dc:Bounds x="100" y="100" width="36" height="36" />-->
<!--      </bpmndi:BPMNShape>-->
<!--    </bpmndi:BPMNPlane>-->
<!--  </bpmndi:BPMNDiagram>-->
<!--</bpmn:definitions>`;-->

<!--      try {-->
<!--        await this.modeler.importXML(blankXml);-->
<!--        this.modeler.get('canvas').zoom('fit-viewport');-->
<!--      } catch (e) {-->
<!--        console.error(e);-->
<!--      }-->
<!--    },-->

<!--    async getBpmnXml () {-->
<!--      const { xml } = await this.modeler.saveXML({ format: true });-->
<!--      return xml;-->
<!--    },-->

<!--    async saveModel () {-->
<!--      try {-->
<!--        const xml = await this.getBpmnXml();-->
<!--        const params = { modelName: this.modelName, modelKey: this.modelKey, bpmnXml: xml };-->
<!--        const res = await flowableApi.saveModel(params);-->
<!--        this.modelId = res.data.id;-->
<!--        this.$message.success('保存成功');-->
<!--      } catch (e) {-->
<!--        this.$message.error('保存失败');-->
<!--      }-->
<!--    },-->

<!--    async deployModel () {-->
<!--      if (!this.modelId) return this.$message.warning('请先保存');-->
<!--      try {-->
<!--        await flowableApi.deployModel(this.modelId);-->
<!--        this.$message.success('部署成功');-->
<!--      } catch (e) {-->
<!--        this.$message.error('部署失败');-->
<!--      }-->
<!--    }-->
<!--  }-->
<!--};-->
<!--</script>-->

<!--<style scoped>-->
<!--.designer-container {-->
<!--  width: 100%;-->
<!--  height: 90vh;-->
<!--  display: flex;-->
<!--  flex-direction: column;-->
<!--}-->
<!--.toolbar {-->
<!--  padding: 10px;-->
<!--  background: #fff;-->
<!--  border-bottom: 1px solid #eee;-->
<!--}-->
<!--.bpmn-canvas {-->
<!--  flex: 1;-->
<!--  position: relative;-->
<!--  border: 1px solid #eee;-->
<!--}-->

<!--/* ✅ 强制显示 bpmn-js 左侧工具栏（修复不显示问题） */-->
<!--:deep(.bjs-palette) {-->
<!--  display: block !important;-->
<!--  opacity: 1 !important;-->
<!--  z-index: 999 !important;-->
<!--}-->
<!--</style>-->
