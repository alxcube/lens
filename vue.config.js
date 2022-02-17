const {CleanWebpackPlugin} = require('clean-webpack-plugin');

module.exports = {
    outputDir: '../gh-pages',
    transpileDependencies: [
        'vuetify'
    ],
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
