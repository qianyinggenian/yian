
<script>

import proxyDialog from '@/components/proxyDialog/index.vue';
import api from '@/api/role';
import proxySelect from '@/components/proxySelect/index.vue';
import { yesOrNo } from '@/common/data/dictionaryData';
export default {
  name: 'index',
  components: { proxySelect, proxyDialog },
  data () {
    return {
      yesOrNo,
      isShowDialog: false,
      type: 'add',
      rules: {
        roleName: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        roleCode: [
          { required: true, message: '请输入', trigger: 'blur' }
        ]
      },
      disabled: false,
      formData: {}
    };
  },
  props: {},
  computed: {},
  created () {},
  mounted () {
  },
  methods: {
    handleClose (flag = false) {
      this.isShowDialog = false;
      this.$emit('close', flag);
    },
    async getFormData (obj) {
      this.isShowDialog = true;
      const { type, id = '' } = obj;
      console.log('id', id);
      this.type = type;
      const { data, code, message } = await api[type]({ id });
      if (code === this.$constants.code.OK) {
        this.formData = data;
      } else {
        this.$message.error(message);
      }
    },
    handleSave () {
      try {
        this.$refs.ruleForm.validate(async (valid) => {
          if (valid) {
            const result = await api.save({
              ...this.formData
            });
            const { code, message: msg } = result;
            if (code === this.$constants.code.OK) {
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

<template>
  <proxy-dialog
      ref="dialog"
      :visible.sync="isShowDialog"
      @close="handleClose"
      :is-show-footer="type !== 'show'"
  >
    <div class="dialog-form">
      <el-form
          :model="formData"
          :rules="rules"
          ref="ruleForm"
          size="small"
          label-width="auto">
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="11">
            <el-form-item label="名称" prop="roleName" :title="formData.roleName">
              <el-input
                  :disabled="disabled"
                  clearable
                  :maxlength="100"
                  placeholder="请输入"
                  v-model="formData.roleName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="编码" prop="roleCode" :title="formData.roleCode">
              <el-input
                  :maxlength="20"
                  :disabled="disabled"
                  clearable
                  placeholder="请输入"
                  v-model="formData.roleCode">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="23">
            <el-form-item label="角色描述" prop="roleDesc" :title="formData.roleDesc">
              <el-input
                  :maxlength="100"
                  :disabled="disabled"
                  clearable
                  type="textarea"
                  :rows="2"
                  placeholder="请输入"
                  v-model="formData.roleDesc">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div slot="footer">
      <el-button size="small" type="primary" @click="handleSave">保存</el-button>
    </div>
  </proxy-dialog>
</template>

<style scoped lang="scss">

</style>
