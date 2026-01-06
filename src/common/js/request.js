import axios from 'axios';
import { getToken, getRefreshToken, setToken, setRefreshToken, yiAnToken } from '@/common/Cookie';
import constants from '@/common/constants';
import store from '@/store';

// 使用一个队列保存需要重发的请求
let refreshSubscribers = [];

const baseURL = 'http://localhost:9000/api';

const service = axios.create({
  baseURL,
  timeout: 40000
});

// 添加请求到队列
function subscribeTokenRefresh (cb) {
  refreshSubscribers.push(cb);
}

// 执行所有挂起的请求
function onRefreshed (newToken) {
  refreshSubscribers.forEach(cb => cb(newToken));
  refreshSubscribers = [];
}

// 刷新 token 的专用请求（不走拦截器，避免循环）
const refreshTokenRequest = (refreshToken) => {
  return axios.post(`${baseURL}/auth/refresh`, {
    refreshToken
  });
};

// 请求拦截器
service.interceptors.request.use(config => {
  const url = config.url.split('?')[0];
  if (constants.whiteRequestList.includes(url)) {
    return config;
  }

  const token = getToken();
  if (token) {
    config.headers[yiAnToken] = `${yiAnToken} ${token}`;
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    // 无 token 且非白名单 → 跳转登录
    redirectToLogin();
  }
  return config;
}, error => Promise.reject(error));

// 响应拦截器
service.interceptors.response.use(
  response => {
    // 可根据后端规范判断业务成功，例如：
    // if (response.data.code !== 200) { ... }
    return response.data;
  },
  async error => {
    const { config, response } = error;

    if (response?.status === 401 && !config._retry) {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        if (!window.isRefreshing) {
          window.isRefreshing = true;
          try {
            const res = await refreshTokenRequest(refreshToken);
            const newToken = res.data.token;
            const newRefreshToken = res.data.refreshToken;

            setToken(newToken);
            setRefreshToken(newRefreshToken);

            // 重放所有挂起的请求
            onRefreshed(newToken);
            // 重放当前失败的请求
            config._retry = true;
            config.headers[yiAnToken] = `${yiAnToken} ${newToken}`;
            return service(config);
          } catch (refreshError) {
            // 刷新失败，清除登录状态
            redirectToLogin();
            return Promise.reject(refreshError);
          } finally {
            window.isRefreshing = false;
          }
        } else {
          // 正在刷新中，将请求加入队列
          return new Promise(resolve => {
            subscribeTokenRefresh(token => {
              config.headers[yiAnToken] = `${yiAnToken} ${token}`;
              resolve(service(config));
            });
          });
        }
      } else {
        redirectToLogin();
      }
    }

    return Promise.reject(error);
  }
);

function redirectToLogin () {
  // store.commit('navbar/SET_CLOSE_ALL_TABS');
  // sessionStorage.clear();
  // // 清除 token
  // setToken('');
  // setRefreshToken('');
  // window.location.href = '/'; // 更推荐用 router.push('/')
}

export default service;
