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

# 开发模式
npm run dev

# 生产构建
npm run build:main
npm run build:renderer
npm start
```

## 功能

* 应用管理
* 进程监控
* 布局查看
* 交互终端
* 屏幕投屏

## 原项目

* [ECHO](https://github.com/liriliri/echo)：原项目地址。
* [hdckit](https://github.com/liriliri/hdckit)：基于 Node.js 实现的鸿蒙 HDC 客户端。