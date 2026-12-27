# Ruri 配置指南 / Configuration

[简体中文 README](README.md) · [English README](README.en.md) · [四语言示例 / Four-language example](exampleSite/)

## 配置文件 / Files

| 文件 / File | 内容 / Purpose |
| --- | --- |
| `hugo.toml` 或 `config/_default/hugo.toml` | 网址、站点标题、主题导入、语言定义、Markdown 渲染与输出 / Site URL, title, theme import, languages, Markdown and outputs |
| `config/_default/params.yaml` | 站点与主题参数，直接写参数名 / Site and theme parameters at the top level |
| `config/_default/params.<语言>.yaml` | 邮箱、简介等语言级参数，覆盖共享值 / Language overrides for values such as email and description |
| `content/`、`static/`、`data/` | 页面、静态资源和数据 / Pages, static assets, and data |

[带注释的参数全集 / Annotated parameters](exampleSite/config/_default/params.yaml) · [Hugo 配置示例 / Example Hugo configuration](exampleSite/config/_default/hugo.toml)

使用四语言示例时，可把 `exampleSite/` 中的 `content/` 与 `config/` 合并进站点。Module 安装保留 `[module]` 导入，Git 子模块安装使用 `theme = "ruri"`。同一个站点配置项放在一处维护。Go 用户可用 `hugo mod get <模块路径>@<版本>` 更新主题。Git 子模块用户在 `themes/ruri` 检出目标标签后提交站点的新子模块指针。

Merge the example’s `content/` and `config/` into your site for a four-language setup. Keep the `[module]` import for Module installs or `theme = "ruri"` for Git submodules. To update, run `hugo mod get <module>@<version>` or check out the new tag inside `themes/ruri` and commit the updated submodule pointer.

## 首页、导航和图片 / Homepage, menu and images

~~~yaml
author: Your Name
description: Notes on reading and writing.
email: hello@example.org
mainSections: [posts]
banner: images/banner.webp
avatar: avatar.webp
ruri:
  season: winter
  seasonBanners:
    winter: images/winter.webp
  homeHeading: [A quiet place for words.]
  announcement:
    default: ""
    zh-cn: "最新消息见[关于页](/zh-cn/about/)。"
    en: "See the [About page](/en/about/) for updates."
menu:
  - name: home
    url: /
  - name: menu_more
    children:
      - name: about
        url: /about/
      - name: Documentation
        url: https://example.org/docs/
~~~

| 参数 / Parameter | 用法 / Usage |
| --- | --- |
| `ruri.season` | 默认皮肤 `winter` 或 `classic`。浏览器记忆访客选择 / Initial skin. The browser remembers the visitor’s choice |
| `ruri.announcement` | Markdown 公告。语言键用小写，缺省时用 `default`，值为 `""` 时隐藏 / Markdown notice. Lowercase language keys fall back to `default`. An empty value hides the notice |
| `ruri.brandMark`、`ruri.tagline` | 导航标记和小字 / Site mark and tagline |
| `ruri.homeEyebrow`、`ruri.homeHeading`、`ruri.homeSource` | 首页引导文字、逐行标题和出处 / Homepage eyebrow, heading lines, and attribution |
| `ruri.caption`、`ruri.captionTranslation` | 横幅图片原文和译文 / Banner caption and translation |
| `banner`、`cover`、`avatar` | 横幅与封面用 `static/` 路径或 HTTPS URL。头像文件位于 `static/avatar/` / Use static paths or HTTPS URLs for banners and covers. Place the avatar under `static/avatar/` |
| `ruri.favicon`、`ruri.footerText`、`footer.since` | 网站图标、页脚小字和版权起始年 / Favicon, footer text, and start year |
| `menu` | `name` 可以是文字或 `i18n/<语言>.yml` 中的键。站内 URL 自动加语言前缀，`children` 可展开一级子菜单 / Use literal labels or translation keys. Internal links get the language prefix. `children` adds a one-level submenu |
| `home_categories`、`paginate` | 首页分类卡片和每页文章数 / Featured categories and list page sizes |

支持处理的图片由 Hugo 生成响应式 WebP，灯箱显示原图。远程图像可用 `ruri.images.remoteSources` 的 `prefix` 和 `origin` 把 CDN 前缀映射到原站，缓存配置见下方。原图和生成版本位于 `ruri-media/remote/`。

Hugo generates responsive WebP for supported images, and PhotoSwipe opens their originals. Map a CDN `prefix` to an `origin` through `ruri.images.remoteSources`. Remote copies and generated variants are published under `ruri-media/remote/`.

