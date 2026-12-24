# SortSignal · 분리배출 질문의 다음 한 가지

A small offline Korean question router for recycling uncertainty. It does **not** decide whether, where, or when an item may legally be discarded. It suggests the next detail to check: material/marking, residue, whether parts separate, or municipal guidance. For ambiguity it asks for one item and one question. The UI never asks for an address. This is an experimental demo, not a verified service.

**Demo:** [103-second video](https://youtu.be/Q-NIByWFg5c) · [ForgeHacks 2026 submission](https://devpost.com/software/sortsignal) (AI for Social Good, submitted Dec 24, 2026).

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

`index.html`을 바로 열면 브라우저 안에서만 작동합니다. 입력은 외부 전송·저장하지 않습니다. 모델과 키워드가 같은 범주를 고르면 확인할 질문을 보여 주고, 다르면 보류합니다. 실제 배출 가능 여부는 판정하지 않고 정식 안내를 참조하도록 합니다. 테스트는 합성 한국어 문장만 사용했으며, 새 현장 데이터에서 성능을 검증하진 않았습니다. 모델 단독은 범위 밖 질문을 8개 중 6개 잘못 분류했습니다. 12월 24일 Chrome 데스크톱에서 화면과 키보드 탐색을 확인했습니다. 모바일 실기 검증은 하지 않았습니다.

## Attribution and status

Independent experimental prototype created with AI coding assistance during the ForgeHacks build window, starting Dec 20, 2026 at 12 PM ET / Dec 21 at 02:00 KST. No EcoCache, Smart Construction Safety, or existing contest project source was reused. This repository contains an AI-assisted prototype, synthetic fixtures, implementation and reproducibility checks. The entrant directed and approved the project and its publication; AI assistance produced the implementation, evaluation fixtures, tests and caption-led demo. No claim of independently hand-written code or independently collected real-world data is made. The event’s final checklist includes a publicly viewable demo video up to 3 minutes, accessible source plus README, and a written explanation. [Official ForgeHacks rules](https://forgehacks-december-2026.devpost.com/rules)

## 24 December follow-up
See QA_2026-12-24.md for the fixed 36-case synthetic challenge, actual Chrome desktop interaction checks, modest agreement improvement with tradeoffs, and demo storyboard. Run `node score.cjs` to reproduce that second evaluation. Original results unchanged; mobile not separately tested.
