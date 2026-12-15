# 吉昊宇 · Haoyu Ji

[吉昊宇的个人主页](https://haoyuji.github.io/) · [Haoyu Ji’s academic homepage](https://haoyuji.github.io/en/)

哈尔滨工业大学（深圳）机械工程博士研究生，研究方向为计算机视觉、人体行为分析与时序动作分割。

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
| 学术履历排版、分栏与栏目插画 | `scripts/academic-record.mjs`、`assets/styles/record.css`、`assets/images/record/` |
| 页面结构、首页代表作顺序 | `scripts/build.mjs` |
| 全站渐变波纹、动效开关 | `assets/images/flow.svg`、`assets/styles/site.css`、`assets/js/site.js` |
| 首屏时间轴、自动旋转与切换 | `assets/js/motion.js`、`assets/styles/stage.css` |
| 三维网格与骨架、单人步态、双人互动 | `assets/js/runner.js`、`assets/js/duet.js` |
| 论文封面的动态轨迹 | `scripts/figure-traces.mjs` |
| 论文封面墙 | `assets/js/gallery.js`、`assets/styles/gallery.css` |
| 全站搜索、快捷键 | `scripts/build.mjs` 中的 `searchData`、`assets/js/quick-search.js`、`assets/styles/quick-search.css` |
| 导航、检索和论文筛选 | `assets/js/site.js` |
| 论文详情、图片放大和引用 | `scripts/paper-detail.mjs`、`assets/js/paper-detail.js` |
| 版式、响应式样式 | `assets/styles/site.css`、`assets/styles/paper-detail.css` |

每篇论文使用固定的 `id` 生成独立页面及对应英文版。给论文添加图片时，在图注数据中使用同一 `id`。主页和论文正文均在构建时生成，可直接分享、检索，或关闭 JavaScript 阅读。

学术履历中的项目、专利、学年荣誉、竞赛奖项、会议和学术服务使用独立字段。会议报告的 `presentations` 填写论文 `id`，构建时将自动使用对应的题名、封面与详情链接。可以通过 `#projects`、`#patents`、`#awards`、`#conferences`、`#service` 直接打开中英文页面的相应栏目。

首页数字由论文与学术履历数据自动统计。代表作由 `selected` 指定。[中文封面墙](https://haoyuji.github.io/#covers)和[英文封面墙](https://haoyuji.github.io/en/#covers)按全部论文的顺序展示。

修改 `scripts/art/` 中的插图后运行 `node scripts/render-covers.mjs`，再运行 `npm run build`。请连同 `assets/images/research/` 下生成的 SVG 一起提交。有原始框架图的论文可以在画廊中切换查看。添加框架图时，填写原始像素宽高以预留版面。构建阶段通过 `scripts/optimize-figures.mjs` 精简发布目录下的 SVG，源图保留原样。

论文详情和列表共用 `sourceFigure`。论文原图填写图号和来源地址，本站绘制的方法示意图需要标记 `schematic: true` 并链接到对应论文。列表中的原图筛选会自动排除示意图。获准公开的作者稿放在 `assets/papers/` 中，在论文的 `links` 中使用以 `assets/papers/` 开头的路径，构建时会自动生成两种语言下的相对链接。

## 动作实验与研究图谱

- [动作分割实验](https://haoyuji.github.io/#lab)复用首屏三维模型。在时间轴上定位，点击「标记边界」或按 M 键添加标记。完成后可以查看分段，点击时间回放。按时间排序后计算与示范边界的平均绝对偏差。两段运动均为运动学示意，时间点是演示用的分段，不能作为实验数据。
- [研究图谱](https://haoyuji.github.io/#atlas)使用已有的双语论文卡片。新增论文时在 `assets/js/atlas.js` 的 `groups` 中指定主题与短名，在 `cross` 中维护跨主题关系。连线仅用于主题导航，不表示引用或作者关系。年份、署名沿用论文元数据。
- `assets/js/experience.js` 根据每篇封面的线条路径生成动效，`themes` 维护论文与动效的对应关系。封面动效持续六秒，移出屏幕或打开浮层时停止。高清框架图不叠加动画。
- `assets/styles/experience.css` 负责首次开场、切片、实验、图谱及空间背景。普通首页在同一标签页首次访问时播放开场，直接访问分区、系统减少动态效果和节省流量模式都会跳过。

## 首屏与检索

背景使用两层独立移动的渐变波纹，页脚的「暂停背景动效」只控制波纹。浏览器在本地保留选择，中英文页面共用。开启系统的「减少动态效果」后，背景保持静止。

首页默认播放研究者吹泡泡、儿童伸手的双人互动。点击右侧跑步图标可切换到单人步态。两组动作都是运动学示意。单人模型约 24 秒自转一圈，双人场景在正侧视角附近往返。播放时每 6 秒切换一次网格与骨架，过渡约 1 秒。滚动离开、切到后台或打开站内弹窗时暂停。开启减少动态效果或节省流量时，首屏定格在儿童伸手触碰泡泡的瞬间，访客可手动播放。

拖动图形可旋转，旋转按钮支持左右方向键，Home 键复位。时间轴旁的 3D 按钮切换网格和骨架，并从头计算下一次自动切换时间。拖动时间轴或点选动作阶段可定格，换场景时保留播放或暂停状态。

首次切换到单人步态时才加载四周姿态及背景，常规版为 `field.webp`，窄屏版为 `field-small.webp`，静态备用图为 `stride.webp`。日常维护和发布无需重绘。如需修改静态姿态，可在装有 Playwright 和 Edge 的开发环境中编辑并运行 `node scripts/render-run.mjs`，再同步调整姿态坐标。

双人场景的建筑背景为 `assets/images/atrium.svg`。分享首页链接和无脚本浏览时使用的 `duet.jpg` 由同一套三维模型生成。修改模型后，可在装有 Playwright 和 Edge 的环境中运行 `node scripts/render-duet.mjs` 更新这张预览图。

按 Ctrl+K 或 ⌘K 打开检索面板。首次使用时加载对应语言的静态索引，关键词检索在浏览器内完成。直接从本地文件打开网页时可检索本页链接，完整体验请使用本地预览服务器。

教育经历中的校徽分别来自[哈尔滨工业大学](https://www.hit.edu.cn/12254/list.htm)和[中国海洋大学](https://news.ouc.edu.cn/2021/0610/c321a105822/page.htm)的官方页面，仅用于标识就读院校。

## 搜索引擎收录

`scripts/search-metadata.mjs` 生成站名、双语页面信息、论文与作者的结构化数据、抓取规则、站点地图及 IndexNow 公开验证文件。站内链接、语言切换和站点地图统一使用以斜杠结尾的目录网址。IndexNow 用于通知搜索引擎页面变更，无法替代站长账号验证或保证收录。

1. 在 [Bing Webmaster Tools](https://www.bing.com/webmasters/) 添加 `https://haoyuji.github.io/`，选择 HTML 元标记验证。
2. 将 `msvalidate.01` 标签中 `content` 的值填到本仓库 Settings → Secrets and variables → Actions → Variables 下的 `BING_SITE_VERIFICATION` 仓库变量。Google Search Console 的 HTML 标记可类似使用 `GOOGLE_SITE_VERIFICATION`。两项均为可选的公开站点验证值，请勿填入登录信息。
3. 在 GitHub Actions 的 Deploy academic website to GitHub Pages 中选择 Run workflow，等网站更新后回到站长工具完成验证。
4. 提交 [sitemap.xml](https://haoyuji.github.io/sitemap.xml)，用网址检查工具分别查看中文首页和 `/en/` 的抓取及索引状态。

## GitHub Pages

发布源选择仓库 **Settings → Pages → Build and deployment → GitHub Actions**。推送到 `main` 时，工作流运行 `node scripts/build.mjs`，并将 `public/` 中的静态文件发布至 https://haoyuji.github.io/ 。英文主页位于 `/en/`。
