import axios from 'axios';
import { getToken, getRefreshToken, setToken, setRefreshToken, yiAnToken } from '@/common/Cookie';
import constants from '@/common/constants';
import store from '@/store';

// 请求等待队列
let refreshSubscribers = [];

// 【注意】这里是你的后端接口地址，不是 MinIO 地址！！
// const baseURL = 'http://localhost:9000/api';
const developMentUrl = 'http://localhost:9000/api';
const baseURL = process.env.NODE_ENV === 'development' ? developMentUrl : process.env.VUE_APP_BASE_URL;
const service = axios.create({
  baseURL: baseURL,
  timeout: 40000
});

// 加入刷新队列
function subscribeTokenRefresh (cb) {
  refreshSubscribers.push(cb);
}

// 刷新完成，重发所有请求
function onRefreshed (newToken) {
  refreshSubscribers.forEach(cb => cb(newToken));
  refreshSubscribers = [];
}

// 刷新 token 专用请求
const refreshTokenRequest = (refreshToken) => {
  return axios.post(`${baseURL}/auth/refresh`, { refreshToken });
};

// ==================== 请求拦截器 ====================
service.interceptors.request.use(config => {
  const url = config.url.split('?')[0];

  // 白名单：不需要 token 的接口
  const whiteList = constants.whiteRequestList;

  if (whiteList.includes(url)) {
    return config;
  }

  // 携带 token
  const token = getToken();
  if (token) {
    config.headers[yiAnToken] = `${yiAnToken} ${token}`;
    // config.headers.Authorization = `Bearer ${token}`;
  } else {
    redirectToLogin();
  }
  return config;
}, error => Promise.reject(error));

// ==================== 响应拦截器 ====================
service.interceptors.response.use(
  response => {
    // 如果是下载请求，返回完整 response，否则返回 data
    if (response.config.responseType && response.config.responseType.toLowerCase() === 'blob') {
      return response; // 👈 下载请求，返回完整响应
    }
    // 普通请求，保持原来逻辑
    return response.data;
  },
  async error => {
    const { config, response } = error;
    if (!config) return Promise.reject(error);

    const url = config.url.split('?')[0];
    const whiteList = constants.whiteRequestList;

    // 白名单直接报错，不处理 401
    if (whiteList.includes(url)) {
      return Promise.reject(error);
    }

    // 401 自动刷新 token
    if (response?.status === 401 && !config._retry) {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        redirectToLogin();
        return Promise.reject(error);
      }

      try {
        // 刷新锁，防止多次刷新
        if (!window.isRefreshing) {
          window.isRefreshing = true;

          const res = await refreshTokenRequest(refreshToken);
          const newToken = res.data.token;
          const newRefreshToken = res.data.refreshToken;

          setToken(newToken);
          setRefreshToken(newRefreshToken);

          localStorage.setItem('TOKEN', newToken);
          // 重发所有请求
          onRefreshed(newToken);

          // 重发当前请求
          config._retry = true;
          config.headers[yiAnToken] = `${yiAnToken} ${newToken}`;
          // config.headers.Authorization = `Bearer ${newToken}`;
          return service(config);
        } else {
          // 等待刷新完成
          return new Promise(resolve => {
            subscribeTokenRefresh(token => {
              config.headers[yiAnToken] = `${yiAnToken} ${token}`;
              // config.headers.Authorization = `Bearer ${token}`;
              resolve(service(config));
            });
          });
        }
      } catch (err) {
        redirectToLogin();
        return Promise.reject(err);
      } finally {
        window.isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// 跳转到登录
function redirectToLogin () {
  setToken('');
  setRefreshToken('');
  store.commit('user/LOGOUT');
  window.location.href = '/login';
}

export default service;
