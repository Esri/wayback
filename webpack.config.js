const path = require('path');
const package = require('./package.json');
const HtmlWebPackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');
// const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const ForkTsCheckerWebpackPlugin = require('fork-ts-checker-webpack-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const { DefinePlugin, SourceMapDevToolPlugin } = require('webpack');

const validateEnv = require('./webpack/validateEnvironmentVariables');
const loadEnvironmentVariables = require('./webpack/loadEnvironmentVariables');
const getGlobalConstants = require('./webpack/getGlobalConstants');

const { title, author, keywords, description, homepage } = package;

module.exports = (env, options) => {
    const devMode = options.mode === 'development' ? true : false;

    process.env.NODE_ENV = options.mode;

    /**
     * Load the environment variables from the specified environment file.
     * The environment file name should be specified using `--env envFileName=.env.development` or `--env envFileName=.env.production`.
     * If the environment file name is not specified, the default value will be `.env`.
     */
    const envFileName = env?.envFileName || '.env';
    const envConfig = loadEnvironmentVariables(envFileName);

    /**
     * Validate that all required environment variables are set for the specified application.
     */
    validateEnv(envConfig);

    /**
     * Get global constants to be defined in the webpack build process.
     * These constants are made available in the application code via webpack's DefinePlugin.
     */
    const globalConstants = getGlobalConstants(envConfig);

    return {
        devServer: {
            server: 'https',
            host: envConfig.WEBPACK_DEV_SERVER_HOSTNAME || 'localhost',
            allowedHosts: 'all',
        },
        entry: path.resolve(__dirname, './src/index.tsx'),
        output: {
            path: path.resolve(__dirname, './dist'),
            filename: '[name].[contenthash].js',
            chunkFilename: '[name].[contenthash].js',
            publicPath: '',
            assetModuleFilename: `[name][contenthash][ext][query]`,
            clean: true,
        },
        /**
         * Development: full source maps for every file.
         * Production: `devtool` is off, and `SourceMapDevToolPlugin` (see plugins below) generates
         * source maps only for the app's own code, skipping the large ArcGIS and vendor files.
         */
        devtool: devMode ? 'source-map' : false,
        resolve: {
            extensions: ['.js', '.jsx', '.json', '.ts', '.tsx'],
            alias: {
                '@components': path.resolve(__dirname, 'src/components/'),
                '@constants': path.resolve(__dirname, 'src/constants/'),
                '@contexts': path.resolve(__dirname, 'src/contexts/'),
                '@hooks': path.resolve(__dirname, 'src/hooks/'),
                '@services': path.resolve(__dirname, 'src/services/'),
                '@store': path.resolve(__dirname, 'src/store/'),
                '@styles': path.resolve(__dirname, 'src/style/'),
                '@typings': path.resolve(__dirname, 'src/types/'),
                '@utils': path.resolve(__dirname, 'src/utils/'),
            },
        },
        module: {
            rules: [
                {
                    test: /\.(ts|tsx)$/,
                    loader: 'babel-loader',
                },
                {
                    test: /\.html$/,
                    use: [
                        {
                            loader: 'html-loader',
                            options: {
                                minimize: true,
                            },
                        },
                    ],
                },
                {
                    test: /\.css$/i,
                    use: [
                        devMode ? 'style-loader' : MiniCssExtractPlugin.loader,
                        {
                            loader: 'css-loader',
                            options: {
                                sourceMap: true,
                            },
                        },
                        {
                            loader: 'postcss-loader',
                        },
                    ],
                },
                {
                    test: /\.(woff|woff2|ttf|eot)$/,
                    type: 'asset/resource',
                },
                {
                    test: /\.(png|jpg|gif|svg)$/,
                    type: 'asset/resource',
                },
            ],
        },
        plugins: [
            new ForkTsCheckerWebpackPlugin(),
            new DefinePlugin({
                ...globalConstants,
            }),
            // copy static files from public folder to build directory
            new CopyPlugin({
                patterns: [
                    {
                        from: 'public/**/*',
                        globOptions: {
                            ignore: ['**/index.html'],
                        },
                    },
                ],
            }),
            new HtmlWebPackPlugin({
                // inject: false,
                // hash: true,
                template: './public/index.html',
                filename: 'index.html',
                favicon: './public/esri-favicon-light-32.png',
                meta: {
                    title,
                    description,
                    author,
                    keywords: Array.isArray(keywords)
                        ? package.keywords.join(',')
                        : undefined,
                    'og:title': title,
                    'og:description': description,
                    'og:url': homepage,
                    'og:image': `${homepage}/public/screenshot.jpg`,
                    'last-modified': new Date().getTime().toString(),
                    'last-modified-readable': new Date().toLocaleString(),
                },
                minify: {
                    html5: true,
                    collapseWhitespace: true,
                    minifyCSS: true,
                    minifyJS: true,
                    minifyURLs: false,
                    removeComments: true,
                    removeEmptyAttributes: true,
                    removeOptionalTags: true,
                    removeRedundantAttributes: true,
                    removeScriptTypeAttributes: true,
                    removeStyleLinkTypeAttributese: true,
                    useShortDoctype: true,
                },
            }),
            new MiniCssExtractPlugin({
                // Options similar to the same options in webpackOptions.output
                // both options are optional
                filename: devMode ? '[name].css' : '[name].[contenthash].css',
                chunkFilename: devMode
                    ? '[name].css'
                    : '[name].[contenthash].css',
            }),
            /**
             * Production only: generate source maps for `main` (the app's own code) and `runtime`,
             * but not for `arcgis`, `vendors` or the lazy-loaded `@arcgis/core` chunks, whose maps
             * would add a lot of size to the build.
             *
             * `include` is matched against output file names, e.g. `main.40840e4ce5e14d15ccdd.js`.
             * The `.map` files are written next to the JS files, and browsers download them only
             * when DevTools is open.
             *
             * @see https://webpack.js.org/plugins/source-map-dev-tool-plugin/
             */
            !devMode &&
                new SourceMapDevToolPlugin({
                    filename: '[file].map',
                    include: /^(main|runtime)\..*\.js$/,
                }),
            // new CleanWebpackPlugin()
        ].filter(Boolean),
        optimization: {
            /**
             * Put the webpack runtime in its own small file (`runtime.[contenthash].js`).
             *
             * The runtime is the code that loads chunks, including the lazy `@arcgis/core` chunks,
             * and it contains a list of every chunk's hash. That list changes whenever any chunk
             * changes, so if the runtime stayed in `main`, `main` would get a new hash (and users
             * would download it again) even when the app code itself had not changed.
             *
             * @see https://webpack.js.org/configuration/optimization/#optimizationruntimechunk
             */
            runtimeChunk: 'single',
            minimizer: [
                new TerserPlugin({
                    extractComments: true,
                    terserOptions: {
                        compress: {
                            drop_console: true,
                        },
                    },
                }),
                new CssMinimizerPlugin(),
            ],
            /**
             * Move third-party code that is needed at startup out of `main` and into separate files,
             * so `main` holds only the app's own code.
             *
             * Third-party code changes only when dependencies are upgraded, so these files keep
             * the same hash across most deploys and returning users load them from their browser
             * cache. Only the small `main` file has to be downloaded again after an app code change.
             *
             * @see https://webpack.js.org/plugins/split-chunks-plugin/
             */
            splitChunks: {
                // Each cache group gathers the modules it matches into one output file.
                cacheGroups: {
                    // `@arcgis/core` and `@arcgis/map-components` -> `arcgis.[contenthash].js`
                    arcgis: {
                        // Modules whose path matches this regex go into this group.
                        test: /[\\/]node_modules[\\/]@arcgis[\\/]/,
                        // Fixed output file name, so all matching modules end up in one file.
                        name: 'arcgis',
                        /**
                         * Only take modules that are loaded at startup.
                         *
                         * IMPORTANT: do not change this to 'all' or 'async'. `@arcgis/core` loads many
                         * modules on demand (e.g. VideoLayer, 3D rendering, workers). With a fixed `name`,
                         * those would all be merged into this one file loaded at startup, making the
                         * initial download much bigger.
                         */
                        chunks: 'initial',
                        /**
                         * When a module matches more than one group, the higher priority wins.
                         * `@arcgis` modules also match `vendors` below, so this must be higher
                         * for them to end up here.
                         */
                        priority: 20,
                    },
                    // All other packages from node_modules (React, Calcite, i18next, Redux, date-fns, etc.)
                    // -> `vendors.[contenthash].js`
                    vendors: {
                        test: /[\\/]node_modules[\\/]/,
                        name: 'vendors',
                        // Startup code only, for the same reason as the `arcgis` group.
                        chunks: 'initial',
                        // Lower than `arcgis`, so this group gets only what `arcgis` did not take.
                        priority: 10,
                    },
                },
            },
        },
    };
};
