import { get, postBody, postForm } from '@/common/js/httpMethods';

export default {
  listJson: (params) => postForm('/sys/dictionary/listJson', params),
  getTree: (params) => postForm('/sys/dictionary/getTree', params),
  addNode: (params) => postForm('/sys/dictionary/addNode', params),
  edit: (params) => get('/sys/dictionary/edit', params),
  saveNode: (params) => postBody('/sys/dictionary/saveNode', params)
};
