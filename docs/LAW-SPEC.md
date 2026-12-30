# LAW-SPEC — `kr-overseas-duty` (`South Korea` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `kr-overseas-duty`
- **Primary Model / Region**: `M10` (L2) · `KR` (`timeZone`: `Asia/Seoul`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Single-Year Statutory Reference (`2026`)*: Evaluates South Korea personal-use overseas direct purchase (*해외직구*, *자가사용 특송물품 / 국제우편물*) de minimis exemption (*소액물품 면세* — list clearance *목록통관* vs general clearance *일반통관*), full-CIF taxable value cliff, low-value air personal-use freight cap (*관세법 시행규칙 제4조의3*), HS-category itemized customs duty (*관세*), 2023-amended postal simplified tariff (*간이세율 별표 2* + VAT Art. 27(8) exemption), per-unit luxury Individual Consumption Tax (*개별소비세*) & Education Tax (*교육세*), and import Value-Added Tax (*부가가치세* `10%`) under the Customs Act (*관세법*), VAT Act (*부가가치세법*), Individual Consumption Tax Act (*개별소비세법*), Education Tax Act (*교육세법*), National Treasury Management Act (*국고금 관리법*), and Korea Customs Service (KCS) clearance notices.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30` (Codex Phase R0 audit `01a2c7cb-b7d0-7b73-8f46-b0e8eb0a4b34` — all 2 P0, 6 P1, and 3 P2 findings resolved)
- **Rule pin**:
  - `kr-overseas-duty-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, *관세법* §§ 18, 30, 81, 94; *관세법 시행령* §§ 20, 96 & 별표 2; *관세법 시행규칙* §§ 4의3, 45; *부가가치세법* §§ 27, 29, 30 & 시행령 § 50; *개별소비세법* §§ 1, 8 & 시행령 § 4·별표 1; *교육세법* § 5; *국고금 관리법* § 47; *특송물품 수입통관 사무처리에 관한 고시*; *수입통관 사무처리에 관한 고시* §§ 68, 69):
    - **De Minimis Thresholds (*소액물품 면세 기준*)**:
      - **List Clearance (*목록통관*)**: **`USD $150.00`** for general dispatch countries; **`USD $200.00`** for express courier (*특송화물*) parcels **dispatched from the United States (*미국발*)** under KORUS FTA Art. 7.7 (determined by **country of dispatch**, NOT country of manufacture/origin).
      - **General Clearance (*일반통관*)**: **`USD $150.00`** regardless of dispatch country (including US!) for **list-clearance excluded categories** (*목록통관 배제대상 물품*, KCS Exclusion List including health supplements, processed foods/snacks, pharmaceuticals, functional/unknown-ingredient/hazardous cosmetics, and Radio Waves Act *전파법* telecom/broadcast equipment under Exclusion Item #11) and for **international postal / EMS** shipments (`postal_ems`: USPS/EMS from the US is capped at `$150.00`, not `$200.00`).
      - **Goods Price Basis for Exemption (*물품가격*, *관세법 시행규칙 제45조 제2항 제1호*)**: `itemPrice + originDomesticCost` (plus optional `secondUnitPrice` for heterogeneous luxury items), **EXCLUDING** clearly separated international freight and insurance. (If international freight/insurance is not separately itemized on the invoice, it is included in `물품가격`.)
    - **Full-CIF Taxation Cliff & Low-Value Air Personal-Use Freight Rule (*관세법 시행규칙 제4조의3 제2항 제7호·제3항*)**:
      - Exceeding the de minimis limit (`>$150.00` or `>$200.00`, even by `$0.01`) triggers **FULL CIF taxation** (not excess-only), converted via KCS weekly customs exchange rate (*관세환율*, *관세법 제18조*).
      - **Actual Freight Primary + Low-Value Air Cap**: Actual documented freight (*실운임*, *관세법 제30조 제1항 제6호*, *시행령 제20조*) governs by default. However, for qualifying personal-use air shipments whose non-freight/insurance goods value is **`≤ KRW 200,000`** (*시행규칙 제4조의3 제2항 제7호·제3항*), taxable freight is capped at **`min(seaParcelStandardFreightKrw, actualAirFreightKrw)`**, while **actual landed cost** still uses `actualAirFreightKrw`. When goods value is `> KRW 200,000`, actual freight applies (KCS express standard freight table applies only when actual freight is unseparated/unverifiable).
    - **Two Statutory Tariff Regimes (`tariffMode`)**:
      - **Itemized General Tariff + Import VAT (`itemized_general`)**: Used for express courier (*특송화물*) and postal parcels declared under itemized general clearance. Representative HSK codes & WTO/basic rates: Apparel `6109109000` (`13%`), Footwear `6404110000` (`13%`), Bags `4202211090` (`8%`), General Cosmetics `3304992000` (`6.5%` WTO / `8%` basic), Functional Cosmetics `3304992000` (`6.5%` WTO / `8%` basic, general clearance), General Electronics/IT `8517143000` (`0%` WTO ITA / `8%` basic, list clearance), Radio Waves Act Telecom/Broadcast Electronics `8517143000` (`0%` WTO ITA / `8%` basic, general clearance), Health Supplements `2106909099` (`8%` rep., general clearance), Processed Food `1905901050` (`8%` rep., general clearance), Toys `9503003493` (`8%`), Watches `9102129020` (`8%`), Printed Books `4901101000` (`0%`, **VAT-exempt `면세`** per VAT Act Art. 27 & Enforcement Decree Art. 50 — NOT zero-rated `영세율`). Supports optional `ftaZeroDuty` (`0%` verified origin certificate) OR `customDutyRatePct` (`0.00%`–`100.00%`) override.
      - **Postal Simplified Tariff (`postal_simplified`, *관세법 제81조·시행령 제96조 및 별표 2*, 2023 amendment in force 2026)**: Available ONLY for qualifying `postal_ems` shipments with **goods price `≤ USD $1,000.00`** AND **non-zero customs duty (`appliedDutyRateBps > 0`)**. Under *관세법 제81조* and KCS Postal Clearance Procedure, postal shipments exceeding `USD $1,000.00` require formal general import declaration and are **excluded** from simplified tariff; under *관세법 시행령 제96조 제2항 제1호*, **duty-free / duty-exempt goods** (`electronics_it`, `electronics_radio`, `books`, `ftaZeroDuty`, or `0%` custom rate) are likewise **excluded** from simplified tariff and taxed under itemized general rules (e.g., `$200` EMS IT electronics pays `0%` duty + `10%` VAT = `₩28,000`, never `15%` simplified `₩42,000`). For qualifying taxable postal parcels, the single simplified rate replaces itemized duty/ICT/Education Tax AND is **exempt from 10% Import VAT** under *부가가치세법 제27조 제8호*: **`18%`** for apparel/footwear, **`15%`** for general qualifying goods, and **`15%`** up to `KRW 1,923,000`/unit or **`KRW 288,450 + 45%` on excess over `KRW 1,923,000`/unit** for luxury watches/bags.
    - **Per-Unit Luxury Individual Consumption Tax (*개별소비세*) & Education Tax (*교육세*)**:
      - Applies in `itemized_general` mode to luxury watches (*고급시계*) and luxury bags (*고급가방*) where per-unit `(Taxable Value + Customs Duty) > KRW 2,000,000` (*개별소비세법 제1조·시행령 제4조·별표 1*): **`20%`** ICT on the per-unit excess over `KRW 2,000,000` (`Σ max(0, unitCIF + unitDuty - 2,000,000)`), plus **`30%`** Education Tax on ICT (*교육세법 제5조*). Supports `itemQty` identical units AND an optional 2nd distinct luxury unit price (`secondUnitPriceUsd`) so heterogeneous luxury items (e.g., `₩3,000,000` + `₩1,000,000` → ICT `₩200,000`, not `₩0`) are computed strictly per unit.
    - **Import Value-Added Tax (*부가가치세*, *부가가치세법 제29조·제30조*)**: **`10%`** on `(Taxable Value + Customs Duty + ICT + Education Tax)` in `itemized_general` mode; **exempt (`면세`)** for printed books (*제27조·시행령 제50조*) and qualifying `postal_simplified` parcels (*제27조 제8호*).
    - **Combined Taxation (*합산과세*, *수입통관 사무처리에 관한 고시 제68조·제69조*)**: Combined when (1) split under the **same B/L or AWB** (even if purchased on different dates), OR (2) purchased on the **same date from the same overseas supplier** and split into exempt parcels. Orders purchased on **different dates under separate B/Ls** that arrive on the same day (*입항일*) are **NOT combined**.
    - **Formal Declaration Thresholds (`postal_ems > USD $1,000` / `express > USD $2,000`)**: International postal/EMS shipments exceeding **`USD $1,000.00`** (*국제우편물 수입통관 사무처리에 관한 고시*) and express courier shipments exceeding **`USD $2,000.00`** (*특송물품 수입통관 사무처리에 관한 고시*) require **formal general import declaration** (*일반수입신고*), but remain eligible personal-use imports (not automatically commercial).
    - **Statutory Truncation & Estimator Convention (*국고금 관리법 제47조*)**: Taxable value (*과세가격*) is truncated to integer KRW (**1원 미만 절사**, § 47(2)) and each payable tax line is truncated to `10 KRW` (**10원 미만 절사**, § 47(1)). Cascading each truncated tax line into subsequent tax bases (`Duty -> ICT -> EduTax -> VAT`) is documented as an explicit estimator convention consistent with per-line `10 KRW` statutory collection.
  - **Scope Exclusions**: Alcohol (*주세법*) & tobacco (*담배소비세* / *국민건강증진부담금*), commercial/resale customs brokerage fees & tariff-rate-quota/anti-dumping duties, traveler accompanied baggage (*여행자 휴대품* `$800` allowance), quarantine/KC-radio certification quantity caps (e.g., max 6 bottles of supplements, 1 unit of radio equipment), and multi-category mixed-HS boxes spanning different tariff rates.
  - **Input Validation**: Refuse calculation and retract outputs on negative/non-numeric currency amounts, non-positive exchange rate (`kcsRate <= 0`), non-integer or `< 1` quantity, invalid enum values, `tariffMode = 'postal_simplified'` with `shippingMethod = 'express'`, `tariffMode = 'postal_simplified'` when goods price `> USD $1,000.00` (Art. 81 exclusion), `tariffMode = 'postal_simplified'` on duty-free `0%` goods (Enforcement Decree Art. 96(2)(1) exclusion), `ftaZeroDuty = '1'` or `useCustomDutyRate = '1'` with `tariffMode = 'postal_simplified'`, `ftaZeroDuty = '1'` combined with `useCustomDutyRate = '1'`, `secondUnitPriceUsd > 0` on non-luxury categories, or `combinedOtherGoodsUsd > 0` combined with `secondUnitPriceUsd > 0`.
- **Review**: Independently audited in Codex Phase R0 (`01a2c7cb-b7d0-7b73-8f46-b0e8eb0a4b34`); all P0/P1/P2 findings incorporated and verified (`R0-VERIFIED`).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Notice | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | 국가법령정보센터 (`law.go.kr`) — **관세법 제18조·제30조·제81조·제94조** (*Customs Act*: weekly customs exchange rate § 18, CIF valuation § 30, simplified tariff § 81, small-value personal exemption § 94) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1027298717 |
| S2 | 국가법령정보센터 (`law.go.kr`) — **관세법 제81조** (*Customs Act Art. 81*: simplified tariff rate scope) & **관세법 시행령 별표 2** (*Enforcement Decree Schedule 2*, 2023-amended `18%` / `15%` / `₩288,450 + 45%` postal simplified rates) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/LSW/flDownload.do?bylClsCd=110201&flSeq=172564339 |
| S3 | 국가법령정보센터 (`law.go.kr`) — **관세법 시행령 제20조** (*Enforcement Decree Art. 20*: freight & insurance valuation) & **관세법 시행규칙 제4조의3** (*Enforcement Rule Art. 4-3(2)(7) & (3)*: `≤ ₩200,000` personal-use air shipment sea-parcel freight cap) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=164283 |
| S4 | 국가법령정보센터 (`law.go.kr`) — **관세법 시행규칙 제45조** (*Enforcement Rule Art. 45(2)(1)*: `USD $150` de minimis exemption based on *물품가격* excluding clearly separated international freight & insurance) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lspttninfSeq=107388 |
| S5 | 국가법령정보센터 (`law.go.kr`) — **부가가치세법 제27조·제29조·제30조 및 시행령 제50조** (*VAT Act*: import VAT `10%` rate § 30, tax base § 29, postal simplified exemption § 27(8), printed book exemption `면세` § 27 & Decree § 50) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1031656389 |
| S6 | 국가법령정보센터 (`law.go.kr`) — **부가가치세법 제29조·제30조** (*VAT Act Art. 29 & 30*: import VAT tax base & 10% rate) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1031738699 |
| S7 | 국가법령정보센터 (`law.go.kr`) — **개별소비세법 제1조 및 시행령 제4조·별표 1** (*Individual Consumption Tax Act & Decree*: luxury watches & luxury bags `20%` per unit on excess over `KRW 2,000,000`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1027267127 |
| S8 | 국가법령정보센터 (`law.go.kr`) — **교육세법 제5조** (*Education Tax Act*: `30%` of Individual Consumption Tax) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&lsId=001729 |
| S9 | 국가법령정보센터 (`law.go.kr`) — **국고금 관리법 제47조** (*National Treasury Management Act Art. 47*: `1 KRW` truncation on tax base, `10 KRW` truncation on payable national tax) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1030471335 |
| S10 | 관세청 (`customs.go.kr`) — **해외직구물품 예상세액 조회시스템** & **특송물품 통관 및 목록통관 배제대상(전파법 등 제11호)** & **한-미 FTA US$200 목록통관** | `2026-01-01` – `2026-12-31` | `in-force` | https://www.customs.go.kr/kcs/cm/cntnts/cntntsView.do?cntntsId=819 |
| S11 | 관세청 (`customs.go.kr`) — **인천공항세관 국제우편물 간이세율표** (2023-amended `18%` / `15%` / `₩288,450 + 45%` postal simplified tariff schedule; `$1,000` postal formal declaration threshold & Art. 96(2)(1) duty-free exclusion) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.customs.go.kr/incheon_airport/cm/cntnts/cntntsView.do?cntntsId=6920&mi=12714 |
| S12 | 관세청 UNI-PASS (`unipass.customs.go.kr`) — **수입통관 사무처리에 관한 고시 제68조·제69조** (combined taxation *합산과세*: same B/L split or same-day same-supplier split; different purchase dates arriving same day NOT combined) | `2026-01-01` – `2026-12-31` | `in-force` | https://unipass.customs.go.kr/clip/index.do?lstMod=S&opnurl=%2Flworsrch%2FopenULS0102008S.do%3FlworAdmnRulNo%3D36893&pmgtDtTpNo=2025121701 |
| S13 | 관세청 UNI-PASS (`unipass.customs.go.kr`) — **수입물품 내국세 계산 및 HSK 품목분류 조회** | `2026-01-01` – `2026-12-31` | `in-force` | https://unipass.customs.go.kr/clip/ctensrch/openULS0401002Q.do |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 De Minimis Thresholds, Representative HSK Codes & Tariff Schedule (`2026`)

| Category Key | Korean / English Label | Rep. HSK Code | Clearance Track | De Minimis (Other / US Express) | Itemized Duty (WTO / Basic) | Postal Simplified (`별표 2`, VAT Exempt) | Import VAT (`itemized_general`) | Luxury ICT (`> ₩2M/unit`) |
|---|---|---|---|---|---|---|---|---|
| `apparel` | 의류 / Apparel & Clothing | `6109109000` | List (*목록통관*) | `$150` / `$200` | **`13.0%`** (`1300 bps`, basic) | **`18.0%`** (`1800 bps`) | `10%` | No |
| `footwear` | 신발 / Footwear | `6404110000` | List (*목록통관*) | `$150` / `$200` | **`13.0%`** (`1300 bps`, basic) | **`18.0%`** (`1800 bps`) | `10%` | No |
| `bags` | 가방·핸드백 / Bags & Handbags | `4202211090` | List (*목록통관*) | `$150` / `$200` | **`8.0%`** (`800 bps`, basic) | **`15%` / `₩288,450 + 45% > ₩1,923,000`** | `10%` | **Yes (`20%` + `30%` Edu)** |
| `cosmetics_general` | 일반 화장품 / General Cosmetics | `3304992000` | List (*목록통관*) | `$150` / `$200` | **`6.5%`** (`650 bps` WTO; basic `8%`) | **`15.0%`** (`1500 bps`) | `10%` | No |
| `cosmetics_functional` | 기능성 화장품 / Functional Cosmetics | `3304992000` | **General (*일반통관*)** | **`$150` / `$150`** | **`6.5%`** (`650 bps` WTO; basic `8%`) | **`15.0%`** (`1500 bps`) | `10%` | No |
| `electronics_it` | 일반 전자·IT / General Electronics & IT | `8517143000` | List (*목록통관*) | `$150` / `$200` | **`0.0%`** (`0 bps` WTO ITA; basic `8%`) | **`15.0%`** (`1500 bps`) | `10%` | No |
| `electronics_radio` | 전파법 방송통신기기 / Radio-Law Telecom Equipment | `8517143000` | **General (*일반통관*)** | **`$150` / `$150`** | **`0.0%`** (`0 bps` WTO ITA; basic `8%`) | **`15.0%`** (`1500 bps`) | `10%` | No |
| `supplements` | 건강기능식품 / Health Supplements | `2106909099` | **General (*일반통관*)** | **`$150` / `$150`** | **`8.0%`** (`800 bps`, rep.) | **`15.0%`** (`1500 bps`) | `10%` | No |
| `food` | 가공식품·과자 / Processed Food & Snacks | `1905901050` | **General (*일반통관*)** | **`$150` / `$150`** | **`8.0%`** (`800 bps`, rep.) | **`15.0%`** (`1500 bps`) | `10%` | No |
| `toys` | 완구·피규어 / Toys & Collectibles | `9503003493` | List (*목록통관*) | `$150` / `$200` | **`8.0%`** (`800 bps`, basic) | **`15.0%`** (`1500 bps`) | `10%` | No |
| `watches` | 시계 / Watches | `9102129020` | List (*목록통관*) | `$150` / `$200` | **`8.0%`** (`800 bps`, basic) | **`15%` / `₩288,450 + 45% > ₩1,923,000`** | `10%` | **Yes (`20%` + `30%` Edu)** |
| `books` | 인쇄 서적 / Printed Books | `4901101000` | List (*목록통관*) | `$150` / `$200` | **`0.0%`** (`0 bps`, basic) | **`0.0%`** (*면세*) | **`0%` (*면세*, VAT Art. 27 / Decree Art. 50)** | No |

### 3.2 Exact BigInt Formula, Calculation Order & Statutory Truncation

All monetary values use **exact `BigInt` arithmetic** (USD in integer cents `100n = $1.00`; KCS exchange rate in hundredths of a KRW `100n = 1.00 KRW/USD`; custom duty rate in basis points `100n = 1.00%`; KRW values in integer won `1n = 1 KRW`; zero IEEE-754 float math).

1. **Statutory Truncation Primitives (*국고금 관리법 제47조*)**:
   - `trunc1Krw(num, den) = num / den` (integer floor division for non-negative `BigInt`, **1원 미만 절사**, § 47(2)).
   - `trunc10Krw(krw) = (krw / 10n) * 10n` (**10원 미만 절사**, § 47(1)).
   - *Estimator Convention*: Each truncated tax line (`customsDutyKrw`, `ictKrw`, `eduTaxKrw`) feeds into the subsequent tax base.
2. **Clearance Track & De Minimis Threshold**:
   - `isListClearanceEligible = category.listClearanceEligible && (shippingMethod === 'express')`.
   - `deMinimisThresholdUsdCents = (isListClearanceEligible && dispatchCountry === 'US') ? 20000n : 15000n`.
   - `primaryGoodsUsdCents = itemPriceUsdCents + originDomesticCostUsdCents`.
   - `effectiveGoodsPriceUsdCents = primaryGoodsUsdCents + secondUnitPriceUsdCents + (isCombinedOrder === '1' ? combinedOtherGoodsUsdCents : 0n)`.
   - `effectiveIntlShippingUsdCents = intlShippingUsdCents + (isCombinedOrder === '1' ? combinedOtherShippingUsdCents : 0n)`.
   - `effectiveInsuranceUsdCents = insuranceUsdCents + (isCombinedOrder === '1' ? combinedOtherInsuranceUsdCents : 0n)`.
   - `isDeMinimisExempt = effectiveGoodsPriceUsdCents <= deMinimisThresholdUsdCents`.
   - `formalThresholdUsdCents = (shippingMethod === 'postal_ems') ? 100000n : 200000n` (`$1,000` for postal/EMS; `$2,000` for express courier).
   - `requiresFormalDeclaration = effectiveGoodsPriceUsdCents > formalThresholdUsdCents`.
3. **Actual CIF Value vs Taxable Value (*과세가격*, KRW) with Low-Value Air Freight Cap**:
   - `cifUsdCents = effectiveGoodsPriceUsdCents + effectiveIntlShippingUsdCents + effectiveInsuranceUsdCents`.
   - `actualCifKrw = trunc1Krw(cifUsdCents * kcsRateHundredths, 10000n)`.
   - `goodsValueKrw = trunc1Krw(effectiveGoodsPriceUsdCents * kcsRateHundredths, 10000n)`.
   - `actualFreightKrw = trunc1Krw(effectiveIntlShippingUsdCents * kcsRateHundredths, 10000n)`.
   - `insuranceKrw = trunc1Krw(effectiveInsuranceUsdCents * kcsRateHundredths, 10000n)`.
   - **Low-Value Air Personal-Use Freight Rule (*시행규칙 제4조의3 제2항 제7호·제3항*)**:
     - `lowValueAirCapApplied = (taxableFreightMode === 'air_low_value_cap') && (goodsValueKrw <= 200000n) && (seaParcelFreightKrw < actualFreightKrw)`.
     - `taxableFreightKrw = lowValueAirCapApplied ? seaParcelFreightKrw : actualFreightKrw`.
     - `taxableCifKrw = lowValueAirCapApplied ? (goodsValueKrw + seaParcelFreightKrw + insuranceKrw) : actualCifKrw`.
   - If `isDeMinimisExempt === true`:
     - `taxableValueKrw = 0n`, `customsDutyKrw = 0n`, `ictKrw = 0n`, `eduTaxKrw = 0n`, `vatKrw = 0n`, `simplifiedTaxKrw = 0n`, `totalTaxKrw = 0n`, `totalLandedCostKrw = actualCifKrw`.
   - Else (`isDeMinimisExempt === false`, **Full-CIF Cliff**):
     - `taxableValueKrw = taxableCifKrw`.
4. **Branch A — Postal Simplified Tariff (`tariffMode === 'postal_simplified'`, `shippingMethod === 'postal_ems'` ONLY)**:
   - `customsDutyKrw = 0n`, `ictKrw = 0n`, `eduTaxKrw = 0n`, `vatKrw = 0n` (VAT exempt per VAT Act Art. 27(8)).
   - If `category === 'books'`: `simplifiedTaxKrw = 0n`.
   - Else if `category === 'apparel'` or `category === 'footwear'`: `simplifiedTaxKrw = trunc10Krw(trunc1Krw(taxableValueKrw * 1800n, 10000n))` (`18%`).
   - Else if `category.luxuryIctEligible === true` (`watches`, `bags`):
     - Allocate `taxableValueKrw` per unit group (`unit2CifKrw` for `secondUnitPriceUsdCents > 0n` pro-rated by goods share, `unit1CifKrw = taxableValueKrw - unit2CifKrw`):
     - For a group of `q` identical units with combined CIF `c`: if `c > 1_923_000n * q`, raw tax = `288_450n * q + trunc1Krw((c - 1_923_000n * q) * 45n, 100n)`; else raw tax = `trunc1Krw(c * 1500n, 10000n)`.
     - `simplifiedTaxKrw = trunc10Krw(rawTax1 + rawTax2)`.
   - Else (general qualifying items): `simplifiedTaxKrw = trunc10Krw(trunc1Krw(taxableValueKrw * 1500n, 10000n))` (`15%`).
   - `totalTaxKrw = simplifiedTaxKrw`, `totalLandedCostKrw = actualCifKrw + totalTaxKrw`.
5. **Branch B — Itemized General Tariff + Luxury ICT + Education Tax + Import VAT (`tariffMode === 'itemized_general'`)**:
   - `simplifiedTaxKrw = 0n`.
   - **Applied Duty Rate Precedence**:
     - If `ftaZeroDuty === '1'`: `appliedDutyRateBps = 0n`.
     - Else if `useCustomDutyRate === '1'`: `appliedDutyRateBps = customDutyRateBps`.
     - Else: `appliedDutyRateBps = category.dutyRateBps`.
   - `customsDutyKrw = trunc10Krw(trunc1Krw(taxableValueKrw * appliedDutyRateBps, 10000n))`.
   - **Per-Unit Luxury ICT & Education Tax** (ONLY when `category.luxuryIctEligible === true`):
     - `dutyPaidValueKrw = taxableValueKrw + customsDutyKrw`.
     - If `secondUnitPriceUsdCents === 0n` (`itemQty` identical units):
       - `ictBaseKrw = dutyPaidValueKrw > (2_000_000n * itemQty) ? (dutyPaidValueKrw - 2_000_000n * itemQty) : 0n`.
     - Else (2 distinct luxury item prices — `itemQty` units of Primary + `1` unit of Secondary):
       - `unit2DutyPaidKrw = trunc1Krw(dutyPaidValueKrw * secondUnitPriceUsdCents, effectiveGoodsPriceUsdCents)`.
       - `unit1DutyPaidKrw = dutyPaidValueKrw - unit2DutyPaidKrw`.
       - `ictBase1 = unit1DutyPaidKrw > (2_000_000n * itemQty) ? (unit1DutyPaidKrw - 2_000_000n * itemQty) : 0n`.
       - `ictBase2 = unit2DutyPaidKrw > 2_000_000n ? (unit2DutyPaidKrw - 2_000_000n) : 0n`.
       - `ictBaseKrw = ictBase1 + ictBase2`.
     - `ictKrw = trunc10Krw(trunc1Krw(ictBaseKrw * 20n, 100n))` (`20%`).
     - `eduTaxKrw = trunc10Krw(trunc1Krw(ictKrw * 30n, 100n))` (`30%` of ICT).
   - **Import VAT (`10%`, *부가가치세법 제29조·제30조*)**:
     - `vatBaseKrw = taxableValueKrw + customsDutyKrw + ictKrw + eduTaxKrw`.
     - `vatKrw = category.vatExempt ? 0n : trunc10Krw(trunc1Krw(vatBaseKrw * 10n, 100n))`.
   - `totalTaxKrw = customsDutyKrw + ictKrw + eduTaxKrw + vatKrw`.
   - `totalLandedCostKrw = actualCifKrw + totalTaxKrw`.

### 3.3 Contradiction Guards & Scope Clarifications

- `tariffMode === 'postal_simplified'` with `shippingMethod === 'express'` → **REJECT** (`postal-simplified-requires-postal`).
- `tariffMode === 'postal_simplified'` with `effectiveGoodsPriceUsdCents > 100000n` (`> USD $1,000.00`) → **REJECT** (`postal-simplified-over-1000-excluded`, Customs Act Art. 81).
- `tariffMode === 'postal_simplified'` when `appliedDutyRateBps === 0n` (duty-free `electronics_it`, `electronics_radio`, `books`, etc.) → **REJECT** (`postal-simplified-excludes-duty-free`, Enforcement Decree Art. 96(2)(1)).
- `tariffMode === 'postal_simplified'` with `ftaZeroDuty === '1'` or `useCustomDutyRate === '1'` → **REJECT** (`simplified-disallows-duty-override`).
- `ftaZeroDuty === '1'` with `useCustomDutyRate === '1'` → **REJECT** (`conflicting-duty-overrides`).
- `secondUnitPriceUsdCents > 0n` on non-luxury categories (anything other than `watches` or `bags`) → **REJECT** (`second-unit-luxury-only`).
- `isCombinedOrder === '1'` with `combinedOtherGoodsUsdCents > 0n` AND `secondUnitPriceUsdCents > 0n` → **REJECT** (`combined-with-second-unit-ambiguous`).

---

## 4. Independent Ground-Truth Spot Checks（14 筆獨立推導法定邊界案例）

> Derived directly from Section 2–3 primary statutory text (independently calculated scenarios, not KCS-published official examples):

1. **Case 1 (US Express List Clearance Exempt — Exact `$200.00` Boundary, Intl Freight Excluded)**: `US`, `express`, `apparel` (`13%`), `itemPrice = $185.00`, `originDomesticCost = $15.00`, `intlShipping = $25.00`, `kcsRate = 1,400.00` → `goodsPrice = $200.00 <= $200.00` (exempt) → `totalTax = 0 KRW`, `actualCif = 315,000 KRW`, `totalLandedCost = 315,000 KRW`.
2. **Case 2 (US Express List Clearance Cliff — `$200.01` Full-CIF Taxation, Apparel)**: `US`, `express`, `apparel` (`13%`), `itemPrice = $200.01`, `intlShipping = $20.00`, `kcsRate = 1,400.00` → `taxableValue = 308,014 KRW`, `customsDuty = 40,040 KRW`, `vat = 34,800 KRW` → `totalTax = 74,840 KRW`, `totalLandedCost = 382,854 KRW`.
3. **Case 3 (US Express Health Supplements — Forced General Clearance `$150` Cap)**: `US`, `express`, `supplements` (`8%`), `itemPrice = $160.00`, `intlShipping = $15.00`, `kcsRate = 1,400.00` → `deMinimis = $150.00`, `taxableValue = 245,000 KRW`, `customsDuty = 19,600 KRW`, `vat = 26,460 KRW` → `totalTax = 46,060 KRW`, `totalLandedCost = 291,060 KRW`.
4. **Case 4a (US Postal/EMS Footwear — 2023-Amended `postal_simplified` `18%`, VAT Art. 27(8) Exempt)**: `US`, `postal_ems`, `tariffMode = postal_simplified`, `footwear`, `itemPrice = $180.00`, `intlShipping = $20.00`, `kcsRate = 1,400.00` → `deMinimis = $150.00`, `taxableValue = 280,000 KRW`, `simplifiedTax = trunc10(280,000 × 18%) = 50,400 KRW`, `vat = 0 KRW` → `totalTax = 50,400 KRW`, `totalLandedCost = 330,400 KRW`.
5. **Case 4b (US Postal/EMS Footwear — `itemized_general` Comparison)**: Same inputs as 4a with `tariffMode = itemized_general` → `customsDuty = 36,400 KRW`, `vat = 31,640 KRW` → `totalTax = 68,040 KRW`, `totalLandedCost = 348,040 KRW` (`+17,640 KRW` vs simplified).
6. **Case 5 (US Express Radio-Law Telecom Equipment — List-Clearance Excluded `$150` Cap)**: `US`, `express`, `electronics_radio` (`0%` WTO ITA), `itemPrice = $180.00`, `intlShipping = $20.00`, `kcsRate = 1,400.00` → `deMinimis = $150.00` (excluded per KCS Exclusion #11), `taxableValue = 280,000 KRW`, `customsDuty = 0 KRW`, `vat = 28,000 KRW` → `totalTax = 28,000 KRW`, `totalLandedCost = 308,000 KRW`.
7. **Case 6 (General Country Cosmetics `6.5%` WTO + Rate `1,385.50` — `1원`/`10원` Truncation)**: `OTHER`, `express`, `cosmetics_general` (`6.5%`), `itemPrice = $160.00`, `intlShipping = $12.50`, `kcsRate = 1,385.50` → `taxableValue = 238,998 KRW`, `customsDuty = 15,530 KRW`, `vat = 25,450 KRW` → `totalTax = 40,980 KRW`, `totalLandedCost = 279,978 KRW`.
8. **Case 7 (Luxury Watch `>$2,000` Formal Personal Import — Duty `8%` + ICT `20%` + Edu `30%` + VAT `10%`)**: `OTHER`, `express`, `watches` (`8%`, `itemQty = 1`), `itemPrice = $3,500.00`, `intlShipping = $50.00`, `kcsRate = 1,400.00` → `requiresFormalDeclaration = true`, `taxableValue = 4,970,000 KRW`, `customsDuty = 397,600 KRW`, `ictBase = 3,367,600 KRW`, `ict = 673,520 KRW`, `eduTax = 202,050 KRW`, `vat = 624,310 KRW` → `totalTax = 1,897,480 KRW`, `totalLandedCost = 6,867,480 KRW`.
9. **Case 8 (Luxury Handbag with FTA `0%` Duty — ICT + Edu + VAT Still Apply)**: `OTHER`, `express`, `bags`, `ftaZeroDuty = 1`, `itemPrice = $2,000.00`, `kcsRate = 1,400.00` → `taxableValue = 2,800,000 KRW`, `customsDuty = 0 KRW`, `ict = 160,000 KRW`, `eduTax = 48,000 KRW`, `vat = 300,800 KRW` → `totalTax = 508,800 KRW`, `totalLandedCost = 3,308,800 KRW`.
10. **Case 9 (Combined Shipping 합산과세 — Same-Date Split from Same Supplier)**: `OTHER`, `express`, `bags` (`8%`), `itemPrice = $90.00`, `intlShipping = $10.00`, `isCombinedOrder = 1`, `combinedOtherGoods = $80.00`, `combinedOtherShipping = $10.00`, `kcsRate = 1,400.00` → `effectiveGoods = $170.00 > $150.00`, `taxableValue = 266,000 KRW`, `customsDuty = 21,280 KRW`, `vat = 28,720 KRW` → `totalTax = 50,000 KRW`, `totalLandedCost = 316,000 KRW`.
11. **Case 10 (Low-Value Air Personal-Use Freight Cap `≤ ₩200,000` — Art. 4-3(2)(7) & (3))**: `OTHER`, `express`, `apparel` (`13%`), `itemPrice = $151.00`, `intlShipping = $30.00`, `kcsRate = 1,300.00`, `taxableFreightMode = air_low_value_cap`, `seaParcelFreightKrw = 10,000` → `goodsValueKrw = 196,300 <= 200,000`, `actualFreightKrw = 39,000`, `taxableFreightKrw = min(10,000, 39,000) = 10,000`, `taxableValue = 206,300 KRW`, `actualCif = 235,300 KRW`, `customsDuty = trunc10(26,819) = 26,810 KRW`, `vat = trunc10(23,311) = 23,310 KRW` → `totalTax = 50,120 KRW`, `totalLandedCost = 235,300 + 50,120 = 285,420 KRW`.
12. **Case 11 (Heterogeneous Luxury Bags — `₩3,000,000` + `₩1,000,000` Per-Unit ICT)**: `OTHER`, `express`, `bags`, `ftaZeroDuty = 1`, `itemQty = 1`, `itemPrice = $3,000.00`, `secondUnitPrice = $1,000.00`, `intlShipping = $0.00`, `kcsRate = 1,000.00` → `taxableValue = 4,000,000 KRW`, `unit1 = 3,000,000` (`ictBase1 = 1,000,000`), `unit2 = 1,000,000` (`ictBase2 = 0`), `ict = 200,000 KRW`, `eduTax = 60,000 KRW`, `vat = 426,000 KRW` → `totalTax = 686,000 KRW`, `totalLandedCost = 4,686,000 KRW`.
13. **Case 12 (Postal/EMS Luxury Watch `$2,000` `> $1,000` Formal General Import — Excluded from Simplified)**: `OTHER`, `postal_ems`, `tariffMode = itemized_general`, `watches` (`8%`), `itemQty = 1`, `itemPrice = $2,000.00`, `kcsRate = 1,400.00` → `requiresFormalDeclaration = true` (`> $1,000` postal threshold; `postal_simplified` excluded per Art. 81), `taxableValue = 2,800,000 KRW`, `customsDuty = 224,000 KRW`, `ictBase = 1,024,000 KRW`, `ict = 204,800 KRW`, `eduTax = 61,440 KRW`, `vat = 329,020 KRW` → `totalTax = 819,260 KRW`, `totalLandedCost = 3,619,260 KRW`.
14. **Case 13 (Printed Books Over `$200` — `0%` Duty & VAT-Exempt `면세`)**: `OTHER`, `express`, `books` (`4901101000`), `itemPrice = $250.00`, `intlShipping = $20.00`, `kcsRate = 1,400.00` → `taxableValue = 378,000 KRW`, `customsDuty = 0 KRW`, `vat = 0 KRW` (*면세*) → `totalTax = 0 KRW`, `totalLandedCost = 378,000 KRW`.
15. **Case 14 (Postal/EMS Duty-Free IT Electronics `$180 + $20` — Excluded from `15%` Simplified per Art. 96(2)(1))**: `US`, `postal_ems`, `tariffMode = itemized_general`, `electronics_it` (`0%` WTO ITA), `itemPrice = $180.00`, `intlShipping = $20.00`, `kcsRate = 1,400.00` → `taxableValue = 280,000 KRW`, `customsDuty = 0 KRW`, `vat = 28,000 KRW` → `totalTax = 28,000 KRW`, `totalLandedCost = 308,000 KRW` (never `15%` simplified `42,000 KRW`).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial Phase R0 statutory research for South Korea 2026 overseas direct purchase (*해외직구*) customs duty, luxury ICT/Education Tax, import VAT, de minimis list-clearance vs general-clearance thresholds (`$150` / US express `$200`), full-CIF cliff, combined-shipping reform, and `1원`/`10원` truncation | `verified-enacted-in-force` | S1–S12 | Created `docs/LAW-SPEC.md` (`R0 Status: DRAFT`) |
| `2026-12-30` | Codex Phase R0 audit (`01a2c7cb-b7d0-7b73-8f46-b0e8eb0a4b34`) remediation: 2023-amended postal simplified tariff (`18%`/`15%`/`₩288,450+45%` + VAT Art. 27(8) exemption), low-value air personal-use freight cap (`≤ ₩200,000` Enforcement Rule Art. 4-3(2)(7)&(3)), Radio Waves Act electronics exclusion, representative HSK codes + custom duty rate override, per-unit heterogeneous luxury ICT, `$2,000` formal personal declaration clarification, Art. 68 combined taxation precision, stepwise truncation convention note, printed books VAT `면세` wording, and full primary URLs | `verified-enacted-in-force` | S1–S12 | Resolved all 2 P0, 6 P1, and 3 P2 findings; marked `R0 Status: R0-VERIFIED` and cleared Section 5 |
