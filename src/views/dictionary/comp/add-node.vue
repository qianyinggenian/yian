<template>
  <proxy-dialog
      ref="dialog"
      :visible.sync="isShowDialog"
      @close="handleClose"
      :is-show-footer="type !== 'show'"
  >
    <div class="dialog-form">
      <el-form
          :model="ruleForm"
          :rules="rules"
          ref="ruleForm"
          size="small"
          label-width="auto">
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="11">
            <el-form-item label="名称" prop="name" :title="ruleForm.name">
              <el-input
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.name">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="编码" prop="code" :title="ruleForm.value">
              <el-input
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.code">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="11">
            <el-form-item label="类型" prop="type">
              <proxySelect
                  :disabled="disabled"
                  key-label="displayName"
                  key-value="displayValue"
                  v-model="ruleForm.type"
                  :options="typeOptions"
                  clearable>
              </proxySelect>
            </el-form-item>
          </el-col>

          <el-col :span="11">

          </el-col>
        </el-row>
      </el-form>
    </div>
    <div slot="footer">
      <el-button size="small" type="primary" @click="handleSave">保存</el-button>
    </div>
  </proxy-dialog>
</template>

<script>
import api from '@/api/dictionary';
import proxyDialog from '@/components/proxyDialog';
import proxySelect from '@/components/proxySelect/index.vue';

export default {
  name: 'add-edit',
  components: {
    proxyDialog,
    proxySelect
  },
  data () {
    return {
      type: 'add',
      ruleForm: {
      },
      rules: {
        name: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        code: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        type: [
          { required: true, message: '请选择', trigger: 'change' }
        ]
      },
      typeOptions: [
        { displayName: '目录', displayValue: '0' },
        { displayName: '内容', displayValue: '1' }
      ],
      disabled: false,
      isShowDialog: false,
      treeNode: {}
    };
  },
  props: {},
  watch: {},
  computed: {},
  mounted () {
  },
  methods: {
    /**
     * @Description 获取信息
     * @author qianyinggenian
     * @date 2023/10/10
     */
    async getInfo (params) {
      const { type, treeNode } = params;
      this.treeNode = treeNode;
      this.isShowDialog = true;
      this.type = type;
      this.disabled = type === 'show';
      const result = await api[type === 'add' ? 'addNode' : 'editNode']({ id: treeNode.id });
      const { code, data, msg } = result;
      if (code === this.$constants.code.OK) {
        this.ruleForm = data.entity || {};
      } else {
        this.$message.error(msg);
      }
    },
    /**
     * @Description 关闭弹窗
     * @author qianyinggenian
     * @date 2023/10/10
     */
    handleClose (flag = false) {
      this.isShowDialog = false;
      this.$emit('close', flag);
    },
    /**
     * @Description 保存
     * @author qianyinggenian
     * @date 2023/9/22
     */
    handleSave () {
      try {
        this.$refs.ruleForm.validate(async (valid) => {
          if (valid) {
            let params = {};
            if (this.type === 'add') {
              const parentIds = this.treeNode.parentIds ? `${this.treeNode.parentIds},${this.treeNode.id}` : this.treeNode.id;
              params = {
                ...this.ruleForm,
                parentIds,
                parentId: this.treeNode.id,
                isNode: '1'
              };
            } else {
              params = { ...this.ruleForm, isNode: '1' };
            }
            const result = await api.saveNode(params);
            const { code, message: msg } = result;
            if (code === this.$constants.code.OK) {
              this.$message.success(msg);
              this.isShowDialog = false;
              this.$emit('close', true, params);
            } else {
              this.$message.error(msg);
            }
          }
        });
      } catch (e) {
        console.log(e);
      }
    }
  }
};
</script>

<style lang="scss" scoped>

</style>
