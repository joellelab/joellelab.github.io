# Joelle's Lab Website — Migration & Deployment Notes

This repository contains the official static website for **Joelle's Lab** (Prof. Jun Wang, Department of Chemistry, Hong Kong Baptist University), migrated from Wix (`joellehkbu.wixsite.com/home`) to **Hugo** for free, high-speed hosting on **GitHub Pages** with zero Wix branding and zero storage caps.

## Local Preview
```bash
hugo server -D
```
Then open `http://localhost:1313/` in your browser.

## Deploying to GitHub Pages
1. Create a new GitHub repository (e.g. `joellelab.github.io` or `jolle_lab`).
2. Push this directory to the `main` branch:
   ```bash
   git add .
   git commit -m "Initial Joelle's Lab website"
   git remote add origin https://github.com/<your-org>/<your-repo>.git
   git push -u origin main
   ```
3. In GitHub repository **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
4. The included workflow `.github/workflows/deploy.yml` automatically builds with Hugo and deploys to GitHub Pages on every push to `main`.

## Updating Content
- **Add a new publication:** Edit `data/publications.yaml` and drop the TOC graphic in `static/media/web/` (and `static/media/full/` for high-res lightbox).
- **Add a news item / event / blog post:** Add a Markdown file in `content/post/` and (if featured on `/news/` or `/event/`) add an entry to `data/news.yaml` or `data/events.yaml`.
- **Update team members or alumni:** Edit `data/team.yaml`.

## Media Migration & Verification Summary
- **260** local media assets are mirrored as paired optimized WebP files (`260` files in `static/media/web/` for fast inline rendering + `260` files in `static/media/full/` up to 3200 px wide for fullscreen lightbox viewing), comprising `250 / 351` live Wix CDN assets (`HTTP 200`, up to `8256×5504` px) plus all **10 / 10** user-supplied graphical abstracts restoring every previously 403-deleted `/publications/` TOC graphic (`#47`, `#42`, `#27`, `#23`, `#14`, `#12`, `#9`, `#4`, `#2`, and `#1`).
  - Full inspection of all **120** Wix Blog v3 API `richContent` records (`/_api/communities-blog-node-api/v3/posts?fieldsets=RICH_CONTENT`) confirmed that the origin Wix blog uses standard Ricos `PARAGRAPH` (`864`), `IMAGE` (`249`), `CAPTION` (`44`), and `ORDERED_LIST` (`1`) nodes (`0` `GALLERY` or `VIDEO` nodes).
  - Recovered and restored **9** live post body photos (including Wix Blog `media.wixMedia.image` cover portraits not duplicated in Ricos body nodes for `dr-yang-zhiping`, `law-hoi-kit`, and `chow-kenyon`, plus live cross-referenced photos for `tao-sichen`, `happy-hour-group-dinner-in-shenzhen`, `our-group-members-received-offers`, `research-information-asymmetric-synthesis-of-flavanols`, `new-year-hiking-in-sai-kung`, and `happy-birthday-to-professor-wang-1`), **10** missing `cover_image` frontmatter thumbnails, **12** `/news/` card photos (including **7** `srcSet`-only 2023–2024 news photos on `/news/`), and **2** additional journal cover graphics on `/publications/` (`#60` and `#44`).
- **101** older media references return **HTTP 403 Forbidden** directly on Wix's own CDN (`static.wixstatic.com/media/...` for both raw URLs and `/v1/fill/...` transforms) and render as broken empty boxes (`naturalWidth = 0`) on the live origin Wix site itself in Google Chrome — confirming they were previously removed from Wix Media Manager to stay under Wix's free-tier storage quota. Those dead references were cleanly stripped so the migrated site has **zero broken images**.

