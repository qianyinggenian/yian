import { get, postBody, postForm } from '@/common/js/httpMethods';

export default {
  getTree: (params) => postForm('/sys/familyTree/getTree', params),
  /**
   * @Description 新增
   * @author qianyinggenian
   * @date 2023/9/22
   */
  add: (params) => postForm('/sys/familyTree/add', params),
  /**
   * @Description 编辑
   * @author qianyinggenian
   * @date 2023/9/22
   */
  edit: (params) => get('/sys/familyTree/edit', params),
  /**
   * @Description 查看
   * @author qianyinggenian
   * @date 2023/9/22
   */
  show: (params) => get('/sys/familyTree/show', params),
  /**
   * @Description 列表
   * @author qianyinggenian
   * @date 2023/9/22
   */
  listJson: (params) => postForm('/sys/familyTree/listJson', params),
  /**
   * @Description 新增保存
   * @author qianyinggenian
   * @date 2023/9/22
   */
  save: (params) => postBody('/sys/familyTree/save', params),
  /**
   * @Description 删除
   * @author qianyinggenian
   * @date 2023/9/22
   */
  remove: (params) => postForm('/sys/familyTree/remove', params)
};
