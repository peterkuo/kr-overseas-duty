'use strict';

// Only the product knows whether reloading is safe. Otherwise use the next launch.
function canApplyUpdate() {
  try {
    return globalThis.webAppCanReload?.() === true;
  } catch {
    return false;
  }
}

const fromWebApps = (typeof window !== 'undefined' && window.__fromWebApps === true) ||
  (typeof location !== 'undefined' && new URLSearchParams(location.search).get('from') === 'webApps');
if (fromWebApps && typeof window !== 'undefined' && typeof history !== 'undefined' && history.replaceState) {
  window.__fromWebApps = true;
  const cleanUrl = new URL(location.href);
  if (cleanUrl.searchParams.get('from') === 'webApps') {
    cleanUrl.searchParams.delete('from');
    history.replaceState(history.state, '', cleanUrl.href);
  }
}
const installedMode = !fromWebApps && (navigator.standalone === true ||
  matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const button = document.getElementById('update');
  const status = document.getElementById('updateStatus');
  const workers = navigator.serviceWorker;
  workers.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));

  function report(key) {
    status.dataset.text = key;
    status.textContent = messages[document.documentElement.lang][key];
  }

  // On a first, uncontrolled visit the network has already supplied this page.
  if (!workers.controller) {
    workers.ready.then(reg => {
      if (!reg.active) return;
      const msg = installedMode ? 'prime-installed' : 'prime-browser';
      if (typeof MessageChannel === 'function') {
        const ch = new MessageChannel();
        ch.port1.onmessage = event => {
          ch.port1.close();
          if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
            window.dispatchEvent(new CustomEvent('webapp-cache-ready', { detail: Boolean(event.data) }));
          }
        };
        reg.active.postMessage(msg, [ch.port2]);
      } else {
        reg.active.postMessage(msg);
      }
    }).catch(()=>{});
  }
  const hint = document.querySelector('[data-text="browserUpdates"]');
  if (installedMode && hint) {
    hint.dataset.text = 'updates';
    hint.textContent = messages[document.documentElement.lang].updates;
  }
  function waitForWorkerInstalled(worker, timeoutMs = 8000) {
    if (!worker) return Promise.resolve('none');
    if (worker.state === 'installed' || worker.state === 'activated') return Promise.resolve(worker.state);
    if (worker.state === 'redundant') return Promise.resolve('redundant');
    return new Promise(resolve => {
      let settled = false;
      const finish = st => {
        if (settled) return;
        settled = true;
        clearTimeout(timerId);
        worker.removeEventListener?.('statechange', onState);
        resolve(st);
      };
      const onState = () => {
        if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') {
          finish(worker.state);
        }
      };
      const timerId = setTimeout(() => finish('timeout'), timeoutMs);
      worker.addEventListener?.('statechange', onState);
    });
  }

  function waitForTargetController(targetWorker, prevController, timeoutMs = 8000) {
    if (!targetWorker) return Promise.resolve(false);
    if (workers.controller === targetWorker) return Promise.resolve(true);
    return new Promise(resolve => {
      let settled = false;
      const finish = ok => {
        if (settled) return;
        settled = true;
        clearTimeout(timerId);
        workers.removeEventListener?.('controllerchange', onChange);
        resolve(ok);
      };
      const onChange = () => {
        const cur = workers.controller;
        if (cur === targetWorker) finish(true);
        else if (cur && cur !== prevController) finish(false);
      };
      const timerId = setTimeout(() => finish(false), timeoutMs);
      workers.addEventListener?.('controllerchange', onChange);
      try {
        targetWorker.postMessage({ type: 'SKIP_WAITING' });
      } catch {
        finish(false);
      }
    });
  }

  button.hidden = !installedMode;
  button.onclick = async () => {
    if (button.disabled) return;
    button.disabled = true;
    report('checking');
    const channel = new MessageChannel();
    let timer;
    try {
      const reg = await workers.ready;
      const version = await new Promise((resolve, reject) => {
        timer = setTimeout(reject, 30000);
        channel.port1.onmessage = event => resolve(event.data);
        reg.active.postMessage('check-and-update', [channel.port2]);
      });
      if (!Number.isInteger(version)) throw Error('Update unavailable');
      if (version <= Number(RELEASE.slice(1))) {
        report('latest');
      } else {
        const prevController = workers.controller;
        let earlySwitched = false;
        const onEarlyChange = () => { earlySwitched = true; };
        workers.addEventListener?.('controllerchange', onEarlyChange);
        try {
          await reg.update?.().catch(() => {});
        } finally {
          workers.removeEventListener?.('controllerchange', onEarlyChange);
        }

        let switched = false;
        if (reg.waiting) {
          switched = await waitForTargetController(reg.waiting, prevController);
        } else if (reg.installing) {
          const installing = reg.installing;
          const st = await waitForWorkerInstalled(installing);
          if (st === 'installed') {
            switched = await waitForTargetController(installing, prevController);
          } else if (st === 'activated') {
            switched = workers.controller === installing;
          }
        } else if (
          (earlySwitched || workers.controller !== prevController) &&
          workers.controller &&
          workers.controller === reg.active &&
          workers.controller !== prevController
        ) {
          switched = true;
        }

        if (!switched) throw Error('Controller did not switch');
        report('updated');
        if (document.visibilityState === 'visible' &&
            document.querySelector('dialog').open && canApplyUpdate()) {
          location.reload();
        }
      }
    } catch {
      report('updateFailed');
    } finally {
      clearTimeout(timer);
      channel.port1.close();
      button.disabled = false;
    }
  };
}

