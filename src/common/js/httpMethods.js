// src/utils/http.js
import service from '@/common/js/request';

/**
 * GET 请求
 */
export function get (url, params = {}) {
  return service({
    method: 'get',
    url,
    params
  });
}

/**
 * POST JSON 请求
 */
export function postBody (url, data = {}) {
  return service({
    method: 'post',
    url,
    data
  });
}

/**
 * POST FormData 请求（支持对象自动转 FormData）
 */
export function postForm (url, data = {}) {
  let formData;
  if (data instanceof FormData) {
    formData = data;
  } else {
    formData = new FormData();
    for (const key in data) {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    }
  }

  return service({
    method: 'post',
    url,
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

/**
 * PUT 请求
 */
export function put (url, data = {}) {
  return service({
    method: 'put',
    url,
    data
  });
}

/**
 * DELETE 请求（可带 body）
 */
export function del (url, data = {}) {
  return service({
    method: 'delete',
    url,
    data
  });
}

/**
 * PATCH 请求
 */
export function patch (url, data = {}) {
  return service({
    method: 'patch',
    url,
    data
  });
}
/**
 * 文件POST FormData 请求（支持进度）
 */
export function filePostForm (url, data = {}, config = {}) {
  let formData;
  if (data instanceof FormData) {
    formData = data;
  } else {
    formData = new FormData();
    for (const key in data) {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    }
  }

  return service({
    method: 'post',
    url,
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    ...config // 这里传入进度
  });
}
