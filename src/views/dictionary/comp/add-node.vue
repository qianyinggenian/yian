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
        isAdmin: ''
      },
      rules: {
        name: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        account: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择', trigger: 'change' }
        ],
        isAdmin: [
          { required: true, message: '请选择', trigger: 'change' }
        ],
        type: [
          { required: true, message: '请选择', trigger: 'change' }
        ],
        email: [
          { required: true, message: '请输入邮箱地址', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }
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
      const result = await api[type === 'add' ? 'addNode' : 'edit']({ id: treeNode.id });
      const { code, data, msg } = result;
      if (code === 200) {
        this.ruleForm = data.entity || {};
        // this.typeOptions = data.dictionaryTypeList || [];
        const { confirmPassword, password } = this.ruleForm;
        this.ruleForm.password = password ? this.decrypt(password) : password;
        this.ruleForm.confirmPassword = confirmPassword ? this.decrypt(confirmPassword) : confirmPassword;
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
              params = {
                ...this.ruleForm,
                parentIds: `${this.treeNode.parentIds},${this.treeNode.id}`,
                parentId: this.treeNode.id
              };
            } else {
              params = { ...this.ruleForm };
            }
            const result = await api[this.type === 'add' ? 'saveNode' : 'userUpdate'](params);
            const { code, message: msg } = result;
            if (code === 200) {
              this.$message.success(msg);
              this.handleClose(true);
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
