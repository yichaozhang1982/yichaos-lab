# Yichao's Storybook

A small, static research-notebook website for **Yichao Zhang** (Tongji University), built around two research stories:

> **时序博弈**  
> 时间有限，合作发生。  
> *Limitation of Time Promotes Cooperation in Structured Collaboration Systems*  
> IEEE Transactions on Network Science and Engineering, 12(1), 4–12, 2025.

**Live:** <https://yichaozhang1982.github.io/yichaos-lab/>  
**English edition:** <https://yichaozhang1982.github.io/yichaos-lab/en/>  
**Repository:** <https://github.com/yichaozhang1982/yichaos-lab>

## Pages

- `index.html` — landing page: hero, 时序博弈 feature, 造楼机 feature, 传声筒 feature, research themes, selected publications, PI portrait, team photo grid, bio modal, alumni links, and contact.
- `alumni.html` — directory for seven graduated students, linked from the bottom of the current-student section. Three entries (`杨玥`, `汪宇晗`, `王泽鉴`) include portraits, biographies, education, research interests, and contact links; the remaining entries show basic information.
- `en/` — English edition with matching structure: `index.html`, `story-001.html`, `story-002.html`, `story-003.html`, `alumni.html`, and English `team.js`/`site.js`/`game.js` under `en/assets/js/`.
- `story-001.html` — 《时序博弈》long-form story: the problem, the temporal-game model, an interactive 24-hour allocator, the two original figures, the human experiments, the mechanism, media coverage, the paper, and the embedded **策略战争 2.0** archive.
- `story-002.html` — 《造楼机》story: Tianchan construction scenario, SACC, R-HAPPO, CASH, both construction papers (TMLR 2026 and AAAI 2027), and an embedded interactive prototype.
- `story-003.html` — 《传声筒》story: MAIC, next-participant prediction in tag-based cascades, knowledge distillation, interest-aware heterogeneous diffusion graphs, multi-agent interest coordination, the four-paper research series, and MAIC code.
- `construction/` — the provided static **多机器人协作与调度原型系统** package (index + CSS/JS/JSON + assets + citations + engineering media + SACC/R-HAPPO/CASH modules). Its deployment docs and manifest are intentionally excluded from the public copy.
- `assets/game/comic/` — 15-panel prologue comic from 策略战争 2.0.
- `assets/game/ui/` — original lobby, preparation, request, and response interface screenshots.
- `assets/game/logo.png` — original game logo.
- `assets/paper/limitation-of-time.pdf` — author-provided PDF of the Story 001 paper.
- `assets/paper/sacc-stage-aware.pdf` — published TMLR version of the SACC paper.
- `assets/paper/maic-aaai2027.bib` — BibTeX entry for MAIC (AAAI 2027).
- `assets/img/figure-01.png` — Figure 1, rendered from the supplied original PDF.
- `assets/img/figure-02.png` — Figure 2, rendered from the supplied original PDF.
- `assets/img/figure-04.png` — Figure 4 (human results), extracted from the paper for the evidence section.
- `assets/img/og-cover.png`, `assets/img/og-cover-en.png` — Chinese and English social sharing cards.
- `assets/img/team/` — portraits and team member data used by the homepage team section.
- `assets/img/alumni/` — portraits for the detailed alumni entries (`yang-yue.jpg`, `wang-yuhan.jpg`, `wang-zejian.jpg`).
- `assets/img/maic/` — six figures from the MAIC news article and paper (task, framework, IHDG, multi-agent module, results table, and semantic-edge corruption experiment), plus the bilingual three-step overview `maic-flow.png` / `maic-flow-en.png` and the chapter 01 hashtag-post figure `maic-tag-tweets.png` / `maic-tag-tweets-en.png`.
- `assets/js/team.js` — team bio modal data and interaction.
- `docs/preview-home.jpg`, `docs/preview-story.jpg`, `docs/preview-game.jpg`, `docs/preview-team.jpg`, `docs/preview-profile.jpg`, `docs/preview-alumni.jpg`, `docs/preview-story-002.jpg` — screenshots of the finished pages, game archive, team section, PI profile, alumni page, and construction story.
- `docs/preview-en-home.jpg`, `docs/preview-en-story-001.jpg`, `docs/preview-en-story-002.jpg`, `docs/preview-en-alumni.jpg` — screenshots of the English edition.

## Run locally

No build step or dependencies are required. Either open `index.html` directly, or serve the folder:

```bash
python -m http.server 8765
# http://127.0.0.1:8765/
```

## Design notes

