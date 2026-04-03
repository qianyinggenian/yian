import { download, postForm } from '@/common/js/httpMethods';

export default {
  /**
   * @Description 列表
   * @author qianyinggenian
   * @date 2023/9/22
   */
  listJson: (params) => postForm('/sys/operLog/listJson', params),
  /**
   * @Description 导出
   * @author qianyinggenian
   * @date 2023/9/22
   */
  exportExcel: (params) => download('/sys/operLog/exportExcel', params),
  /**
   * @Description 导出
   * @author qianyinggenian
   * @date 2023/9/22
   */
  exportPdf: (params) => download('/sys/operLog/exportPdf', params),
  /**
   * @Description 导出
   * @author qianyinggenian
   * @date 2023/9/22
   */
  templateExportExcel: (params) => download('/sys/operLog/templateExportExcel', params)
};