## 页面与文章 / Pages and articles

| 内容路径 / Path | 用途 / Usage |
| --- | --- |
| `content/posts/` | 文章放在 `mainSections` 指定的一级目录 / Posts go in a top-level section listed in `mainSections` |
| `content/archives/_index.md` | 归档时间线和写作热力图。`ruri.heatmapExclude` 可排除一个页面 / Archive timeline and writing heatmap. `ruri.heatmapExclude` excludes a page |
| `content/about/index.md` | 关于页 / About |
| `content/projects/_index.md` | 项目卡片和详情弹窗 / Project cards and detail dialogs |
| `content/friend/index.md` | 友链分组和资源目录 / Blogroll groups and a resource directory |
| `content/moments/index.md` | 说说，设置 `comments: true` 并接入 Waline / Moments wall with `comments: true` and a Waline service |
| `content/culture/_index.md` | 文艺收藏入口 / Media collection landing page |

多语言文章和页面可以使用 `index.zh-cn.md`、`index.en.md` 等文件名。分区首页使用 `_index.<语言>.md`。常用 front matter 设置如下。

Use names such as `index.zh-cn.md` and `index.en.md` for translations, or `_index.<language>.md` for section indexes.

| Front matter | 用途 / Usage |
| --- | --- |
| `title`、`description`、`date`、`lastmod`、`expiryDate` | 标题、简介、发布、更新和到期时间 / Title, summary, publication, update and expiration dates |
| `draft`、`weight`、`categories`、`tags` | 草稿、排序、分类与标签 / Draft status, sort order, categories and tags |
| `cover` | 图片路径、URL 或 `false` / Image path, URL, or `false` to hide it |
| `sidebar: false`、`contentWidth: narrow`、`compact: true` | 全宽布局、窄正文、紧凑标题 / Wide layout, narrow content, compact heading |
| `toc: false`、`comments: false`、`sponsor: false`、`copyright: false` | 关闭相应模块 / Hide the corresponding module |
| `math: true`、`mermaid: true` | 显示公式或图表 / Enable math or diagrams |

代码工具栏随围栏代码块显示。`markup.highlight.noClasses = false` 让语法高亮适配深浅色。KaTeX 需要 `math.katex.enable: true`、文章 `math: true` 和 Goldmark 公式透传。Mermaid 围栏也能自动加载图表脚本。[Goldmark 示例 / Goldmark example](exampleSite/config/_default/hugo.toml)

Fenced code gets a toolbar. Set `markup.highlight.noClasses = false` for theme-aware highlighting. KaTeX uses `math.katex.enable: true`, page-level `math: true`, and Goldmark passthrough. Mermaid fences also load their renderer automatically.

### 项目卡片 / Project gallery

在 `content/projects/_index.md` 使用以下 front matter，再把 `/projects/` 加到菜单。项目正文各放在 `content/projects/<slug>/index.md`，可设置 `weight`、支持 Markdown 的 `intro`、`cover` 和含 `label`、`url` 的 `links` 数组。省略封面时使用正文第一张图。

Use this front matter for `content/projects/_index.md` and add `/projects/` to the menu. Put each project in `content/projects/<slug>/index.md`. Use `weight`, Markdown `intro`, `cover`, and a `links` array with `label` and `url`. The first image in the body can serve as the cover.

~~~yaml
---
title: Projects
layout: projects
sidebar: false
outputs: [HTML]
cascade:
  - build:
      list: local
      render: never
    target:
      kind: page
---
~~~

### 友链 / Blogroll

`data/friends1.yml` 至 `data/friends4.yml` 分别存放四组卡片，每项支持 `name`、`url`、`desc`、`image`。正文可用 `friendsLink1` 至 `friendsLink4` 短代码。也可用 front matter 的 `friendGroups` 将分组放在正文前，用 `friend-details` 加折叠内容。设置 `resourceHeading` 后，资源站在首次展开时加载。`ruri.friendsShuffle: true` 按组随机排序。

Use `data/friends1.yml` through `data/friends4.yml` with `name`, `url`, `desc`, and `image` entries. Insert cards with the `friendsLink1`–`friendsLink4` shortcodes or place groups ahead of the body with `friendGroups`. Add collapsible text with `friend-details`. `resourceHeading` adds a directory that loads on first expansion. `ruri.friendsShuffle: true` shuffles each group.

### 文艺收藏 / Media collections

