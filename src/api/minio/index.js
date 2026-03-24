import { postForm, get } from '@/common/js/httpMethods';

export default {
  uploadMinio: (params) => postForm('/minio/upload', params),
  uploadMinio2: (params, onUploadProgress) => postForm('/minio/upload', params, { onUploadProgress }),

  // 新增：批量上传
  uploadBatch: (params, onUploadProgress) => postForm('/minio/uploadBatch', params, { onUploadProgress }),

  getFilePreview: (params) => get('/minio/preview', params),
  deleteMinio: (params) => postForm('/minio/delete', params),
  listByAttachment: (params) => get('/minio/listByAttachment', params),
  uploadChunk: (params) => postForm('/minio/uploadChunk', params),
  mergeChunks: (params) => postForm('/minio/mergeChunks', params),
  downloadFileApi: (params) => get('/minio/download', params, {
    responseType: 'blob'
  })
};
