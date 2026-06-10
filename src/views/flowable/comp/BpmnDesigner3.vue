<template>
  <div class="containerBox">
    <el-button-group v-if="!disabled">
      <el-button type="primary" :disabled="disabled" size="mini" @click="handleUndo">后退</el-button>
      <el-button type="success" :disabled="disabled" size="mini" @click="handleRedo">前进</el-button>
      <el-button type="warning" :disabled="disabled" size="mini" @click="handleDownload">下载</el-button>
      <el-upload
          style="display: inline-block;"
          :file-list="fileList"
          class="upload-demo"
          action=""
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleOnchangeFile"
          :on-remove="handleRemove"
          :before-remove="beforeRemove"
      >
        <el-button type="danger" :disabled="disabled" size="mini">导入</el-button>
      </el-upload>
      <el-button type="primary" :disabled="disabled" size="mini" @click="saveModel">保存流程</el-button>
      <el-button type="success" :disabled="disabled" size="mini" @click="deployModel">部署流程</el-button>

      <!-- 动态设置条件按钮 -->
      <el-button type="info" size="mini" @click="setFlowCondition" :disabled="disabled">
        设置分支条件
      </el-button>
    </el-button-group>

    <div id="container" style="height: calc(100% - 50px);"></div>
  </div>
</template>

<script>
import BpmnModeler from 'bpmn-js/lib/Modeler';
import BpmnViewer from 'bpmn-js/lib/Viewer';
import Translate from './Translate';
import camundaExtension from './camunda';

import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css';

export default {
  name: 'BpmnDesigner',
  data () {
    return {
      containerEl: null,
      bpmnModeler: null,
      fileList: []
    };
  },
  props: {
    disabled: {
      type: Boolean,
      default: false
    }
  },
  mounted () {
    this.containerEl = document.getElementById('container');
    this.bpmnModeler = new BpmnModeler({
      container: this.containerEl,
      additionalModules: [Translate],
      moddleExtensions: { camunda: camundaExtension }
    });
    this.create();
  },
  methods: {
    create () {
      this.bpmnModeler.createDiagram(() => {
        this.bpmnModeler.get('canvas').zoom('fit-viewport');
      });
    },

    // ==============================================
    // 【无报错】动态设置连线条件（核心修复）
    // ==============================================
    setFlowCondition () {
      const selection = this.bpmnModeler.get('selection');
      const selectedElements = selection.get();

      // 查找选中的连线
      let flow = null;
      for (const item of selectedElements) {
        if (item.type === 'bpmn:SequenceFlow') {
          flow = item;
          break;
        }
      }

      if (!flow) {
        this.$message.warning('请先选中一条连线！');
        return;
      }

      // 弹出输入框
      this.$prompt('请输入条件表达式', '设置分支条件', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputValue: flow.businessObject.conditionExpression?.body || '',
        inputPlaceholder: '例如：${flag == "Y"} 或 ${amount > 1000}'
      }).then(({ value }) => {
        const modeling = this.bpmnModeler.get('modeling');
        const moddle = this.bpmnModeler.get('moddle');

        if (!value || value.trim() === '') {
          modeling.updateProperties(flow, { conditionExpression: null });
          this.$message.success('已清空条件');
          return;
        }

        // 创建条件表达式
        const expr = moddle.create('bpmn:FormalExpression', {
          body: value.trim()
        });

        modeling.updateProperties(flow, {
          conditionExpression: expr
        });

        this.$message.success(`条件设置成功：${value}`);
      }).catch(() => {
        this.$message.info('已取消');
      });
    },

    handleRemove (file) {
      this.fileList = this.fileList.filter(f => f.name !== file.name);
    },
    beforeRemove (file) {
      return this.$confirm(`确定移除 ${file.name}？`);
    },
    handleUndo () {
      this.bpmnModeler.get('commandStack').undo();
    },
    handleRedo () {
      this.bpmnModeler.get('commandStack').redo();
    },
    async initData (params) {
      if (!this.disabled) {
        await this.editBpmnModeler(params.bpmnXml);
      } else {
        this.showBpmnViewer(params.bpmnXml);
      }
    },
    async editBpmnModeler (bpmnXml) {
      if (this.bpmnModeler) this.bpmnModeler.destroy();
      this.bpmnModeler = new BpmnModeler({
        container: this.containerEl,
        additionalModules: [Translate],
        moddleExtensions: { camunda: camundaExtension }
      });
      await this.bpmnModeler.importXML(bpmnXml);
      this.bpmnModeler.get('canvas').zoom('fit-viewport');
    },
    showBpmnViewer (xmlStr) {
      if (this.bpmnModeler) this.bpmnModeler.destroy();
      this.bpmnModeler = new BpmnViewer({ container: this.containerEl });
      this.bpmnModeler.importXML(xmlStr)
        .then(() => this.bpmnModeler.get('canvas').zoom('fit-viewport'))
        .catch(err => console.error(err));
    },
    async saveModel () {
      try {
        const xml = await this.getBpmnXml();
        this.$emit('saveModel', { bpmnXml: xml });
      } catch (e) {
        this.$message.error('保存失败');
      }
    },
    async getBpmnXml () {
      const { xml } = await this.bpmnModeler.saveXML({ format: true });
      return xml.replace(/isExecutable="false"/g, 'isExecutable="true"');
    },
    deployModel () {
      this.$emit('deployModel');
    },
    async handleDownload () {
      try {
        const xml = await this.getBpmnXml();
        const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'diagram.xml';
        a.click();
        URL.revokeObjectURL(url);
        this.$message.success('下载成功');
      } catch (e) {
        this.$message.error('下载失败');
      }
    },
    handleOnchangeFile (fileObj) {
      const file = fileObj.raw;
      if (!file) return this.$message.error('获取文件失败');
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = async (e) => {
        try {
          if (this.bpmnModeler) this.bpmnModeler.destroy();
          this.bpmnModeler = new BpmnModeler({
            container: this.containerEl,
            additionalModules: [Translate],
            moddleExtensions: { camunda: camundaExtension }
          });
          await this.bpmnModeler.importXML(e.target.result);
          this.bpmnModeler.get('canvas').zoom('fit-viewport');
          this.$message.success('导入成功');
        } catch (err) {
          this.$message.error('导入失败：' + err.message);
        }
      };
    }
  }
};
</script>

<style scoped lang="scss">
.containerBox {
  height: 100%;
  position: relative;
}
#container {
  height: calc(100% - 50px);
  background-size: 20px 20px, 20px 20px, 10px 10px, 10px 10px;
  background-image: linear-gradient(to right, #dfdfdf 1px, transparent 1px), linear-gradient(to bottom, #dfdfdf 1px, transparent 1px), linear-gradient(to right, #f1f1f1 1px, transparent 1px), linear-gradient(to bottom, #f1f1f1 1px, transparent 1px);
  background-position: left -1px top -1px, left -1px top -1px, left -1px top -1px, left -1px top -1px;
  color: #000000;
}
::v-deep .djs-context-pad .entry {
  background-color: #555 !important;
}
</style>
