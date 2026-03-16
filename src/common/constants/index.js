const constants = {
  whiteRequestList: [ // 请求
    '/login',
    '/auth/login',
    '/auth/getPublicKey',
    '/minio/upload',
    '/minio/preview',
    '/minio/download',
    '/minio/delete'
  ],
  code: {
    OK: 200,
    FAIL: 500
  }
};
export default constants;
