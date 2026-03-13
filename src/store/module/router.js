import userApi from '@/api/user';
// import permissionApi from '@/api/permission';
import router from '@/router';
import constants from '@/common/constants';
export default {
  namespaced: true,
  state: {
    // routers: JSON.parse(sessionStorage.getItem('routers')) || []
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
    /**
     * @Description 获取相关信息
     * @author qianyinggenian
     * @date 2023/10/12 0012
     */
    async getUserInfo ({ commit }, userId) {
      const data = await userApi.getUserInfo({ id: userId });
      if (data.code === constants.code.OK) {
        // const result = await permissionApi.permissionInfo({
        //   indexName: 'id',
        //   indexValue: data.data.permission.permission || []
        // });
        // console.log('获取到了', result);
      }
    }
  }
};
