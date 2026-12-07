# Ruri

Ruri is a Hugo theme for personal blogs, built around the reading experience. Generous spacing, frosted glass details, and responsive layouts tie the homepage, articles, and archives together. Its name comes from the Japanese word for lapis lazuli.

[Version 1.0.0](https://github.com/GuZhengSVT/hugo-theme-ruri/releases/tag/v1.0.0) · [Live demo](https://www.guzhengsvt.cn/) · [Configuration](CONFIGURATION.md) · [简体中文](README.md)

![Ruri’s local demo homepage with the winter skin in light mode](docs/screenshots/home-light.webp)

## Design

The winter and classic skins both support light and dark modes. Articles use a sidebar table of contents on desktop and a drawer on mobile. The screenshots show the local demo.

| Winter skin · Dark article | Classic skin · Archive and heatmap | Mobile · Article |
| --- | --- | --- |
| <a href="docs/screenshots/article-dark.webp"><img src="docs/screenshots/article-dark.webp" width="330" alt="Dark article with code tools and a sidebar table of contents"></a> | <a href="docs/screenshots/archives-classic.webp"><img src="docs/screenshots/archives-classic.webp" width="330" alt="Classic archive with a writing heatmap and timeline"></a> | <a href="docs/screenshots/article-mobile.webp"><img src="docs/screenshots/article-mobile.webp" width="155" alt="Mobile article and the table-of-contents control"></a> |

## Features

- **Reading.** Collapsible contents and code blocks, code copying, PhotoSwipe, KaTeX, and Mermaid. Hugo generates responsive WebP variants for supported images at build time.
- **Homepage and languages.** Simplified Chinese, Traditional Chinese, English, and Japanese interfaces, with a separate Markdown announcement for each language.
- **Content discovery.** Pagefind full-text search, RSS, categories, tags, an archive timeline, and a writing heatmap. Dedicated pages cover projects, blogrolls, moments, and media collections.
- **Music and discussion.** The optional floating player keeps playing during in-site navigation and offers playlists, lyrics, volume, and playback order. Waline adds comments and view counts.

## Installation

Use **Hugo 0.162.1 or newer**. Install Dart Sass with Hugo 0.170.0 or later, and use Hugo Extended for earlier versions. Module installation uses Go. Building the Pagefind index uses Node.js and npm. [Hugo installation guide](https://gohugo.io/installation/)

Create a site and choose an installation method. For an existing site, run the installation steps from its root.

~~~sh
hugo new site my-blog
cd my-blog
git init
~~~

### Hugo Module

Initialize the site module with your own module path.

~~~sh
hugo mod init example.org/my-blog
~~~

Add the import to your site’s `hugo.toml`.

~~~toml
[module]
  [[module.imports]]
    path = "github.com/GuZhengSVT/hugo-theme-ruri"
~~~

~~~sh
hugo mod get github.com/GuZhengSVT/hugo-theme-ruri@v1.0.0
~~~

### Git submodule

~~~sh
git submodule add https://github.com/GuZhengSVT/hugo-theme-ruri.git themes/ruri
git -C themes/ruri checkout v1.0.0
git add .gitmodules themes/ruri
~~~

Set `theme = "ruri"` at the top level of your site’s `hugo.toml`.

## Quick start

Set `title`, `baseURL`, and `defaultContentLanguage` in `hugo.toml`. Put the author, site description, and article sections in `config/_default/params.yaml`.

~~~yaml
author: Your Name
description: Notes on reading, writing, and everyday life.
mainSections: [posts]
~~~

~~~sh
hugo new content posts/hello.md
hugo server -D --disableFastRender
~~~

The complete four-language example is in [exampleSite](exampleSite/). See the [configuration guide](CONFIGURATION.md) for announcements, menus, the player, Waline, page layouts, and other settings.

## Build and deploy

Set `draft` to `false` on articles ready to publish. Build the site and search index, then deploy the complete `public/` directory.

~~~sh
hugo --gc --minify
npx -y pagefind@1.6.0 --site public --glob '**/*.html'
~~~

## License

Ruri builds on Reimu with a redesigned layout, player, and local navigation. Ruri uses the MIT license and preserves Reimu’s license for inherited work. [MIT License](LICENSE) · [Reimu license](LICENSE.reimu) · [hugo-theme-reimu](https://github.com/D-Sketon/hugo-theme-reimu) · [Changelog](CHANGELOG.md)
