const path = require('path');
const VueLoaderPlugin = require('vue-loader/lib/plugin');
const VuetifyLoaderPlugin = require('vuetify-loader/lib/plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const FaviconsWebpackPlugin = require('favicons-webpack-plugin')

module.exports = env => {
  return {
    entry: {
      app: './src/js/app.js'
    },
    output: {
      filename: 'js/[name].js',
      path: path.resolve(__dirname, '..', 'gh-pages'),
      chunkFilename: 'js/chunks/[name].js?[chunkhash]',
      publicPath: ''
    },
    mode: env.production ? 'production' : 'development',
    devtool: env.production ? 'source-map' : 'cheap-source-map',
    devServer: {
      contentBase: path.join(__dirname, '..', 'gh-pages'),
      compress: true,
      port: 9090
    },
    resolve: {
      extensions: ['.wasm', '.mjs', '.js', '.vue', '.json'],
      alias: {
        '@alxcube/lens': path.resolve(__dirname, '..', 'dist/lens.min.js')
      }
    },
    module: {
      rules: [
        {
          test: /\.vue$/,
          loader: 'vue-loader',
          options: {
            loaders: {
              js: 'babel-loader'
            }
          }
        },
        {
          test: /\.s(c|a)ss$/,
          use: [
            'vue-style-loader',
            'css-loader',
            {
              loader: 'sass-loader',
              // Requires sass-loader@^8.0.0
              options: {
                implementation: require('sass'),
                sassOptions: {
                  fiber: require('fibers')
                },
              },
            },
          ],
        },
        {
          test: /\.css$/,
          use: [
            'style-loader',
            'css-loader'
          ]
        },
        {
          test: /(\.(woff2?|ttf|eot|otf)$|font.*\.svg$)/,
          use: [
            {
              loader: "file-loader",
              options: {
                name: '[name].[ext]?[hash]',
                outputPath: 'fonts/'
              }
            }
          ]
        },
        {
          test: /(\.(png|jpe?g|gif|webp)$|^((?!font).)*\.svg$)/,
          loader: 'file-loader',
          options: {
            outputPath: 'img/',
            name: '[name].[ext]?[hash]'
          },
        },
        {
          test: /\.m?js$/,
          exclude: /(node_modules(?!.(vuetify))|lens)/,
          use: {
            loader: 'babel-loader'
          }
        }
      ]
    },
    plugins: [
      new VueLoaderPlugin(),
      new VuetifyLoaderPlugin(),
      new CleanWebpackPlugin({
        cleanOnceBeforeBuildPatterns: ['**/*', '!docs/**', '!.git', '!.nojekyll']
      }),
      new HtmlWebpackPlugin({
        title: 'Lens',
        inject: true,
        template: './src/index.ejs',
        meta: {
          viewport: 'width=device-width, initial-scale=1'
        }
      }),
      new FaviconsWebpackPlugin({
        logo: './src/img/lens-logo.png',
        prefix: '',
        publicPath: '.',
        outputPath: '.',
        favicons: {
          icons: {
            android: false,              // Create Android homescreen icon. `boolean` or `{ offset, background, mask, overlayGlow, overlayShadow }`
            appleIcon: false,            // Create Apple touch icons. `boolean` or `{ offset, background, mask, overlayGlow, overlayShadow }`
            appleStartup: false,         // Create Apple startup images. `boolean` or `{ offset, background, mask, overlayGlow, overlayShadow }`
            coast: false,                // Create Opera Coast icon. `boolean` or `{ offset, background, mask, overlayGlow, overlayShadow }`
            favicons: true,             // Create regular favicons. `boolean` or `{ offset, background, mask, overlayGlow, overlayShadow }`
            firefox: false,              // Create Firefox OS icons. `boolean` or `{ offset, background, mask, overlayGlow, overlayShadow }`
            windows: false,              // Create Windows 8 tile icons. `boolean` or `{ offset, background, mask, overlayGlow, overlayShadow }`
            yandex: false                // Create Yandex browser icon. `boolean` or `{ offset, background, mask, overlayGlow, overlayShadow }`
          }
        }
      })
    ],

    optimization: {
      splitChunks: {
        cacheGroups: {
          commons: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all'
          }
        }
      }
    }
  }
};