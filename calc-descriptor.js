'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "kr-overseas-duty",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "KR",
    "jurisdiction": "South Korea",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Korea Customs Service (KCS, 관세청) — Customs Act §§ 18, 30, 81, 94; Enforcement Decree §§ 20, 96 & Schedule 2; Enforcement Rule §§ 4-3, 45; VAT Act §§ 27, 29, 30 & Decree § 50; ICT Act §§ 1, 8 & Decree § 4; Education Tax Act § 5; National Treasury Management Act § 47",
    "officialUrl": "https://www.customs.go.kr/kcs/cm/cntnts/cntntsView.do?cntntsId=819",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Seoul",
    "sources": [
      "law.go.kr — 관세법 제18조·제30조·제81조·제94조, 시행령 제20조·제96조·별표 2 (2023-amended 18%/15%/₩288,450+45% postal simplified tariff), 시행규칙 제4조의3 (≤₩200,000 personal-use air sea-parcel freight cap) & 제45조 ($150 de minimis excluding separated intl freight/insurance).",
      "law.go.kr — 부가가치세법 제27조(제8호 간이세율 면세, 서적 면세)·제29조·제30조(10%)·시행령 제50조, 개별소비세법 제1조·시행령 제4조·별표 1 (고급시계·고급가방 개당 ₩2,000,000 초과 20%), 교육세법 제5조 (30%), 국고금 관리법 제47조 (과세표준 1원 미만·세액 10원 미만 절사).",
      "customs.go.kr & unipass.customs.go.kr — 특송물품 통관 및 목록통관 배제대상(전파법 제11호 등), 한-미 FTA US$200 미국발 목록통관, 인천공항세관 국제우편물 간이세율표, 수입통관 사무처리에 관한 고시 제68조·제69조 (합산과세)."
    ],
    "exclusions": [
      "Excludes alcohol (주세법), tobacco (담배소비세 / 국민건강증진부담금), traveler accompanied baggage ($800 allowance), commercial/resale brokerage fees, tariff-rate quotas, and anti-dumping duties.",
      "Excludes quarantine, customs clearance code (PCCC), and KC-radio certification quantity caps (e.g., max 6 bottles of supplements, 1 unit of radio equipment).",
      "Excludes multi-category mixed-HS boxes spanning different tariff rates; single-category or representative HSK rate (or explicit customDutyRatePct) applies."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt integer units (USD cents, KCS rate hundredths, duty rate bps, KRW won; zero IEEE-754 floats).",
      "Taxable value truncates below 1 KRW (FLOOR) and each payable tax line truncates below 10 KRW (FLOOR) per National Treasury Management Act § 47; cascading each truncated tax line into subsequent tax bases is an explicit estimator convention.",
      "When low-value air freight cap applies (goodsValueKrw ≤ ₩200,000), taxable freight uses min(seaParcelFreightKrw, actualAirFreightKrw) while total landed cost retains actualAirFreightKrw."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "kr-overseas-duty-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "kr2026"
    }
  ],
  "format": {
    "currency": "KRW",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "FLOOR"
  },
  "inputs": [
    {
      "id": "dispatchCountry",
      "type": "enum",
      "options": [
        "US",
        "OTHER"
      ],
      "default": "US",
      "privacy": "private",
      "required": true
    },
    {
      "id": "shippingMethod",
      "type": "enum",
      "options": [
        "express",
        "postal_ems"
      ],
      "default": "express",
      "privacy": "private",
      "required": true
    },
    {
      "id": "tariffMode",
      "type": "enum",
      "options": [
        "itemized_general",
        "postal_simplified"
      ],
      "default": "itemized_general",
      "privacy": "private",
      "required": true
    },
    {
      "id": "category",
      "type": "enum",
      "options": [
        "apparel",
        "footwear",
        "bags",
        "cosmetics_general",
        "cosmetics_functional",
        "electronics_it",
        "electronics_radio",
        "supplements",
        "food",
        "toys",
        "watches",
        "books"
      ],
      "default": "apparel",
      "privacy": "private",
      "required": true
    },
    {
      "id": "itemQty",
      "type": "integer",
      "min": "1",
      "max": "99",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "itemPriceUsd",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "200.01",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "secondUnitPriceUsd",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "originDomesticCostUsd",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "intlShippingUsd",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "20.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "insuranceUsd",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "kcsRateKrw",
      "type": "decimal",
      "scale": 2,
      "min": "100",
      "max": "1000000",
      "default": "1400.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "taxableFreightMode",
      "type": "enum",
      "options": [
        "actual",
        "air_low_value_cap"
      ],
      "default": "actual",
      "privacy": "private",
      "required": true
    },
    {
      "id": "seaParcelFreightKrw",
      "type": "integer",
      "min": "0",
      "max": "5000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ftaZeroDuty",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "useCustomDutyRate",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "customDutyRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "10000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isCombinedOrder",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "combinedOtherGoodsUsd",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "combinedOtherShippingUsd",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "combinedOtherInsuranceUsd",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "usExpressCliff",
      "kind": "official",
      "values": {
        "dispatchCountry": "US",
        "shippingMethod": "express",
        "tariffMode": "itemized_general",
        "category": "apparel",
        "itemQty": "1",
        "itemPriceUsd": "200.01",
        "secondUnitPriceUsd": "0.00",
        "originDomesticCostUsd": "0.00",
        "intlShippingUsd": "20.00",
        "insuranceUsd": "0.00",
        "kcsRateKrw": "1400.00",
        "taxableFreightMode": "actual",
        "seaParcelFreightKrw": "0",
        "ftaZeroDuty": "0",
        "useCustomDutyRate": "0",
        "customDutyRatePct": "0.00",
        "isCombinedOrder": "0",
        "combinedOtherGoodsUsd": "0.00",
        "combinedOtherShippingUsd": "0.00",
        "combinedOtherInsuranceUsd": "0.00"
      }
    },
    {
      "id": "usPostalSimplified",
      "kind": "official",
      "values": {
        "dispatchCountry": "US",
        "shippingMethod": "postal_ems",
        "tariffMode": "postal_simplified",
        "category": "footwear",
        "itemQty": "1",
        "itemPriceUsd": "180.00",
        "secondUnitPriceUsd": "0.00",
        "originDomesticCostUsd": "0.00",
        "intlShippingUsd": "20.00",
        "insuranceUsd": "0.00",
        "kcsRateKrw": "1400.00",
        "taxableFreightMode": "actual",
        "seaParcelFreightKrw": "0",
        "ftaZeroDuty": "0",
        "useCustomDutyRate": "0",
        "customDutyRatePct": "0.00",
        "isCombinedOrder": "0",
        "combinedOtherGoodsUsd": "0.00",
        "combinedOtherShippingUsd": "0.00",
        "combinedOtherInsuranceUsd": "0.00"
      }
    },
    {
      "id": "luxuryWatchFormal",
      "kind": "official",
      "values": {
        "dispatchCountry": "OTHER",
        "shippingMethod": "express",
        "tariffMode": "itemized_general",
        "category": "watches",
        "itemQty": "1",
        "itemPriceUsd": "3500.00",
        "secondUnitPriceUsd": "0.00",
        "originDomesticCostUsd": "0.00",
        "intlShippingUsd": "50.00",
        "insuranceUsd": "0.00",
        "kcsRateKrw": "1400.00",
        "taxableFreightMode": "actual",
        "seaParcelFreightKrw": "0",
        "ftaZeroDuty": "0",
        "useCustomDutyRate": "0",
        "customDutyRatePct": "0.00",
        "isCombinedOrder": "0",
        "combinedOtherGoodsUsd": "0.00",
        "combinedOtherShippingUsd": "0.00",
        "combinedOtherInsuranceUsd": "0.00"
      }
    },
    {
      "id": "lowValueAirCap",
      "kind": "official",
      "values": {
        "dispatchCountry": "OTHER",
        "shippingMethod": "express",
        "tariffMode": "itemized_general",
        "category": "apparel",
        "itemQty": "1",
        "itemPriceUsd": "151.00",
        "secondUnitPriceUsd": "0.00",
        "originDomesticCostUsd": "0.00",
        "intlShippingUsd": "30.00",
        "insuranceUsd": "0.00",
        "kcsRateKrw": "1300.00",
        "taxableFreightMode": "air_low_value_cap",
        "seaParcelFreightKrw": "10000",
        "ftaZeroDuty": "0",
        "useCustomDutyRate": "0",
        "customDutyRatePct": "0.00",
        "isCombinedOrder": "0",
        "combinedOtherGoodsUsd": "0.00",
        "combinedOtherShippingUsd": "0.00",
        "combinedOtherInsuranceUsd": "0.00"
      }
    }
  ],
  "params": {
    "kr2026": {
      "deMinimisGeneralUsdCents": "15000",
      "deMinimisUsListUsdCents": "20000",
      "formalDeclarationPostalUsdCents": "100000",
      "formalDeclarationExpressUsdCents": "200000",
      "lowValueAirGoodsCapKrw": "200000",
      "luxuryIctThresholdKrw": "2000000",
      "luxuryIctRatePct": "20",
      "eduTaxRatePct": "30",
      "vatRatePct": "10",
      "simpApparelFootwearBps": "1800",
      "simpGeneralBps": "1500",
      "simpLuxuryThresholdKrw": "1923000",
      "simpLuxuryBaseTaxKrw": "288450",
      "simpLuxuryExcessRatePct": "45",
      "categories": {
        "apparel": {
          "dutyRateBps": "1300",
          "listClearance": "1",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "1"
        },
        "footwear": {
          "dutyRateBps": "1300",
          "listClearance": "1",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "1"
        },
        "bags": {
          "dutyRateBps": "800",
          "listClearance": "1",
          "vatExempt": "0",
          "luxuryIct": "1",
          "simpGroup": "2"
        },
        "cosmetics_general": {
          "dutyRateBps": "650",
          "listClearance": "1",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "0"
        },
        "cosmetics_functional": {
          "dutyRateBps": "650",
          "listClearance": "0",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "0"
        },
        "electronics_it": {
          "dutyRateBps": "0",
          "listClearance": "1",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "0"
        },
        "electronics_radio": {
          "dutyRateBps": "0",
          "listClearance": "0",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "0"
        },
        "supplements": {
          "dutyRateBps": "800",
          "listClearance": "0",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "0"
        },
        "food": {
          "dutyRateBps": "800",
          "listClearance": "0",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "0"
        },
        "toys": {
          "dutyRateBps": "800",
          "listClearance": "1",
          "vatExempt": "0",
          "luxuryIct": "0",
          "simpGroup": "0"
        },
        "watches": {
          "dutyRateBps": "800",
          "listClearance": "1",
          "vatExempt": "0",
          "luxuryIct": "1",
          "simpGroup": "2"
        },
        "books": {
          "dutyRateBps": "0",
          "listClearance": "1",
          "vatExempt": "1",
          "luxuryIct": "0",
          "simpGroup": "3"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "two",
      "op": "const",
      "value": {
        "int": "2"
      }
    },
    {
      "id": "three",
      "op": "const",
      "value": {
        "int": "3"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "tenThousand",
      "op": "const",
      "value": {
        "int": "10000"
      }
    },
    {
      "id": "catDutyRateBps",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "dutyRateBps"
    },
    {
      "id": "catListClearanceNum",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "listClearance"
    },
    {
      "id": "catVatExemptNum",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "vatExempt"
    },
    {
      "id": "catLuxuryIctNum",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "luxuryIct"
    },
    {
      "id": "catSimpGroup",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "simpGroup"
    },
    {
      "id": "isPostal",
      "op": "logic.eq",
      "args": [
        "$in.shippingMethod",
        "postal_ems"
      ]
    },
    {
      "id": "isExpress",
      "op": "logic.eq",
      "args": [
        "$in.shippingMethod",
        "express"
      ]
    },
    {
      "id": "isSimplified",
      "op": "logic.eq",
      "args": [
        "$in.tariffMode",
        "postal_simplified"
      ]
    },
    {
      "id": "isUsDispatch",
      "op": "logic.eq",
      "args": [
        "$in.dispatchCountry",
        "US"
      ]
    },
    {
      "id": "isFtaZero",
      "op": "logic.eq",
      "args": [
        "$in.ftaZeroDuty",
        "1"
      ]
    },
    {
      "id": "isCustomRate",
      "op": "logic.eq",
      "args": [
        "$in.useCustomDutyRate",
        "1"
      ]
    },
    {
      "id": "isCombined",
      "op": "logic.eq",
      "args": [
        "$in.isCombinedOrder",
        "1"
      ]
    },
    {
      "id": "isAirCapMode",
      "op": "logic.eq",
      "args": [
        "$in.taxableFreightMode",
        "air_low_value_cap"
      ]
    },
    {
      "id": "isCatList",
      "op": "logic.eq",
      "args": [
        "$n.catListClearanceNum",
        "$n.one"
      ]
    },
    {
      "id": "isCatVatExempt",
      "op": "logic.eq",
      "args": [
        "$n.catVatExemptNum",
        "$n.one"
      ]
    },
    {
      "id": "isCatLuxury",
      "op": "logic.eq",
      "args": [
        "$n.catLuxuryIctNum",
        "$n.one"
      ]
    },
    {
      "id": "notSimplified",
      "op": "logic.not",
      "args": [
        "$n.isSimplified"
      ]
    },
    {
      "id": "g1Bool",
      "op": "logic.or",
      "args": [
        "$n.notSimplified",
        "$n.isPostal"
      ]
    },
    {
      "id": "g1Num",
      "op": "logic.if",
      "args": [
        "$n.g1Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard1",
      "op": "round.clamp",
      "args": [
        "$n.g1Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "tariffMode"
    },
    {
      "id": "anyDutyOverride",
      "op": "logic.or",
      "args": [
        "$n.isFtaZero",
        "$n.isCustomRate"
      ]
    },
    {
      "id": "noDutyOverride",
      "op": "logic.not",
      "args": [
        "$n.anyDutyOverride"
      ]
    },
    {
      "id": "g2Bool",
      "op": "logic.or",
      "args": [
        "$n.notSimplified",
        "$n.noDutyOverride"
      ]
    },
    {
      "id": "g2Num",
      "op": "logic.if",
      "args": [
        "$n.g2Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard2",
      "op": "round.clamp",
      "args": [
        "$n.g2Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "tariffMode"
    },
    {
      "id": "bothOverrides",
      "op": "logic.and",
      "args": [
        "$n.isFtaZero",
        "$n.isCustomRate"
      ]
    },
    {
      "id": "g3Bool",
      "op": "logic.not",
      "args": [
        "$n.bothOverrides"
      ]
    },
    {
      "id": "g3Num",
      "op": "logic.if",
      "args": [
        "$n.g3Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard3",
      "op": "round.clamp",
      "args": [
        "$n.g3Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "customDutyRatePct"
    },
    {
      "id": "customRateZero",
      "op": "logic.eq",
      "args": [
        "$in.customDutyRatePct",
        "$n.zero"
      ]
    },
    {
      "id": "g4Bool",
      "op": "logic.or",
      "args": [
        "$n.isCustomRate",
        "$n.customRateZero"
      ]
    },
    {
      "id": "g4Num",
      "op": "logic.if",
      "args": [
        "$n.g4Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard4",
      "op": "round.clamp",
      "args": [
        "$n.g4Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "customDutyRatePct"
    },
    {
      "id": "secondUnitZero",
      "op": "logic.eq",
      "args": [
        "$in.secondUnitPriceUsd",
        "$n.zero"
      ]
    },
    {
      "id": "secondUnitPos",
      "op": "logic.gt",
      "args": [
        "$in.secondUnitPriceUsd",
        "$n.zero"
      ]
    },
    {
      "id": "g5Bool",
      "op": "logic.or",
      "args": [
        "$n.secondUnitZero",
        "$n.isCatLuxury"
      ]
    },
    {
      "id": "g5Num",
      "op": "logic.if",
      "args": [
        "$n.g5Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard5",
      "op": "round.clamp",
      "args": [
        "$n.g5Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "secondUnitPriceUsd"
    },
    {
      "id": "combGoodsPos",
      "op": "logic.gt",
      "args": [
        "$in.combinedOtherGoodsUsd",
        "$n.zero"
      ]
    },
    {
      "id": "combWithSecond",
      "op": "logic.and",
      "args": [
        "$n.isCombined",
        "$n.combGoodsPos",
        "$n.secondUnitPos"
      ]
    },
    {
      "id": "g6Bool",
      "op": "logic.not",
      "args": [
        "$n.combWithSecond"
      ]
    },
    {
      "id": "g6Num",
      "op": "logic.if",
      "args": [
        "$n.g6Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard6",
      "op": "round.clamp",
      "args": [
        "$n.g6Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "secondUnitPriceUsd"
    },
    {
      "id": "combSum1",
      "op": "math.add",
      "args": [
        "$in.combinedOtherGoodsUsd",
        "$in.combinedOtherShippingUsd"
      ]
    },
    {
      "id": "combSumAll",
      "op": "math.add",
      "args": [
        "$n.combSum1",
        "$in.combinedOtherInsuranceUsd"
      ]
    },
    {
      "id": "combAllZero",
      "op": "logic.eq",
      "args": [
        "$n.combSumAll",
        "$n.zero"
      ]
    },
    {
      "id": "g7Bool",
      "op": "logic.or",
      "args": [
        "$n.isCombined",
        "$n.combAllZero"
      ]
    },
    {
      "id": "g7Num",
      "op": "logic.if",
      "args": [
        "$n.g7Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard7",
      "op": "round.clamp",
      "args": [
        "$n.g7Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "combinedOtherGoodsUsd"
    },
    {
      "id": "seaFreightZero",
      "op": "logic.eq",
      "args": [
        "$in.seaParcelFreightKrw",
        "$n.zero"
      ]
    },
    {
      "id": "g8Bool",
      "op": "logic.or",
      "args": [
        "$n.isAirCapMode",
        "$n.seaFreightZero"
      ]
    },
    {
      "id": "g8Num",
      "op": "logic.if",
      "args": [
        "$n.g8Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard8",
      "op": "round.clamp",
      "args": [
        "$n.g8Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "seaParcelFreightKrw"
    },
    {
      "id": "isListClearanceEligible",
      "op": "logic.and",
      "args": [
        "$n.isCatList",
        "$n.isExpress"
      ]
    },
    {
      "id": "isUsListEligible",
      "op": "logic.and",
      "args": [
        "$n.isListClearanceEligible",
        "$n.isUsDispatch"
      ]
    },
    {
      "id": "deMinimisThresholdUsdCents",
      "op": "logic.if",
      "args": [
        "$n.isUsListEligible",
        "$p.deMinimisUsListUsdCents",
        "$p.deMinimisGeneralUsdCents"
      ]
    },
    {
      "id": "primaryGoodsUsdCents",
      "op": "math.add",
      "args": [
        "$in.itemPriceUsd",
        "$in.originDomesticCostUsd"
      ]
    },
    {
      "id": "baseGoodsPlusSecond",
      "op": "math.add",
      "args": [
        "$n.primaryGoodsUsdCents",
        "$in.secondUnitPriceUsd"
      ]
    },
    {
      "id": "addedCombGoods",
      "op": "logic.if",
      "args": [
        "$n.isCombined",
        "$in.combinedOtherGoodsUsd",
        "$n.zero"
      ]
    },
    {
      "id": "effectiveGoodsPriceUsdCents",
      "op": "math.add",
      "args": [
        "$n.baseGoodsPlusSecond",
        "$n.addedCombGoods"
      ]
    },
    {
      "id": "addedCombShip",
      "op": "logic.if",
      "args": [
        "$n.isCombined",
        "$in.combinedOtherShippingUsd",
        "$n.zero"
      ]
    },
    {
      "id": "effectiveIntlShippingUsdCents",
      "op": "math.add",
      "args": [
        "$in.intlShippingUsd",
        "$n.addedCombShip"
      ]
    },
    {
      "id": "addedCombIns",
      "op": "logic.if",
      "args": [
        "$n.isCombined",
        "$in.combinedOtherInsuranceUsd",
        "$n.zero"
      ]
    },
    {
      "id": "effectiveInsuranceUsdCents",
      "op": "math.add",
      "args": [
        "$in.insuranceUsd",
        "$n.addedCombIns"
      ]
    },
    {
      "id": "isDeMinimisExempt",
      "op": "logic.lte",
      "args": [
        "$n.effectiveGoodsPriceUsdCents",
        "$n.deMinimisThresholdUsdCents"
      ]
    },
    {
      "id": "formalThresholdUsdCents",
      "op": "logic.if",
      "args": [
        "$n.isPostal",
        "$p.formalDeclarationPostalUsdCents",
        "$p.formalDeclarationExpressUsdCents"
      ]
    },
    {
      "id": "requiresFormalDeclaration",
      "op": "logic.gt",
      "args": [
        "$n.effectiveGoodsPriceUsdCents",
        "$n.formalThresholdUsdCents"
      ]
    },
    {
      "id": "goodsLe1000",
      "op": "logic.lte",
      "args": [
        "$n.effectiveGoodsPriceUsdCents",
        "$p.formalDeclarationPostalUsdCents"
      ]
    },
    {
      "id": "g9Bool",
      "op": "logic.or",
      "args": [
        "$n.notSimplified",
        "$n.goodsLe1000"
      ]
    },
    {
      "id": "g9Num",
      "op": "logic.if",
      "args": [
        "$n.g9Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard9",
      "op": "round.clamp",
      "args": [
        "$n.g9Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "tariffMode"
    },
    {
      "id": "catDutyRateBpsInt",
      "op": "math.add",
      "args": [
        "$n.catDutyRateBps",
        "$n.zero"
      ]
    },
    {
      "id": "customOrCatRateBps",
      "op": "logic.if",
      "args": [
        "$n.isCustomRate",
        "$in.customDutyRatePct",
        "$n.catDutyRateBpsInt"
      ]
    },
    {
      "id": "appliedDutyRateBps",
      "op": "logic.if",
      "args": [
        "$n.isFtaZero",
        "$n.zero",
        "$n.customOrCatRateBps"
      ]
    },
    {
      "id": "dutyRatePos",
      "op": "logic.gt",
      "args": [
        "$n.appliedDutyRateBps",
        "$n.zero"
      ]
    },
    {
      "id": "g10Bool",
      "op": "logic.or",
      "args": [
        "$n.notSimplified",
        "$n.dutyRatePos"
      ]
    },
    {
      "id": "g10Num",
      "op": "logic.if",
      "args": [
        "$n.g10Bool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guard10",
      "op": "round.clamp",
      "args": [
        "$n.g10Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "tariffMode"
    },
    {
      "id": "cifUsdPart1",
      "op": "math.add",
      "args": [
        "$n.effectiveGoodsPriceUsdCents",
        "$n.effectiveIntlShippingUsdCents"
      ]
    },
    {
      "id": "cifUsdCents",
      "op": "math.add",
      "args": [
        "$n.cifUsdPart1",
        "$n.effectiveInsuranceUsdCents"
      ]
    },
    {
      "id": "actualCifKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.cifUsdCents",
        "$in.kcsRateKrw",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "goodsValueKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveGoodsPriceUsdCents",
        "$in.kcsRateKrw",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "actualFreightKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveIntlShippingUsdCents",
        "$in.kcsRateKrw",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "insuranceKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveInsuranceUsdCents",
        "$in.kcsRateKrw",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "goodsLe200k",
      "op": "logic.lte",
      "args": [
        "$n.goodsValueKrw",
        "$p.lowValueAirGoodsCapKrw"
      ]
    },
    {
      "id": "seaLtActual",
      "op": "logic.lt",
      "args": [
        "$in.seaParcelFreightKrw",
        "$n.actualFreightKrw"
      ]
    },
    {
      "id": "lowValueAirCapApplied",
      "op": "logic.and",
      "args": [
        "$n.isAirCapMode",
        "$n.goodsLe200k",
        "$n.seaLtActual"
      ]
    },
    {
      "id": "taxableFreightKrw",
      "op": "logic.if",
      "args": [
        "$n.lowValueAirCapApplied",
        "$in.seaParcelFreightKrw",
        "$n.actualFreightKrw"
      ]
    },
    {
      "id": "cappedCifPart1",
      "op": "math.add",
      "args": [
        "$n.goodsValueKrw",
        "$in.seaParcelFreightKrw"
      ]
    },
    {
      "id": "cappedCifKrw",
      "op": "math.add",
      "args": [
        "$n.cappedCifPart1",
        "$n.insuranceKrw"
      ]
    },
    {
      "id": "taxableCifKrw",
      "op": "logic.if",
      "args": [
        "$n.lowValueAirCapApplied",
        "$n.cappedCifKrw",
        "$n.actualCifKrw"
      ]
    },
    {
      "id": "taxableValueKrw",
      "op": "logic.if",
      "args": [
        "$n.isDeMinimisExempt",
        "$n.zero",
        "$n.taxableCifKrw"
      ]
    },
    {
      "id": "safeGoodsDenom",
      "op": "math.max",
      "args": [
        "$n.effectiveGoodsPriceUsdCents",
        "$n.one"
      ]
    },
    {
      "id": "isSimpApparel",
      "op": "logic.eq",
      "args": [
        "$n.catSimpGroup",
        "$n.one"
      ]
    },
    {
      "id": "isSimpLuxury",
      "op": "logic.eq",
      "args": [
        "$n.catSimpGroup",
        "$n.two"
      ]
    },
    {
      "id": "isSimpBooks",
      "op": "logic.eq",
      "args": [
        "$n.catSimpGroup",
        "$n.three"
      ]
    },
    {
      "id": "simpApparelRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableValueKrw",
        "$p.simpApparelFootwearBps",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "simpApparelTax",
      "op": "round.clamp",
      "args": [
        "$n.simpApparelRaw"
      ],
      "step": "10",
      "rounding": "FLOOR"
    },
    {
      "id": "simpGeneralRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableValueKrw",
        "$p.simpGeneralBps",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "simpGeneralTax",
      "op": "round.clamp",
      "args": [
        "$n.simpGeneralRaw"
      ],
      "step": "10",
      "rounding": "FLOOR"
    },
    {
      "id": "simpUnit2CifRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableValueKrw",
        "$in.secondUnitPriceUsd",
        "$n.safeGoodsDenom"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "simpUnit2Cif",
      "op": "logic.if",
      "args": [
        "$n.secondUnitPos",
        "$n.simpUnit2CifRaw",
        "$n.zero"
      ]
    },
    {
      "id": "simpUnit1Cif",
      "op": "math.sub",
      "args": [
        "$n.taxableValueKrw",
        "$n.simpUnit2Cif"
      ]
    },
    {
      "id": "simp1Thresh",
      "op": "math.mul",
      "args": [
        "$p.simpLuxuryThresholdKrw",
        "$in.itemQty"
      ]
    },
    {
      "id": "simp1Over",
      "op": "logic.gt",
      "args": [
        "$n.simpUnit1Cif",
        "$n.simp1Thresh"
      ]
    },
    {
      "id": "simp1Diff",
      "op": "math.sub",
      "args": [
        "$n.simpUnit1Cif",
        "$n.simp1Thresh"
      ]
    },
    {
      "id": "simp1Excess",
      "op": "math.max",
      "args": [
        "$n.simp1Diff",
        "$n.zero"
      ]
    },
    {
      "id": "simp1Base",
      "op": "math.mul",
      "args": [
        "$p.simpLuxuryBaseTaxKrw",
        "$in.itemQty"
      ]
    },
    {
      "id": "simp1ExcessTax",
      "op": "math.mulDivRound",
      "args": [
        "$n.simp1Excess",
        "$p.simpLuxuryExcessRatePct",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "simp1HighTax",
      "op": "math.add",
      "args": [
        "$n.simp1Base",
        "$n.simp1ExcessTax"
      ]
    },
    {
      "id": "simp1LowTax",
      "op": "math.mulDivRound",
      "args": [
        "$n.simpUnit1Cif",
        "$p.simpGeneralBps",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "simp1RawTax",
      "op": "logic.if",
      "args": [
        "$n.simp1Over",
        "$n.simp1HighTax",
        "$n.simp1LowTax"
      ]
    },
    {
      "id": "simp2Over",
      "op": "logic.gt",
      "args": [
        "$n.simpUnit2Cif",
        "$p.simpLuxuryThresholdKrw"
      ]
    },
    {
      "id": "simp2Diff",
      "op": "math.sub",
      "args": [
        "$n.simpUnit2Cif",
        "$p.simpLuxuryThresholdKrw"
      ]
    },
    {
      "id": "simp2Excess",
      "op": "math.max",
      "args": [
        "$n.simp2Diff",
        "$n.zero"
      ]
    },
    {
      "id": "simp2ExcessTax",
      "op": "math.mulDivRound",
      "args": [
        "$n.simp2Excess",
        "$p.simpLuxuryExcessRatePct",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "simp2HighTax",
      "op": "math.add",
      "args": [
        "$p.simpLuxuryBaseTaxKrw",
        "$n.simp2ExcessTax"
      ]
    },
    {
      "id": "simp2LowTax",
      "op": "math.mulDivRound",
      "args": [
        "$n.simpUnit2Cif",
        "$p.simpGeneralBps",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "simp2BranchTax",
      "op": "logic.if",
      "args": [
        "$n.simp2Over",
        "$n.simp2HighTax",
        "$n.simp2LowTax"
      ]
    },
    {
      "id": "simp2RawTax",
      "op": "logic.if",
      "args": [
        "$n.secondUnitPos",
        "$n.simp2BranchTax",
        "$n.zero"
      ]
    },
    {
      "id": "simpLuxRawSum",
      "op": "math.add",
      "args": [
        "$n.simp1RawTax",
        "$n.simp2RawTax"
      ]
    },
    {
      "id": "simpLuxuryTax",
      "op": "round.clamp",
      "args": [
        "$n.simpLuxRawSum"
      ],
      "step": "10",
      "rounding": "FLOOR"
    },
    {
      "id": "simpChooseLuxOrGen",
      "op": "logic.if",
      "args": [
        "$n.isSimpLuxury",
        "$n.simpLuxuryTax",
        "$n.simpGeneralTax"
      ]
    },
    {
      "id": "simpChooseAppOrRest",
      "op": "logic.if",
      "args": [
        "$n.isSimpApparel",
        "$n.simpApparelTax",
        "$n.simpChooseLuxOrGen"
      ]
    },
    {
      "id": "simpTaxIfActive",
      "op": "logic.if",
      "args": [
        "$n.isSimpBooks",
        "$n.zero",
        "$n.simpChooseAppOrRest"
      ]
    },
    {
      "id": "isTaxableSimplified",
      "op": "logic.and",
      "args": [
        "$n.isSimplified",
        {
          "literal": true
        }
      ]
    },
    {
      "id": "notExempt",
      "op": "logic.not",
      "args": [
        "$n.isDeMinimisExempt"
      ]
    },
    {
      "id": "activeSimplified",
      "op": "logic.and",
      "args": [
        "$n.notExempt",
        "$n.isSimplified"
      ]
    },
    {
      "id": "activeItemized",
      "op": "logic.and",
      "args": [
        "$n.notExempt",
        "$n.notSimplified"
      ]
    },
    {
      "id": "simplifiedTaxKrw",
      "op": "logic.if",
      "args": [
        "$n.activeSimplified",
        "$n.simpTaxIfActive",
        "$n.zero"
      ]
    },
    {
      "id": "rawDutyKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableValueKrw",
        "$n.appliedDutyRateBps",
        "$n.tenThousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "truncDutyKrw",
      "op": "round.clamp",
      "args": [
        "$n.rawDutyKrw"
      ],
      "step": "10",
      "rounding": "FLOOR"
    },
    {
      "id": "customsDutyKrw",
      "op": "logic.if",
      "args": [
        "$n.activeItemized",
        "$n.truncDutyKrw",
        "$n.zero"
      ]
    },
    {
      "id": "dutyPaidValueKrw",
      "op": "math.add",
      "args": [
        "$n.taxableValueKrw",
        "$n.customsDutyKrw"
      ]
    },
    {
      "id": "ictUnit2DutyPaidRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.dutyPaidValueKrw",
        "$in.secondUnitPriceUsd",
        "$n.safeGoodsDenom"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ictUnit2DutyPaid",
      "op": "logic.if",
      "args": [
        "$n.secondUnitPos",
        "$n.ictUnit2DutyPaidRaw",
        "$n.zero"
      ]
    },
    {
      "id": "ictUnit1DutyPaid",
      "op": "math.sub",
      "args": [
        "$n.dutyPaidValueKrw",
        "$n.ictUnit2DutyPaid"
      ]
    },
    {
      "id": "ict1Thresh",
      "op": "math.mul",
      "args": [
        "$p.luxuryIctThresholdKrw",
        "$in.itemQty"
      ]
    },
    {
      "id": "ict1Diff",
      "op": "math.sub",
      "args": [
        "$n.ictUnit1DutyPaid",
        "$n.ict1Thresh"
      ]
    },
    {
      "id": "ictBase1",
      "op": "math.max",
      "args": [
        "$n.ict1Diff",
        "$n.zero"
      ]
    },
    {
      "id": "ict2Diff",
      "op": "math.sub",
      "args": [
        "$n.ictUnit2DutyPaid",
        "$p.luxuryIctThresholdKrw"
      ]
    },
    {
      "id": "ictBase2Pos",
      "op": "math.max",
      "args": [
        "$n.ict2Diff",
        "$n.zero"
      ]
    },
    {
      "id": "ictBase2",
      "op": "logic.if",
      "args": [
        "$n.secondUnitPos",
        "$n.ictBase2Pos",
        "$n.zero"
      ]
    },
    {
      "id": "ictBaseSum",
      "op": "math.add",
      "args": [
        "$n.ictBase1",
        "$n.ictBase2"
      ]
    },
    {
      "id": "isActiveLuxuryItemized",
      "op": "logic.and",
      "args": [
        "$n.activeItemized",
        "$n.isCatLuxury"
      ]
    },
    {
      "id": "ictBaseKrw",
      "op": "logic.if",
      "args": [
        "$n.isActiveLuxuryItemized",
        "$n.ictBaseSum",
        "$n.zero"
      ]
    },
    {
      "id": "rawIctKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ictBaseKrw",
        "$p.luxuryIctRatePct",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ictKrw",
      "op": "round.clamp",
      "args": [
        "$n.rawIctKrw"
      ],
      "step": "10",
      "rounding": "FLOOR"
    },
    {
      "id": "rawEduTaxKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.ictKrw",
        "$p.eduTaxRatePct",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "eduTaxKrw",
      "op": "round.clamp",
      "args": [
        "$n.rawEduTaxKrw"
      ],
      "step": "10",
      "rounding": "FLOOR"
    },
    {
      "id": "vatBase1",
      "op": "math.add",
      "args": [
        "$n.dutyPaidValueKrw",
        "$n.ictKrw"
      ]
    },
    {
      "id": "vatBaseKrw",
      "op": "math.add",
      "args": [
        "$n.vatBase1",
        "$n.eduTaxKrw"
      ]
    },
    {
      "id": "notVatExempt",
      "op": "logic.not",
      "args": [
        "$n.isCatVatExempt"
      ]
    },
    {
      "id": "isVatApplicable",
      "op": "logic.and",
      "args": [
        "$n.activeItemized",
        "$n.notVatExempt"
      ]
    },
    {
      "id": "rawVatKrw",
      "op": "math.mulDivRound",
      "args": [
        "$n.vatBaseKrw",
        "$p.vatRatePct",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "truncVatKrw",
      "op": "round.clamp",
      "args": [
        "$n.rawVatKrw"
      ],
      "step": "10",
      "rounding": "FLOOR"
    },
    {
      "id": "vatKrw",
      "op": "logic.if",
      "args": [
        "$n.isVatApplicable",
        "$n.truncVatKrw",
        "$n.zero"
      ]
    },
    {
      "id": "itemizedSum1",
      "op": "math.add",
      "args": [
        "$n.customsDutyKrw",
        "$n.ictKrw"
      ]
    },
    {
      "id": "itemizedSum2",
      "op": "math.add",
      "args": [
        "$n.itemizedSum1",
        "$n.eduTaxKrw"
      ]
    },
    {
      "id": "itemizedTotalTax",
      "op": "math.add",
      "args": [
        "$n.itemizedSum2",
        "$n.vatKrw"
      ]
    },
    {
      "id": "totalTaxKrw",
      "op": "logic.if",
      "args": [
        "$n.activeSimplified",
        "$n.simplifiedTaxKrw",
        "$n.itemizedTotalTax"
      ],
      "requires": [
        "$n.guard1",
        "$n.guard2",
        "$n.guard3",
        "$n.guard4",
        "$n.guard5",
        "$n.guard6",
        "$n.guard7",
        "$n.guard8",
        "$n.guard9",
        "$n.guard10"
      ]
    },
    {
      "id": "totalLandedCostKrw",
      "op": "math.add",
      "args": [
        "$n.actualCifKrw",
        "$n.totalTaxKrw"
      ],
      "requires": [
        "$n.guard1",
        "$n.guard2",
        "$n.guard3",
        "$n.guard4",
        "$n.guard5",
        "$n.guard6",
        "$n.guard7",
        "$n.guard8",
        "$n.guard9",
        "$n.guard10"
      ]
    }
  ],
  "outputs": [
    {
      "id": "isListClearanceEligible",
      "ref": "$n.isListClearanceEligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "deMinimisThresholdUsdCents",
      "ref": "$n.deMinimisThresholdUsdCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effectiveGoodsPriceUsdCents",
      "ref": "$n.effectiveGoodsPriceUsdCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "isDeMinimisExempt",
      "ref": "$n.isDeMinimisExempt",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "requiresFormalDeclaration",
      "ref": "$n.requiresFormalDeclaration",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "lowValueAirCapApplied",
      "ref": "$n.lowValueAirCapApplied",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "goodsValueKrw",
      "ref": "$n.goodsValueKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "actualFreightKrw",
      "ref": "$n.actualFreightKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "taxableFreightKrw",
      "ref": "$n.taxableFreightKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "actualCifKrw",
      "ref": "$n.actualCifKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "taxableValueKrw",
      "ref": "$n.taxableValueKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "appliedDutyRateBps",
      "ref": "$n.appliedDutyRateBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "simplifiedTaxKrw",
      "ref": "$n.simplifiedTaxKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "customsDutyKrw",
      "ref": "$n.customsDutyKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "ictBaseKrw",
      "ref": "$n.ictBaseKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "ictKrw",
      "ref": "$n.ictKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "eduTaxKrw",
      "ref": "$n.eduTaxKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "vatKrw",
      "ref": "$n.vatKrw",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalTaxKrw",
      "ref": "$n.totalTaxKrw",
      "type": "integer",
      "role": "primary"
    },
    {
      "id": "totalLandedCostKrw",
      "ref": "$n.totalLandedCostKrw",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalTaxKrw",
          "customsDutyKrw",
          "vatKrw",
          "totalLandedCostKrw"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "kr-01-us-express-list-200-exact-exempt",
      "kr-02-us-express-list-200-01-cliff-apparel",
      "kr-03-us-express-supplements-150-general",
      "kr-04a-us-postal-footwear-simplified-18pct",
      "kr-04b-us-postal-footwear-itemized-compare",
      "kr-05-us-express-radio-telecom-150-excluded",
      "kr-06-other-cosmetics-6-5pct-truncation",
      "kr-07-luxury-watch-3500-formal-ict-edu-vat",
      "kr-08-luxury-bag-fta-zero-duty-still-ict",
      "kr-09-combined-shipping-same-day-same-supplier",
      "kr-10-low-value-air-freight-cap-le-200k",
      "kr-11-heterogeneous-luxury-bags-per-unit-ict",
      "kr-12-postal-watch-2000-formal-itemized-819260",
      "kr-13-printed-books-over-200-vat-exempt",
      "kr-14-other-express-150-00-exact-exempt",
      "kr-15-other-express-150-01-cliff-toys",
      "kr-16-us-express-electronics-it-200-exempt",
      "kr-17-us-express-electronics-it-250-vat-only",
      "kr-18-us-express-functional-cosmetics-150-cap",
      "kr-19-us-express-food-150-cap",
      "kr-20-us-postal-150-exact-exempt",
      "kr-21-us-postal-general-15pct-simplified",
      "kr-22-postal-simplified-luxury-1000-exact-below-1923k",
      "kr-23-ems-electronics-it-200-itemized-28000",
      "kr-24-air-freight-boundary-200000-krw-applies",
      "kr-25-air-freight-boundary-200001-krw-no-cap",
      "kr-26-air-freight-sea-higher-than-actual-uses-actual",
      "kr-27-ict-boundary-exact-2000000-zero-ict",
      "kr-28-ict-boundary-2000050-triggers-10krw-ict",
      "kr-29-two-identical-luxury-watches-per-unit-ict",
      "kr-30-custom-duty-rate-override-8pct-basic-it",
      "kr-31-non-ten-krw-cascading-truncation-sequence",
      "kr-32-jan1-2026-window-start",
      "kr-33-dec31-2026-window-end",
      "kr-34-postal-formal-boundary-1000-01-itemized",
      "kr-35-postal-simplified-luxury-1000-goods-over-1923k-cif"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