从示例复制 `content/culture/`，启用 `culture.enable` 并把 `culture_title` 加到导航。分类页面使用 `layout: culture` 和 `cultureCategory`。`culture.categories` 控制分类与顺序，`culture.sources` 指定数据源。`culture.links` 中有导航链接的分类会跳过数据同步。

Copy `content/culture/` from the example, enable `culture.enable`, and add the `culture_title` menu item. Category pages use `layout: culture` and `cultureCategory`. `culture.categories` sets the order and `culture.sources` selects providers. Categories linked through `culture.links` skip collection sync.

~~~yaml
culture:
  enable: true
  categories: [book, anime, movie, music, game]
  sources:
    anime: bangumi
    book: neodb
    movie: douban
  bangumi:
    username: your-user
    mode: live
  neodb:
    profile: https://neodb.social/users/your-user/
  douban:
    user: your-user
    exportFile: ""
  # links:
  #   book: reading-list/
~~~

| 来源 / Provider | 方式 / Mode |
| --- | --- |
| Bangumi | 动画支持实时，动画、书籍、音乐和游戏支持快照 / Live anime, or snapshots for anime, books, music, and games |
| NeoDB | 构建时同步公开的书籍、电影、音乐与游戏收藏 / Build-time snapshots for public books, films, music, and games |
| Douban | 电影、书籍、音乐与游戏。支持公开收藏或本地 JSON 导出 / Films, books, music, and games from public shelves or a local JSON export |

