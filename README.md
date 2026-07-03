<div align="center">
  <h1 align="center">HarmonyOS HDC 桌面工具</h1>
</div>

<div align="center">

鸿蒙 HDC 桌面应用（基于 [ECHO](https://github.com/liriliri/echo) 修改）。

![License][license-image]

</div>

[license-image]: https://img.shields.io/github/license/liriliri/echo?style=flat-square

基于 [ECHO](https://github.com/liriliri/echo) 修改，是一个用于简化对鸿蒙设备操作控制的桌面应用程序，可以看作是 HDC 的图形用户界面。

## 安装

```bash
# 克隆项目
git clone https://github.com/oldman0089/harmoneyOS.git
cd harmoneyOS

# 安装依赖
npm install --legacy-peer-deps

# 编译
npm run build:main
npm run build:renderer

# 启动
npm start
```

## 功能

* 应用管理
* 进程监控
* 布局查看（控件树）
* 交互终端
* 屏幕投屏（支持鼠标滚轮手势）
* WebView 调试

## 已修复的问题

* 布局控件树无法显示 — 修复 XML 属性转义和 `@xmldom/xmldom` 的 `children` 只读属性错误
* 投屏触摸坐标偏移 — 自动检测图片缩放比，正确映射触摸坐标
* HDC 中文输出乱码 — 使用 `iconv-lite` 自动识别 GBK/UTF-8 编码
* 布局页面加载卡死 — 添加 try-catch 错误处理
* 开发模式编译缓慢 — 新增 esbuild 快速编译脚本（main 18ms / preload 8ms）

## 打包发布

```bash
# 编译
npm run build:main
npm run build:renderer

# 打包 NSIS 安装包
$env:NODE_OPTIONS='--experimental-require-module'
node script\pack-win.cjs
```

## 原项目

* [ECHO](https://github.com/liriliri/echo)：原项目地址。
* [hdckit](https://github.com/liriliri/hdckit)：基于 Node.js 实现的鸿蒙 HDC 客户端。