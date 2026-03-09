import { get, postBody, postForm } from '@/common/js/httpMethods';

export default {
  /**
   * @Description 新增
   * @author qianyinggenian
   * @date 2023/9/22
   */
  add: (params) => postForm('/sys/user/add', params),
  /**
   * @Description 编辑
   * @author qianyinggenian
   * @date 2023/9/22
   */
  edit: (params) => get('/sys/user/edit', params),
  /**
   * @Description 查看
   * @author qianyinggenian
   * @date 2023/9/22
   */
  show: (params) => get('/sys/user/show', params),
  /**
   * @Description 列表
   * @author qianyinggenian
   * @date 2023/9/22
   */
  listJson: (params) => postForm('/sys/user/listJson', params),
  /**
   * @Description 新增保存
   * @author qianyinggenian
   * @date 2023/9/22
   */
  userSave: (params) => postBody('/sys/user/save', params),
  /**
   * @Description 删除
   * @author qianyinggenian
   * @date 2023/9/22
   */
  remove: (params) => postForm('/sys/user/remove', params),
  /**
   * @Description 获取用户信息
   * @author qianyinggenian
   * @date 2023/9/22
   */
  getUserInfo: (params) => get('/sys/user/common/getUserInfo', params)
};
