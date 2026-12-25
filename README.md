# SortSignal · 분리배출 질문의 다음 한 가지

A small offline Korean question router for recycling uncertainty. It does **not** decide whether, where, or when an item may legally be discarded. It suggests the next detail to check: material/marking, residue, whether parts separate, or municipal guidance. For ambiguity it asks for one item and one question. The UI never asks for an address. This is an experimental demo, not a verified service.

**Demo:** [Live page (GitHub Pages)](https://tommy02622.github.io/SortSignal-ForgeHacks/) · [103-second video](https://youtu.be/Q-NIByWFg5c) · [ForgeHacks 2026 submission](https://devpost.com/software/sortsignal) (AI for Social Good, submitted Dec 24, 2026). The live page is the same single-file app (`index.html`); it runs entirely in the browser and makes no network requests.

## Run

- Open `index.html` directly in a recent Chrome, Edge or Firefox. No Python, server, installation, API key or network is needed. Example prompts and the interface language toggle are included; model inputs are Korean only.
- `node evaluate.cjs` runs the deterministic evaluation and a DOM event smoke test. Node.js 18+ expected; verified with **24.24.0**. No npm dependencies. The exact application scripts were executed in Node using a mocked DOM; Chrome desktop interaction was separately verified on December 24 (see QA).
- The single HTML file embeds only training examples, the classifier, and UI code. The classifier fits in-browser at startup. No telemetry, storage, network calls, external data or fonts. The source and evaluation fixtures are separate files.

## AI and comparison

Character bi/trigram TF-IDF with normalized class centroids and cosine scoring is learned from 48 synthetic, manually curated Korean examples. A grid selected similarity/margin/known-feature cutoffs on a separate 18-case development fixture only. Keyword routes are a transparent baseline; ambiguous baseline hits abstain. The UI shows both, withholds a specific answer on disagreement, and does not display scores as probabilities. This agreement behavior was added after inspecting the first test and **was not selected on a fresh holdout**.

Frozen test: 24 additional synthetic examples (16 in-domain, 8 unknown / mixed / irrelevant). Dataset labels and examples are original to this prototype; family IDs and normalized exact texts do not overlap across splits. This is not blinded, representative user data; all examples were curated in a single development session. Results are fixture behavior, not production accuracy.

| Route | Correct incl. unknown | Correct in-domain | Unknown incorrectly routed | Macro-F1 (5 labels) |
|---|---:|---:|---:|---:|
| Learned n-gram | 16/24 | 14/16 | 6/8 | .701 |
| Keywords | 18/24 | 11/16 | 1/8 | .759 |
| Agreement (post-hoc UI) | 18/24 | 11/16 | 1/8 | .759 |

The learned classifier covers more in-domain requests here but also over-routes unrelated questions. Agreement merely ties the keyword baseline on this fixture. Do not claim improvement, broad generalization, ordinance coverage, or real-world usability. Prioritize next: a separate independent set with ambiguous mixed-intent and realistic short questions, fixed acceptance criteria, and a browser visual/accessibility check.

## 한국어 안내

`index.html`을 바로 열면 브라우저 안에서만 작동합니다. 입력은 외부 전송·저장하지 않습니다. 모델과 키워드가 같은 범주를 고르면 확인할 질문을 보여 주고, 다르면 보류합니다. 실제 배출 가능 여부는 판정하지 않고 정식 안내를 참조하도록 합니다. 테스트는 합성 한국어 문장만 사용했으며, 새 현장 데이터에서 성능을 검증하진 않았습니다. 모델 단독은 범위 밖 질문을 8개 중 6개 잘못 분류했습니다. 12월 24일 Chrome 데스크톱에서 화면과 키보드 탐색을 확인했습니다. 12월 25일에는 화면을 인디고 키네틱 다크 테마로 새로 디자인했습니다(분류기·키워드 규칙·임계값·평가 픽스처는 변경 없음, 화면에는 실제 엔진 출력만 표시하고 정확도·확신도 같은 수치는 표시하지 않음, 모션은 `prefers-reduced-motion` 존중). 12월 25일에는 배포된 GitHub Pages 페이지를 Chromium 모바일 뷰포트 에뮬레이션(390×844, 320×640)과 데스크톱(1363 px)으로 열어 가로 스크롤 없음, 예시·입력·언어 전환 동작, 버튼 높이 44 px를 확인했습니다. 실제 휴대폰 기기에서는 검증하지 않았습니다.

## Attribution and status

Independent experimental prototype created with AI coding assistance during the ForgeHacks build window, starting Dec 20, 2026 at 12 PM ET / Dec 21 at 02:00 KST. No EcoCache, Smart Construction Safety, or existing contest project source was reused. This repository contains an AI-assisted prototype, synthetic fixtures, implementation and reproducibility checks. The entrant directed and approved the project and its publication; AI assistance produced the implementation, evaluation fixtures, tests and caption-led demo. No claim of independently hand-written code or independently collected real-world data is made. The event’s final checklist includes a publicly viewable demo video up to 3 minutes, accessible source plus README, and a written explanation. [Official ForgeHacks rules](https://forgehacks-december-2026.devpost.com/rules)

## 24 December follow-up
See QA_2026-12-24.md for the fixed 36-case synthetic challenge, actual Chrome desktop interaction checks, modest agreement improvement with tradeoffs, and demo storyboard. Run `node score.cjs` to reproduce that second evaluation. Original results unchanged; mobile not separately tested.

## 25 December deployment note
Published via GitHub Pages at https://tommy02622.github.io/SortSignal-ForgeHacks/ . Before deployment the layout was rechecked in headless Chromium viewport emulation (390×844 and 320×640 mobile, 1363×900 desktop): no horizontal overflow, example/submit/language controls working, both methods shown and disagreement abstained. One CSS-only change was made: `min-height: 44px` on buttons so the example chips and controls meet a 44 px tap-target height (they were 32–42 px). No classifier, model, fixture, threshold or disclaimer text was changed; `node evaluate.cjs` and `node score.cjs` produce the same results as before. This was viewport emulation, not a physical phone test.

## 25 December — Indigo Kinetic UI redesign
The single-file UI was redesigned to an indigo night-navy "kinetic" theme: a dark `#070914` background with low-opacity sapphire/violet/coral ambient glows, frosted glass cards, a floating top bar (inline SVG signal-wave logo, `100% On-Device` badge, KO/EN segmented toggle), a command-palette-style input with a gradient focus glow and six example chips (all at least 44 px tall), and a three-column bento layout. The left card shows the learned character n-gram route's actual predicted category, the right card shows the keyword-rule route's actual predicted category, and the centre card shows the agreement result and follow-up question inside slowly pulsing concentric CSS radar rings, with animated SVG dashed "light-trail" connectors from both route cards into the centre (vertical dotted connectors when stacked on mobile). Agreement is shown in sapphire/violet and disagreement/withheld in amber-coral; no green is used. Only real engine outputs are shown — no accuracy percentages, confidence values or timings appear anywhere.

All motion is CSS/SVG only: still a single self-contained `index.html` with no external requests, fonts or CDNs, and the CSP is unchanged. Motion is disabled under `prefers-reduced-motion: reduce`. No classifier, training examples, keyword rules, thresholds or evaluation fixtures were changed; `node evaluate.cjs` and `node score.cjs` produce the same results as before (test 16/24, 18/24, 18/24; challenge 28/36, 27/36, 28/36). After the redesign was pushed, the live GitHub Pages URL was re-checked in Windows Chrome (desktop) and headless Chromium viewport emulation (390×844 mobile): no horizontal overflow, example chip / custom Enter submit / withheld case / EN toggle working, no console errors, and no network request beyond the page itself.
