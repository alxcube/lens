export default [
    {
        path: '/',
        name: 'home',
        component: () => import(/* webpackChunkName: 'home-view' */ '../views/HomeView'),
    },
    {
        path: '/playground',
        name: 'playground',
        component: () => import(/* webpackChunkName: 'playground-view' */ '../views/PlaygroundView'),
    },
];