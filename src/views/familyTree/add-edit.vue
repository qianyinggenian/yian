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
            <el-form-item label="姓名" prop="name" :title="ruleForm.name">
              <el-input
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.name">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="联系电话" prop="phone" :title="ruleForm.phone">
              <el-input
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.phone">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="11">
            <el-form-item label="性别" prop="sex">
              <proxySelect
                  :disabled="disabled"
                  v-model="ruleForm.sex"
                  :options="sexList"
                  clearable>
              </proxySelect>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="婚姻状态" prop="maritalStatus">
              <proxySelect
                  :disabled="disabled"
                  v-model="ruleForm.maritalStatus"
                  :options="maritalStatusList"
                  clearable>
              </proxySelect>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="11">
            <el-form-item label="地址" prop="address" :title="ruleForm.address">
              <el-input
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.address">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="配偶姓名" prop="spouse" :title="ruleForm.spouse">
              <el-input
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.spouse">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="11">
            <el-form-item label="出生日期" prop="birthday" :title="ruleForm.birthday">
              <el-input
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.birthday">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="逝世日期" prop="deathday" :title="ruleForm.deathday">
              <el-input
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.deathday">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="space-around" :gutter="50">
          <el-col :span="23">
            <el-form-item label="备注" prop="memo" :title="ruleForm.memo">
              <el-input
                  type="textarea"
                  rows="3"
                  :maxlength="100"
                  :disabled="disabled" clearable
                  placeholder="请输入"
                  v-model="ruleForm.memo">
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

<script>
import api from '@/api/familyTree';
import { mapGetters } from 'vuex';
import JSEncrypt from 'jsencrypt/bin/jsencrypt';
import { PUBLICKEY } from '@/RSA';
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
      encryptionKey: PUBLICKEY,
      type: 'add',
      ruleForm: {
        isAdmin: ''
      },
      rules: {
        name: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        address: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        maritalStatus: [
          { required: true, message: '请选择', trigger: 'change' }
        ],
        sex: [
          { required: true, message: '请选择', trigger: 'change' }
        ]
      },
      typeOptions: [],
      maritalStatusList: [],
      sexList: [],
      disabled: false,
      isShowDialog: false,
      treeNode: {}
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
     * @Description 加密
     * @author qianyinggenian
     * @date 2022/4/28
     */
    encrypt (txt) {
      const encryptor = new JSEncrypt();
      encryptor.setPublicKey(this.encryptionKey); // 设置公钥
      return encryptor.encrypt(txt); // 对需要加密的数据进行加密
    },
    /**
     * @Description 获取信息
     * @author qianyinggenian
     * @date 2023/10/10
     */
    async getInfo (params) {
      const { type, id, treeNode } = params;
      this.treeNode = treeNode;
      this.isShowDialog = true;
      this.type = type;
      this.disabled = type === 'show';
      const result = await api[type]({ id });
      const { code, data, msg } = result;
      if (code === this.$constants.code.OK) {
        this.ruleForm = data.entity || {};
        this.sexList = data.sexList || [];
        this.maritalStatusList = data.maritalStatusList || [];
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
                parentId: this.treeNode.id
              };
            } else {
              params = { ...this.ruleForm };
            }
            const result = await api.save(params);
            const { code, message } = result;
            if (code === this.$constants.code.OK) {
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
    }
  }
};
</script>

<style lang="scss" scoped>

</style>