构建快照前，在站点根目录用 Python 运行 `scripts/sync-culture.py`。Git 子模块安装时脚本位于 `themes/ruri/scripts/sync-culture.py`。Module 安装可使用对应版本主题源码内的脚本。`culture.douban.exportFile` 接受站点相对路径，支持 [豆瓣导出工具](https://github.com/BrainEno/douban-books-movies-music-exporter) 输出或统一格式如下。数据保存在 `static/collections/`，可在构建间缓存。

Run `scripts/sync-culture.py` from the site root before building snapshots. Use the script under `themes/ruri/` for a submodule or the matching theme checkout for a Module installation. `culture.douban.exportFile` accepts a site-relative path to a [Douban export](https://github.com/BrainEno/douban-books-movies-music-exporter) or the normalized format below. Cache `static/collections/` between builds.

~~~json
{"categories":{"movie":[{"id":"123","title":"Example film","url":"https://movie.douban.com/subject/123/","status":"complete","rating":8}]}}
~~~

统一格式使用十分制，状态包括 `wishlist`、`progress`、`complete` 和 `dropped`。The normalized format uses a ten-point rating and the statuses `wishlist`, `progress`, `complete`, and `dropped`.

## 评论、统计和分享 / Comments, stats, and sharing

~~~yaml
waline:
  enable: true
  serverURL: https://comments.example.org
  pageview: true
footer:
  powered: true
  count: true
share: [weixin, twitter]
social:
  - name: email
  - name: weixin
    url: images/wechat-qr.webp
sponsor:
  enable: true
  qr:
    - name: Donate
      src: images/donate.webp
~~~

`waline.serverURL` 指向自己的 Waline 服务。`comment.title` 可按语言设置评论区标题。`footer.count` 显示当前语言的总字数和阅读时长。`social` 里的 `email` 可由当前语言的 `email` 参数生成链接。微信分享生成当前文章二维码，个人二维码用 `social` 中的 `weixin` 和 `qq` 图片。

Point `waline.serverURL` to your own service and localize the heading with `comment.title`. `footer.count` shows totals for the current language. An `email` social entry can use that language’s `email` setting. WeChat sharing generates an article QR code. Personal QR images go in `social` entries named `weixin` or `qq`.

用 `article_copyright.enable` 与 `article_copyright.content` 设置版权区块。文章作者和 `license`／`license_type` 优先于站点默认值。`rss.limit` 控制条目数，`rss.showFullContent` 和 `rss.showCopyright` 控制全文和版权输出。`show_update_time` 显示文章更新时间，`outdate` 可按 `lastmod` 显示旧文提示。更多统计和本地化参数见[参数全集](exampleSite/config/_default/params.yaml)。

Use `article_copyright.enable` and `article_copyright.content` for the copyright block. Page authors and `license` or `license_type` override site defaults. Configure feed length and content with `rss.limit`, `rss.showFullContent`, and `rss.showCopyright`. `show_update_time` displays the article update date, and `outdate` can show a stale-post notice based on `lastmod`. [Parameter reference](exampleSite/config/_default/params.yaml)

### 文章、摘录与代码许可 / Articles, excerpts and code

在 `content/license/index.md` 中写本站的授权范围，设置 `title` 和 `layout: license`。多语言站点分别创建 `index.zh-cn.md`、`index.en.md` 等。主题会在当前语言的页脚、文章版权区块和 RSS 频道中链接该页。未创建许可页时，RSS 继续沿用站点的默认许可。开启 `title` 与 `link` 后，版权区块内的标题链接到原文。

Write the site policy in `content/license/index.md` with a title and `layout: license`. For multilingual sites, add files such as `index.zh-cn.md` and `index.en.md`. The footer, article notice and RSS channel link to the localized policy. Without a policy page, feeds retain the site default. Enable both `title` and `link` to link the title to the original.

~~~yaml
# config/_default/params.yaml
article_copyright:
  enable: true
  content:
    author: true
    title: true
    link: true
    license: true
    license_type: by-nc-sa
    code_license: MIT
    code_license_url: "#code"
rss:
  showCopyright: true
~~~

上例仅用于演示。代码许可默认关闭。启用时，在许可页写明代码授权范围，并添加带锚点的标题（如 `## 代码 {#code}`），也可以把 `code_license_url` 设为完整 URL。只有当前语言含许可页且正文含代码时，文章版权区块才显示该项。可用文章的 `article_copyright.content.code_license: false` 关闭。

The example shows one possible policy. Code notices are off by default. Define the scope on the policy page and add a heading such as `## Code {#code}`, or set `code_license_url` to an absolute URL. The notice requires a localized policy page and code in the article. Set `article_copyright.content.code_license: false` on an individual page to hide it.

~~~yaml
# 摘录文章的 front matter / Front matter for a compilation
author: "Editor"
excerpt_source: "Original author, title and edition"
~~~

填写 `excerpt_source` 后，`author` 表示选编者。网页和 RSS 均显示出处，省略正文和代码许可。RSS 用 `dc:contributor` 标记选编者，用 `dc:creator` 标记另行指定的作者。普通文章仍可用 `license: by-nc-nd` 等值覆盖默认许可。

With `excerpt_source`, the author is credited as compiler. The page and feed show the source and omit text and code licenses. RSS credits the compiler with `dc:contributor` and a distinct author with `dc:creator`. Regular articles can override site defaults with a value such as `license: by-nc-nd`.

## 音乐播放器 / Music player

~~~yaml
player:
  enable: true
  audio:
    - name: Example track
      artist: Example artist
      url: https://example.org/audio/song.mp3
      cover: https://example.org/images/cover.webp
      lrc: https://example.org/audio/song.lrc
      tlyric: https://example.org/audio/song-translated.lrc
~~~

`audio` 优先使用所填的 HTTP(S) 直链，`artist` 可用文字或数组。若使用 Meting，填写 `player.meting.meting_api` 和 `player.meting.options` 中的 `id`、`server`、`type`。API 模板可包含 `:server`、`:type`、`:id` 和 `:r`。播放顺序、音量和歌词显示由访客在播放器中调整。

Direct HTTP(S) tracks take priority. `artist` accepts a string or a list. For Meting, set `player.meting.meting_api` and the `id`, `server`, and `type` in `player.meting.options`. The API template can use `:server`, `:type`, `:id`, and `:r`. Visitors set playback order, volume, and lyrics in the player.

## 搜索与构建 / Search and build

使用 Hugo 生成 HTML 后为 Pagefind 建立索引。`pagefind_search.placeholder` 可覆盖搜索框文案。预览完整搜索可从 `public/` 启动静态服务器。站点部署在子路径时，`baseURL` 要包含对应子路径和末尾的斜杠。

Index the generated HTML with Pagefind. Set `pagefind_search.placeholder` to customize the search field. Serve `public/` to preview with search enabled. For subpath deployments, include the subpath and trailing slash in `baseURL`.

~~~sh
hugo --gc --minify
npx -y pagefind@1.6.0 --site public --glob '**/*.html'
python3 -m http.server 8080 --directory public
~~~

远程图片较多时，可延长构建超时并在 CI 中缓存生成文件。Cache resource variants in CI and raise the build timeout for sites with many remote images. [Hugo cache settings](https://gohugo.io/configuration/caches/)

~~~toml
timeout = '120s'

[caches.getresource]
dir = ':resourceDir/_remote'
maxAge = '24h'
~~~
