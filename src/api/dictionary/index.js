import { get, postBody, postForm } from '@/common/js/httpMethods';

export default {
  listJson: (params) => postForm('/sys/dictionary/listJson', params),
  getTree: (params) => postForm('/sys/dictionary/getTree', params),
  add: (params) => postForm('/sys/dictionary/add', params),
  edit: (params) => get('/sys/dictionary/edit', params),
  save: (params) => postBody('/sys/dictionary/save', params),
  addNode: (params) => postForm('/sys/dictionary/addNode', params),
  editNode: (params) => get('/sys/dictionary/editNode', params),
  saveNode: (params) => postBody('/sys/dictionary/saveNode', params),
  remove: (params) => postForm('/sys/dictionary/remove', params),
  removeNode: (params) => get('/sys/dictionary/removeNode', params)
};
