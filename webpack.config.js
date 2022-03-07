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
            globalObject: 'typeof window !== "undefined" ? window : this',
            environment: {
                // The environment supports arrow functions ('() => { ... }').
                arrowFunction: false,
                // The environment supports const and let for variable declarations.
                const: false,
                // The environment supports destructuring ('{ a, b } = obj').
                destructuring: false,
                // The environment supports an async import() function to import EcmaScript modules.
                dynamicImport: false,
                // The environment supports 'for of' iteration ('for (const x of array) { ... }').
                forOf: false,
                // The environment supports ECMAScript Module syntax to import ECMAScript modules (import ... from '...').
                module: false,
                // The environment supports optional chaining ('obj?.a' or 'obj?.()').
                //optionalChaining: false,
                // The environment supports template literals.
                //templateLiteral: false,
            },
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
                            loader: 'babel-loader'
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