### Older Posts & Publications With Genuinely Deleted Origin Wix Media (`HTTP 403` on Live Wix)
- **`data/publications.yaml`**: **0** missing TOC graphics (`10 / 10` previously `HTTP 403` TOC graphics — `#47`, `#42`, `#27`, `#23`, `#14`, `#12`, `#9`, `#4`, `#2`, and `#1` — have all been 100% restored from user-supplied graphical abstracts; `#51`, `#6`, and `#3` are book/review items that had no image on Wix).
- **Posts where all original Wix images return `HTTP 403` on live Wix (13 older posts)**:
  - `content/post/cheng-jiangtao.md` (`50eee5_7180f7ef4661460188e7a86eda94295a~mv2.jpg`)
  - `content/post/congradulation-for-the-graduation-of-our-three-undergraduate-students.md` (3 images)
  - `content/post/congratulations-to-ms-ka-yan-ngai-for-persuing-her-phd-in-prof-gaunt-s-group.md` (2 images)
  - `content/post/dears-in-nara.md` (`50eee5_a60eac4af0954ad2a8bbfe8cdaca57ba~mv2.jpg`)
  - `content/post/dr-fang-zheng.md` (`50eee5_c646079c3f5f485f81164e224c82cc3c~mv2.jpg`)
  - `content/post/dr-wang-jun-participated-in-the-2021-pacifichem-and-gave-a-presentation.md` (`50eee5_5cfc408c5777452198327e1bdae38d6c~mv2.png`)
  - `content/post/dr-wang-zihao.md` (`50eee5_bfbfb25a096f4d2bb3907b740fbdb5d0~mv2.jpg`)
  - `content/post/pretty-reaction.md` (2 images)
  - `content/post/reunion-at-ccs-symposium.md` (`50eee5_248b84ecd6e44130b0b417a51529b521~mv2.jpg`)
  - `content/post/the-visit-to-hong-kong-museum-of-art.md` (3 images)
  - `content/post/visiting-miss-you-much-leslie-exhibition.md` (2 images)
  - `content/post/welcome-professor-han-libiao.md` (`50eee5_0c6e3785c2a849b29c9195627dae3d30~mv2.jpg`)
  - `content/post/zeng-ya.md` (`50eee5_4426a5a48103472086ed9ab08d5c7bc0~mv2.jpg`)
  - *(Note: `content/post/gu-xiaodong.md` and `content/post/jiang-yanxin.md` never had an image uploaded in Wix Blog.)*
- **Multi-photo posts retaining all surviving live photos after stripping `HTTP 403` images (22 posts)**:
  - `bbq-at-tai-po-market.md`, `celebrating-joelle-lab-s-12th-birthday.md`, `celebrating-the-10th-birthday-of-joelle-s-lab.md`, `congratulation-for-the-graduation-of-dr-wang-zihao.md`, `congratulations-for-the-graduation-of-dr-jiang-yanxin.md`, `congratulations-to-miss-luo-shihui-for-passing-her-viva.md`, `congratulations-to-mr-gu-xiaodong-for-winning-the-poster-award-at-the-30th-symposium-on-chemistry-p.md`, `congratulations-to-mr-jiang-yanxin-for-passing-his-oral-defense.md`, `drink-walk.md`, `fishing-cuttlefish-in-tseung-kwan-o.md`, `having-buffet-in-gyu-kaku.md`, `hiking-at-lion-rock.md`, `join-the-the-28th-symposium-on-chemistry-postgraduate-research-in-hong-kong.md`, `li-xinhan.md`, `luo-shihui.md`, `november-6-2021-hiking-at-shing-mun-reservoir.md`, `our-paper-was-highlighted-by-chinese-chemical-letters-wechat-official-accounts.md`, `prof-minhua-shao-from-hkust-visited-hong-kong-baptist-university.md`, `prof-qiu-wang-and-prof-li-wen-xu-visited-hong-kong-baptist-university.md`, `professor-hideki-yorimitsu-visited-baptist-university.md`, `we-attended-the-13th-national-p-related-chemistry-and-chemical-engineering-conference.md`, and `year-end-party.md`.
