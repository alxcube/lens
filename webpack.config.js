const path = require('path');

const webpack = require('webpack');

const packageInfo = require('./package.json');

const libraryName = 'lens';


module.exports  = env => {
    const production = env && env.production;
    const minify    = env && env.minify;

    const config    = {
        context: path.resolve(__dirname),
        entry: `./src/index.ts`,
        mode: production ? 'production' : 'development',
        devtool: production ? 'source-map' : 'inline-source-map',
        output: {
            library: {
                name: libraryName,
                type: 'umd',
            },
            filename: libraryName + (minify ? '.min' : '') + '.js',
            path: path.resolve(__dirname, 'dist'),
            globalObject: 'typeof window !== "undefined" ? window : this'
        },
        resolve: {
            extensions: [".ts", ".tsx", ".js"]
        },
        optimization: {
            minimize: !!minify
        },
        module: {
            rules: [
                {
                    test: /\.ts$/,
                    exclude: /(node_modules|bower_components)/,
                    use: [
                        {
                            loader: 'babel-loader',
                            // options: {
                            //     presets: [
                            //         [
                            //             '@babel/env',
                            //             {
                            //                 debug: false,
                            //                 targets: {
                            //                     'ie': '9'
                            //                 },
                            //                 useBuiltIns: false
                            //             }
                            //         ]
                            //     ]
                            // }
                        }
                    ]
                }
            ]
        },
        plugins: [
            new webpack.BannerPlugin({
                banner: `${packageInfo.name} ${packageInfo.version}\n© 2020-${new Date().getFullYear()} ${packageInfo.author}\nLicense: ${packageInfo.license}`
            })
        ]
    };

    return config;
};