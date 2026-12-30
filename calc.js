'use strict';

// Single-source-of-truth adapter delegating all South Korea 2026 overseas direct purchase
// (해외직구) customs duty, 2023-amended postal simplified tariff (별표 2), low-value air freight cap
// (시행규칙 제4조의3), per-unit luxury ICT & Education Tax, and 10% Import VAT exact BigInt
// calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const KrOverseasDutyCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const KR_2026 = DESCRIPTOR.params.kr2026;

const LAW_META = Object.freeze({
  region: 'KR',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getSeoulTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getSeoulTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  const iso = getSeoulTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const VALID_COUNTRIES = Object.freeze(['US', 'OTHER']);
const VALID_SHIPPING = Object.freeze(['express', 'postal_ems']);
const VALID_TARIFF_MODES = Object.freeze(['itemized_general', 'postal_simplified']);
const VALID_FREIGHT_MODES = Object.freeze(['actual', 'air_low_value_cap']);
const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);
const VALID_CATEGORIES = Object.freeze(Object.keys(KR_2026.categories));
const LUXURY_CATEGORIES = Object.freeze(['watches', 'bags']);

const CATEGORY_HSK = Object.freeze({
  apparel: '6109109000',
  footwear: '6404110000',
  bags: '4202211090',
  cosmetics_general: '3304992000',
  cosmetics_functional: '3304992000',
  electronics_it: '8517143000',
  electronics_radio: '8517143000',
  supplements: '2106909099',
  food: '1905901050',
  toys: '9503003493',
  watches: '9102129020',
  books: '4901101000'
});

const DEFAULT_STATE = Object.freeze({
  dispatchCountry: 'US',
  shippingMethod: 'express',
  tariffMode: 'itemized_general',
  category: 'apparel',
  itemQty: 1,
  itemPriceUsdCents: 20001,
  secondUnitPriceUsdCents: 0,
  originDomesticCostUsdCents: 0,
  intlShippingUsdCents: 2000,
  insuranceUsdCents: 0,
  kcsRateHundredths: 140000,
  taxableFreightMode: 'actual',
  seaParcelFreightKrw: 0,
  ftaZeroDuty: '0',
  useCustomDutyRate: '0',
  customDutyRateBps: 0,
  isCombinedOrder: '0',
  combinedOtherGoodsUsdCents: 0,
  combinedOtherShippingUsdCents: 0,
  combinedOtherInsuranceUsdCents: 0
});

const SCENARIO_PRESETS = Object.freeze({
  usExpressCliff: Object.freeze({ ...DEFAULT_STATE }),
  usPostalSimplified: Object.freeze({
    ...DEFAULT_STATE,
    dispatchCountry: 'US',
    shippingMethod: 'postal_ems',
    tariffMode: 'postal_simplified',
    category: 'footwear',
    itemPriceUsdCents: 18000,
    intlShippingUsdCents: 2000,
    kcsRateHundredths: 140000
  }),
  luxuryWatchFormal: Object.freeze({
    ...DEFAULT_STATE,
    dispatchCountry: 'OTHER',
    shippingMethod: 'express',
    tariffMode: 'itemized_general',
    category: 'watches',
    itemPriceUsdCents: 350000,
    intlShippingUsdCents: 5000,
    kcsRateHundredths: 140000
  }),
  lowValueAirCap: Object.freeze({
    ...DEFAULT_STATE,
    dispatchCountry: 'OTHER',
    shippingMethod: 'express',
    tariffMode: 'itemized_general',
    category: 'apparel',
    itemPriceUsdCents: 15100,
    intlShippingUsdCents: 3000,
    kcsRateHundredths: 130000,
    taxableFreightMode: 'air_low_value_cap',
    seaParcelFreightKrw: 10000
  })
});

const ENUM_FIELDS = Object.freeze([
  { key: 'dispatchCountry', options: VALID_COUNTRIES },
  { key: 'shippingMethod', options: VALID_SHIPPING },
  { key: 'tariffMode', options: VALID_TARIFF_MODES },
  { key: 'category', options: VALID_CATEGORIES },
  { key: 'taxableFreightMode', options: VALID_FREIGHT_MODES },
  { key: 'ftaZeroDuty', options: VALID_BOOL_FLAGS },
  { key: 'useCustomDutyRate', options: VALID_BOOL_FLAGS },
  { key: 'isCombinedOrder', options: VALID_BOOL_FLAGS }
]);

const DECIMAL_FIELDS = Object.freeze([
  { strKey: 'itemPriceUsd', intKey: 'itemPriceUsdCents', min: 0, max: 50000000, digits: 2 },
  { strKey: 'secondUnitPriceUsd', intKey: 'secondUnitPriceUsdCents', min: 0, max: 50000000, digits: 2 },
  { strKey: 'originDomesticCostUsd', intKey: 'originDomesticCostUsdCents', min: 0, max: 5000000, digits: 2 },
  { strKey: 'intlShippingUsd', intKey: 'intlShippingUsdCents', min: 0, max: 5000000, digits: 2 },
  { strKey: 'insuranceUsd', intKey: 'insuranceUsdCents', min: 0, max: 5000000, digits: 2 },
  { strKey: 'kcsRateKrw', intKey: 'kcsRateHundredths', min: 100, max: 1000000, digits: 2 },
  { strKey: 'customDutyRatePct', intKey: 'customDutyRateBps', min: 0, max: 10000, digits: 2 },
  { strKey: 'combinedOtherGoodsUsd', intKey: 'combinedOtherGoodsUsdCents', min: 0, max: 50000000, digits: 2 },
  { strKey: 'combinedOtherShippingUsd', intKey: 'combinedOtherShippingUsdCents', min: 0, max: 5000000, digits: 2 },
  { strKey: 'combinedOtherInsuranceUsd', intKey: 'combinedOtherInsuranceUsdCents', min: 0, max: 5000000, digits: 2 }
]);

const INT_FIELDS = Object.freeze([
  { key: 'itemQty', min: 1, max: 99 },
  { key: 'seaParcelFreightKrw', min: 0, max: 5000000 }
]);

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);
const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  ...DECIMAL_FIELDS.map(f => f.strKey),
  ...INT_FIELDS.map(f => f.key)
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);
const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  ...DECIMAL_FIELDS.map(f => f.strKey),
  'evaluationDate'
]);

