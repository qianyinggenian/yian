<template>
  <proxy-dialog
      ref="dialog"
      :visible.sync="isShowDialog"
      :title="title"
      @close="handleClose"
      width="90%"
      height="90%"
      :is-show-footer="type !== 'showDraft'"
  >
    <div class="def-container">
      <div class="dialog-form">
        <el-form
            :model="ruleForm"
            :rules="rules"
            ref="ruleForm"
            size="small"
            label-width="auto">
          <el-row type="flex" justify="space-around" :gutter="50">
            <el-col :span="8">
              <el-form-item label="流程KEY" prop="flowKey" :title="ruleForm.flowKey">
                <el-input
                    :disabled="disabled" clearable
                    placeholder="请输入"
                    v-model="ruleForm.flowKey">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="流程名称" prop="flowName" :title="ruleForm.flowName">
                <el-input
                    :disabled="disabled" clearable
                    placeholder="请输入"
                    v-model="ruleForm.flowName">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="分类" prop="category">
                <el-input
                    :disabled="disabled" clearable placeholder="请输入"
                    v-model="ruleForm.category">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <div class="bpmn-container">
        <BpmnDesigner ref="bpmnDesignerRef" :disabled="disabled" @saveModel="saveModel" @deployModel="deployModel"/>
      </div>
    </div>
    <div slot="footer">
      <el-button size="small" type="primary" @click="handleSave">保存</el-button>
    </div>
  </proxy-dialog>
</template>

<script>
import api from '@/api/flowable/definition/index';
import { mapGetters } from 'vuex';
import { PUBLICKEY } from '@/RSA';
import proxyDialog from '@/components/proxyDialog';
import BpmnDesigner from '../comp/BpmnDesigner';
// import proxySelect from '@/components/proxySelect/index.vue';

export default {
  name: 'add-edit',
  components: {
    proxyDialog,
    BpmnDesigner
  },
  data () {
    return {
      encryptionKey: PUBLICKEY,
      type: 'add',
      title: '新增',
      ruleForm: {
        isAdmin: ''
      },
      rules: {
        flowKey: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        flowName: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        category: [
          { required: true, message: '请输入', trigger: 'blur' }
        ]
      },
      typeOptions: [],
      userStatusList: [],
      roleList: [],
      disabled: false,
      isShowDialog: false
    };
  },
  props: {},
  watch: {},
  computed: {
    ...mapGetters([
      'personalMsg',
      'publicKey'
    ])
  },
  mounted () {
  },
  methods: {
    /**
     * @Description 获取信息
     * @author qianyinggenian
     * @date 2023/10/10
     */
    async getInfo (params) {
      const { type, id } = params;
      this.isShowDialog = true;
      this.type = type;
      const titleObj = {
        add: '新增',
        editDraft: '编辑',
        showDraft: '查看'
      };
      this.title = titleObj[type];
      if (type === 'add') {
        this.$nextTick(() => {
          this.$refs.bpmnDesignerRef.initData(this.ruleForm);
        });
        return;
      }
      this.disabled = type === 'showDraft';

      const result = await api[type]({ id });
      const { code, data, msg } = result;
      if (code === this.$constants.code.OK) {
        this.ruleForm = data || {};
        console.log('this.ruleForm', this.ruleForm);
        this.$nextTick(() => {
          this.$refs.bpmnDesignerRef.initData(this.ruleForm);
        });
      } else {
        this.$message.error(msg);
      }
    },
    /**
     * @Description 关闭弹窗
     * @author qianyinggenian
     * @date 2023/10/10
     */
    handleClose () {
      this.isShowDialog = false;
      this.$emit('close');
    },
    saveModel (modelParams) {
      try {
        this.$refs.ruleForm.validate(async (valid) => {
          if (valid) {
            const params = {
              ...this.ruleForm,
              ...modelParams
            };
            const result = await api.saveDraft(params);
            const { code, message, data } = result;
            if (code === this.$constants.code.OK) {
              this.ruleForm = data || {};
              this.$message.success(message);
              this.$emit('close', true);
            } else {
              this.$message.error(message);
            }
          }
        });
      } catch (e) {
        console.log(e);
      }
    },
    handleSave () {
      this.$nextTick(() => {
        this.$refs.bpmnDesignerRef.saveModel();
      });
    },
    async deployModel (modelParams) {
      if (!this.ruleForm.id) {
        this.$message.error('请先保存流程');
      } else {
        const params = {
          id: this.ruleForm.id
        };
        const result = await api.deployDraft(params);
        const { code, message } = result;
        if (code === this.$constants.code.OK) {
          this.$message.success(message);
          this.$emit('close', true);
        } else {
          this.$message.error(message);
        }
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.def-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  .bpmn-container {
    flex: 1 1 0%;
    height: 0;
    background: white;
  }
}
</style>
