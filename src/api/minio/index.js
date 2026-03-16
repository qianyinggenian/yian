import { postForm, get, del, filePostForm } from '@/common/js/httpMethods';

// 普通上传
export function uploadMinio (file) {
  return postForm('/minio/upload', { file });
}

// 带进度上传
export function uploadMinio2 (file, attachmentId, bucketName, onUploadProgress) {
  const formData = new FormData();
  formData.append('file', file);
  if (attachmentId) formData.append('attachmentId', attachmentId);
  if (bucketName) formData.append('bucketName', bucketName);

  return filePostForm('/minio/upload', formData, {
    onUploadProgress
  });
}

// 预览
export function getFilePreview (fileName) {
  return get('/minio/preview', { fileName });
}

// 硬删除
export function deleteMinio (fileName, bucketName) {
  return del(`/minio/delete/${fileName}`, { bucketName });
}

// 软删除
export function deleteMinioSoft (fileName, bucketName) {
  return del(`/minio/delete/${fileName}`, {
    bucketName,
    deleteType: '1'
  });
}

// 分片上传
export function uploadChunk (file, fileId, chunkIndex, totalSize) {
  const form = new FormData();
  form.append('file', file);
  form.append('fileId', fileId);
  form.append('chunkIndex', chunkIndex);
  form.append('totalSize', totalSize);
  return postForm('/minio/uploadChunk', form);
}

// 合并分片
export function mergeChunks (fileId, fileName, totalChunks) {
  return postForm('/minio/mergeChunks', {
    fileId,
    fileName,
    totalChunks
  });
}
