import { get, postBody, postForm } from '@/common/js/httpMethods';

export default {
  listJson: (params) => postForm('/sys/dictionary/listJson', params),
  getTree: (params) => postForm('/sys/dictionary/getTree', params),
  getPublicKey: (params) => get('/auth/getPublicKey', params),
  logout: (params) => postBody('/auth/logout', params)
};
