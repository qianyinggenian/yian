import userApi from '@/api/user';
import permissionApi from '@/api/permission';
import router from '@/router';

export default {
  namespaced: true,
  state: {
    // routers: JSON.parse(sessionStorage.getItem('routers')) || []
    routers: []
  },
  mutations: {
    SET_ROUTERS: (state, params) => {
      state.routers = params;
      router.addRoutes(params);
      router.options.routes = params;
    }
  },
  actions: {
    /**
     * @Description 获取相关信息
     * @author qianyinggenian
     * @date 2023/10/12 0012
     */
    async getUserInfo ({ commit }, account) {
      console.log('userApi', userApi);
      const data = await userApi.getUserInfo({ account });
      console.log('获取到了', data);
      if (data.code === this.$constants.code.OK) {
        const result = await permissionApi.permissionInfo({
          indexName: 'id',
          indexValue: data.data.permission.permission || []
        });
        console.log('获取到了', result);
      }
    }
  }
};
