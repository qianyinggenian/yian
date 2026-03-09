import { postBody, postForm } from '@/common/js/httpMethods';

export default {

  /**
   * @Description 获取资源树
   * @author qianyinggenian
   * @date 2023/9/22
   */
  permissionDetail: (params) => postForm('/sys/permission/detail', params),

  /**
   * @Description 获取资源树
   * @author qianyinggenian
   * @date 2023/9/22
   */
  permissionGetTree: (params) => postForm('/sys/permission/getTree', params),
  /**
   * @Description 获取角色列表
   * @author qianyinggenian
   * @date 2023/9/22
   */
  permissionRoleList: (params) => postForm('/sys/permission/getRoleList', params),
  /**
   * @Description 保存
   * @author qianyinggenian
   * @date 2023/9/22
   */
  permissionSave: (params) => postBody('/sys/permission/save', params)
};
