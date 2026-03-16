import { postForm, get, del } from '@/common/js/httpMethods';

// 上传文件
export function uploadMinio (file) {
  return postForm('/minio/upload', { file });
}

// 获取预览地址
export function getFilePreview (fileName) {
  return get('/minio/preview', { fileName });
}

// 删除文件
export function deleteMinio (fileName) {
  return del('/minio/delete', { fileName });
}
