# 浅蓝朋友圈资料模板

这是一个独立模板，不依赖当前工作区中的其他页面。直接双击 `index.html` 即可预览。

## 目录

- `index.html`：页面文字和个人介绍
- `divination.html`：占卜板块的跳转详情页
- `personal-notice.html`：个人须知详情页
- `tree-hole.html`：树洞详情页
- `companion.html`：普陪详情页
- `css/style.css`：浅蓝色配色、布局和响应式样式
- `css/divination.css`：占卜详情页样式
- `css/detail-page.css`：个人须知、树洞和普陪的共用详情页样式
- `css/page-pager.css`：资料页的上一篇、下一篇导航样式
- `js/main.js`：主页面文案与背景音乐播放控制
- `js/snow.js`：背景 Canvas 飘雪动画
- `assets/avatar.jpg`：头像
- `assets/background.jpg`：全屏背景
- `assets/ozora-crystal.mp3`：主界面循环背景音乐
- `previews/`：桌面端、手机端和技能切换效果图

轮换文案集中在 `js/main.js` 的 `quotes` 数组中。

## 飘雪动画

`index.html` 在正文外层放了一个背景 Canvas：

```html
<canvas id="snow-canvas" class="snow-canvas" aria-hidden="true"></canvas>
```

页面底部依次加载普通交互脚本和雪花脚本：

```html
<script src="js/main.js"></script>
<script src="js/snow.js"></script>
```

`.snow-canvas` 固定在页面背景层，使用 `pointer-events: none`，主内容保持在其上方。
