import { postForm, get, filePostForm } from '@/common/js/httpMethods';

export default {
  uploadMinio: (params) => postForm('/minio/upload', params),
  uploadMinio2: (params, onUploadProgress) => filePostForm('/minio/upload', params, { onUploadProgress }),
  getFilePreview: (params) => get('/minio/preview', params),
  deleteMinio: (params) => postForm('/minio/delete', params),
  deleteMinioSoft: (params) => postForm('/minio/delete', { ...params, deleteType: '1' }),
  listByAttachment: (params) => get('/minio/listByAttachment', params),
  uploadChunk: (params) => postForm('/minio/uploadChunk', params),
  mergeChunks: (params) => postForm('/minio/mergeChunks', params),
  downloadFileApi: (params) => get('/minio/download', params, {
    responseType: 'blob'
  })

};
// // 普通上传
// export function uploadMinio (file) {
//   return postForm('/minio/upload', { file });
// }
//
// // 带进度上传
// export function uploadMinio2 (file, attachmentId, bucketName, onUploadProgress) {
//   const formData = new FormData();
//   formData.append('file', file);
//   if (attachmentId) formData.append('attachmentId', attachmentId);
//   if (bucketName) formData.append('bucketName', bucketName);
//
//   return filePostForm('/minio/upload', formData, {
//     onUploadProgress
//   });
// }
//
// // 预览
// export function getFilePreview (fileName) {
//   return get('/minio/preview', { fileName });
// }
//
// // 硬删除
// export function deleteMinio (fileName, bucketName) {
//   return del(`/minio/delete/${fileName}`, { bucketName });
// }
//
// // 软删除
// export function deleteMinioSoft (fileName, bucketName) {
//   return del(`/minio/delete/${fileName}`, {
//     bucketName,
//     deleteType: '1'
//   });
// }
//
// // 分片上传
// export function uploadChunk (file, fileId, chunkIndex, totalSize) {
//   const form = new FormData();
//   form.append('file', file);
//   form.append('fileId', fileId);
//   form.append('chunkIndex', chunkIndex);
//   form.append('totalSize', totalSize);
//   return postForm('/minio/uploadChunk', form);
// }
//
// // 合并分片
// export function mergeChunks (fileId, fileName, totalChunks) {
//   return postForm('/minio/mergeChunks', {
//     fileId,
//     fileName,
//     totalChunks
//   });
// }
//
// // 合并分片
// export function listByAttachment (fileId, fileName, totalChunks) {
//   return get('/minio/listByAttachment', {
//     fileId,
//     fileName,
//     totalChunks
//   });
// }
