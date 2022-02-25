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
    {
        path: '/example-one-point-affine',
        name: 'examples.one-point-affine',
        component: () => import(/* webpackChunkName: 'example-one-point-affine' */ '../views/examples/affine/OnePointAffine')
    },
    {
        path: '/example-two-points-affine',
        name: 'examples.two-points-affine',
        component: () => import(/* webpackChunkName: 'example-two-points-affine' */ '../views/examples/affine/TwoPointsAffine')
    },
    {
        path: '/example-three-points-affine',
        name: 'examples.three-points-affine',
        component: () => import(/* webpackChunkName: 'example-three-points-affine' */ '../views/examples/affine/ThreePointsAffine')
    },
    {
        path: '/example-perspective-control',
        name: 'examples.perspective-control',
        component: () => import(/* webpackChunkName: 'example-perspective-control' */ '../views/examples/perspective/PerspectiveControl')
    },
    {
        path: '/example-drawing-3d-box',
        name: 'examples.drawing-3d-box',
        component: () => import(/* webpackChunkName: 'example-drawing-3d-box' */ '../views/examples/perspective/Drawing3dBox')
    },
    {
        path: '/example-drawing-radiation-sign',
        name: 'examples.drawing-radiation-sign',
        component: () => import(/* webpackChunkName: 'example-drawing-radiation-sign' */ '../views/examples/arc/DrawingRadiationSign')
    },
    {
        path: '/example-arc-text',
        name: 'examples.arc-text',
        component: () => import(/* webpackChunkName: 'example-arc-text' */ '../views/examples/arc/ArcText')
    },
    {
        path: '/example-drawing-3d-cube',
        name: 'examples.drawing-3d-cube',
        component: () => import(/* webpackChunkName: 'example-drawing-3d-cube */ '../views/examples/complex-drawing/Drawing3dCube')
    }
];