const {CleanWebpackPlugin} = require('clean-webpack-plugin');

module.exports = {
    outputDir: '../gh-pages',
    transpileDependencies: [
        'vuetify'
    ],
    pages: {
        ...[
            'index',
            'playground',
            'examples/one-point-affine',
            'examples/two-points-affine',
            'examples/three-points-affine',
            'examples/perspective-control',
            'examples/drawing-3d-box',
            'examples/drawing-radiation-sign',
            'examples/arc-text',
            'examples/drawing-3d-cube',
        ].reduce((pages, outputPath) => {
            pages[outputPath] = {
                entry: './src/main.js'
            };
            return pages;
        }, {})
    },
    configureWebpack: config => {
        config.plugins.push(
            new CleanWebpackPlugin({
                dry: true,
                cleanOnceBeforeBuildPatterns: [
                    '**/*',
                    '!.git/**',
                    '!docs/**',
                    '!.nojekyll'
                ]
            })
        );
    }
}
