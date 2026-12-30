# `kr-overseas-duty` — Project Rules

- Model: `M10` (`South Korea 2026`, `timeZone: Asia/Seoul`, bilingual `ko` + `en`).
- Source of truth: [docs/LAW-SPEC.md](docs/LAW-SPEC.md) (`R0-VERIFIED`).
- All calculations use exact BigInt integer arithmetic via `calculator-kit v1.1.0` (`tools/calculator-kit/descriptor.json` == `calc-descriptor.js` + `calc.js`).
- Run `node tools/verify.mjs` and `node tools/smoke.mjs` before any commit.
