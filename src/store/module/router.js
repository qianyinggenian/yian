import userApi from '@/api/user';
import router from '@/router';
import constants from '@/common/constants';

export default {
  namespaced: true,
  state: {
    routers: [],
    menuList: []
  },
  mutations: {
    SET_ROUTERS: (state, params) => {
      state.routers = params;
      router.addRoutes(params);
      router.options.routes = params;
    },
    SET_MENU_LIST: (state, params) => {
      state.menuList = params;
    }
  },
  actions: {
    async getUserInfo ({ commit }, userId) {
      const data = await userApi.getUserInfo({ id: userId });
      if (data.code === constants.code.OK) {
        // 处理逻辑
      }
    }
  }
};
