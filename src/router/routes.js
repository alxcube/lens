import routeData from './routeData';

const components = {
    'home': () => import(/* webpackChunkName: 'home-view' */ '../views/HomeView'),
    'playground': () => import(/* webpackChunkName: 'playground-view' */ '../views/PlaygroundView'),
    'examples.one-point-affine': () => import(/* webpackChunkName: 'example-one-point-affine' */ '../views/examples/affine/OnePointAffine'),
    'examples.two-points-affine': () => import(/* webpackChunkName: 'example-two-points-affine' */ '../views/examples/affine/TwoPointsAffine'),
    'examples.three-points-affine': () => import(/* webpackChunkName: 'example-three-points-affine' */ '../views/examples/affine/ThreePointsAffine'),
    'examples.perspective-control': () => import(/* webpackChunkName: 'example-perspective-control' */ '../views/examples/perspective/PerspectiveControl'),
    'examples.drawing-3d-box': () => import(/* webpackChunkName: 'example-drawing-3d-box' */ '../views/examples/perspective/Drawing3dBox'),
    'examples.drawing-radiation-sign': () => import(/* webpackChunkName: 'example-drawing-radiation-sign' */ '../views/examples/arc/DrawingRadiationSign'),
    'examples.arc-text': () => import(/* webpackChunkName: 'example-arc-text' */ '../views/examples/arc/ArcText'),
    'examples.drawing-3d-cube': () => import(/* webpackChunkName: 'example-drawing-3d-cube' */ '../views/examples/complex-drawing/Drawing3dCube'),
    'tutorials.index': () => import(/* webpackChunkName: 'tutorials-index' */ '../views/tutorials/TutorialsIndex'),
    'tutorials.basic-usage': () => import(/* webpackChunkName: 'tutorials-basic-usage' */ '../views/tutorials/BasicUsage'),
    'tutorials.distortion.index': () => import(/* webpackChunkName: 'tutorials-distortion-index' */ '../views/tutorials/distortion/DistortionIndex'),
    'tutorials.distortion.affine': () => import(/* webpackChunkName: 'tutorials-distortion-affine' */ '../views/tutorials/distortion/AffineDistortion'),
    'tutorials.distortion.perspective': () => import(/* webpackChunkName: 'tutorials-distortion-perspective' */ '../views/tutorials/distortion/PerspectiveDistortion'),
    'tutorials.distortion.arc': () => import(/* webpackChunkName: 'tutorials-distortion-arc' */ '../views/tutorials/distortion/ArcDistortion'),
    'tutorials.basic-concepts.index': () => import(/* webpackChunkName: 'tutorials-basic-concepts-index' */ '../views/tutorials/basic-concepts/BasicConceptsIndex'),
    'tutorials.basic-concepts.image-adapter': () => import(/* webpackChunkName: 'tutorials-basic-concepts-image-adapter' */ '../views/tutorials/basic-concepts/ImageAdapter'),
    'tutorials.basic-concepts.reverse-pixel-mapping': () => import(/* webpackChunkName: 'tutorials-basic-concepts-reverse-pixel-mapping' */ '../views/tutorials/basic-concepts/ReversePixelMapping'),
    'tutorials.basic-concepts.pixel-color-lookup': () => import(/* webpackChunkName: 'tutorials-basic-concepts-pixel-color-lookup' */ '../views/tutorials/basic-concepts/PixelColorLookup'),
    'tutorials.basic-concepts.ewa-resampling-and-filters': () => import(/* webpackChunkName: 'tutorials-basic-concepts-ewa-resampling-and-filters' */ '../views/tutorials/basic-concepts/EwaResamplingAndFilters'),
    'tutorials.basic-concepts.virtual-pixels-and-matte': () => import(/* webpackChunkName: 'tutorials-basic-concepts-virtual-pixels-and-matte' */ '../views/tutorials/basic-concepts/VirtualPixelsAndMatte'),
    'tutorials.basic-concepts.virtual-viewport': () => import(/* webpackChunkName: 'tutorials-basic-concepts-virtual-viewport' */ '../views/tutorials/basic-concepts/VirtualViewport'),
}

const routes = routeData.map(route => {
    route.component = components[route.name];
    return route;
});

export default routes;