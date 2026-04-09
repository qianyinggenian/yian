
import Vue from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';
import 'babel-polyfill';
import ElementUI from 'element-ui';
import './components/index.js';
import '@/common/icons/index';
import 'element-ui/lib/theme-chalk/index.css';
import '@/css/element-variables.scss';
import './css/index.scss';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import axios from 'axios';
import '@/common/ztree/index';
import 'animate.css';
import * as echarts from 'echarts';
import 'echarts-gl';
import constants from '@/common/constants';
import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css';
dayjs.locale('zh-cn');

// 配置vue原型，(在任何组件中都可以正常使用 axios ）
Vue.prototype.http = axios;
Vue.config.productionTip = false;
Vue.prototype.$_store = store;
Vue.prototype.$constants = constants;
Vue.prototype.$echarts = echarts;
Vue.use(ElementUI);
// Vue.use(animate);
new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app');
