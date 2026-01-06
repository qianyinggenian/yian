import { postBody, postForm } from '@/common/js/httpMethods';

export default {
  listJson: (params) => postForm('/sys/dictionary/listJson', params),
  getTree: (params) => postForm('/sys/dictionary/getTree', params),
  addNode: (params) => postForm('/sys/dictionary/addNode', params),
  editNode: (params) => postForm('/sys/dictionary/editNode', params),
  saveNode: (params) => postBody('/sys/dictionary/saveNode', params)
};
