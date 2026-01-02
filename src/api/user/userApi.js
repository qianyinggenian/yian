
import { get } from '@/common/js/httpMethods';

export default {
  getInfo: (params) => get('/sys/detail', params),
  getInfo2: (params) => get('/test/detail', params)
};