function formatFixed2(intVal) {
  const n = typeof intVal === 'bigint' ? Number(intVal) : Number(intVal);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole}.${frac}`;
}

function fmtKrw(krw, lang = 'ko') {
  const bi = typeof krw === 'bigint' ? krw : BigInt(Math.round(Number(krw || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const grouped = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = neg ? '−' : '';
  return lang === 'ko' ? `${sign}${grouped}원` : `${sign}₩${grouped}`;
}

function fmtUsdCents(cents) {
  const bi = typeof cents === 'bigint' ? cents : BigInt(Math.round(Number(cents || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const frac = (abs % 100n).toString().padStart(2, '0');
  return `${neg ? '−' : ''}$${whole}.${frac}`;
}

function parseDecimal2Strict(raw, minInt = 0, maxInt = 50000000) {
  if (typeof raw !== 'string') return { ok: false, value: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, value: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, value: null, reason: 'negative-not-allowed' };
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return { ok: false, value: null, reason: 'invalid-format' };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minInt),
    max: BigInt(maxInt)
  });
  if (parsed.status !== 'ok') return { ok: false, value: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, value: Number(parsed.value), reason: null };
}

function parseIntStrict(raw, minInt = 0, maxInt = 5000000) {
  if (typeof raw !== 'string') return { ok: false, value: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, value: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, value: null, reason: 'negative-not-allowed' };
  if (!/^\d+$/.test(trimmed)) return { ok: false, value: null, reason: 'invalid-format' };
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minInt),
    max: BigInt(maxInt)
  });
  if (parsed.status !== 'ok') return { ok: false, value: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, value: Number(parsed.value), reason: null };
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

function validateCrossField(s) {
  if (s.tariffMode === 'postal_simplified' && s.shippingMethod !== 'postal_ems') {
    return rejectResult('postal-simplified-requires-postal', 'tariffMode');
  }
  if (s.tariffMode === 'postal_simplified' && (s.ftaZeroDuty === '1' || s.useCustomDutyRate === '1')) {
    return rejectResult('simplified-disallows-duty-override', 'tariffMode');
  }
  const effectiveGoodsCents = s.itemPriceUsdCents + s.originDomesticCostUsdCents + s.secondUnitPriceUsdCents + (s.isCombinedOrder === '1' ? s.combinedOtherGoodsUsdCents : 0);
  if (s.tariffMode === 'postal_simplified' && effectiveGoodsCents > 100000) {
    return rejectResult('postal-simplified-over-1000-excluded', 'tariffMode');
  }
  const catDutyBps = Number(KR_2026.categories[s.category]?.dutyRateBps ?? 0);
  const effectiveDutyBps = s.ftaZeroDuty === '1' ? 0 : (s.useCustomDutyRate === '1' ? s.customDutyRateBps : catDutyBps);
  if (s.tariffMode === 'postal_simplified' && effectiveDutyBps === 0) {
    return rejectResult('postal-simplified-excludes-duty-free', 'tariffMode');
  }
  if (s.ftaZeroDuty === '1' && s.useCustomDutyRate === '1') {
    return rejectResult('conflicting-duty-overrides', 'customDutyRatePct');
  }
  if (s.useCustomDutyRate === '0' && s.customDutyRateBps > 0) {
    return rejectResult('custom-rate-requires-toggle', 'customDutyRatePct');
  }
  if (s.secondUnitPriceUsdCents > 0 && !LUXURY_CATEGORIES.includes(s.category)) {
    return rejectResult('second-unit-luxury-only', 'secondUnitPriceUsd');
  }
  if (s.isCombinedOrder === '1' && s.combinedOtherGoodsUsdCents > 0 && s.secondUnitPriceUsdCents > 0) {
    return rejectResult('combined-with-second-unit-ambiguous', 'secondUnitPriceUsd');
  }
  if (s.isCombinedOrder === '0' && (s.combinedOtherGoodsUsdCents > 0 || s.combinedOtherShippingUsdCents > 0 || s.combinedOtherInsuranceUsdCents > 0)) {
    return rejectResult('combined-fields-require-toggle', 'combinedOtherGoodsUsd');
  }
  if (s.taxableFreightMode === 'actual' && s.seaParcelFreightKrw > 0) {
    return rejectResult('sea-freight-requires-air-cap-mode', 'seaParcelFreightKrw');
  }
  return null;
}

function normalizeStateRuntime(input) {
  const keyCheck = checkPlainKeysOnly(input, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return keyCheck;

  const out = { ...DEFAULT_STATE };

  for (const ef of ENUM_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(input, ef.key)) {
      const v = String(input[ef.key]);
      if (!ef.options.includes(v)) {
        return { ok: false, errorField: ef.key, reason: 'invalid-enum' };
      }
      out[ef.key] = v;
    }
  }

  for (const df of DECIMAL_FIELDS) {
    const hasStr = Object.prototype.hasOwnProperty.call(input, df.strKey);
    const hasInt = Object.prototype.hasOwnProperty.call(input, df.intKey);
    if (hasStr && hasInt) {
      return { ok: false, errorField: df.strKey, reason: 'conflicting-fields' };
    }
    if (hasStr) {
      const p = parseDecimal2Strict(String(input[df.strKey]), df.min, df.max);
      if (!p.ok) return { ok: false, errorField: df.strKey, reason: p.reason };
      out[df.intKey] = p.value;
    } else if (hasInt) {
      const raw = input[df.intKey];
      if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < df.min || raw > df.max) {
        return { ok: false, errorField: df.intKey, reason: 'invalid-int' };
      }
      out[df.intKey] = raw;
    }
  }

  for (const inf of INT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(input, inf.key)) {
      const raw = input[inf.key];
      if (typeof raw === 'string') {
        const p = parseIntStrict(raw, inf.min, inf.max);
        if (!p.ok) return { ok: false, errorField: inf.key, reason: p.reason };
        out[inf.key] = p.value;
      } else if (typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= inf.min && raw <= inf.max) {
        out[inf.key] = raw;
      } else {
        return { ok: false, errorField: inf.key, reason: 'invalid-int' };
      }
    }
  }

  return { ok: true, state: out, errorField: null, reason: null };
}

function stateToEngineInput(s) {
  const out = {};
  for (const ef of ENUM_FIELDS) out[ef.key] = s[ef.key];
  for (const df of DECIMAL_FIELDS) out[df.strKey] = formatFixed2(s[df.intKey]);
  for (const inf of INT_FIELDS) out[inf.key] = String(s[inf.key]);
  return out;
}

function computeKrOverseasDuty(input = {}, options = {}) {
  const norm = normalizeStateRuntime(input);
  if (!norm.ok) return rejectResult(norm.reason, norm.errorField);

  const s = norm.state;
  const crossErr = validateCrossField(s);
  if (crossErr) return crossErr;

  const evalDate = options.evaluationDate || input.evaluationDate || getSeoulTodayIso(new Date());
  const eng = kitEngine.evaluate(stateToEngineInput(s), { evaluationDate: evalDate });
  if (!eng || !eng.actionsAllowed || !eng.snapshot || !eng.snapshot.outputs) {
    const errField = eng?.errors?.[0]?.field || eng?.errorField || null;
    const reason = eng?.reason || 'engine-rejected';
    return rejectResult(reason, errField);
  }

  const o = eng.snapshot.outputs;
  const toNum = v => Number(v);
  const warnings = [];
  if (s.isCombinedOrder === '1' && s.combinedOtherGoodsUsdCents > 0) {
    warnings.push(
      LUXURY_CATEGORIES.includes(s.category)
        ? 'combined-luxury-identical-unit-price-assumption'
        : 'combined-order-same-category-assumption'
    );
  }

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    warnings,
    ruleSetId: eng.snapshot.ruleSetId,
    evaluationDate: evalDate,
    hskCode: CATEGORY_HSK[s.category],
    isListClearanceEligible: Boolean(o.isListClearanceEligible),
    deMinimisThresholdUsdCents: toNum(o.deMinimisThresholdUsdCents),
    effectiveGoodsPriceUsdCents: toNum(o.effectiveGoodsPriceUsdCents),
    isDeMinimisExempt: Boolean(o.isDeMinimisExempt),
    requiresFormalDeclaration: Boolean(o.requiresFormalDeclaration),
    lowValueAirCapApplied: Boolean(o.lowValueAirCapApplied),
    goodsValueKrw: toNum(o.goodsValueKrw),
    actualFreightKrw: toNum(o.actualFreightKrw),
    taxableFreightKrw: toNum(o.taxableFreightKrw),
    actualCifKrw: toNum(o.actualCifKrw),
    taxableValueKrw: toNum(o.taxableValueKrw),
    appliedDutyRateBps: toNum(o.appliedDutyRateBps),
    simplifiedTaxKrw: toNum(o.simplifiedTaxKrw),
    customsDutyKrw: toNum(o.customsDutyKrw),
    ictBaseKrw: toNum(o.ictBaseKrw),
    ictKrw: toNum(o.ictKrw),
    eduTaxKrw: toNum(o.eduTaxKrw),
    vatKrw: toNum(o.vatKrw),
    totalTaxKrw: toNum(o.totalTaxKrw),
    totalLandedCostKrw: toNum(o.totalLandedCostKrw)
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  const sCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!sCheck.ok) return rejectResult(sCheck.reason, sCheck.errorField);
  const dCheck = checkPlainKeysOnly(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!dCheck.ok) return rejectResult(dCheck.reason, dCheck.errorField);

  if (Object.keys(draftsObj).length > 0) {
    const firstKey = Object.keys(draftsObj)[0];
    return rejectResult('invalid-draft-input', firstKey);
  }
  return computeKrOverseasDuty(stateObj, options);
}

const HASH_MAP = Object.freeze([
  ['dc', 'dispatchCountry', 'enum', VALID_COUNTRIES],
  ['sm', 'shippingMethod', 'enum', VALID_SHIPPING],
  ['tm', 'tariffMode', 'enum', VALID_TARIFF_MODES],
  ['cat', 'category', 'enum', VALID_CATEGORIES],
  ['qty', 'itemQty', 'int', [1, 99]],
  ['ip', 'itemPriceUsdCents', 'dec2', [0, 50000000]],
  ['sp', 'secondUnitPriceUsdCents', 'dec2', [0, 50000000]],
  ['od', 'originDomesticCostUsdCents', 'dec2', [0, 5000000]],
  ['is', 'intlShippingUsdCents', 'dec2', [0, 5000000]],
  ['in', 'insuranceUsdCents', 'dec2', [0, 5000000]],
  ['fx', 'kcsRateHundredths', 'dec2', [100, 1000000]],
  ['fm', 'taxableFreightMode', 'enum', VALID_FREIGHT_MODES],
  ['sf', 'seaParcelFreightKrw', 'int', [0, 5000000]],
  ['fta', 'ftaZeroDuty', 'enum', VALID_BOOL_FLAGS],
  ['ucr', 'useCustomDutyRate', 'enum', VALID_BOOL_FLAGS],
  ['cdr', 'customDutyRateBps', 'dec2', [0, 10000]],
  ['co', 'isCombinedOrder', 'enum', VALID_BOOL_FLAGS],
  ['cg', 'combinedOtherGoodsUsdCents', 'dec2', [0, 50000000]],
  ['cs', 'combinedOtherShippingUsdCents', 'dec2', [0, 5000000]],
  ['ci', 'combinedOtherInsuranceUsdCents', 'dec2', [0, 5000000]]
]);

function statesEqual(a, b) {
  for (const k of RUNTIME_STATE_ALLOWED_KEYS) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

function encodeScenarioHash(s) {
  if (statesEqual(s, DEFAULT_STATE)) return '#preset=default';
  const params = new URLSearchParams();
  for (const [shortKey, stateKey, kind] of HASH_MAP) {
    if (shortKey === 'sp' && !LUXURY_CATEGORIES.includes(s.category)) continue;
    if (shortKey === 'sf' && s.taxableFreightMode !== 'air_low_value_cap') continue;
    if (shortKey === 'cdr' && s.useCustomDutyRate !== '1') continue;
    if ((shortKey === 'cg' || shortKey === 'cs' || shortKey === 'ci') && s.isCombinedOrder !== '1') continue;
    if (kind === 'dec2') params.set(shortKey, formatFixed2(s[stateKey]));
    else params.set(shortKey, String(s[stateKey]));
  }
  return `#${params.toString()}`;
}