- Editorial layout with a paper, ink, signal-red and lime palette.
- System fonts only (Georgia / Source Han Serif / Segoe UI / Consolas), so the site works offline.
- Responsive at desktop, tablet and phone widths.
- Minimum explicit typography is raised to 10px (`0.625rem`); the English edition uses the same CSS.
- The homepage “Selected work” list is limited to 2025 onward; older papers are no longer shown on the homepage.
- Accessible focus states, keyboard lightbox, reduced-motion support, and a mobile menu with scroll lock.
- The 24-hour allocator is a conceptual demonstration, not a reproduction of the original experiment interface.
- The 策略战争 2.0 appendix is a static archive: comic carousel, original interface screenshots, rules, and a reconstructed console. It does **not** run the multiplayer backend.
- Team photos are shown in a responsive 5/4/3/2-column grid; clicking the PI portrait or any student card opens a bio modal with research interests and a link to the ADMIS profile.
- The 造楼机 story links to a full static prototype under `construction/`, including the embedded SACC, R-HAPPO, and CASH modules. The prototype's `apiMode` is `static`, so built-in replays work without a backend; custom CASH region/parameter recalculation remains a separate server-side feature.
- The two long `tianchan-leveling` field clips were re-encoded from the supplied 960×544 source (H.264 CRF 29, AAC 64 kbps) so each file stays below the GitHub API upload limit. Other prototype media are unchanged.

## Content and credits

- Paper: Y. Zhang, J. Wang, G. Wen, J. Guan, S. Zhou, G. Chen, K. Chatterjee, M. Perc, “Limitation of Time Promotes Cooperation in Structured Collaboration Systems,” *IEEE Transactions on Network Science and Engineering*, vol. 12, no. 1, pp. 4–12, 2025. DOI: [10.1109/TNSE.2024.3481434](https://doi.org/10.1109/TNSE.2024.3481434).
- Data: [figshare 24171927](https://figshare.com/articles/dataset/Experimental_data_for_limitation_of_time_promotes_cooperation_in_structured_collaboration_systems_/24171927).
- Media coverage: 集智俱乐部, “前沿进展：有限时间资源促进有结构协作系统的合作”, 2024-12-10. [WeChat article](https://mp.weixin.qq.com/s/3OYQ2eCyygYReOuJUQQh7A) · [BAAI mirror](https://hub.baai.ac.cn/view/41706).
- Figures 1, 2 and 4 are reproduced from the paper, © IEEE. They are included here for research communication; please contact the copyright holder for reuse.
- 策略战争 2.0 comic and interface images are from the supplied project, © 同济大学 DMB 实验室. The original platform is a Ruby/Sinatra multiplayer service (Redis, PostgreSQL, Beanstalkd, WebSocket); the public site only preserves its story, rules, and visual archive.
- Team portraits and biographies are sourced from the [ADMIS Lab team page](https://admis-tongji.github.io/team/) and its member pages; photos are © their respective subjects. The homepage uses the lab owner’s portrait in the About card and the ten current students listed by the site owner. Short Chinese bios and research-interest chips are condensed from the ADMIS profiles. `金国栋`'s portrait was replaced with the higher-resolution photo supplied by the site owner.
- Alumni entries (`汪宇晗`, `王泽鉴`, `庄湟新`, `刘甜甜`, `熊敏敏`, `哈木德`) are derived from the supplied `学生信息.xlsx`; `杨玥` and the detailed profiles for `杨玥`, `汪宇晗`, and `王泽鉴` are derived from the supplied `网站人员信息补充` folder. Only public-facing material is displayed; student IDs, phone numbers, and other administrative fields are intentionally omitted.
- 造楼机 / prototype content is from the supplied `construction-static` project. The R-HAPPO paper is **Not Every Predecessor Matters: Ancestor-Conditioned Sequential Policy Optimization** by Linyi Wang, Ziao Qiu, Jia Ma, Yichao Zhang, Jihong Guan, Lingcheng Liu, and Lingrui Chen, accepted to AAAI 2027 (Main Technical Track): [OpenReview](https://openreview.net/forum?id=HvrqG8mKZY) · [R-HAPPO code](https://github.com/Parad1se-one/R-HAPPO). The related SACC paper is TMLR 2026 (published version, 12/2026): [OpenReview](https://openreview.net/forum?id=Wjf2Rs44Zv) · [SACC code](https://github.com/Parad1se-one/sacc-drama) · [PDF](assets/paper/sacc-stage-aware.pdf).
- 传声筒 content is based on the supplied 集智俱乐部《论文速递》news manuscript and the MAIC paper **MAIC: Multi-Agent Interest Coordination Model for Cascade Prediction in Social Networks** by Yichao Zhang, Junxi Peng, Wengen Li, and Zhiwei Cao, accepted to AAAI 2027. Code: [MAIC-cascade-prediction](https://github.com/PPXppx0210/MAIC-cascade-prediction). The six figures are from the supplied news manuscript/paper. The supplied MAIC PDF is an anonymized review version and is **not** hosted.
- The supplied AAAI PDFs (R-HAPPO and MAIC) are anonymized review versions whose footers restrict public distribution; they are **not** included in the public site. The stories link to public papers/code where available.

## Deployment

The site is published with GitHub Pages from the `main` branch, repository root:

- Repository: `yichaozhang1982/yichaos-lab`
- Pages URL: `https://yichaozhang1982.github.io/yichaos-lab/`
- `sitemap.xml`, `robots.txt` and `.nojekyll` are included.

For a custom domain, add a `CNAME` file and update the canonical / `og:url` / `og:image` URLs in both HTML files. The screenshots in `docs/` are documentation previews; they are not loaded by the site.
