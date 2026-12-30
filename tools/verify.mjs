import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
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
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeKrOverseasDuty
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, role=tablist, static traceRuleVal = —, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="ko"[^>]*\bdata-region="KR"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /role="tablist"/);
  assert.match(page, /aria-selected="true"/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(read('style.css'), /@media screen and \(max-width:\s*960px\)/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual ko + en dictionary completeness (data-text & data-aria-label & update keys)', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'ko']);
  const koKeys = Object.keys(messages.ko).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, koKeys);
  const page = read('index.html');
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const k of ['checking', 'latest', 'updated', 'updateFailed']) {
      assert.ok(dict[k]?.trim(), `Missing ${lang}.${k}`);
    }
    for (const field of koKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of page.matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} aria-label in index.html`);
    }
  }
  assert.equal(matchLanguage('ko-KR'), 'ko');
  assert.equal(matchLanguage('en-US'), 'en');
  assert.equal(detectLanguage(['fr-FR']), 'ko');
});

test('All 36 independent-hand-calculation Oracles match BOTH computeKrOverseasDuty AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.equal(oracleDoc.cases.length, 36, 'Must have 36 independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    assert.ok(['statutory-scenario', 'boundary'].includes(c.kind), `${c.id} kind`);
    const res = computeKrOverseasDuty(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeKrOverseasDuty failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer cross-field contradiction rejection in BOTH calc.js AND native descriptor engine', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'postal_simplified on express', patch: { shippingMethod: 'express', tariffMode: 'postal_simplified' }, errField: 'tariffMode' },
    { name: 'P0-01 postal_simplified over $1,000.00', patch: { shippingMethod: 'postal_ems', tariffMode: 'postal_simplified', category: 'watches', itemPriceUsd: '1000.01' }, errField: 'tariffMode' },
    { name: 'P0-02 postal_simplified on duty-free electronics_it', patch: { shippingMethod: 'postal_ems', tariffMode: 'postal_simplified', category: 'electronics_it', itemPriceUsd: '180.00' }, errField: 'tariffMode' },
    { name: 'P0-02 postal_simplified on duty-free books', patch: { shippingMethod: 'postal_ems', tariffMode: 'postal_simplified', category: 'books', itemPriceUsd: '180.00' }, errField: 'tariffMode' },
    { name: 'postal_simplified with ftaZeroDuty', patch: { shippingMethod: 'postal_ems', tariffMode: 'postal_simplified', ftaZeroDuty: '1' }, errField: 'tariffMode' },
    { name: 'postal_simplified with useCustomDutyRate', patch: { shippingMethod: 'postal_ems', tariffMode: 'postal_simplified', useCustomDutyRate: '1', customDutyRatePct: '5.00' }, errField: 'tariffMode' },
    { name: 'ftaZeroDuty + useCustomDutyRate conflict', patch: { ftaZeroDuty: '1', useCustomDutyRate: '1', customDutyRatePct: '5.00' }, errField: 'customDutyRatePct' },
    { name: 'customDutyRatePct without toggle', patch: { useCustomDutyRate: '0', customDutyRatePct: '5.00' }, errField: 'customDutyRatePct' },
    { name: 'secondUnitPriceUsd on apparel', patch: { category: 'apparel', secondUnitPriceUsd: '100.00' }, errField: 'secondUnitPriceUsd' },
    { name: 'combinedOtherGoods + secondUnitPriceUsd', patch: { category: 'bags', isCombinedOrder: '1', combinedOtherGoodsUsd: '100.00', secondUnitPriceUsd: '100.00' }, errField: 'secondUnitPriceUsd' },
    { name: 'combinedOtherGoods without toggle', patch: { isCombinedOrder: '0', combinedOtherGoodsUsd: '50.00' }, errField: 'combinedOtherGoodsUsd' },
    { name: 'seaParcelFreightKrw on actual mode', patch: { taxableFreightMode: 'actual', seaParcelFreightKrw: '10000' }, errField: 'seaParcelFreightKrw' }
  ];

  for (const c of contradictions) {
    const r = computeKrOverseasDuty(c.patch, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-06-15' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  // Out-of-window 2027-01-01 retracts immediately
  assert.equal(computeKrOverseasDuty({}, { evaluationDate: '2027-01-01' }).ok, false);

  // Reject negative before rounding
  assert.equal(parseDecimal2Strict('-0.01').ok, false);
  assert.equal(parseDecimal2Strict('1,200.00').ok, false);
  assert.equal(parseIntStrict('-1').ok, false);

  // Reject unknown/Symbol/non-enumerable/conflicting keys
  assert.equal(computeKrOverseasDuty({ itemPriceUsd: '100.00', itemPriceUsdCents: 10000 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeKrOverseasDuty({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeKrOverseasDuty({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'itemQty', { value: 2, enumerable: false });
  assert.equal(computeKrOverseasDuty(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash (#preset=default, #bad=1, #&, duplicate params), formatters & directory names', () => {
  assert.equal(encodeScenarioHash(DEFAULT_STATE), '#preset=default');
  assert.deepEqual(parseScenarioHash('#preset=default'), DEFAULT_STATE);

  const customHash = encodeScenarioHash(SCENARIO_PRESETS.usPostalSimplified);
  assert.deepEqual(parseScenarioHash(customHash), SCENARIO_PRESETS.usPostalSimplified);

  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#&').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#dc=US&dc=OTHER').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#sm=express&tm=postal_simplified').status, 'invalid');

  assert.equal(fmtKrw(74840, 'ko'), '74,840원');
  assert.equal(fmtKrw(74840, 'en'), '₩74,840');
  assert.equal(fmtUsdCents(20001), '$200.01');
  assert.equal(formatFixed2(140000), '1400.00');
  assert.equal(typeof getSeoulTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { itemPriceUsd: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('V2 persistence, validateV2StorageStrict({}), 2-phase commit, pendingClear, multi-tab conflicts, reload guard, SW hardening', async () => {
  function bootApp({ initialStorage = {}, initialHash = '', nowIso = '2026-06-15T12:00:00Z', failSetKey = null, failRemoveKey = null, failGetKey = null, shareRejectName = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    const currentNow = new Date(nowIso);
    let throwSetKey = failSetKey;
    let throwRemoveKey = failRemoveKey;
    let throwGetKey = failGetKey;
    let clipboardWrites = 0;
    let lastCopied = '';
    const writeOrder = [];

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev, payload = {}) {
          for (const fn of listeners.get(ev) || []) fn({ target: n, ...payload });
        },
        click() { this.dispatch('click'); }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) { super(...(args.length ? args : [currentNow.getTime()])); }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && k === throwGetKey) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        writeOrder.push(k);
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemoveKey && (throwRemoveKey === '*' || k === throwRemoveKey)) throw new Error('RemoveBlocked');
        store.delete(k);
      }
    };

    const winListeners = new Map();
    const winObj = {
      print: () => {},
      addEventListener: (ev, fn) => {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      }
    };

    const ctx = {
      Date: FakeDate,
      Intl, URLSearchParams, Math, JSON, BigInt, Object, Array, Number, String, Boolean, Map, Set, Uint8Array,
      setTimeout: fn => { void fn; return 1; },
      clearTimeout: () => {},
      setInterval: fn => { void fn; return 1; },
      clearInterval: () => {},
      crypto: { randomUUID: () => 'gen-kr-1111-2222-3333-444444444444' },
      location: { protocol: 'https:', origin: 'https://example.test', pathname: '/kr-overseas-duty/', search: '', hash: initialHash },
      history: { state: null, replaceState: () => {} },
      navigator: {
        languages: ['ko-KR'],
        clipboard: { writeText: async txt => { clipboardWrites++; lastCopied = txt; } },
        share: shareRejectName ? async () => { const e = new Error('abort'); e.name = shareRejectName; throw e; } : undefined
      },
      localStorage,
      document: {
        documentElement: { lang: 'ko' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: winObj,
      messages,
      detectLanguage,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR,
      KrOverseasDutyCalc: require('../calc.js')
    };
    runInNewContext(read('app.js'), ctx);
    return {
      store, nodes, makeEl, ctx, winObj, winListeners, writeOrder,
      setFailSetKey: k => { throwSetKey = k; },
      setFailRemoveKey: k => { throwRemoveKey = k; },
      setFailGetKey: k => { throwGetKey = k; },
      getClipboardWrites: () => clipboardWrites,
      getLastCopied: () => lastCopied
    };
  }

  // 1. Real V2 save -> reload -> restore -> recompute + 2-phase commit (OPTIN_KEY written LAST)
  const s1 = bootApp();
  assert.equal(s1.winObj.webAppCanReload(), true, 'Clean default state allows reload');
  s1.makeEl('presetPostalSimpBtn').click();
  assert.equal(s1.makeEl('heroTotalOut').textContent, '50,400원');
  assert.equal(s1.winObj.webAppCanReload(), false, 'Unsaved dirty state blocks reload');
  s1.makeEl('saveLocalBtn').click();
  assert.equal(s1.writeOrder.at(-1), 'kr-overseas-duty.storageOptIn', '2-phase commit must write OPTIN_KEY last');
  assert.equal(s1.winObj.webAppCanReload(), true, 'Saved clean state allows reload');

  const savedSnapshot = Object.fromEntries(s1.store.entries());
  const s2 = bootApp({ initialStorage: savedSnapshot });
  assert.equal(s2.makeEl('heroTotalOut').textContent, '50,400원', 'Reload must restore postal simplified 50,400원');

  // 2. validateV2StorageStrict rejects {}
  const sEmptyObj = bootApp({
    initialStorage: {
      'kr-overseas-duty.storageOptIn': '1',
      'kr-overseas-duty.storageOptInGen': 'gen-kr-1111-2222-3333-444444444444',
      'kr-overseas-duty.state.v2': '{}'
    }
  });
  assert.equal(sEmptyObj.makeEl('heroTotalOut').textContent, '—', 'Empty {} V2 payload must trigger corrupt storage retraction');
  assert.equal(sEmptyObj.makeEl('storageBanner').hidden, false);

  // 3. Invalid hash (#bad=1 and #&) preserves saved V2 & never leaks private saved state
  const sBadHash = bootApp({ initialStorage: savedSnapshot, initialHash: '#bad=1' });
  assert.equal(sBadHash.makeEl('heroTotalOut').textContent, '—');
  assert.equal(sBadHash.makeEl('itemPriceUsdIn').value, '200.01');
  assert.equal(sBadHash.store.get('kr-overseas-duty.state.v2'), savedSnapshot['kr-overseas-duty.state.v2']);

  // 4. Fail-Fast clearAllAppStorage + pendingClear write-block
  const sFailClear = bootApp({ initialStorage: savedSnapshot, failRemoveKey: 'kr-overseas-duty.state.v2' });
  sFailClear.makeEl('saveLocalBtn').click(); // turn OFF -> fails on state.v2
  assert.equal(sFailClear.store.get('kr-overseas-duty.storageOptIn'), '1', 'OPTIN_KEY intact when data delete fails');
  assert.equal(sFailClear.winObj.webAppCanReload(), false, 'pendingClear must block reload');
  // Trying to re-enable saveLocalBtn while pendingClear is true must be blocked
  sFailClear.makeEl('saveLocalBtn').click();
  assert.equal(sFailClear.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false', 'pendingClear blocks writes');
  sFailClear.setFailRemoveKey(null);
  sFailClear.makeEl('clearSavedBtn').click();
  assert.equal(sFailClear.store.size, 0, 'Retry Clear Saved cleans all keys');

  // 5. Owned retry rollback (prevStateRaw) + multi-tab V2 conflict on opt-out & storage event
  const sOwned = bootApp({ initialStorage: savedSnapshot });
  const prevRaw = sOwned.store.get('kr-overseas-duty.state.v2');
  sOwned.setFailSetKey('kr-overseas-duty.state.v2');
  sOwned.makeEl('presetLuxuryWatchBtn').click();
  sOwned.setFailSetKey('kr-overseas-duty.language');
  sOwned.makeEl('saveLocalBtn').click();
  assert.equal(sOwned.store.get('kr-overseas-duty.state.v2'), prevRaw, 'Owned retry failure must restore prevStateRaw');

  const sStorageEv = bootApp({ initialStorage: savedSnapshot });
  sStorageEv.store.set('kr-overseas-duty.state.v2', '{"v":2,"other":1}');
  for (const fn of sStorageEv.winListeners.get('storage') || []) fn({ key: 'kr-overseas-duty.state.v2' });
  assert.equal(sStorageEv.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false', 'STORAGE_V2_KEY listener must revoke on sibling drift');

  // 6. Dynamic invalid hashchange (#&) clears drafts & undo history
  const sDynHash = bootApp();
  sDynHash.makeEl('itemPriceUsdIn').value = 'bad-draft';
  sDynHash.makeEl('itemPriceUsdIn').dispatch('input');
  sDynHash.ctx.location.hash = '#&';
  for (const fn of sDynHash.winListeners.get('hashchange') || []) fn();
  assert.equal(sDynHash.makeEl('itemPriceUsdIn').value, '200.01');
  assert.equal(sDynHash.makeEl('undoStepBtn').disabled, true);

  // 7. Undo clears stale invalid drafts
  const sUndo = bootApp();
  sUndo.makeEl('presetPostalSimpBtn').click();
  sUndo.makeEl('itemPriceUsdIn').value = 'not-a-num';
  sUndo.makeEl('itemPriceUsdIn').dispatch('input');
  assert.equal(sUndo.makeEl('heroTotalOut').textContent, '—');
  sUndo.makeEl('undoStepBtn').click();
  assert.equal(sUndo.makeEl('heroTotalOut').textContent, '74,840원');

  // 8. AbortError silent + file:// canonical share URL + #preset=default
  const sAbort = bootApp({ shareRejectName: 'AbortError' });
  sAbort.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sAbort.getClipboardWrites(), 0);

  const sFileShare = bootApp();
  sFileShare.ctx.location.protocol = 'file:';
  sFileShare.ctx.location.origin = 'null';
  sFileShare.makeEl('shareIncludeScenarioBtn').click();
  sFileShare.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sFileShare.getLastCopied(), 'https://peterkuo.github.io/kr-overseas-duty/#preset=default');

  // 9. sw.js hardening: prefix cleanup, install rejects without skipWaiting, fetch uses caches.open(CACHE), checkAndUpdate isolated cache & null on fail
  {
    const swSrc = read('sw.js');
    assert.match(swSrc, /CACHE_PREFIX = 'kr-overseas-duty-'/);
    assert.match(swSrc, /caches\.open\(CACHE\)\.then\(c => c\.match\(event\.request\)\)/);

    let skipCalled = false;
    let openedNames = [];
    const swListeners = new Map();
    const swCtx = {
      RELEASE: 'v1',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => { skipCalled = true; return Promise.resolve(); },
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners.set(ev, fn)
      },
      caches: {
        open: async name => {
          openedNames.push(name);
          return {
            addAll: async () => { throw new Error('CacheQuotaExceeded'); },
            match: async () => undefined
          };
        },
        keys: async () => [],
        delete: async () => true
      },
      fetch: async () => ({ ok: true, text: async () => "const RELEASE = 'v2';\n" }),
      URL, Number, Promise
    };
    runInNewContext(swSrc, swCtx);

    // install rejects without skipWaiting()
    let installPromise = null;
    swListeners.get('install')({ waitUntil: p => { installPromise = p; } });
    await assert.rejects(installPromise);
    assert.equal(skipCalled, false, 'install failure must NOT call skipWaiting()');

    // checkAndUpdate writes to isolated kr-overseas-duty-v2 and returns null on failure
    let posted = 'unset';
    let msgPromise = null;
    swListeners.get('message')({
      data: 'check-and-update',
      ports: [{ postMessage: v => { posted = v; } }],
      waitUntil: p => { msgPromise = p; }
    });
    await msgPromise;
    assert.ok(openedNames.includes('kr-overseas-duty-v2'), 'checkAndUpdate must target isolated ${CACHE_PREFIX}${latestRelease}');
    assert.equal(posted, null, 'checkAndUpdate must return null on addAll failure');
  }

  // 10. P1-02: Corrupt-storage recovery detects sibling V2 repair under same gen and enters conflict without deleting repaired V2
  const sSiblingRepair = bootApp({
    initialStorage: {
      'kr-overseas-duty.storageOptIn': '1',
      'kr-overseas-duty.storageOptInGen': 'gen-kr-1111-2222-3333-444444444444',
      'kr-overseas-duty.state.v2': '{broken-json'
    }
  });
  assert.equal(sSiblingRepair.makeEl('heroTotalOut').textContent, '—');
  const repairedV2 = savedSnapshot['kr-overseas-duty.state.v2'];
  sSiblingRepair.store.set('kr-overseas-duty.state.v2', repairedV2);
  sSiblingRepair.makeEl('recoverStorageBtn').click();
  assert.equal(sSiblingRepair.store.get('kr-overseas-duty.state.v2'), repairedV2, 'P1-02: Must NOT delete sibling-repaired V2 under same gen');
  assert.equal(sSiblingRepair.makeEl('storageBanner').hidden, false, 'P1-02: Must show conflict banner');

  // 11. P1-03: Boot with OPTIN=1 and missing STORAGE_V2_KEY (partial Clear Saved) routes into recovery without re-writing V2
  const sMissingV2 = bootApp({
    initialStorage: {
      'kr-overseas-duty.storageOptIn': '1',
      'kr-overseas-duty.storageOptInGen': 'gen-kr-1111-2222-3333-444444444444',
      'kr-overseas-duty.language': 'ko'
    }
  });
  assert.equal(sMissingV2.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false', 'P1-03: Must not silently activate storageOptIn when V2 is missing');
  assert.equal(sMissingV2.makeEl('storageBanner').hidden, false, 'P1-03: Must show recovery banner');
  sMissingV2.makeEl('presetPostalSimpBtn').click();
  assert.equal(sMissingV2.store.has('kr-overseas-duty.state.v2'), false, 'P1-03: Next edit must NEVER re-write V2 when booted with missing V2');

  // 12. P1-04 & R2-P1: sw.js isCacheComplete returns null without deleting nextCache; site.js uses per-attempt controllerchange listener (no permanent module-level flag)
  {
    const swSrc = read('sw.js');
    const siteSrc = read('site.js');
    assert.match(swSrc, /isCacheComplete/);
    assert.match(siteSrc, /waitForWorkerInstalled/);
    assert.match(siteSrc, /waitForTargetController/);
    assert.match(siteSrc, /removeEventListener\?\.\('controllerchange'/);
    assert.doesNotMatch(siteSrc, /let controllerSwitched\s*=/);

    // R3-P1: Behavioral simulation of site.js update state machine across all 4 modes (installing, early, target, other)
    async function simSiteUpdate(mode) {
      let reloaded = false;
      const statusEl = { dataset: {}, textContent: '' };
      const updateBtn = { hidden: false, disabled: false, onclick: null };
      const swListeners = new Map();
      const emitSw = ev => { for (const fn of [...(swListeners.get(ev) || [])]) fn(); };
      const makeWorker = (name, state = 'activated') => {
        const wl = new Map();
        return {
          name,
          state,
          addEventListener: (ev, fn) => { if (!wl.has(ev)) wl.set(ev, []); wl.get(ev).push(fn); },
          removeEventListener: (ev, fn) => { const a = wl.get(ev); if (a) wl.set(ev, a.filter(x => x !== fn)); },
          emit: ev => { for (const fn of [...(wl.get(ev) || [])]) fn(); },
          postMessage: msg => {
            if (msg && msg.type === 'SKIP_WAITING') {
              queueMicrotask(() => {
                if (mode === 'other') {
                  workers.controller = otherWorker;
                  emitSw('controllerchange');
                } else {
                  workers.controller = targetWorker;
                  emitSw('controllerchange');
                }
              });
            }
          }
        };
      };
      const oldWorker = makeWorker('old', 'activated');
      const targetWorker = makeWorker('new', mode === 'installing' ? 'installing' : 'installed');
      const otherWorker = makeWorker('other', 'activated');
      const reg = {
        active: {
          postMessage: (msg, ports) => {
            if (msg === 'check-and-update' && ports?.[0]) {
              queueMicrotask(() => ports[0].postMessage(2));
            }
          }
        },
        waiting: null,
        installing: null,
        update: async () => {
          if (mode === 'target' || mode === 'other') {
            reg.waiting = targetWorker;
          } else if (mode === 'installing') {
            reg.installing = targetWorker;
            queueMicrotask(() => {
              targetWorker.state = 'installed';
              targetWorker.emit('statechange');
            });
          } else if (mode === 'early') {
            reg.active = targetWorker;
            workers.controller = targetWorker;
            emitSw('controllerchange');
          }
        }
      };
      const workers = {
        controller: oldWorker,
        ready: Promise.resolve(reg),
        register: () => Promise.resolve(reg),
        addEventListener: (ev, fn) => { if (!swListeners.has(ev)) swListeners.set(ev, []); swListeners.get(ev).push(fn); },
        removeEventListener: (ev, fn) => { const a = swListeners.get(ev); if (a) swListeners.set(ev, a.filter(x => x !== fn)); }
      };
      class FakeMessageChannel {
        constructor() {
          this.port1 = { onmessage: null, close: () => {} };
          this.port2 = { postMessage: data => this.port1.onmessage?.({ data }) };
        }
      }
      const sCtx = {
        RELEASE: 'v1',
        messages,
        URL, URLSearchParams, Number, Error, Promise, Math,
        setTimeout, clearTimeout,
        MessageChannel: FakeMessageChannel,
        matchMedia: () => ({ matches: true }),
        globalThis: { webAppCanReload: () => true },
        window: { __fromWebApps: false, top: null, self: null },
        location: { protocol: 'https:', origin: 'https://example.test', pathname: '/kr-overseas-duty/', search: '', href: 'https://example.test/kr-overseas-duty/', reload: () => { reloaded = true; } },
        navigator: { standalone: true, onLine: true, serviceWorker: workers },
        document: {
          documentElement: { lang: 'en' },
          visibilityState: 'visible',
          getElementById: id => (id === 'update' ? updateBtn : id === 'updateStatus' ? statusEl : null),
          querySelector: sel => (sel === 'dialog' ? { open: true } : null)
        },
        console
      };
      sCtx.window.top = sCtx.window;
      sCtx.window.self = sCtx.window;
      runInNewContext(siteSrc, sCtx);
      await updateBtn.onclick();
      return { status: statusEl.dataset.text, reloaded };
    }

    assert.deepEqual(await simSiteUpdate('installing'), { status: 'updated', reloaded: true }, 'R3-P1: installing mode must update & reload');
    assert.deepEqual(await simSiteUpdate('early'), { status: 'updated', reloaded: true }, 'R3-P1: early mode must update & reload');
    assert.deepEqual(await simSiteUpdate('target'), { status: 'updated', reloaded: true }, 'R3-P1: target mode must update & reload');
    assert.deepEqual(await simSiteUpdate('other'), { status: 'updateFailed', reloaded: false }, 'R3-P1: other mode must fail & NOT reload');

    // R2-P1: Copy summary on over-threshold $200.01 must NOT say List / 목록통관
    const sCopy = bootApp();
    sCopy.makeEl('copySummaryBtn').click();
    await new Promise(r => setTimeout(r, 10));
    assert.doesNotMatch(sCopy.getLastCopied(), /목록통관|List Clearance/);
    assert.match(sCopy.getLastCopied(), /일반수입신고|General Import Declaration/);

    // R2-P1: Combined luxury order returns explicit identical-unit-price assumption warning
    const combLux = computeKrOverseasDuty({
      category: 'bags',
      itemPriceUsd: '1500.00',
      isCombinedOrder: '1',
      combinedOtherGoodsUsd: '1000.00',
      kcsRateKrw: '1400.00'
    }, { evaluationDate: '2026-06-15' });
    assert.equal(combLux.ok, true);
    assert.ok(combLux.warnings.includes('combined-luxury-identical-unit-price-assumption'));

    let deletedCaches = [];
    const swListeners2 = new Map();
    const swCtx2 = {
      RELEASE: 'v1',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => Promise.resolve(),
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners2.set(ev, fn)
      },
      caches: {
        open: async () => ({
          addAll: async () => {},
          match: async req => (req === './index.html' ? undefined : { ok: true }) // missing one asset!
        }),
        keys: async () => [],
        delete: async name => { deletedCaches.push(name); return true; }
      },
      fetch: async () => ({ ok: true, text: async () => "const RELEASE = 'v2';\n" }),
      URL, Number, Promise
    };
    runInNewContext(swSrc, swCtx2);
    let posted2 = 'unset';
    let msgPromise2 = null;
    swListeners2.get('message')({
      data: 'check-and-update',
      ports: [{ postMessage: v => { posted2 = v; } }],
      waitUntil: p => { msgPromise2 = p; }
    });
    await msgPromise2;
    assert.equal(posted2, null, 'P1-04: Incomplete nextCache must return null');
    assert.equal(deletedCaches.length, 0, 'P1-04: Must NEVER delete nextCache on failure');
  }
});