// Count public page visits only. Keep URL parameters and application data private.
(() => {
  const path = '/kr-overseas-duty/';
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      (location.pathname !== path && location.pathname !== path + 'index.html') ||
      window.top !== window.self || !navigator.onLine) return;

  function countVisit() {
    if (document.visibilityState !== 'visible' || document.prerendering) return;
    document.removeEventListener('visibilitychange', countVisit);
    if (!navigator.onLine) return;
    const endpoint = 'https://taione.goatcounter.com/count?p=' + path +
      '&t=kr-overseas-duty&rnd=' + Math.random().toString(36).slice(2);
    fetch(endpoint, {
      mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin',
      cache: 'no-store'
    }).catch(() => {}); // A blocked counter must not affect the tool.
  }
  document.addEventListener('visibilitychange', countVisit);
  countVisit();
})();
// End page count.

(() => {
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      !['/kr-overseas-duty/', '/kr-overseas-duty/index.html'].includes(location.pathname)) return;
  const labels = {
    en: 'Online page views only', 'zh-TW': '只統計線上頁面瀏覽', 'zh-CN': '仅统计在线页面浏览',
    ja: 'オンラインのページ閲覧のみ', ko: '온라인 페이지 조회만 집계',
    es: 'Solo visitas en línea', pt: 'Apenas visitas online', fr: 'Consultations en ligne uniquement',
    de: 'Nur Online-Seitenaufrufe', it: 'Solo visualizzazioni online', ru: 'Только просмотры онлайн',
    tr: 'Yalnızca çevrimiçi sayfa görüntülemeleri', ar: 'مشاهدات الصفحة عبر الإنترنت فقط',
    hi: 'केवल ऑनलाइन पेज व्यू', bn: 'শুধু অনলাইন পৃষ্ঠা দর্শন',
    id: 'Hanya kunjungan halaman daring', vi: 'Chỉ đếm lượt xem trực tuyến', th: 'นับเฉพาะการเข้าชมหน้าออนไลน์'
  };
  function notice() {
    const status = document.getElementById('updateStatus');
    if (!status) return;
    const note = document.createElement('small');
    note.dir = 'auto';
    note.style.display = 'block';
    note.style.overflowWrap = 'anywhere';
    function translate() {
      const lang = document.documentElement.lang.replace(/^zh-Hant.*$/, 'zh-TW').replace(/^zh-Hans.*$/, 'zh-CN');
      note.textContent = (labels[lang] || labels.en) + ' · GoatCounter';
    }
    translate();
    status.after(note);
    new MutationObserver(translate).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', notice, {once:true});
  else notice();
})();
