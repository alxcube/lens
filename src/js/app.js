import Vue from 'vue';
import AppLayout from './components/app-layout.vue';
import vuetify from './plugins/vuetify';
import PortalVue from 'portal-vue';
import router from './plugins/router';

import 'core-js/features/promise';
import 'core-js/features/math/hypot';
import 'core-js/features/array/fill';

Vue.use(PortalVue);

Vue.component('app-layout', AppLayout);

const app = new Vue({
  el: '#app',
  render: h => h(AppLayout),
  vuetify,
  router
});