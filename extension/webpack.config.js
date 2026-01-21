const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = (env, argv) => {
  // Get target browser from environment variable (default: chrome)
  const browser = env.browser || 'chrome';
  const isFirefox = browser === 'firefox';

  console.log(`Building for: ${browser}`);

  return {
    entry: {
      background: './src/background/index.ts',
      content: './src/content/index.ts',
      panel: './src/panel/index.tsx',
    },
    output: {
      path: path.resolve(__dirname, `dist/${browser}`),
      filename: '[name].js',
      clean: true,
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: 'ts-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: [MiniCssExtractPlugin.loader, 'css-loader'],
        },
      ],
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js'],
    },
    plugins: [
      new MiniCssExtractPlugin({
        filename: '[name].css',
      }),
      new CopyPlugin({
        patterns: [
          {
            from: `manifests/${browser}/manifest.json`,
            to: 'manifest.json',
          },
          {
            from: 'public/icons',
            to: 'icons',
            noErrorOnMissing: true,
          },
        ],
      }),
      new HtmlWebpackPlugin({
        template: './src/panel/index.html',
        filename: 'panel.html',
        chunks: ['panel'],
      }),
    ],
    optimization: {
      splitChunks: false,
    },
    devtool: 'cheap-source-map',
  };
};
