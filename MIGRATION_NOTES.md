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
- **Add a new publication:** Edit `data/publications.yaml` and drop the TOC graphic in `static/media/web/`.
- **Add a news item / event / blog post:** Add a Markdown file in `content/post/` and (if featured on `/news/` or `/event/`) add an entry to `data/news.yaml` or `data/events.yaml`.
- **Update team members or alumni:** Edit `data/team.yaml`.

## Media Migration Summary
- **241 / 341** referenced media assets were live on Wix CDN, downloaded at full original resolution (up to `8256×5504` px), and saved locally as optimized WebP files (`static/media/web/` for fast inline rendering + `static/media/full/` up to 3200 px wide for fullscreen lightbox viewing).
- **100** older media references returned **HTTP 403 Forbidden** directly on Wix's own CDN (indicating they were previously removed from Wix Media Manager to stay under Wix's free storage quota). References to those already-unavailable images were cleanly stripped so the site has **zero broken images**.

### Pages & Older Posts Affected by Already-Deleted Wix Media
#### Core Data Files
- **`data/events.yaml`**: 2 unavailable Wix image(s) omitted
  - `Celebrating the 10th birthday of Joelle's Lab!` (`50eee5_9ce7b00f44374eb88246c90f5a3b3236~mv2.jpg`)
  - `Hiking at Shing Mun Reservoir.` (`50eee5_07e86132553240b99d629c80fe67af46~mv2.jpg`)
- **`data/news.yaml`**: 1 unavailable Wix image(s) omitted
  - `Professor. Hideki Yorimitsu visited Baptist University` (`50eee5_0e02e7d6f87f4c2784fdcfeec094de1a~mv2.jpg`)
- **`data/publications.yaml`**: 20 unavailable Wix image(s) omitted
  - `47` (`50eee5_afb0b90a857848359e7f30887e65dda5~mv2.png`)
  - `47` (`50eee5_afb0b90a857848359e7f30887e65dda5~mv2.png`)
  - `42` (`50eee5_eb6cebbe58794caf97203489285d095b~mv2.jpg`)
  - `42` (`50eee5_eb6cebbe58794caf97203489285d095b~mv2.jpg`)
  - `27` (`50eee5_68a3bcd692de4df388b1a0e80e1f45ca~mv2.png`)
  - `27` (`50eee5_68a3bcd692de4df388b1a0e80e1f45ca~mv2.png`)
  - `23` (`50eee5_6182edda95014f18bd9f2aa395ae9562~mv2.jpg`)
  - `23` (`50eee5_6182edda95014f18bd9f2aa395ae9562~mv2.jpg`)
  - `14` (`50eee5_20160bdfcd024fe6bb40c5ad0cb8b32c~mv2.jpg`)
  - `14` (`50eee5_20160bdfcd024fe6bb40c5ad0cb8b32c~mv2.jpg`)
  - `12` (`50eee5_b1edf16bb015403d9cbd58cb1bc70a0b~mv2.jpg`)
  - `12` (`50eee5_b1edf16bb015403d9cbd58cb1bc70a0b~mv2.jpg`)
  - `9` (`50eee5_c6982f9fbcf64f819db4a2f427e0c69a~mv2.jpg`)
  - `9` (`50eee5_c6982f9fbcf64f819db4a2f427e0c69a~mv2.jpg`)
  - `4` (`50eee5_2b4b26502edd46d884ca48f5cd2a284c~mv2.jpg`)

