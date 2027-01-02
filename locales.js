'use strict';

const messages = {
  ko: {
    appTitle: '해외직구 관세·부가세 계산기',
    regionBadge: 'KR · 2026 KCS',
    langToggleLabel: 'EN',
    ariaLangToggle: '영어로 언어 전환',
    ariaUndo: '실행 취소',
    ariaRedo: '다시 실행',
    ariaShare: '앱 링크 공유',
    ariaHelp: '도움말 및 설정',
    ariaMobileTabs: '계산기 섹션',
    ariaPresets: '예시 시나리오',
    lawReviewText: '안내: 2026년 기준 검토 기한이 도래했습니다. 관세청(customs.go.kr) 최신 세율 및 면세 기준을 확인하세요.',
    storageRecoveryMsg: '저장된 데이터를 읽을 수 없거나 최신 버전 형식입니다. 기본값이 적용되었습니다.',
    storageRecoverBtn: '저장소 초기화',
    storageConflictMsg: '다른 탭에서 로컬 저장 상태가 변경되었습니다. 덮어쓰기를 방지하기 위해 저장이 일시 중지되었습니다.',
    storageDismissBtn: '닫기',
    errorRecovery: '예기치 않은 오류가 발생했습니다. 입력을 초기화하거나 페이지를 새로고침하세요.',
    reset: '초기화',
    tabResult: '결과',
    tabInput: '입력',
    tabDetail: '상세',
    heroLabel: '예상 총 납부세액 (관세+내국세)',
    statusExempt: '소액면세 · 세금 0원',
    statusSimplified: '우편물 간이세율 · 부가세 면제',
    statusFormal: '정식 일반수입신고 (우편 $1,000 / 특송 $2,000 초과)',
    statusTaxable: '과세 대상 · 일반수입신고 (전액 CIF)',
    statusInvalid: '입력 확인 필요',
    barCifLabel: '실제 CIF',
    barDutyLabel: '관세 / 간이세',
    barVatLabel: '부가세+개소세',
    barLandedLabel: '총 도착원가',
    kpiDutyLabel: '관세 / 간이세액',
    kpiVatLabel: '수입 부가가치세 (10%)',
    kpiLuxuryLabel: '개별소비세 + 교육세',
    kpiLandedLabel: '총 예상 구매비용',
    compareTitle: '통관 유형 및 세목별 상세 내역',
    traceLabel: '적용 규칙',
    rowTrackLabel: '통관 유형 / 면세한도',
    rowGoodsUsdLabel: '면세 판정 물품가격 (USD)',
    rowTaxableFreightLabel: '과세 운임 (실운임 vs 선편특례)',
    rowTaxableValLabel: '과세가격 (CIF, 1원 미만 절사)',
    rowIctDetailLabel: '개별소비세 (20%) / 교육세 (30%)',
    copySummary: '요약 복사',
    exportCsv: 'CSV 내보내기',
    printBtn: 'A4 인쇄',
    shareBtn: '공유',
    shareIncludeLabel: '시나리오 포함',
    inputsTitle: '배송·품목·가격 및 과세 옵션 (2026)',
    presetUsCliff: '미국 $200.01 의류',
    presetPostalSimp: '미국 EMS 18% 간이',
    presetLuxuryWatch: '고급시계 $3,500',
    presetAirCap: '20만원 이하 선편운임',
    countryLabel: '발송 국가 (제조국 아님)',
    countryUs: '미국발 (특송 $200 / 우편 $150)',
    countryOther: '미국 외 국가 ($150)',
    shippingLabel: '배송 방식',
    shipExpress: '특송화물 (Express)',
    shipPostal: '국제우편 / EMS ($150)',
    tariffModeLabel: '과세 방식',
    modeItemized: '일반 세목별 (관세+부가세)',
    modeSimplified: '우편물 간이세율 (별표 2)',
    categoryLabel: '품목 (대표 HSK)',
    catApparel: '의류 (13% · 목록 · 6109109000)',
    catFootwear: '신발 (13% · 목록 · 6404110000)',
    catBags: '가방·핸드백 (8% · 고급품 · 4202211090)',
    catCosGen: '일반 화장품 (6.5% WTO · 목록 · 3304992000)',
    catCosFunc: '기능성 화장품 (6.5% · 일반통관 $150)',
    catElecIt: '일반 전자·IT (0% WTO · 목록 · 8517143000)',
    catElecRadio: '전파법 방송통신기기 (0% · 일반통관 $150)',
    catSupp: '건강기능식품 (8% · 일반통관 $150 · 2106909099)',
    catFood: '가공식품·과자 (8% · 일반통관 $150 · 1905901050)',
    catToys: '완구·피규어 (8% · 목록 · 9503003493)',
    catWatches: '시계 (8% · 고급품 · 9102129020)',
    catBooks: '인쇄 서적 (0% · 부가세 면세 · 4901101000)',
    itemPriceLabel: '동일 단가 물품 총액 (USD $)',
    kcsRateLabel: '관세청 고시환율 (KRW/USD)',
    intlShipLabel: '국제배송비 (USD $)',
    originCostLabel: '현지 내 배송비·세금 (USD $)',
    advCostSectionTitle: '수량·보험료·고급품 2번째 단가 및 운임 특례',
    qtyLabel: '동일 단가 총 수량 (합산과세 시 모든 합산 주문 수량 합계 · 개당 200만원 개소세 판정용)',
    insuranceLabel: '국제 보험료 (USD $)',
    secondUnitLabel: '별도 단가 고급품 1개 추가 가격 (USD $, 개당 개소세)',
    freightModeLabel: '과세 운임 산정 기준',
    freightActual: '실제 운임 (기본)',
    freightAirCap: '20만원 이하 항공 선편운임 특례',
    seaFreightLabel: '선편 소포 기준 운임 (KRW 원)',
    overrideSectionTitle: 'FTA 협정세율 · 사용자 지정 관세율 · 합산과세',
    ftaLabel: 'FTA 0% 원산지증명 적용',
    useCustomLabel: '직접 관세율 입력 (기본/협정)',
    customDutyLabel: '사용자 지정 관세율 (%)',
    combinedLabel: '합산과세 해당 여부 (동일 B/L 분할 또는 동일 판매자 당일 분할구매)',
    combGoodsLabel: '합산 대상 타 주문 물품 총액 (USD $, 동일 품목·동일 단가 가정 · 총 수량에 합산 입력)',
    combShipLabel: '합산 대상 타 주문 운임 (USD $)',
    combInsLabel: '합산 대상 타 주문 보험료 (USD $)',
    noOption: '아니오',
    yesOption: '예',
    policyNoticeExempt: '면세 한도 이하로 관세 및 부가가치세가 면제됩니다. (국제운임·보험료가 별도 구분된 경우 물품가격 판정에서 제외)',
    policyNoticeSimplified: '2023 개정 관세법 시행령 별표 2 우편물 간이세율 적용(의류·신발 18%, 일반 15%, 고급품 288,450원+45%) 및 부가가치세법 제27조 제8호에 따라 부가가치세가 면제됩니다.',
    policyNoticeFormal: '물품가격 기준 초과(국제우편 $1,000 / 특송 $2,000 초과)로 정식 일반수입신고 대상 자가사용 수입입니다. (국고금 관리법 제47조: 과세표준 1원 미만·세액 10원 미만 절사)',
    policyNoticeAirCap: '관세법 시행규칙 제4조의3 제2항 제7호·제3항 적용: 운임·보험 제외 물품가격 20만원 이하 항공 자가사용 물품으로 과세운임에 min(선편운임, 실운임)을 적용했습니다. 총 구매비용은 실운임 기준입니다.',
    policyNoticeBooks: '인쇄 서적(HSK 4901101000)은 관세 0% 및 부가가치세법 제27조·시행령 제50조에 따른 부가가치세 면세(영세율 아님) 대상입니다.',
    policyNoticeCombinedLuxury: '합산과세 고급품(시계·가방) 개별소비세는 모든 합산 주문 품목이 동일 단가임을 전제로 하며, 수량란에 모든 합산 주문의 총 수량을 입력해야 합니다. 단가가 다른 고급품은 평균 산정 시 개소세가 과소 계산될 수 있습니다.',
    policyNoticeDefault: '면세 한도 초과 시 초과분이 아닌 전체 CIF(물품가+운임+보험료)에 과세됩니다. 세액별 10원 미만 절사 후 다음 세목 과세표준에 반영하는 추정 관행을 적용합니다.',
    errInvalidInput: '유효한 비음수 금액/수량을 입력하세요 (소수점 최대 2자리, 쉼표 구분자 불가).',
    errPostalOnly: '우편물 간이세율은 배송 방식이 국제우편 / EMS일 때만 선택할 수 있습니다.',
    errPostalOver1000: '관세법 제81조에 따라 물품가격 미화 $1,000 초과 국제우편물은 간이세율 적용 대상에서 제외됩니다. 일반 세목별 과세를 선택하세요.',
    errSimpDutyFree: '관세법 시행령 제96조 제2항 제1호에 따라 무세(관세 0%) 품목(IT 전자·서적·FTA 0% 등)은 우편물 간이세율 적용에서 제외됩니다. 일반 세목별 과세를 선택하세요.',
    errSimpNoOverride: '우편물 간이세율 적용 시 FTA 0% 또는 사용자 지정 관세율을 함께 사용할 수 없습니다.',
    errConflictOverride: 'FTA 0% 원산지증명과 사용자 지정 관세율은 동시에 적용할 수 없습니다.',
    errCustomToggle: '사용자 지정 관세율을 입력하려면 직접 관세율 입력 옵션을 켜세요.',
    errSecondUnitLux: '별도 단가 고급품 추가 가격은 시계·가방 품목에서만 입력할 수 있습니다.',
    errCombSecondUnit: '합산과세 타 주문 물품가와 별도 단가 고급품 2번째 가격은 동시에 계산할 수 없습니다.',
    errCombToggle: '합산과세 금액을 입력하려면 합산과세 해당 여부를 예로 선택하세요.',
    errSeaFreightToggle: '선편 소포 기준 운임은 20만원 이하 항공 선편운임 특례 선택 시에만 입력할 수 있습니다.',
    errOutOfWindow: '현재 서울 날짜가 2026년 유효 기간(2026-01-01~2026-12-31)을 벗어났습니다.',
    errCorruptStorage: '저장된 브라우저 데이터를 읽을 수 없습니다. 저장소를 초기화해 주세요.',
    errInvalidHash: '공유 링크의 매개변수가 올바르지 않습니다. 기본값이 로드되었습니다.',
    helpTitle: '도움말, 법령 출처 및 로컬 저장',
    closeBtn: '닫기',
    saveLocalLabel: '이 브라우저에 입력값 저장',
    clearSavedBtn: '저장 데이터 삭제',
    sourcesTitle: '2026 공식 법령 출처 및 유의사항',
    sourcesBody: '관세법 제18·30·81·94조, 시행령 제20·96조 및 별표 2(2023 개정 간이세율 18%/15%/288,450원+45%), 시행규칙 제4조의3(20만원 이하 항공 자가사용 선편운임 특례)·제45조($150 면세), 부가가치세법 제27·29·30조·시행령 제50조(서적 면세, 간이세율 면세), 개별소비세법 제1조·시행령 제4조(개당 200만원 초과 20%), 교육세법 제5조(30%), 국고금 관리법 제47조(1원/10원 절사), 수입통관 사무처리에 관한 고시 제68·69조(합산과세). 주류·담배·여행자 휴대품·상업용 수입은 제외됩니다.',
    updates: '업데이트 및 오프라인 사본',
    updateBtn: '업데이트 확인',
    checking: '업데이트 확인 중…',
    latest: '최신 버전을 사용 중입니다.',
    updated: '업데이트 준비 완료. 새로고침하면 적용됩니다.',
    updateFailed: '업데이트 확인 실패 (오프라인 또는 연결 불가).',
    browserUpdates: '이 웹 앱은 오프라인 사용을 위해 자동으로 캐시됩니다.',
    offlineLink: '오프라인 HTML 다운로드',
    downloadHelp: '인터넷 없이 실행되는 SHA-256 CSP 단일 HTML 사본입니다.',
    fixedVersion: '오프라인 독립 사본 (고정 버전).',
    licenseLabel: 'MIT License',
    copied: '요약이 클립보드에 복사되었습니다.',
    csvDownloaded: 'CSV 파일이 저장되었습니다.',
    shareCopied: '링크가 클립보드에 복사되었습니다.',
    shareFailed: '복사 또는 공유에 실패했습니다.',
    toastReset: '입력이 기본값으로 초기화되었습니다.',
    undoBtn: '실행 취소',
    toastSavedClear: '저장된 브라우저 데이터가 삭제되었습니다.',
    toastSaveFailed: '로컬 저장 실패 (저장 공간 부족 또는 차단됨).',
    toastQuotaFail: '로컬 저장을 활성화할 수 없습니다.',
    toastClearFailed: '저장된 키를 모두 삭제하지 못했습니다.',
    author: "TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.",
    shareApp: "이 앱 공유하기"
  },
  en: {
    appTitle: 'Korea Overseas Direct Purchase Duty Calculator',
    regionBadge: 'KR · 2026 KCS',
    langToggleLabel: 'KO',
    ariaLangToggle: 'Switch language to Korean',
    ariaUndo: 'Undo',
    ariaRedo: 'Redo',
    ariaShare: 'Share app link',
    ariaHelp: 'Help and settings',
    ariaMobileTabs: 'Calculator sections',
    ariaPresets: 'Scenario presets',
    lawReviewText: 'Note: The 2026 review deadline has arrived. Verify current Korea Customs Service (customs.go.kr) rates and thresholds.',
    storageRecoveryMsg: 'Saved data could not be read or came from a newer version. Default values are active.',
    storageRecoverBtn: 'Reset storage',
    storageConflictMsg: 'Local saving was changed in another tab. Saving paused here to avoid overwriting.',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    reset: 'Reset',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Estimated Total Import Tax',
    statusExempt: 'De Minimis Exempt · ₩0 Tax',
    statusSimplified: 'Postal Simplified Tariff · VAT Exempt',
    statusFormal: 'Formal Import (Post >$1,000 / Exp >$2,000)',
    statusTaxable: 'Taxable · General Import (Full CIF)',
    statusInvalid: 'Check inputs',
    barCifLabel: 'Actual CIF',
    barDutyLabel: 'Duty / Simp.',
    barVatLabel: 'VAT + Luxury',
    barLandedLabel: 'Landed Cost',
    kpiDutyLabel: 'Customs Duty / Simplified',
    kpiVatLabel: 'Import VAT (10%)',
    kpiLuxuryLabel: 'Luxury ICT + Edu Tax',
    kpiLandedLabel: 'Est. Total Landed Cost',
    compareTitle: 'Clearance Track & Tax Breakdown',
    traceLabel: 'Active rule',
    rowTrackLabel: 'Clearance Track / De Minimis',
    rowGoodsUsdLabel: 'Exemption Goods Value (USD)',
    rowTaxableFreightLabel: 'Taxable Freight (Actual vs Sea Cap)',
    rowTaxableValLabel: 'Taxable Value (CIF, floor 1 KRW)',
    rowIctDetailLabel: 'Luxury ICT (20%) / Edu Tax (30%)',
    copySummary: 'Copy summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'Shipment, Category & Tariff Options (2026)',
    presetUsCliff: 'US $200.01 Apparel',
    presetPostalSimp: 'US EMS 18% Simp.',
    presetLuxuryWatch: 'Luxury Watch $3,500',
    presetAirCap: '≤₩200k Air Sea Cap',
    countryLabel: 'Country of Dispatch (not Mfg.)',
    countryUs: 'US (Express $200 / Post $150)',
    countryOther: 'Other Countries ($150)',
    shippingLabel: 'Shipping Method',
    shipExpress: 'Express Courier (특송화물)',
    shipPostal: 'Postal / EMS ($150)',
    tariffModeLabel: 'Tariff Regime',
    modeItemized: 'Itemized (Duty + 10% VAT)',
    modeSimplified: 'Postal Simplified (Sched. 2)',
    categoryLabel: 'Category (Rep. HSK)',
    catApparel: 'Apparel (13% · List · 6109109000)',
    catFootwear: 'Footwear (13% · List · 6404110000)',
    catBags: 'Bags & Handbags (8% · Luxury · 4202211090)',
    catCosGen: 'General Cosmetics (6.5% WTO · List · 3304992000)',
    catCosFunc: 'Functional Cosmetics (6.5% · General $150)',
    catElecIt: 'General Electronics/IT (0% WTO · List · 8517143000)',
    catElecRadio: 'Radio-Law Telecom Equip. (0% · General $150)',
    catSupp: 'Health Supplements (8% · General $150 · 2106909099)',
    catFood: 'Processed Food & Snacks (8% · General $150 · 1905901050)',
    catToys: 'Toys & Collectibles (8% · List · 9503003493)',
    catWatches: 'Watches (8% · Luxury · 9102129020)',
    catBooks: 'Printed Books (0% · VAT Exempt · 4901101000)',
    itemPriceLabel: 'Total Price of Identical Items (USD $)',
    kcsRateLabel: 'KCS Weekly Rate (KRW/USD)',
    intlShipLabel: 'International Freight (USD $)',
    originCostLabel: 'Origin Domestic Shipping/Tax (USD $)',
    advCostSectionTitle: 'Qty, Insurance, 2nd Luxury Unit & Air Freight Cap',
    qtyLabel: 'Total Identical-Price Units (include ALL combined orders · for ₩2M/unit Luxury ICT)',
    insuranceLabel: 'International Insurance (USD $)',
    secondUnitLabel: '2nd Distinct Luxury Unit Price (USD $, per-unit ICT)',
    freightModeLabel: 'Taxable Freight Basis',
    freightActual: 'Actual Freight (Default)',
    freightAirCap: '≤₩200k Air Sea-Parcel Cap',
    seaFreightLabel: 'Sea-Parcel Standard Freight (KRW)',
    overrideSectionTitle: 'FTA 0% · Custom Duty Rate · Combined Taxation',
    ftaLabel: 'Verified FTA 0% Origin Certificate',
    useCustomLabel: 'Override with Custom Duty Rate',
    customDutyLabel: 'Custom Duty Rate (%)',
    combinedLabel: 'Combined Taxation (Same B/L split or same-day same-supplier split)',
    combGoodsLabel: 'Combined Other Order Goods Total (USD $, identical unit price assumed · include total qty above)',
    combShipLabel: 'Combined Other Order Freight (USD $)',
    combInsLabel: 'Combined Other Order Insurance (USD $)',
    noOption: 'No',
    yesOption: 'Yes',
    policyNoticeExempt: 'At or below the de minimis limit: ₩0 customs duty and ₩0 import VAT. (Separately itemized international freight & insurance are excluded from the exemption goods price.)',
    policyNoticeSimplified: '2023-amended Enforcement Decree Schedule 2 postal simplified rate (18% apparel/footwear, 15% general, ₩288,450 + 45% luxury) with 10% Import VAT exemption under VAT Act Art. 27(8).',
    policyNoticeFormal: 'Goods exceed the formal declaration threshold (Postal >$1,000 / Express >$2,000): requires formal general import declaration (remains valid personal-use import). National Treasury Management Act § 47 truncation applies.',
    policyNoticeAirCap: 'Enforcement Rule Art. 4-3(2)(7) & (3): goods ≤ ₩200,000 qualifying air personal-use shipment uses min(seaParcelFreight, actualAirFreight) for taxable value; landed cost retains actual air freight.',
    policyNoticeBooks: 'Printed books (HSK 4901101000) carry 0% customs duty and are VAT-exempt (면세, not zero-rated 영세율) under VAT Act Art. 27 & Enforcement Decree Art. 50.',
    policyNoticeCombinedLuxury: 'Combined-order luxury ICT assumes identical unit prices across all combined orders and requires entering the total combined unit quantity. Differing-price luxury items cannot be averaged without understating per-unit ICT.',
    policyNoticeDefault: 'Exceeding de minimis triggers full-CIF taxation (goods + freight + insurance). Stepwise 10 KRW truncation cascading into subsequent tax bases is an estimator convention.',
    errInvalidInput: 'Enter valid non-negative amounts/integers (up to 2 decimals, no grouping commas).',
    errPostalOnly: 'Postal simplified tariff is allowed ONLY when Shipping Method is Postal / EMS.',
    errPostalOver1000: 'Under Customs Act Art. 81, postal/EMS shipments over USD $1,000.00 are excluded from simplified tariff. Select Itemized General.',
    errSimpDutyFree: 'Under Enforcement Decree Art. 96(2)(1), duty-free (0% duty) goods (IT electronics, books, FTA 0%) are excluded from postal simplified tariff. Select Itemized General.',
    errSimpNoOverride: 'FTA 0% and Custom Duty Rate overrides cannot be used with Postal Simplified Tariff.',
    errConflictOverride: 'FTA 0% and Custom Duty Rate cannot both be enabled.',
    errCustomToggle: 'Enable Custom Duty Rate override before entering a custom duty percentage.',
    errSecondUnitLux: '2nd distinct luxury unit price is only allowed for Watches or Bags.',
    errCombSecondUnit: 'Combined order goods cannot be mixed with a 2nd distinct luxury unit price.',
    errCombToggle: 'Enable Combined Taxation before entering combined other-order amounts.',
    errSeaFreightToggle: 'Select the ≤₩200k Air Sea-Parcel Cap mode before entering sea-parcel standard freight.',
    errOutOfWindow: 'Current Seoul date is outside the 2026 statutory window (2026-01-01 to 2026-12-31).',
    errCorruptStorage: 'Saved browser data is unreadable. Reset storage to resume calculations.',
    errInvalidHash: 'Shared link contains invalid parameters. Default values are loaded; edit or reset to clear.',
    helpTitle: 'Help, Sources & Local Storage',
    closeBtn: 'Close',
    saveLocalLabel: 'Save inputs in this browser',
    clearSavedBtn: 'Clear saved data',
    sourcesTitle: 'Official 2026 Primary Sources & Notes',
    sourcesBody: 'Customs Act §§ 18, 30, 81, 94; Enforcement Decree §§ 20, 96 & Schedule 2 (2023-amended 18%/15%/₩288,450+45% postal simplified tariff); Enforcement Rule §§ 4-3 (≤₩200k air sea-parcel freight cap) & 45 ($150 de minimis); VAT Act §§ 27, 29, 30 & Decree § 50 (book & simplified VAT exemption); ICT Act § 1 & Decree § 4 (20% over ₩2M/unit); Education Tax Act § 5 (30%); National Treasury Management Act § 47; KCS Import Clearance Notice §§ 68–69 (combined taxation). Excludes alcohol, tobacco, traveler baggage, and commercial imports.',
    updates: 'Updates & Offline Copy',
    updateBtn: 'Check for update',
    checking: 'Checking for updates…',
    latest: 'You are on the latest version.',
    updated: 'Update ready. Reopen or reload to apply.',
    updateFailed: 'Update check failed (offline or unavailable).',
    browserUpdates: 'This web app caches updates automatically for offline use.',
    offlineLink: 'Download offline HTML',
    downloadHelp: 'Single-file offline copy with SHA-256 CSP (no internet needed).',
    fixedVersion: 'Offline standalone copy (fixed version).',
    licenseLabel: 'MIT License',
    copied: 'Summary copied to clipboard.',
    csvDownloaded: 'CSV exported.',
    shareCopied: 'Link copied to clipboard.',
    shareFailed: 'Could not copy or share.',
    toastReset: 'Inputs reset to defaults.',
    undoBtn: 'Undo',
    toastSavedClear: 'Saved browser data cleared.',
    toastSaveFailed: 'Could not save locally (storage full or blocked).',
    toastQuotaFail: 'Could not enable local saving (storage full or blocked).',
    toastClearFailed: 'Could not clear all saved keys in this browser.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  }
};

function matchLanguage(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const low = tag.toLowerCase();
  if (low === 'ko' || low.startsWith('ko-')) return 'ko';
  if (low === 'en' || low.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  const arr = Array.isArray(list) ? list : [list];
  for (const item of arr) {
    const m = matchLanguage(item);
    if (m) return m;
  }
  return 'ko';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
