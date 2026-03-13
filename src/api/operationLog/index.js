import { postForm } from '@/common/js/httpMethods';

export default {
  /**
   * @Description 列表
   * @author qianyinggenian
   * @date 2023/9/22
   */
  listJson: (params) => postForm('/sys/operLog/listJson', params)
};
