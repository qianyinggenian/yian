import { get, postBody, postForm } from '@/common/js/httpMethods';

export default {
  listJson: (params) => postForm('/sys/role/listJson', params),
  add: (params) => get('/sys/role/add', params),
  edit: (params) => get('/sys/role/edit', params),
  show: (params) => get('/sys/role/show', params),
  save: (params) => postBody('/sys/role/save', params),
  remove: (params) => get('/sys/role/remove', params)
};
