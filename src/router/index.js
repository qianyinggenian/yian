import Vue from 'vue';
import VueRouter from 'vue-router';
import login from '../views/login';
import layout from '../views/layout';
import errorView from '../views/404';
import home from '@/views/home/index.vue';
import { getToken, getRefreshToken } from '@/common/Cookie';
import constants from '@/common/constants';
import store from '@/store';
import menuApi from '@/api/menu';

Vue.use(VueRouter);
const routes = [
  {
    path: '/',
    name: 'login',
    component: login,
    meta: {
      title: '登录'
    }
  },
  {
    path: '*',
    name: '404',
    component: errorView,
    meta: {
      title: '未找到'
    }
  },
  {
    path: '/login',
    name: 'login',
    component: login,
    meta: {
      title: '登录'
    }
  }
];
const layoutMenu = [
  {
    path: '/layout',
    name: 'layout',
    component: layout,
    redirect: '/home',
    children: [
      {
        path: '/home',
        name: 'home',
        component: home,
        meta: {
          title: '首页'
        }
      }
    ]
  }
];
const router = new VueRouter({
  mode: 'history',
  routes
});
// ... 前面的 import 语句保持不变 ...

router.beforeEach(async (to, from, next) => {
  // 1. 白名单直接放行
  if (constants.whiteRequestList.includes(to.path)) {
    next();
    return;
  }

  const hasToken = getToken() !== undefined || getRefreshToken() !== undefined;

  if (hasToken) {
    if (store.state.router.routers.length === 0) {
      try {
        // 等待接口返回
        const res = await menuApi.menuList();
        const { data } = res || {};
        const { list = [] } = data || {};

        const menuList = setChildrenRoute(list);
        const configChildren = layoutMenu[0].children;
        layoutMenu[0].children = [...configChildren, ...menuList];

        // 添加路由
        store.commit('router/SET_ROUTERS', layoutMenu);
        store.commit('router/SET_MENU_LIST', list);

        // 【关键修改点】
        // 不要传对象，不要传 replace: true
        // 直接使用 to.fullPath 字符串进行重定向
        // 这会终止当前导航，并发起一个新的导航请求，此时新路由已生效
        next(to.fullPath);
        // return; // 确保后面不再执行
      } catch (error) {
        console.error('获取菜单失败:', error);
        sessionStorage.clear();
        if (store.state.navbar) {
          store.commit('navbar/SET_CLOSE_ALL_TABS', {});
        }
        next('/login');
      }
    } else {
      // 路由已存在，直接放行
      next();
    }
  } else {
    sessionStorage.clear();
    if (store.state.navbar) {
      store.commit('navbar/SET_CLOSE_ALL_TABS', {});
    }
    next('/login');
  }
});

// ... 后面的 setChildrenRoute 函数和 export 保持不变 ...
function setChildrenRoute (list = []) {
  const systemMenu = [];
  for (const key of list) {
    if (key.type === '0' && key.router) {
      systemMenu.push({
        path: key.router,
        name: key.name,
        component: () => import(`@/views${key.component}.vue`),
        meta: {
          title: key.name,
          id: key.id
        }
      });
    }
  }
  return systemMenu;
}
export default router;
