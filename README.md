# Ruri

Ruri 是一个以阅读为中心的 Hugo 个人博客主题。宽松的排版、磨砂玻璃细节和响应式布局，让首页、文章和归档保持一致。名字取自日语的「琉璃」。

[主题版本 1.0.0](https://github.com/GuZhengSVT/hugo-theme-ruri/releases/tag/v1.0.0) · [在线演示](https://www.guzhengsvt.cn/) · [配置指南](CONFIGURATION.md) · [English](README.en.md)

![Ruri 本地演示首页，使用冬季皮肤和浅色模式](docs/screenshots/home-light.webp)

## 设计

冬季和经典两套皮肤都有深浅色模式。桌面文章用侧栏目录，手机上可从右下角打开目录抽屉。以下画面来自本地演示站。

| 冬季皮肤 · 深色阅读 | 经典皮肤 · 归档与热力图 | 移动端 · 文章阅读 |
| --- | --- | --- |
| <a href="docs/screenshots/article-dark.webp"><img src="docs/screenshots/article-dark.webp" width="330" alt="深色文章页、代码工具栏和侧栏目录"></a> | <a href="docs/screenshots/archives-classic.webp"><img src="docs/screenshots/archives-classic.webp" width="330" alt="经典皮肤的写作热力图和归档时间线"></a> | <a href="docs/screenshots/article-mobile.webp"><img src="docs/screenshots/article-mobile.webp" width="155" alt="移动端文章页和目录入口"></a> |

## 功能

- **文章阅读**包括目录、代码复制与折叠、PhotoSwipe 图片灯箱、KaTeX 和 Mermaid。Hugo 在构建时为可处理的图片生成多尺寸 WebP。
- **首页和多语言**支持简体中文、繁体中文、英文和日文界面。各语言可在首页导航下方独立显示 Markdown 公告。
- **发现内容**可用 Pagefind 全文搜索、RSS、分类标签、归档时间线和写作热力图。还可建立项目卡片、友链、说说和文艺收藏页面。
- **音乐和讨论**可启用浮动播放器及其歌单、歌词和播放顺序，站内切换页面时保留播放。Waline 提供评论和访问统计。

## 安装

使用 **Hugo 0.162.1 或更新版本**。Hugo 0.170.0 起搭配 Dart Sass，更早版本使用 Hugo Extended。Module 安装需要 Go；构建 Pagefind 索引需要 Node.js 和 npm。[Hugo 安装说明](https://gohugo.io/installation/)

新建站点后任选一种方式安装。已有站点可以直接在站点目录安装。

~~~sh
hugo new site my-blog
cd my-blog
git init
~~~

### Hugo Module

初始化站点模块，把 `example.org/my-blog` 换成自己的模块路径。

~~~sh
hugo mod init example.org/my-blog
~~~

在站点 `hugo.toml` 中加入模块导入。

~~~toml
[module]
  [[module.imports]]
    path = "github.com/GuZhengSVT/hugo-theme-ruri"
~~~

~~~sh
hugo mod get github.com/GuZhengSVT/hugo-theme-ruri@v1.0.0
~~~

### Git 子模块

~~~sh
git submodule add https://github.com/GuZhengSVT/hugo-theme-ruri.git themes/ruri
git -C themes/ruri checkout v1.0.0
git add .gitmodules themes/ruri
~~~

在站点 `hugo.toml` 的顶层设置 `theme = "ruri"`。

## 快速开始

在站点 `hugo.toml` 中设置 `title`、`baseURL` 和 `defaultContentLanguage`。将作者、站点简介和文章目录等放进 `config/_default/params.yaml`。

~~~yaml
author: Your Name
description: 记录阅读、写作与日常。
mainSections: [posts]
~~~

~~~sh
hugo new content posts/hello.md
hugo server -D --disableFastRender
~~~

完整的四语言配置与示例内容可从 [exampleSite](exampleSite/) 取用。公告、导航、播放器、Waline、页面模板和其它设置见 [配置指南](CONFIGURATION.md)。

## 构建与部署

发布文章时，将它的 `draft` 设为 `false`。构建站点并生成搜索索引后，部署整个 `public/` 目录。

~~~sh
hugo --gc --minify
npx -y pagefind@1.6.0 --site public --glob '**/*.html'
~~~

## 许可

Ruri 在 Reimu 的基础上重新设计了页面布局、播放器和站内导航。主题采用 MIT 许可，继承部分保留 Reimu 许可。[MIT License](LICENSE) · [Reimu 许可](LICENSE.reimu) · [hugo-theme-reimu](https://github.com/D-Sketon/hugo-theme-reimu) · [变更记录](CHANGELOG.md)
