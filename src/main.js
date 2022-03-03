import Vue from 'vue';
import App from './App.vue';
import vuetify from './plugins/vuetify';
import router from "./router";
import PortalVue from 'portal-vue';
import store from "./store";
Vue.use(PortalVue);
Vue.config.productionTip = false;

Object.defineProperty(Vue.prototype, '$docsBaseUrl', {
  value: '/docs/v1.x'
});


new Vue({
  vuetify,
  router,
  store,
  render: h => h(App)
}).$mount('#app');
