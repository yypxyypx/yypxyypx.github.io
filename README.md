# 个人主页模板

纯静态网页，不依赖任何框架。直接放到 GitHub Pages 就能上线。

## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | 页面上的全部文字和链接，改内容只改这个文件 |
| `assets/css/style.css` | 样式。改颜色只改开头 `:root` 里的变量（主色是 `--accent`） |
| `assets/js/main.js` | 深色模式、新闻展开、论文筛选、BibTeX 复制、悬停播放视频 |
| `assets/img/` | 头像、论文缩略图（16:10） |
| `assets/video/` | 鼠标悬停时播放的论文小视频 |
| `assets/fonts/` | 打包好的字体（Inter + Source Serif 4），国内外看起来都一样 |

## 本地预览

```bash
cd homepage && python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

## 要换成你自己的

1. 头像：替换 `assets/img/avatar.jpg`（正方形，至少 400×400）。
2. 名字、身份、学校、各类链接、邮箱（`data-user` 和 `data-domain` 两个属性）。
3. 简历：放 `assets/cv.pdf`，再在左栏链接里加一行指向它（注意别放带手机号的版本）。
4. 论文：每篇是一个 `<article class="pub">` 块，复制一块再改。
   - 带 `data-selected` 的论文会出现在 “Selected” 里。
   - `<span class="me">` 包住你的名字，显示为加粗。
   - 配图比例 16:10。想让鼠标移上去时播放视频，就填 `data-video="assets/video/xxx.mp4"`（建议 5 秒以内、静音、2 MB 以内）。
5. 想加“获奖”“学术服务”：`index.html` 末尾有注释掉的现成区块，去掉注释，再在左栏目录里加一行链接。

## 上线（GitHub Pages）

1. 在 GitHub 新建仓库，名字必须是 `你的用户名.github.io`。
2. 把本文件夹里的所有文件传上去。
3. 在仓库的 Settings → Pages 里，Source 选 `main` 分支，保存。
4. 大约 1 分钟后，打开 `https://你的用户名.github.io` 就能看到。
