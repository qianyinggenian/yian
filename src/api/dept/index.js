import { postForm } from '@/common/js/httpMethods';

export default {
  listJson: (params) => postForm('/sys/dept/listJson', params)
};
