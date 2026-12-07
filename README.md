# techbuilders.tr

The website of **ATÜ TechBuilders**, the software community of Adana Alparslan Türkeş Science
and Technology University.

> **This repository is a showcase.** It holds screenshots, an overview of the architecture and a
> few code samples. The full source code lives in a private repository.

**Live:** [techbuilders.tr](https://www.techbuilders.tr) (Turkish) and
[techbuilders.tr/en](https://www.techbuilders.tr/en) (English)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.webp">
  <img src="docs/screenshots/home.webp" alt="techbuilders.tr home page">
</picture>

## Contents

- [What the site does](#what-the-site-does)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Quality](#quality)
- [Code samples](#code-samples)
- [Türkçe](#türkçe)

## What the site does

- **Events.** Upcoming and past events, a month calendar on desktop and a day-by-day agenda on
  phones. Visitors can subscribe to the calendar in their own calendar app (one `.ics` feed per
  language). Past events keep their photo galleries in an archive.
- **Projects.** A page for every club project, with code blocks highlighted on the server.
- **Blog and news.** Posts by members with a table of contents, a reading progress bar,
  categories and structured data for search engines.
- **Quick search.** Press <kbd>Ctrl</kbd> + <kbd>K</kbd> (or <kbd>⌘</kbd> + <kbd>K</kbd>) to
  search events, projects and posts from any page.
- **Installable app.** The site can be installed on a phone. A service worker keeps visited
  pages readable offline, and the installed app gets a bottom tab bar.
- **Two languages.** Every page exists in Turkish and English.
- **Light and dark theme.**
- **Edited by the team.** Members write and publish content in Payload CMS, with drafts and a
  live preview. A published change shows up on the site right away.
- There is also a small surprise for curious visitors. We will not say where.

## Screenshots

| Home (dark theme)                                       | Projects                                            |
| ------------------------------------------------------- | --------------------------------------------------- |
| ![Home, dark theme](docs/screenshots/home-dark.webp)    | ![Projects](docs/screenshots/projects.webp)         |
| **Project page**                                        | **Event calendar**                                  |
| ![Project page](docs/screenshots/project-detail.webp)   | ![Event calendar](docs/screenshots/calendar.webp)   |
| **Blog post**                                           | **Code block in a post**                            |
| ![Blog post](docs/screenshots/blog-post.webp)           | ![Code block](docs/screenshots/blog-code.webp)      |

<p>
  <img src="docs/screenshots/mobile-home.webp" width="32%" alt="Home on a phone">
  <img src="docs/screenshots/mobile-en.webp" width="32%" alt="English home on a phone">
  <img src="docs/screenshots/mobile-calendar.webp" width="32%" alt="Calendar agenda on a phone">
</p>

## Tech stack

| Area          | Tools                                                                     |
| ------------- | ------------------------------------------------------------------------- |
| Framework     | Next.js 16 (App Router, Cache Components), React 19 with React Compiler    |
| Language      | TypeScript                                                                |
| Content       | Payload CMS 3 (runs inside the same Next.js app), PostgreSQL on Neon       |
| Hosting       | Vercel, images on Vercel Blob                                             |
| UI            | Tailwind CSS 4, Radix UI, Motion, Lenis, Shiki                            |
| Languages     | next-intl                                                                 |
| Quality       | Biome, Vitest, Testing Library, Playwright, axe-core, Lighthouse CI, Knip |

## Architecture

```mermaid
flowchart LR
  V[Visitors] --> A["Next.js app on Vercel<br/>public site + Payload admin"]
  T[Club members] -->|write, preview, publish| A
  A --> D[("PostgreSQL<br/>Neon")]
  A --> B[("Images<br/>Vercel Blob")]
  A -.->|service worker| O[Offline pages on the phone]
```

Some of the decisions behind it, each written down as a short decision record (21 so far):

- **Pages come from a cache that the CMS refreshes.** Content is cached with tags. Publishing,
  updating or deleting something refreshes the pages that use it. Lists that depend on
  the clock, such as upcoming events, refresh themselves with a short cache life.
- **No layout shift from fonts.** On a first visit the page keeps its fallback fonts, so nothing
  moves after the first paint. Later visits use the real fonts straight from the cache.
- **Code blocks cost no JavaScript.** They are highlighted on the server with Shiki, and their
  colours are design tokens.
- **Search loads its index once.** The index for the current language is fetched the first time
  search opens and then filtered in the browser. The search box is our own accessible listbox,
  not a library.
- **A hand-written service worker.** The available PWA plugins did not work with Turbopack and
  Cache Components, so we wrote our own service worker (about 200 lines) and test it.
- **Calendar feeds are always fresh.** One `.ics` feed per language; event IDs never change even
  when a page address does, so calendar apps update events instead of duplicating them.

## Quality

- **780+ unit and component tests** (Vitest and Testing Library).
- **200+ end-to-end tests** with Playwright on phone, tablet and desktop sizes, including
  WebKit for iPhone and iPad.
- **Accessibility:** the end-to-end tests run axe accessibility checks on the pages they visit.
- **Performance budgets:** Lighthouse CI runs on every pull request and fails it when Total
  Blocking Time or Largest Contentful Paint goes over the limit. The first page load has a
  JavaScript budget of 200 KB (gzip).
- **PageSpeed Insights, desktop (December 2026):** 100 performance, 100 accessibility,
  100 best practices, 100 SEO.

## Code samples

[`samples/calendar`](samples/calendar) holds two small, self-contained modules from the
calendar, with their tests. The codebase uses Turkish names, so the samples do too.

- [`ay-izgarasi.ts`](samples/calendar/ay-izgarasi.ts): the pure maths of the month view. Which
  months can be browsed, which month opens first, the weeks of a month grid, and how multi-day
  events are split into rows that never overlap. Days are plain `YYYY-MM-DD` strings in
  Istanbul time, so daylight saving can not shift anything.
- [`hece.ts`](samples/calendar/hece.ts): Turkish syllable splitting. Calendar cells are narrow,
  and `hyphens: auto` does not ship a Turkish dictionary in every browser, so we insert soft
  hyphens at syllable boundaries ourselves. The browser only breaks a word there when it has to.

The samples are shown as they are in the private repository; import paths point to that
repository's layout.

## Türkçe

**techbuilders.tr**, ATÜ TechBuilders'ın Türkçe ve İngilizce web sitesi. Bu repo bir
**vitrin**: ekran görüntüleri, mimari özeti ve birkaç örnek kod içerir. Sitenin kaynak kodu
kapalı bir repoda duruyor.

Sitede etkinlik takvimi ve takvim aboneliği, etkinlik arşivi ve galeriler, proje sayfaları,
blog, Ctrl + K ile hızlı arama ve telefona kurulabilen uygulama var. İçeriği ekip, Payload CMS
üzerinden taslak ve canlı önizleme ile yönetiyor.

Sorular ve sponsorluk için: [techbuilders@atu.edu.tr](mailto:techbuilders@atu.edu.tr) veya
[atutechbuilders@gmail.com](mailto:atutechbuilders@gmail.com)

---

© 2026 ATÜ TechBuilders. Screenshots and samples are shared so people can see our work; the
full source code is not open.
