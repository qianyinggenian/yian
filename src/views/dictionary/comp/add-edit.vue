<script>

import proxyDialog from '@/components/proxyDialog/index.vue';
import api from '@/api/dictionary';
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
        name: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        code: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        displayName: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        displayValue: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        effectiveFlag: [
          { required: true, message: '请选择', trigger: 'change' }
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
      const { type, id = '', treeNode = {} } = obj;
      console.log('id', id);
      this.type = type;
      if (this.type === 'add') {
        this.formData = {
          code: treeNode.code,
          name: treeNode.name,
          parentId: treeNode.id,
          parentIds: `${treeNode.parentIds},${treeNode.id}`,
          effectiveFlag: '1'
        };
        return;
      }
      const { data, code, message } = await api.edit({ id });
      if (code === this.$constants.code.OK) {
        this.formData = data.entity;
      } else {
        this.$message.error(message);
      }
    },
    handleSave () {
      try {
        this.$refs.ruleForm.validate(async (valid) => {
          if (valid) {
            const result = await api.save({
              ...this.formData, isNode: '0'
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
            <el-form-item label="名称" prop="name" :title="formData.name">
              <el-input
                  disabled
                  clearable
                  placeholder="请输入"
                  v-model="formData.name">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="编码" prop="code" :title="formData.code">
              <el-input
                  disabled
                  clearable
                  placeholder="请输入"
                  v-model="formData.code">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="11">
            <el-form-item label="显示值" prop="displayName" :title="formData.displayName">
              <el-input
                  :maxlength="50"
                  :disabled="disabled"
                  clearable
                  placeholder="请输入"
                  v-model="formData.displayName">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="隐藏值" prop="displayValue" :title="formData.displayValue">
              <el-input
                  :maxlength="50"
                  :disabled="disabled"
                  clearable
                  placeholder="请输入"
                  v-model="formData.displayValue">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="11">
            <el-form-item label="是否有效" prop="effectiveFlag">
              <proxySelect
                  :disabled="disabled"
                  key-label="label"
                  key-value="value"
                  v-model="formData.effectiveFlag"
                  :options="yesOrNo"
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

<style scoped lang="scss">

</style>
