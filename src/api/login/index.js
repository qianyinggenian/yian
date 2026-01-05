import { get, postBody } from '@/common/js/httpMethods';

export default {
  login: (params) => postBody('/auth/login', params),
  getPublicKey: (params) => get('/auth/getPublicKey', params),
  logout: (params) => postBody('/auth/logout', params)
};
