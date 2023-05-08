const {CleanWebpackPlugin} = require('clean-webpack-plugin');

const routes = require('./src/router/routeData');

module.exports = {
    publicPath: process.env.NODE_ENV === 'production' ? '/lens/' : '/',
    outputDir: '../gh-pages',
    transpileDependencies: [
        'vuetify'
    ],
    lintOnSave: false,
    pages: {
        ...routes.reduce((pages, route) => {
            let outputPath = route.path.substr(1);
            if (!outputPath.length) {
                outputPath = 'index';
            }
            pages[outputPath] = {
                entry: './src/main.js',
                title: `Lens - ${route.meta.title}`,
            };
            return pages;
        }, {}),
    },
    configureWebpack: config => {
        if (process.env.NODE_ENV === 'production') {
            config.plugins.push(
                new CleanWebpackPlugin({
                    cleanOnceBeforeBuildPatterns: [
                        '**/*',
                        '!.git/**',
                        '!docs/**',
                        '!.nojekyll'
                    ]
                })
            );
        }
        config.module.rules.push({
            test: /\.(js|vue)$/,
            loader: 'eslint-loader',
            enforce: 'pre',
            include: [/* путь к вашему файлу конфигурации */],
            options: {
                formatter: require('eslint').CLIEngine.getFormatter('stylish')
            }
        });
    }
};
