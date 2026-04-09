
import { get, postBody, postForm } from '@/common/js/httpMethods';

export default {
  // 1. 保存流程模型（前端设计后调用）
  saveModel: (params) => postBody('/flow/model/save', params),

  // 2. 部署流程
  deployModel: (id) => postForm(`/flow/model/deploy/${id}`),

  // 3. 查询所有流程模型
  listModels: () => get('/flow/model/list'),

  // 4. 发起流程
  startProcess: (modelId, params) => postBody(`/flow/start/${modelId}`, params),

  // 5. 查询待办任务
  getTodoTasks: (assignee) => get(`/flow/task/todo/${assignee}`),

  // 6. 审批任务（通过/拒绝）
  completeTask: (taskId, approved) => postForm(`/flow/task/complete/${taskId}`, { approved })
};
