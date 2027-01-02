'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof KrOverseasDutyCalc !== 'undefined' ? KrOverseasDutyCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('KrOverseasDutyCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  VALID_COUNTRIES,
  VALID_SHIPPING,
  VALID_TARIFF_MODES,
  VALID_FREIGHT_MODES,
  VALID_BOOL_FLAGS,
  VALID_CATEGORIES,
  LUXURY_CATEGORIES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getSeoulTodayIso,
  isLawReviewDue,
  fmtKrw,
  fmtUsdCents,
  formatFixed2,
  parseDecimal2Strict,
  parseIntStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeKrOverseasDuty,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'kr-overseas-duty.storageOptIn';
  const OPTIN_GEN_KEY = 'kr-overseas-duty.storageOptInGen';
  const STORAGE_V2_KEY = 'kr-overseas-duty.state.v2';
  const STORAGE_V1_KEY = 'kr-overseas-duty.state.v1';
  const STORAGE_MIRROR_KEY = 'kr-overseas-duty.state.v2.mirror';
  const LANG_KEY = 'kr-overseas-duty.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barCifVal', 'barDutyVal', 'barVatVal', 'barLandedVal',
    'dutyOut', 'dutySub',
    'vatOut', 'vatSub',
    'luxuryOut', 'luxurySub',
    'landedOut', 'landedSub',
    'rowTrackOut', 'rowGoodsUsdOut', 'rowTaxableFreightOut', 'rowTaxableValOut', 'rowIctDetailOut',
    'traceRuleVal'
  ]);

  // Strict V2 schema (enum / int only)
  const stateSchema = CK.createStrictStateSchema({
    dispatchCountry: { type: 'enum', options: [...VALID_COUNTRIES], default: DEFAULT_STATE.dispatchCountry },
    shippingMethod: { type: 'enum', options: [...VALID_SHIPPING], default: DEFAULT_STATE.shippingMethod },
    tariffMode: { type: 'enum', options: [...VALID_TARIFF_MODES], default: DEFAULT_STATE.tariffMode },
    category: { type: 'enum', options: [...VALID_CATEGORIES], default: DEFAULT_STATE.category },
    itemQty: { type: 'int', min: 1, max: 99, default: DEFAULT_STATE.itemQty, v2String: true },
    itemPriceUsdCents: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.itemPriceUsdCents, v2String: true },
    secondUnitPriceUsdCents: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.secondUnitPriceUsdCents, v2String: true },
    originDomesticCostUsdCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.originDomesticCostUsdCents, v2String: true },
    intlShippingUsdCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.intlShippingUsdCents, v2String: true },
    insuranceUsdCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.insuranceUsdCents, v2String: true },
    kcsRateHundredths: { type: 'int', min: 100, max: 1000000, default: DEFAULT_STATE.kcsRateHundredths, v2String: true },
    taxableFreightMode: { type: 'enum', options: [...VALID_FREIGHT_MODES], default: DEFAULT_STATE.taxableFreightMode },
    seaParcelFreightKrw: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.seaParcelFreightKrw, v2String: true },
    ftaZeroDuty: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.ftaZeroDuty },
    useCustomDutyRate: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.useCustomDutyRate },
    customDutyRateBps: { type: 'int', min: 0, max: 10000, default: DEFAULT_STATE.customDutyRateBps, v2String: true },
    isCombinedOrder: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.isCombinedOrder },
    combinedOtherGoodsUsdCents: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.combinedOtherGoodsUsdCents, v2String: true },
    combinedOtherShippingUsdCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.combinedOtherShippingUsdCents, v2String: true },
    combinedOtherInsuranceUsdCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.combinedOtherInsuranceUsdCents, v2String: true }
  });

  const STATE_KEY_COUNT = Object.keys(DEFAULT_STATE).length;

  // Rejects {}, missing/extra fields, wrong schemaVersion, or non-object payloads
  function validateV2StorageStrict(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    if (parsed.schemaVersion !== 2) return false;
    if (Object.keys(parsed).length !== STATE_KEY_COUNT + 1) return false;
    return stateSchema.isValidV2(parsed);
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['ko'])
    : 'ko';
  let storageOptIn = false;
  let optInGen = null;
  let lastKnownV2Raw = null;
  let pendingClear = false;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let corruptSeenRaw = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let midnightTimer = null;
  let lastEvaluatedDate = null;
  let printDetailsState = null;

  function todayEvaluationDate() {
    return getSeoulTodayIso(new Date());
  }

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.ko)) || {};
    return dict[key] ?? '';
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Fail-Fast clearAllAppStorage(): delete data keys FIRST; if ANY fails, abort immediately without deleting OPTIN keys.
  function clearAllAppStorage() {
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    return true;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen || pendingClear) return { ok: false, reason: pendingClear ? 'pending-clear' : 'no-gen' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
        if (!liveV2Res.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (lastKnownV2Raw !== null && liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, reason: 'stale-v2-conflict' };
        }
        try {
          const serialized = JSON.stringify(v2Obj);
          localStorage.setItem(STORAGE_V2_KEY, serialized);
          lastKnownV2Raw = serialized;
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    lastKnownV2Raw = null;
    pendingClear = false;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || pendingClear || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) {
      return true;
    }
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && (res.reason === 'stale-gen' || res.reason === 'stale-v2-conflict')) {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = null;
      corruptSeenRaw = null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const bootGen = genRes.ok ? genRes.value : null;

      const langRes = safeGetStorageItem(LANG_KEY);
      if (langRes.ok && (langRes.value === 'ko' || langRes.value === 'en')) {
        currentLang = langRes.value;
      }

      const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!rawRes.ok || rawRes.value === null) {
        // P1-03: If OPTIN_KEY === '1' but STORAGE_V2_KEY is missing/unreadable (e.g., partial Clear Saved),
        // do NOT silently re-activate storageOptIn; route into recovery so next edit never re-writes V2!
        storageOptIn = false;
        optInGen = bootGen;
        storageCorruptError = true;
        corruptSeenGen = bootGen;
        corruptSeenRaw = null;
        updateStorageBanner('corrupt');
      } else {
        try {
          const parsed = JSON.parse(rawRes.value);
          if (validateV2StorageStrict(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeKrOverseasDuty(candidate, { evaluationDate: '2026-06-15' }).ok) {
              state = candidate;
              storageOptIn = true;
              optInGen = bootGen || newGenToken();
              lastKnownV2Raw = rawRes.value;
            } else {
              storageOptIn = false;
              optInGen = bootGen;
              storageCorruptError = true;
              corruptSeenGen = bootGen;
              corruptSeenRaw = rawRes.value;
              updateStorageBanner('corrupt');
            }
          } else {
            storageOptIn = false;
            optInGen = bootGen;
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            corruptSeenRaw = rawRes.value;
            updateStorageBanner('corrupt');
          }
        } catch {
          storageOptIn = false;
          optInGen = bootGen;
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          corruptSeenRaw = rawRes.value;
          updateStorageBanner('corrupt');
        }
      }
    }

    // Invalid scenario hash loads DEFAULT_STATE (never leaks private saved V2 data!)
    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['usExpressCliff', 'presetUsCliffBtn'],
    ['usPostalSimplified', 'presetPostalSimpBtn'],
    ['luxuryWatchFormal', 'presetLuxuryWatchBtn'],
    ['lowValueAirCap', 'presetAirCapBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  // Reload guard: false whenever there is unsaved dirty state, active invalid drafts, or pendingClear
  if (typeof window !== 'undefined') {
    window.webAppCanReload = () => {
      if (pendingClear || Object.keys(drafts).length > 0) return false;
      if (!storageOptIn && !statesMatch(state, DEFAULT_STATE)) return false;
      return true;
    };
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('dispatchCountryIn', state.dispatchCountry);
    setSel('shippingMethodIn', state.shippingMethod);
    setSel('tariffModeIn', state.tariffMode);
    setSel('categoryIn', state.category);
    setSel('taxableFreightModeIn', state.taxableFreightMode);
    setSel('ftaZeroDutyIn', state.ftaZeroDuty);
    setSel('useCustomDutyRateIn', state.useCustomDutyRate);
    setSel('isCombinedOrderIn', state.isCombinedOrder);

    const syncDec = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey);
      if (editingDomId !== domId && !isBad) {
        inp.value = formatFixed2(valInt);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    const syncInt = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey);
      if (editingDomId !== domId && !isBad) {
        inp.value = String(valInt);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    syncDec('itemPriceUsdIn', 'itemPriceUsd', state.itemPriceUsdCents);
    syncDec('secondUnitPriceUsdIn', 'secondUnitPriceUsd', state.secondUnitPriceUsdCents);
    syncDec('originDomesticCostUsdIn', 'originDomesticCostUsd', state.originDomesticCostUsdCents);
    syncDec('intlShippingUsdIn', 'intlShippingUsd', state.intlShippingUsdCents);
    syncDec('insuranceUsdIn', 'insuranceUsd', state.insuranceUsdCents);
    syncDec('kcsRateKrwIn', 'kcsRateKrw', state.kcsRateHundredths);
    syncDec('customDutyRatePctIn', 'customDutyRatePct', state.customDutyRateBps);
    syncDec('combinedOtherGoodsUsdIn', 'combinedOtherGoodsUsd', state.combinedOtherGoodsUsdCents);
    syncDec('combinedOtherShippingUsdIn', 'combinedOtherShippingUsd', state.combinedOtherShippingUsdCents);
    syncDec('combinedOtherInsuranceUsdIn', 'combinedOtherInsuranceUsd', state.combinedOtherInsuranceUsdCents);
    syncInt('itemQtyIn', 'itemQty', state.itemQty);
    syncInt('seaParcelFreightKrwIn', 'seaParcelFreightKrw', state.seaParcelFreightKrw);

    const isLux = LUXURY_CATEGORIES.includes(state.category);
    if (el('secondUnitWrap')) el('secondUnitWrap').hidden = !isLux && state.secondUnitPriceUsdCents === 0;
    if (el('seaFreightWrap')) el('seaFreightWrap').hidden = state.taxableFreightMode !== 'air_low_value_cap' && state.seaParcelFreightKrw === 0;
    if (el('customDutyWrap')) el('customDutyWrap').hidden = state.useCustomDutyRate !== '1' && state.customDutyRateBps === 0;
    const showComb = state.isCombinedOrder === '1' || state.combinedOtherGoodsUsdCents > 0 || state.combinedOtherShippingUsdCents > 0 || state.combinedOtherInsuranceUsdCents > 0;
    if (el('combGoodsWrap')) el('combGoodsWrap').hidden = !showComb;
    if (el('combShipWrap')) el('combShipWrap').hidden = !showComb;
    if (el('combInsWrap')) el('combInsWrap').hidden = !showComb;

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barCifFill', 'barDutyFill', 'barVatFill', 'barLandedFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    const inMsgEl = el('inputValidationMsg');
    if (inMsgEl) {
      inMsgEl.textContent = message;
      inMsgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'postal-simplified-requires-postal': return t('errPostalOnly');
      case 'postal-simplified-over-1000-excluded': return t('errPostalOver1000');
      case 'postal-simplified-excludes-duty-free': return t('errSimpDutyFree');
      case 'simplified-disallows-duty-override': return t('errSimpNoOverride');
      case 'conflicting-duty-overrides': return t('errConflictOverride');
      case 'custom-rate-requires-toggle': return t('errCustomToggle');
      case 'second-unit-luxury-only': return t('errSecondUnitLux');
      case 'combined-with-second-unit-ambiguous': return t('errCombSecondUnit');
      case 'combined-fields-require-toggle': return t('errCombToggle');
      case 'sea-freight-requires-air-cap-mode': return t('errSeaFreightToggle');
      case 'out-of-effective-window':
      case 'no-matching-rule-set':
      case 'date-outside-all-rulesets': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function getClearanceTrackLabel(r) {
    const isSimp = !r.isDeMinimisExempt && state.tariffMode === 'postal_simplified';
    if (r.isDeMinimisExempt) {
      return r.isListClearanceEligible
        ? (currentLang === 'ko' ? '목록통관' : 'List Clearance')
        : (currentLang === 'ko' ? '일반통관' : 'General Clearance');
    }
    if (r.requiresFormalDeclaration) {
      return currentLang === 'ko' ? '정식 일반수입신고' : 'Formal Import Declaration';
    }
    if (isSimp) {
      return currentLang === 'ko' ? '우편물 간이통관' : 'Postal Simplified Clearance';
    }
    return currentLang === 'ko' ? '일반수입신고' : 'General Import Declaration';
  }

  function render() {
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    const liveDate = todayEvaluationDate();
    lastEvaluatedDate = liveDate;
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason));
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    if (el('inputValidationMsg')) el('inputValidationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const fk = v => fmtKrw(v, currentLang);
    const fu = c => fmtUsdCents(c);
    const isSimp = !res.isDeMinimisExempt && state.tariffMode === 'postal_simplified';
    const dutyOrSimp = isSimp ? res.simplifiedTaxKrw : res.customsDutyKrw;
    const vatAndLux = res.vatKrw + res.ictKrw + res.eduTaxKrw;

    if (el('heroTotalOut')) el('heroTotalOut').textContent = fk(res.totalTaxKrw);
    if (el('heroSubOut')) {
      el('heroSubOut').textContent = currentLang === 'ko'
        ? `총 구매비용(세금 포함): ${fk(res.totalLandedCostKrw)} · 면세한도 ${fu(res.deMinimisThresholdUsdCents)}`
        : `Total landed cost: ${fk(res.totalLandedCostKrw)} · De minimis ${fu(res.deMinimisThresholdUsdCents)}`;
    }

    const pill = el('statusPill');
    if (pill) {
      if (res.isDeMinimisExempt) {
        pill.textContent = t('statusExempt');
        pill.dataset.status = 'ok';
      } else if (isSimp) {
        pill.textContent = t('statusSimplified');
        pill.dataset.status = 'info';
      } else if (res.requiresFormalDeclaration) {
        pill.textContent = t('statusFormal');
        pill.dataset.status = 'warn';
      } else {
        pill.textContent = t('statusTaxable');
        pill.dataset.status = 'warn';
      }
    }

    const maxBar = Math.max(res.totalLandedCostKrw, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barCifFill')) el('barCifFill').style.width = pct(res.actualCifKrw);
    if (el('barDutyFill')) el('barDutyFill').style.width = pct(dutyOrSimp);
    if (el('barVatFill')) el('barVatFill').style.width = pct(vatAndLux);
    if (el('barLandedFill')) el('barLandedFill').style.width = pct(res.totalLandedCostKrw);

    if (el('barCifVal')) el('barCifVal').textContent = fk(res.actualCifKrw);
    if (el('barDutyVal')) el('barDutyVal').textContent = fk(dutyOrSimp);
    if (el('barVatVal')) el('barVatVal').textContent = fk(vatAndLux);
    if (el('barLandedVal')) el('barLandedVal').textContent = fk(res.totalLandedCostKrw);

    if (el('dutyOut')) el('dutyOut').textContent = fk(dutyOrSimp);
    if (el('dutySub')) {
      el('dutySub').textContent = isSimp
        ? (currentLang === 'ko' ? `간이세율 별표 2 적용 (HSK ${res.hskCode})` : `Postal Simplified Sched. 2 (HSK ${res.hskCode})`)
        : (currentLang === 'ko'
          ? `적용세율: ${formatFixed2(res.appliedDutyRateBps)}% (HSK ${res.hskCode})`
          : `Applied rate: ${formatFixed2(res.appliedDutyRateBps)}% (HSK ${res.hskCode})`);
    }

    if (el('vatOut')) el('vatOut').textContent = fk(res.vatKrw);
    if (el('vatSub')) {
      el('vatSub').textContent = isSimp
        ? (currentLang === 'ko' ? '부가세법 제27조 제8호 면제' : 'Exempt (VAT Act Art. 27(8))')
        : state.category === 'books'
          ? (currentLang === 'ko' ? '인쇄 서적 부가세 면세' : 'Printed books VAT exempt (면세)')
          : (currentLang === 'ko' ? `과세가격: ${fk(res.taxableValueKrw)}` : `Taxable CIF: ${fk(res.taxableValueKrw)}`);
    }

    if (el('luxuryOut')) el('luxuryOut').textContent = fk(res.ictKrw + res.eduTaxKrw);
    if (el('luxurySub')) {
      el('luxurySub').textContent = res.ictBaseKrw > 0
        ? (currentLang === 'ko' ? `초과 과세표준: ${fk(res.ictBaseKrw)}` : `Excess base: ${fk(res.ictBaseKrw)}`)
        : (currentLang === 'ko' ? '개당 200만원 초과분 20% + 교육세 30%' : '20% over ₩2M/unit + 30% Edu Tax');
    }

    if (el('landedOut')) el('landedOut').textContent = fk(res.totalLandedCostKrw);
    if (el('landedSub')) {
      el('landedSub').textContent = currentLang === 'ko'
        ? `실제 CIF ${fk(res.actualCifKrw)} + 총세액`
        : `Actual CIF ${fk(res.actualCifKrw)} + Total Tax`;
    }

    const trackLabel = getClearanceTrackLabel(res);
    const limitTag = currentLang === 'ko' ? `면세한도 ${fu(res.deMinimisThresholdUsdCents)}` : `De minimis ${fu(res.deMinimisThresholdUsdCents)}`;
    if (el('rowTrackOut')) el('rowTrackOut').textContent = `${trackLabel} (${limitTag})`;
    if (el('rowGoodsUsdOut')) el('rowGoodsUsdOut').textContent = fu(res.effectiveGoodsPriceUsdCents);
    if (el('rowTaxableFreightOut')) {
      el('rowTaxableFreightOut').textContent = res.lowValueAirCapApplied
        ? `${fk(res.taxableFreightKrw)} (${currentLang === 'ko' ? '선편특례, 실운임' : 'sea cap, actual'} ${fk(res.actualFreightKrw)})`
        : fk(res.taxableFreightKrw);
    }
    if (el('rowTaxableValOut')) el('rowTaxableValOut').textContent = fk(res.taxableValueKrw);
    if (el('rowIctDetailOut')) el('rowIctDetailOut').textContent = `${fk(res.ictKrw)} / ${fk(res.eduTaxKrw)}`;
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (res.isDeMinimisExempt) pNotice.textContent = t('policyNoticeExempt');
      else if (Array.isArray(res.warnings) && res.warnings.includes('combined-luxury-identical-unit-price-assumption')) pNotice.textContent = t('policyNoticeCombinedLuxury');
      else if (isSimp) pNotice.textContent = t('policyNoticeSimplified');
      else if (res.lowValueAirCapApplied) pNotice.textContent = t('policyNoticeAirCap');
      else if (state.category === 'books') pNotice.textContent = t('policyNoticeBooks');
      else if (res.requiresFormalDeclaration) pNotice.textContent = t('policyNoticeFormal');
      else pNotice.textContent = t('policyNoticeDefault');
      pNotice.hidden = false;
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  const bindSelect = (domId, key, onAfter) => {
    el(domId)?.addEventListener('change', e => {
      clearHashErrorOnUserAction();
      const next = { ...state, [key]: e.target.value };
      if (typeof onAfter === 'function') onAfter(next);
      commitState(next);
    });
  };
  bindSelect('dispatchCountryIn', 'dispatchCountry');
  bindSelect('shippingMethodIn', 'shippingMethod', next => {
    if (next.shippingMethod === 'express' && next.tariffMode === 'postal_simplified') {
      next.tariffMode = 'itemized_general';
    }
  });
  bindSelect('tariffModeIn', 'tariffMode', next => {
    if (next.tariffMode === 'postal_simplified') {
      next.ftaZeroDuty = '0';
      next.useCustomDutyRate = '0';
      next.customDutyRateBps = 0;
      delete drafts.customDutyRatePct;
    }
  });
  bindSelect('categoryIn', 'category', next => {
    if (!LUXURY_CATEGORIES.includes(next.category)) {
      next.secondUnitPriceUsdCents = 0;
      delete drafts.secondUnitPriceUsd;
    }
  });
  bindSelect('taxableFreightModeIn', 'taxableFreightMode', next => {
    if (next.taxableFreightMode === 'actual') {
      next.seaParcelFreightKrw = 0;
      delete drafts.seaParcelFreightKrw;
    }
  });
  bindSelect('ftaZeroDutyIn', 'ftaZeroDuty', next => {
    if (next.ftaZeroDuty === '1') {
      next.useCustomDutyRate = '0';
      next.customDutyRateBps = 0;
      delete drafts.customDutyRatePct;
    }
  });
  bindSelect('useCustomDutyRateIn', 'useCustomDutyRate', next => {
    if (next.useCustomDutyRate === '1') {
      next.ftaZeroDuty = '0';
    } else {
      next.customDutyRateBps = 0;
      delete drafts.customDutyRatePct;
    }
  });
  bindSelect('isCombinedOrderIn', 'isCombinedOrder', next => {
    if (next.isCombinedOrder === '0') {
      next.combinedOtherGoodsUsdCents = 0;
      next.combinedOtherShippingUsdCents = 0;
      next.combinedOtherInsuranceUsdCents = 0;
      delete drafts.combinedOtherGoodsUsd;
      delete drafts.combinedOtherShippingUsd;
      delete drafts.combinedOtherInsuranceUsd;
    }
  });

  const bindDec2 = (domId, draftKey, intKey, minInt, maxInt) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatFixed2(state[intKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseDecimal2Strict(raw, minInt, maxInt);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [intKey]: parsed.value });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  const bindInt = (domId, draftKey, intKey, minInt, maxInt) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(state[intKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseIntStrict(raw, minInt, maxInt);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [intKey]: parsed.value });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  bindDec2('itemPriceUsdIn', 'itemPriceUsd', 'itemPriceUsdCents', 0, 50000000);
  bindDec2('secondUnitPriceUsdIn', 'secondUnitPriceUsd', 'secondUnitPriceUsdCents', 0, 50000000);
  bindDec2('originDomesticCostUsdIn', 'originDomesticCostUsd', 'originDomesticCostUsdCents', 0, 5000000);
  bindDec2('intlShippingUsdIn', 'intlShippingUsd', 'intlShippingUsdCents', 0, 5000000);
  bindDec2('insuranceUsdIn', 'insuranceUsd', 'insuranceUsdCents', 0, 5000000);
  bindDec2('kcsRateKrwIn', 'kcsRateKrw', 'kcsRateHundredths', 100, 1000000);
  bindDec2('customDutyRatePctIn', 'customDutyRatePct', 'customDutyRateBps', 0, 10000);
  bindDec2('combinedOtherGoodsUsdIn', 'combinedOtherGoodsUsd', 'combinedOtherGoodsUsdCents', 0, 50000000);
  bindDec2('combinedOtherShippingUsdIn', 'combinedOtherShippingUsd', 'combinedOtherShippingUsdCents', 0, 5000000);
  bindDec2('combinedOtherInsuranceUsdIn', 'combinedOtherInsuranceUsd', 'combinedOtherInsuranceUsdCents', 0, 5000000);
  bindInt('itemQtyIn', 'itemQty', 'itemQty', 1, 99);
  bindInt('seaParcelFreightKrwIn', 'seaParcelFreightKrw', 'seaParcelFreightKrw', 0, 5000000);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearHashErrorOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  function performReset() {
    clearHashErrorOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) showToast(t('toastReset'), { withUndo: true });
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    state = { ...toastUndoSnapshot.state };
    drafts = {};
    editingDomId = null;
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'ko' ? 'en' : 'ko';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen && !pendingClear && lastValidResult && lastValidResult.ok && Object.keys(drafts).length === 0) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveV2Res.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen && (lastKnownV2Raw === null || liveV2Res.value === lastKnownV2Raw)) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  const tabBtns = [...document.querySelectorAll('.tab-btn')];
  function activateMobileTab(btn) {
    const tab = btn.dataset.tab || 'result';
    const grid = document.querySelector('.workbench-grid');
    if (grid) grid.dataset.activeTab = tab;
    for (const b of tabBtns) {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
    }
  }
  for (let i = 0; i < tabBtns.length; i++) {
    const btn = tabBtns[i];
    btn.addEventListener('click', () => activateMobileTab(btn));
    btn.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const nextIdx = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length;
      activateMobileTab(tabBtns[nextIdx]);
      tabBtns[nextIdx].focus?.();
    });
  }

  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const fk = v => fmtKrw(v, currentLang);
    const fu = c => fmtUsdCents(c);
    const isSimp = !r.isDeMinimisExempt && state.tariffMode === 'postal_simplified';
    const trackLabel = getClearanceTrackLabel(r);
    const limitTag = currentLang === 'ko' ? `면세한도 ${fu(r.deMinimisThresholdUsdCents)}` : `De minimis ${fu(r.deMinimisThresholdUsdCents)}`;
    return [
      `${t('appTitle')} (2026 · KR)`,
      `${t('traceLabel')}: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('rowTrackLabel')}: ${trackLabel} (${limitTag})`,
      `${t('rowTaxableValLabel')}: ${fk(r.taxableValueKrw)}`,
      isSimp
        ? `${t('kpiDutyLabel')}: ${fk(r.simplifiedTaxKrw)} (Schedule 2, VAT Exempt)`
        : `${t('kpiDutyLabel')}: ${fk(r.customsDutyKrw)} | ${t('kpiVatLabel')}: ${fk(r.vatKrw)}`,
      `${t('kpiLuxuryLabel')}: ${fk(r.ictKrw)} + ${fk(r.eduTaxKrw)}`,
      `${t('heroLabel')}: ${fk(r.totalTaxKrw)}`,
      `${t('kpiLandedLabel')}: ${fk(r.totalLandedCostKrw)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value', 'Unit', 'RuleSet', 'EvaluationDate'],
      ['Clearance_Track', getClearanceTrackLabel(r), 'Track', r.ruleSetId, r.evaluationDate],
      ['Category_HSK', `${state.category} (${r.hskCode})`, 'HSK', r.ruleSetId, r.evaluationDate],
      ['De_Minimis_Threshold', formatFixed2(r.deMinimisThresholdUsdCents), 'USD', r.ruleSetId, r.evaluationDate],
      ['Effective_Goods_Price', formatFixed2(r.effectiveGoodsPriceUsdCents), 'USD', r.ruleSetId, r.evaluationDate],
      ['Actual_CIF', String(r.actualCifKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Taxable_Freight', String(r.taxableFreightKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Taxable_Value', String(r.taxableValueKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Postal_Simplified_Tax', String(r.simplifiedTaxKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Customs_Duty', String(r.customsDutyKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Luxury_ICT', String(r.ictKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Education_Tax', String(r.eduTaxKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Import_VAT', String(r.vatKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Total_Tax', String(r.totalTaxKrw), 'KRW', r.ruleSetId, r.evaluationDate],
      ['Total_Landed_Cost', String(r.totalLandedCostKrw), 'KRW', r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kr-overseas-duty-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = (typeof location !== 'undefined' && location.protocol === 'file:')
      ? 'https://peterkuo.github.io/kr-overseas-duty/'
      : `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  function verifyOwnershipAndV2BeforeDelete() {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) return { status: 'read-error' };
    if (storageCorruptError) {
      const canDeleteCorrupt = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
      if (!canDeleteCorrupt) return { status: 'conflict' };
      // P1-02: If another tab repaired V2 under the same generation, enter conflict instead of deleting repaired data!
      if (liveV2Res.value !== corruptSeenRaw) return { status: 'conflict' };
      return { status: 'ok' };
    }
    const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
    if (!canDelete) return { status: 'conflict' };
    if (lastKnownV2Raw !== null && liveV2Res.value !== null && liveV2Res.value !== lastKnownV2Raw) {
      return { status: 'conflict' };
    }
    return { status: 'ok' };
  }

  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const check = verifyOwnershipAndV2BeforeDelete();
      if (check.status === 'read-error') {
        showToast(t('toastClearFailed'));
        return;
      }
      if (check.status === 'conflict') {
        handleCrossTabRevoke();
        return;
      }
      const removedOk = clearAllAppStorage();
      if (!removedOk) {
        storageOptIn = false;
        pendingClear = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      pendingClear = false;
      optInGen = null;
      lastKnownV2Raw = null;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    if (pendingClear) {
      showToast(t('toastClearFailed'));
      return;
    }

    const fresh = ensureFreshValidResult();
    if (!fresh || Object.keys(drafts).length > 0 || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    // Owned retry with prevStateRaw rollback & V2 conflict check
    const isOwnedRetry = optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen;
    if (isOwnedRetry) {
      const prevStateRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!prevStateRes.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      if (lastKnownV2Raw !== null && prevStateRes.value !== lastKnownV2Raw) {
        handleCrossTabRevoke();
        return;
      }
      const prevStateRaw = prevStateRes.value;
      const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
      let wroteV2 = false;
      try {
        localStorage.setItem(STORAGE_V2_KEY, nextRaw);
        wroteV2 = true;
        localStorage.setItem(LANG_KEY, currentLang);
        lastKnownV2Raw = nextRaw;
        storageOptIn = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        if (wroteV2) {
          try {
            if (prevStateRaw !== null) localStorage.setItem(STORAGE_V2_KEY, prevStateRaw);
            else localStorage.removeItem(STORAGE_V2_KEY);
          } catch { /* ignore */ }
        }
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastQuotaFail'));
      }
      return;
    }

    // 2-phase commit: write OPTIN_GEN_KEY, STORAGE_V2_KEY, LANG_KEY first; commit OPTIN_KEY='1' LAST!
    const nextGen = newGenToken();
    const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(STORAGE_V2_KEY, nextRaw);
      localStorage.setItem(LANG_KEY, currentLang);
      localStorage.setItem(OPTIN_KEY, '1');
      lastKnownV2Raw = nextRaw;
      storageOptIn = true;
      optInGen = nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rollbackOk = false;
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rollbackOk = clearAllAppStorage();
      }
      storageOptIn = false;
      optInGen = rollbackOk ? null : nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  el('clearSavedBtn')?.addEventListener('click', () => {
    const check = verifyOwnershipAndV2BeforeDelete();
    if (check.status === 'read-error') {
      showToast(t('toastClearFailed'));
      return;
    }
    if (check.status === 'conflict') {
      const wasCorrupt = storageCorruptError;
      storageCorruptError = false;
      corruptSeenGen = null;
      corruptSeenRaw = null;
      handleCrossTabRevoke();
      if (wasCorrupt) render();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      pendingClear = true;
      storageOptIn = false;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    pendingClear = false;
    optInGen = null;
    lastKnownV2Raw = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRaw = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const check = verifyOwnershipAndV2BeforeDelete();
    if (check.status === 'read-error') {
      showToast(t('toastClearFailed'));
      return;
    }
    if (check.status === 'conflict') {
      storageCorruptError = false;
      corruptSeenGen = null;
      corruptSeenRaw = null;
      handleCrossTabRevoke();
      render();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRaw = null;
    storageOptIn = false;
    pendingClear = false;
    optInGen = null;
    lastKnownV2Raw = null;
    updateStorageBanner('none');
    render();
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY || e.key === STORAGE_V2_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (storageOptIn && (
        !liveOptRes.ok || !liveGenRes.ok || !liveV2Res.ok ||
        liveOptRes.value !== '1' || liveGenRes.value !== optInGen ||
        (lastKnownV2Raw !== null && liveV2Res.value !== lastKnownV2Raw)
      )) {
        handleCrossTabRevoke();
      }
    }
  });

  window.addEventListener('beforeprint', () => {
    printDetailsState = [];
    for (const d of document.querySelectorAll('details.sub-section')) {
      printDetailsState.push([d, Boolean(d.open)]);
      d.open = true;
    }
    render();
  });
  window.addEventListener('afterprint', () => {
    if (Array.isArray(printDetailsState)) {
      for (const [d, wasOpen] of printDetailsState) d.open = wasOpen;
      printDetailsState = null;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  // Live Asia/Seoul 60s date rollover watcher (cleared on pagehide, restarted on pageshow)
  function startDateRolloverWatcher() {
    clearInterval(midnightTimer);
    midnightTimer = setInterval(() => {
      const today = todayEvaluationDate();
      if (lastEvaluatedDate && today !== lastEvaluatedDate) {
        render();
      }
    }, 60000);
  }
  startDateRolloverWatcher();
  window.addEventListener('pagehide', () => {
    clearInterval(midnightTimer);
    midnightTimer = null;
  });
  window.addEventListener('pageshow', () => {
    startDateRolloverWatcher();
    const today = todayEvaluationDate();
    if (lastEvaluatedDate && today !== lastEvaluatedDate) {
      render();
    }
  });

  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
      drafts = {};
      editingDomId = null;
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      editingDomId = null;
      state = { ...h.state };
    } else {
      activeHashError = null;
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