function parseScenarioHashStatus(hashStr) {
  if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return { status: 'empty', state: null, reason: null };

  // Reject malformed segments like #&, #foo, #a=1&
  const segments = raw.split('&');
  for (const seg of segments) {
    if (!seg || !seg.includes('=')) {
      return { status: 'invalid', state: null, reason: 'malformed-hash-segment' };
    }
  }

  if (raw === 'preset=default') {
    return { status: 'valid', state: { ...DEFAULT_STATE }, reason: null };
  }

  const params = new URLSearchParams(raw);
  const byShort = new Map(HASH_MAP.map(row => [row[0], row]));
  const seen = new Set();
  const next = { ...DEFAULT_STATE };

  for (const [k, v] of params.entries()) {
    if (!byShort.has(k) || seen.has(k)) {
      return { status: 'invalid', state: null, reason: 'unknown-or-duplicate-hash-param' };
    }
    seen.add(k);
    const [, stateKey, kind, meta] = byShort.get(k);
    if (kind === 'enum') {
      if (!meta.includes(v)) return { status: 'invalid', state: null, reason: 'invalid-hash-enum' };
      next[stateKey] = v;
    } else if (kind === 'int') {
      const p = parseIntStrict(v, meta[0], meta[1]);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-int' };
      next[stateKey] = p.value;
    } else {
      const p = parseDecimal2Strict(v, meta[0], meta[1]);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-decimal' };
      next[stateKey] = p.value;
    }
  }

  if (seen.size === 0) return { status: 'invalid', state: null, reason: 'empty-hash-params' };
  const check = computeKrOverseasDuty(next, { evaluationDate: '2026-06-15' });
  if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
  return { status: 'valid', state: next, reason: null };
}

function parseScenarioHash(hashStr) {
  const res = parseScenarioHashStatus(hashStr);
  return res.status === 'valid' ? res.state : null;
}

const api = {
  LAW_META,
  VALID_COUNTRIES,
  VALID_SHIPPING,
  VALID_TARIFF_MODES,
  VALID_FREIGHT_MODES,
  VALID_BOOL_FLAGS,
  VALID_CATEGORIES,
  LUXURY_CATEGORIES,
  CATEGORY_HSK,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getSeoulTodayIso,
  isLawReviewDue,
  fmtKrw,
  fmtUsdCents,
  formatFixed2,
  parseDecimal2Strict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeKrOverseasDuty,
  evaluateRuntimeWithDrafts
};

if (isNodeCjs) module.exports = api;
return api;
})();
