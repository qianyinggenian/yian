
import { get, postBody } from '@/common/js/httpMethods';

export default {
  getInfo: (params) => get('/test/detail', params),
  getInfo2: (params) => postBody('/auth/login', params)
};
