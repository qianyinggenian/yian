import { get, postBody, postForm } from '@/common/js/httpMethods';

export default {
  /**
   * @Description 详情
   * @author qianyinggenian
   * @date 2023/9/22
   */
  menuDetail: (params) => postForm('/sys/menu/getTree', params),
  /**
   * @Description 详情
   * @author qianyinggenian
   * @date 2023/9/22
   */
  menuShow: (params) => get('/sys/menu/show', params),
  /**
   * @Description 新增
   * @author qianyinggenian
   * @date 2023/9/22
   */
  menuAdd: (params) => get('/sys/menu/add', params),
  /**
   * @Description 编辑
   * @author qianyinggenian
   * @date 2023/9/22
   */
  menuEdit: (params) => get('/sys/menu/edit', params),
  /**
   * @Description 新增保存
   * @author qianyinggenian
   * @date 2023/9/22
   */
  menuSave: (params) => postBody('/sys/menu/save', params),
  /**
   * @Description 获取导航树信息
   * @author qianyinggenian
   * @date 2023/9/22
   */
  menuTree: (params) => postForm('/sys/menu/getTree', params),
  /**
   * @Description 删除
   * @author qianyinggenian
   * @date 2023/9/22
   */
  menuRemove: (params) => postForm('/sys/menu/remove', params),
  /**
   * @Description 唯一性校验
   * @author qianyinggenian
   * @date 2023/9/22
   */
  menuUniqueness: (params) => postForm('/sys/menu/uniqueness', params),
  /**
   * @Description 获取当前用户导航信息
   * @author wangkangzhang
   * @date 2026/3/6
   */
  menuList: (params) => postForm('/sys/menu/common/menuList', params)
};