#### Older Blog Posts (40 posts)
- `content/post/bbq-at-tai-po-market.md`: 1 unavailable image(s) (`50eee5_3aa6850a91fa49108a52dbc44881bae5~mv2.jpg`)
- `content/post/celebrating-joelle-lab-s-12th-birthday.md`: 1 unavailable image(s) (`50eee5_fc3530cb74844ce286c3a8b75b07a5c6~mv2.jpg`)
- `content/post/celebrating-the-10th-birthday-of-joelle-s-lab.md`: 5 unavailable image(s) (`50eee5_30b2b5c2f1f444db963f8cebf53e28a2~mv2.jpg, 50eee5_67b2013cfaa348c28387e1faf3a9a550~mv2.jpg, 50eee5_97b8e2eb8a424736a28dad75e7fbacca~mv2.jpg`...)
- `content/post/cheng-jiangtao.md`: 1 unavailable image(s) (`50eee5_7180f7ef4661460188e7a86eda94295a~mv2.jpg`)
- `content/post/congradulation-for-the-graduation-of-our-three-undergraduate-students.md`: 3 unavailable image(s) (`50eee5_0208138ba95243109c32df11520aa6f1~mv2.jpg, 50eee5_9c1cbbd189814168a3bc0ba8391268b3~mv2.jpg, 50eee5_a2543345567144148fa01d8c85c23bfd~mv2.jpg`)
- `content/post/congratulation-for-the-graduation-of-dr-wang-zihao.md`: 1 unavailable image(s) (`50eee5_a2a82b0627f04294ab991b79cc7773bf~mv2.png`)
- `content/post/congratulations-for-the-graduation-of-dr-jiang-yanxin.md`: 6 unavailable image(s) (`50eee5_48792792544c4ad68dea4fb705f78f53~mv2.jpg, 50eee5_81fb010eed6e4f94a0ab659eccec6262~mv2.jpg, 50eee5_8f7b6a48eca94c96b1e34d61d641a924~mv2.jpg`...)
- `content/post/congratulations-to-miss-luo-shihui-for-passing-her-viva.md`: 1 unavailable image(s) (`50eee5_f297107e9f704618803f8691e54f75d0~mv2.jpg`)
- `content/post/congratulations-to-mr-gu-xiaodong-for-winning-the-poster-award-at-the-30th-symposium-on-chemistry-p.md`: 2 unavailable image(s) (`50eee5_1a54869dbc4140aba5f2706849edf3e8~mv2.png, 50eee5_a8c498d11b764bd49d7d326f5e8d33c6~mv2.png`)
- `content/post/congratulations-to-mr-jiang-yanxin-for-passing-his-oral-defense.md`: 2 unavailable image(s) (`50eee5_1a22988ab4d34a1b9d7af17315d65eb9~mv2.jpg, 50eee5_70177dacf6834e45aeb20c8c261a5464~mv2.jpg`)
- `content/post/congratulations-to-ms-ka-yan-ngai-for-persuing-her-phd-in-prof-gaunt-s-group.md`: 2 unavailable image(s) (`50eee5_291915112802460586591dd76ba09ff5~mv2.jpg, 50eee5_dd1082a8f6904a4eadf72ae0431cd748~mv2.jpg`)
- `content/post/dears-in-nara.md`: 1 unavailable image(s) (`50eee5_a60eac4af0954ad2a8bbfe8cdaca57ba~mv2.jpg`)
- `content/post/dr-fang-zheng.md`: 1 unavailable image(s) (`50eee5_c646079c3f5f485f81164e224c82cc3c~mv2.jpg`)
- `content/post/dr-wang-jun-participated-in-the-2021-pacifichem-and-gave-a-presentation.md`: 1 unavailable image(s) (`50eee5_5cfc408c5777452198327e1bdae38d6c~mv2.png`)
- `content/post/dr-wang-zihao.md`: 1 unavailable image(s) (`50eee5_bfbfb25a096f4d2bb3907b740fbdb5d0~mv2.jpg`)
- `content/post/drink-walk.md`: 6 unavailable image(s) (`50eee5_2b9a6c0829f846b2b10da556c8681108~mv2.jpg, 50eee5_4e234afc7066489aab32f6b5709f2484~mv2.jpg, 50eee5_52cd8649e7654df6bbee8a509303dc9a~mv2.jpg`...)
- `content/post/fishing-cuttlefish-in-tseung-kwan-o.md`: 4 unavailable image(s) (`50eee5_7180f7ef4661460188e7a86eda94295a~mv2.jpg, 50eee5_83512ba67f974b709dce6b32c5871cab~mv2.jpg, 50eee5_96d602fd218b4bd3bef6b246d9d736e1~mv2.png`...)
- `content/post/happy-hour-group-dinner-in-shenzhen.md`: 5 unavailable image(s) (`50eee5_0f4884b2639a4f14a5735c6c76e99465~mv2.jpg, 50eee5_6b7b9b933fbd4e31aa8fc262fb7b5a07~mv2.jpg, 50eee5_f386a3ff64414836be0c1de11bce7a50~mv2.jpg`...)
- `content/post/having-buffet-in-gyu-kaku.md`: 2 unavailable image(s) (`50eee5_4dc0ddda11de40848b506bf3cb8070db~mv2.jpg, 50eee5_7b8a2a578ed84f4680a3b26c0d620a8c~mv2.jpg`)
- `content/post/hiking-at-lion-rock.md`: 2 unavailable image(s) (`50eee5_61b6ef91665943148c78937c506b83bc~mv2.jpg, 50eee5_6cf885e38e71456fbaf35cec370849ea~mv2.jpg`)
- `content/post/join-the-the-28th-symposium-on-chemistry-postgraduate-research-in-hong-kong.md`: 1 unavailable image(s) (`50eee5_91bc14374d9140d4a721ee96978c6c59~mv2.jpg`)
- `content/post/li-xinhan.md`: 1 unavailable image(s) (`50eee5_af765b7fe4624c11a78b3e9bde5834bd~mv2.png`)
- `content/post/luo-shihui.md`: 1 unavailable image(s) (`50eee5_de33b7757b7f4c2e8dc832421a7012e6~mv2.jpg`)
- `content/post/november-6-2021-hiking-at-shing-mun-reservoir.md`: 1 unavailable image(s) (`50eee5_49e76b89d2d1406da18bedc670e81fad~mv2.jpg`)
- `content/post/our-group-members-received-offers.md`: 3 unavailable image(s) (`50eee5_0208138ba95243109c32df11520aa6f1~mv2.jpg, 50eee5_2287d4abec534edb97d64717952d5104~mv2.jpg, 50eee5_65d87323ab604f44b71f3ace200cac7c~mv2.png`)
- `content/post/our-paper-was-highlighted-by-chinese-chemical-letters-wechat-official-accounts.md`: 2 unavailable image(s) (`50eee5_0858ba650a314301975a139c0a8f0df8~mv2.png, 50eee5_4aad8c3cb45b4abb9ec899145512161b~mv2.png`)
- `content/post/pretty-reaction.md`: 2 unavailable image(s) (`50eee5_35607a92c8f34a42b3a387593bedae4c~mv2.jpg, 50eee5_b3dccd12af674c8e9f43cfeb7a65f926~mv2.jpg`)
- `content/post/prof-minhua-shao-from-hkust-visited-hong-kong-baptist-university.md`: 1 unavailable image(s) (`50eee5_d56af7c03d734d6685152fa87a154d9d~mv2.jpg`)
- `content/post/prof-qiu-wang-and-prof-li-wen-xu-visited-hong-kong-baptist-university.md`: 3 unavailable image(s) (`50eee5_0751c3d3dff54e54a25d2b2464ad0722~mv2.jpg, 50eee5_39a67ab1ecf2430398e9ae9e88898bbf~mv2.jpg, 50eee5_4a08b8a33096434781e4515c9a218f66~mv2.jpg`)
- `content/post/professor-hideki-yorimitsu-visited-baptist-university.md`: 4 unavailable image(s) (`50eee5_07dc9739344b408c9b623fe2e6ffa2d9~mv2.jpg, 50eee5_0e02e7d6f87f4c2784fdcfeec094de1a~mv2.jpg, 50eee5_4c9bc197672242afa89500aa1247198c~mv2.jpg`...)
- `content/post/research-information-asymmetric-synthesis-of-flavanols.md`: 1 unavailable image(s) (`50eee5_d62d1aecaade4bd09e31c62b75bac029~mv2.png`)
- `content/post/research-information-pyrimidyl-ethers-replace-pivalates-in-asymmetric-enolate-arylation.md`: 1 unavailable image(s) (`50eee5_bf1fb17985ce4958bf1549451cb63db6~mv2.jpg`)
- `content/post/reunion-at-ccs-symposium.md`: 1 unavailable image(s) (`50eee5_248b84ecd6e44130b0b417a51529b521~mv2.jpg`)
- `content/post/tao-sichen.md`: 1 unavailable image(s) (`50eee5_35b2f7c24cea404d808ddb83ffa6d2ef~mv2.jpg`)
- `content/post/the-visit-to-hong-kong-museum-of-art.md`: 3 unavailable image(s) (`50eee5_7ba12c5acf034b9585e27060c1e243de~mv2.png, 50eee5_85935650eb484d07a0889f10fffb3988~mv2.png, 50eee5_8c1531c6da3441ed8121859e2a99bbc4~mv2.png`)
- `content/post/visiting-miss-you-much-leslie-exhibition.md`: 2 unavailable image(s) (`50eee5_636c13f4b7924847bf791629cbea64ce~mv2.jpg, 50eee5_788a98188c7342c6b2d2e8b3e413d938~mv2.jpg`)
- `content/post/we-attended-the-13th-national-p-related-chemistry-and-chemical-engineering-conference.md`: 9 unavailable image(s) (`50eee5_033fa90275454efb916dff2239098cbe~mv2.jpg, 50eee5_23dce61431eb46928796ba664d56baa6~mv2.jpg, 50eee5_3d75f2724b044c9296dc7f473d89dba3~mv2.jpg`...)
- `content/post/welcome-professor-han-libiao.md`: 1 unavailable image(s) (`50eee5_0c6e3785c2a849b29c9195627dae3d30~mv2.jpg`)
- `content/post/year-end-party.md`: 4 unavailable image(s) (`50eee5_854a2af4d4444157bd26cdfc6090b8de~mv2.jpg, 50eee5_b548bcf97fd1438ba64df5703d6de069~mv2.jpg, 50eee5_c77e85db3a0d4b94b6c6811a5a572afc~mv2.jpg`...)
- `content/post/zeng-ya.md`: 1 unavailable image(s) (`50eee5_4426a5a48103472086ed9ab08d5c7bc0~mv2.jpg`)
