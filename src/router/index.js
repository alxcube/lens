import Vue from "vue";
import VueRouter from "vue-router";
import routes from "./routes";

Vue.use(VueRouter);

const router = new VueRouter({
    base: '/lens',
    mode: 'history',
    routes
});

router.beforeEach((to, from, next) => {
    if (to) {
        document.title = `Lens - ${to.meta.title}`;
    }
    next();
});

export default router;