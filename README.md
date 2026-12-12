# 吉昊宇 · Haoyu Ji

哈尔滨工业大学（深圳）机械工程博士研究生的中英双语学术主页。

## 本地预览

在仓库根目录使用 Node.js 22 或更高版本运行：

```sh
npm run dev
```

在浏览器中打开 http://127.0.0.1:4173 。修改内容后，重新运行 `npm run build` 并刷新浏览器即可。构建只使用 Node.js 标准库。也可以直接打开构建好的 `public/index.html`。

## 维护内容

| 内容 | 文件 |
| --- | --- |
| 双语个人资料、项目、专利、奖项、会议与服务 | `assets/js/profile-data.js` |
| 论文题名、作者、会刊、列表短介绍（`summaryZh`、`summaryEn`）、详情简介、链接 | `assets/js/papers-data.js` |
| 论文插图、图注和图片来源 | `assets/js/figure-data.js`、`assets/images/research/` |
| 页面结构、首页代表作顺序 | `scripts/build.mjs` |
| 首屏双场景、时间轴、播放控制 | `assets/js/motion.js`、`assets/styles/stage.css` |
| 代表作配图的动态轨迹 | `scripts/figure-traces.mjs` |
| 代表作画廊 | `assets/js/gallery.js`、`assets/styles/gallery.css` |
| 全站搜索、快捷键 | `scripts/build.mjs` 中的 `searchData`、`assets/js/quick-search.js`、`assets/styles/quick-search.css` |
| 导航、检索和论文筛选 | `assets/js/site.js` |
| 论文详情、图片放大和引用 | `scripts/paper-detail.mjs`、`assets/js/paper-detail.js` |
| 版式、响应式样式 | `assets/styles/site.css`、`assets/styles/paper-detail.css` |

每篇论文使用固定的 `id` 生成独立页面及对应英文版。给论文添加图片时，在图注数据中使用同一 `id`。主页和论文正文均在构建时生成，可直接分享、检索，或关闭 JavaScript 阅读。

首页数字由论文与学术履历数据自动统计。代表作画廊与首页共用 `selected` 列表。有原始框架图的论文可以在画廊中切换查看。添加框架图时，填写原始像素宽高以预留版面。构建阶段通过 `scripts/optimize-figures.mjs` 精简发布目录下的 SVG，源图保留原样。

## 首屏与检索

首屏默认使用五个步态姿势的深色示意图，右侧双人按钮可切换到原来的浅色互动图。两组动作均为示意，坐标位于 `assets/js/motion.js` 中的 `scenes`。进入后台、打开站内弹窗或滚动离开时暂停演示。系统启用减少动态效果或浏览器开启节省流量时，初次进入由访客手动播放。

三维人体网格已预渲染为 `stride.webp` 和窄屏版 `stride-small.webp`。日常维护和发布无需重绘。如需修改姿态，可在装有 Playwright 和 Edge 的开发环境中编辑并运行 `node scripts/render-run.mjs`，再同步调整姿态坐标。

按 Ctrl+K 或 ⌘K 打开检索面板。首次使用时加载对应语言的静态索引，关键词检索在浏览器内完成。直接从本地文件打开网页时可检索本页链接，完整体验请使用本地预览服务器。

教育经历中的校徽分别来自[哈尔滨工业大学](https://www.hit.edu.cn/12254/list.htm)和[中国海洋大学](https://news.ouc.edu.cn/2021/0610/c321a105822/page.htm)的官方页面，仅用于标识就读院校。

## GitHub Pages

发布源选择仓库 **Settings → Pages → Build and deployment → GitHub Actions**。推送到 `main` 时，工作流运行 `node scripts/build.mjs`，并将 `public/` 中的静态文件发布至 https://haoyuji.github.io/ 。英文主页位于 `/en/`。
