import { postBody, get, del, put, postForm } from '@/common/js/httpMethods';

// 前缀
const BASE = '/sys/flowable/definition';

// 流程定义 API
export default {
  // 1. 新增（保存并部署流程：前端画图 → 传XML → 后端保存）
  deploy (data) {
    return postBody(`${BASE}/deploy`, data);
  },
  // 保存草稿
  saveDraft (data) {
    return postBody(`${BASE}/draft/save`, data);
  },

  // 部署草稿
  deployDraft (data) {
    return postForm(`${BASE}/draft/deploy`, data);
  },

  // 编辑草稿
  editDraft (data) {
    return postForm(`${BASE}/draft/edit`, data);
  },

  // 查看草稿
  showDraft (data) {
    return postForm(`${BASE}/draft/show`, data);
  },

  // 草稿列表
  draftList (data) {
    return postForm(`${BASE}/draft/list`, data);
  },
  // 2. 分页查询流程定义列表
  listJson (params) {
    return postForm(`${BASE}/listJson`, params);
  },

  // 3. 根据流程定义ID获取详情（含XML）
  getById (processDefinitionId) {
    return get(`${BASE}/detail/${processDefinitionId}`);
  },

  // 4. 获取流程XML（用于编辑器回显编辑）
  getXml (processDefinitionId) {
    return get(`${BASE}/xml/${processDefinitionId}`);
  },

  // 5. 更新流程定义（重新部署新版本）
  update (data) {
    return postBody(`${BASE}/update`, data);
  },

  // 6. 删除流程定义（级联删除）
  delete (deploymentId) {
    return del(`${BASE}/${deploymentId}`);
  },

  // 7. 挂起流程
  suspend (processDefinitionId) {
    return put(`${BASE}/suspend/${processDefinitionId}`);
  },

  // 8. 激活流程
  activate (processDefinitionId) {
    return put(`${BASE}/activate/${processDefinitionId}`);
  }
};
