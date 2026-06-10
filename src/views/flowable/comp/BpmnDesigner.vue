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
      <el-button type="primary" :disabled="disabled" size="mini"  @click="saveModel">保存流程</el-button>
      <el-button type="success" :disabled="disabled" size="mini"  @click="deployModel">部署流程</el-button>
    </el-button-group>
    <div id="container"></div>
  </div>
</template>
<script>
import BpmnModeler from 'bpmn-js/lib/Modeler';
import BpmnViewer from 'bpmn-js/lib/Viewer';
import camundaExtension from './camunda';
import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css';

import Translate from './Translate';

export default {
  name: 'index',
  data () {
    return {
      containerEl: null,
      bpmnModeler: null,
      fileList: [],
      modeler: null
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
    // this.bpmnModeler = new BpmnModeler({
    //   container: this.containerEl,
    //   moddleExtensions: { camunda: camundaExtension },
    //   additionalModules: [Translate]
    // });
    // console.log('this.bpmnModeler', this.bpmnModeler);
    // // this.bpmnModeler('selected.change', (e) => {
    // //   console.log('selected.change', e);
    // // });
    // this.bpmnModeler.on('selection.changed', this.selectionChanged);
    // this.create();
  },
  methods: {
    create () {
      this.bpmnModeler.createDiagram(() => {
        this.bpmnModeler.get('canvas').zoom('fit-viewport');
      });
    },
    handleRemove (file) {
      for (let i = 0; i < this.fileList.length; i++) {
        if (file.name === this.fileList[i].name) {
          this.fileList.splice(i, 1);
        }
      }
    },
    beforeRemove (file) {
      return this.$confirm(`确定移除 ${file.name}？`);
    },
    // 后退
    handleUndo () {
      this.bpmnModeler.get('commandStack').undo();
    },
    // 前进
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

    selectionChanged (e) {
      console.log('e', e);
      if (e.newSelection.length === 1 && e.newSelection[0].type === 'bpmn:UserTask') {}
    },
    async editBpmnModeler (bpmnXml) {
      if (this.bpmnModeler) {
        this.bpmnModeler.destroy();
      }

      // 重新创建
      this.bpmnModeler = new BpmnModeler({
        container: this.containerEl,
        // moddleExtensions: { camunda: camundaExtension },
        additionalModules: [Translate]
      });

      this.bpmnModeler.on('selection.changed', this.selectionChanged);

      if (bpmnXml) {
        // 导入 XML
        await this.bpmnModeler.importXML(bpmnXml);
        this.bpmnModeler.get('canvas').zoom('fit-viewport');
      } else {
        this.create();
      }
    },
    showBpmnViewer (xmlStr) {
      if (this.bpmnModeler) {
        this.bpmnModeler.destroy();
      }
      this.bpmnModeler = new BpmnViewer({
        container: this.containerEl
      });

      // 加载xml
      this.bpmnModeler.importXML(xmlStr)
        .then(() => {
          this.bpmnModeler.get('canvas').zoom('fit-viewport');
        })
        .catch(err => console.error(err));
    },
    async saveModel () {
      try {
        const finalXml = await this.getBpmnXml();
        const params = { bpmnXml: finalXml };
        this.$emit('saveModel', params);
      } catch (e) {
        this.$message.error('保存失败');
      }
    },
    async getBpmnXml () {
      const { xml } = await this.bpmnModeler.saveXML({ format: true });
      return xml.replace(/isExecutable="false"/g, 'isExecutable="true"');
    },
    async deployModel () {
      this.$emit('deployModel');
      // if (!this.modelId) return this.$message.warning('请先保存');
      // try {
      //   await flowableApi.deployModel(this.modelId);
      //   this.$message.success('部署成功');
      // } catch (e) {
      //   this.$message.error('部署失败');
      // }
    },
    // 修复下载：空流程禁止下载
    async handleDownload () {
      try {
        // const { xml } = await this.bpmnModeler.saveXML({ format: true });
        const finalXml = await this.getBpmnXml();
        const blob = new Blob([finalXml], { type: 'application/xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        // a.download = 'diagram.bpmn';
        a.download = 'diagram.xml';
        a.click();

        URL.revokeObjectURL(url);
        this.$message.success('下载成功');
      } catch (e) {
        this.$message.error('下载失败');
      }
    },
    // 修复导入：提前判断空流程
    // 【终极修复】导入方法，原生读取文件，不走 el-upload 坑
    handleOnchangeFile (fileObj) {
      // 1. 获取原始文件
      const file = fileObj.raw;
      if (!file) {
        this.$message.error('获取文件失败');
        return;
      }

      const reader = new FileReader();
      reader.readAsText(file);

      reader.onload = async (e) => {
        const xml = e.target.result;

        try {
          // ==============================================
          // 【关键】必须先销毁，再重新创建 modeler 实例
          // ==============================================
          if (this.bpmnModeler) {
            this.bpmnModeler.destroy();
          }

          // 重新创建
          this.bpmnModeler = new BpmnModeler({
            container: this.containerEl,
            moddleExtensions: { camunda: camundaExtension },
            additionalModules: [Translate]
          });

          // 导入 XML
          await this.bpmnModeler.importXML(xml);
          this.bpmnModeler.on('selection.changed', this.selectionChanged);
          this.bpmnModeler.get('canvas').zoom('fit-viewport');
          this.$message.success('导入成功！');
        } catch (err) {
          console.error('导入失败：', err);
          this.$message.error('导入失败：' + err.message);
        }
      };
    }
  }
};

</script>
<style scoped lang="scss">
.containerBox {
  //height: calc(100vh - 120px);
  height: 100%;
  position: relative;
}
.def-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  .bpmn-container {
    flex: 1 1 0%;
    height: 0;
    background-color: white;
  }
}
#container {
  height: calc(100% - 50px);
  background-size: 20px 20px, 20px 20px, 10px 10px, 10px 10px;
  background-image: linear-gradient(to right, #dfdfdf 1px, transparent 1px), linear-gradient(to bottom, #dfdfdf 1px, transparent 1px), linear-gradient(to right, #f1f1f1 1px, transparent 1px), linear-gradient(to bottom, #f1f1f1 1px, transparent 1px);
  background-position: left -1px top -1px, left -1px top -1px, left -1px top -1px, left -1px top -1px;
  color: #000000;
}

::v-deep .djs-context-pad .entry {
  background-color: hsl(0deg 3.53% 37.41%) !important;
}
</style>
