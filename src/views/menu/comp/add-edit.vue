<template>
  <div class="form-container">
    <el-form
        :model="ruleForm"
        :rules="rules"
        ref="ruleForm"
        size="small"
        label-width="100px"
        class="demo-ruleForm">
      <el-row type="flex" justify="space-between">
        <el-col :span="12">
          <el-form-item label="类型" prop="type">
            <proxySelect
                :disabled="disabled"
                v-model="ruleForm.type"
                :options="typeList"
                clearable>
            </proxySelect>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="编码" prop="code">
            <el-input :disabled="disabled" clearable placeholder="请输入" v-model="ruleForm.code"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row type="flex" justify="space-between">
        <el-col :span="12">
          <el-form-item label="名称" prop="name">
            <el-input :disabled="disabled" clearable placeholder="请输入" v-model="ruleForm.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="权限" prop="permission">
            <el-input :disabled="disabled" clearable placeholder="请输入" v-model="ruleForm.permission"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row type="flex" justify="space-between">
        <el-col :span="12">
          <el-form-item label="路由" prop="router" :rules="ruleForm.type === '2'? rules.router: []">
            <el-input :disabled="disabled" clearable placeholder="请输入" v-model="ruleForm.router"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="组件路径" prop="component">
            <el-input :disabled="disabled" clearable placeholder="请输入" v-model="ruleForm.component"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row type="flex" justify="space-between">
        <el-col :span="12">
          <el-form-item label="外链" prop="externalLink" :rules="[]">
            <el-input :disabled="disabled" clearable placeholder="请输入" v-model="ruleForm.externalLink"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否有效" prop="effectiveFlag">
            <proxySelect
                :disabled="disabled"
                v-model="ruleForm.effectiveFlag"
                :options="effectiveFlagList"
                clearable>
            </proxySelect>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row type="flex" justify="space-between">
        <el-col :span="12">
          <el-form-item label="排序" prop="sort">
            <el-input :disabled="disabled" clearable placeholder="请输入" v-model="ruleForm.sort"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="备注" prop="memo">
            <el-input :disabled="disabled" clearable placeholder="请输入" v-model="ruleForm.memo"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div class="btns-box">
      <el-button size="small" type="primary" @click="handleSave">保存</el-button>
    </div>
  </div>
</template>

<script>
import api from '@/api/menu';
import proxySelect from '@/components/proxySelect/index.vue';

// import { instanceDB, getDataByKey } from '@/indexedDB';

export default {
  name: 'add-edit',
  components: { proxySelect },
  data () {
    return {
      ruleForm: {
        code: '',
        type: ''
      },
      disabled: false,
      checkList: [],
      rules: {
        code: [
          { required: true, message: '请输入', trigger: 'blur' },
          { validator: this.codeValidator, trigger: 'blur', transform: this.codeValidateTransform }
        ],
        name: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        router: [
          { required: true, message: '请输入', trigger: 'blur' }
        ],
        // permission: [
        //   { required: true, message: '请输入', trigger: 'blur' }
        // ],
        type: [
          { required: true, message: '请选择', trigger: 'change' }
        ]
      },
      treeNode: {},
      typeList: [],
      effectiveFlagList: [],
      options: [
        {
          value: 'btn',
          label: '按钮'
        },
        {
          value: 'menu',
          label: '菜单'
        }
      ]
    };
  },
  props: {},
  watch: {},
  computed: {},
  mounted () {
  },
  methods: {
    /**
     * @Description 切换类型触发
     * @author qianyinggenian
     * @date 2023/9/26
     */
    handleChangeType (type) {
      if (type === 'btn') {
        this.rules.code = [
          { required: true, message: '请输入', trigger: 'blur' }
        ];
      } else {
        this.rules.code = [
          { required: true, message: '请输入', trigger: 'blur' },
          { validator: this.codeValidator, trigger: 'blur', transform: this.codeValidateTransform }
        ];
      }
      this.$nextTick(() => {
        this.$refs.ruleForm.validateField('code');
      });
    },
    // 验证编码唯一性.
    codeValidateTransform (val) {
      return { code: val, id: this.ruleForm.id };
    },
    // 验证编码唯一性.
    codeValidator (rule, value, callback) {
      if (!value.code) {
        // eslint-disable-next-line standard/no-callback-literal
        callback();
      } else {
        // 新增的情况下value中的id为undefind
        const obj = {
          code: this.ruleForm.code,
          type: this.ruleForm.type,
          id: this.ruleForm.id
        };
        api.menuUniqueness(obj).then((result) => {
          const { data, code } = result;
          if (code === this.$constants.code.OK) {
            if (data.flag) {
              // eslint-disable-next-line standard/no-callback-literal
              callback();
            } else {
              // eslint-disable-next-line standard/no-callback-literal
              callback({ state: 'error', message: '该编码已存在' });
            }
          }
        });
      }
    },
    /**
     * @Description 获取信息
     * @author qianyinggenian
     * @date 2023/9/22
     */
    async getInfo ({ treeNode, disabled, type }) {
      this.treeNode = treeNode;
      this.disabled = disabled;
      this.type = type;
      const result = await api['menu' + type]({ id: treeNode.id });
      const { code, data, message } = result;
      if (code === this.$constants.code.OK) {
        const { entity, typeList = [], effectiveFlagList = [] } = data || {};
        this.ruleForm = entity;
        this.typeList = typeList || [];
        this.effectiveFlagList = effectiveFlagList || [];
        this.$nextTick(() => {
          this.$refs.ruleForm.clearValidate();
        });
      } else {
        this.$message.error(message);
      }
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
            if (this.type === 'Add') {
              params = {
                ...this.ruleForm,
                parentId: this.treeNode.id,
                parentIds: this.treeNode.parentIds ? `${this.treeNode.parentIds},${this.treeNode.id}` : this.treeNode.id
              };
            } else {
              params = {
                ...this.ruleForm,
                parentId: this.treeNode.parentId,
                parentIds: this.treeNode.parentIds
              };
            }
            const result = await api.menuSave(params);
            const { code, message } = result;
            if (code === this.$constants.code.OK) {
              this.$message.success(message);
              this.$emit('refresh', this.treeNode);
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

<style scoped>

</style>
