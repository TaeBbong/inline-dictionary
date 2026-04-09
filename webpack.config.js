const path = require("path");
const CopyPlugin = require("copy-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = (env, argv) => ({
  entry: {
    content: "./src/content/index.ts",
    popup: "./src/popup/popup.ts",
    vocabulary: "./src/vocabulary/vocabulary.ts",
    background: "./src/background/service-worker.ts",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].js",
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, "css-loader"],
      },
    ],
  },
  resolve: {
    extensions: [".ts", ".js"],
  },
  plugins: [
    new MiniCssExtractPlugin({ filename: "[name].css" }),
    new CopyPlugin({
      patterns: [
        { from: "manifest.json", to: "manifest.json" },
        { from: "src/popup/popup.html", to: "popup.html" },
        { from: "src/vocabulary/vocabulary.html", to: "vocabulary.html" },
        { from: "icons", to: "icons", noErrorOnMissing: true },
      ],
    }),
  ],
  devtool: argv.mode === "development" ? "inline-source-map" : false,
});
