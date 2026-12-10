export type AppLang = 'vi' | 'th';

export interface Translations {
  appName: string;
  appSubtitle: string;
  htmlTitle: string;
  nav: {
    overview: string;
    overviewDesc: string;
    orders: string;
    ordersDesc: string;
    registration: string;
    registrationDesc: string;
    fuel: string;
    fuelDesc: string;
    vehicles: string;
    vehiclesDesc: string;
    po: string;
    poDesc: string;
    settings: string;
    settingsDesc: string;
    mobileOverview: string;
    mobileOrders: string;
    mobileRegistration: string;
    mobileFuel: string;
    mobileVehicles: string;
    mobilePo: string;
    mobileSettings: string;
    menuSection: string;
  };
  langSwitcher: {
    ariaLabel: string;
    viLabel: string;
    thLabel: string;
    viShort: string;
    thShort: string;
    switchToVi: string;
    switchToTh: string;
  };
  login: {
    pullHintOn: string;
    pullHintOff: string;
    pullCordAria: string;
    subtitle: string;
    adminAccountLabel: string;
    adminPlaceholder: string;
    passwordLabel: string;
    togglePasswordTitle: string;
    signingIn: string;
    signIn: string;
    invalidCreds: string;
    networkError: string;
    successTitle: string;
    successSub: string;
  };
  header: {
    demoActiveBadge: string;
    quickSearchShort: string;
    quickSearchFull: string;
    quickSearchTitle: string;
    customizeDisplay: string;
    demoToggleLabel: string;
    demoOnTitle: string;
    demoOffTitle: string;
    demoBtnShort: string;
    demoBtnFull: string;
    importExcel: string;
    importBtnShort: string;
    exportPdf: string;
    addOrder: string;
    addOrderShort: string;
    logout: string;
    logoutTitle: string;
    adminRole: string;
    syncing: string;
    realtimeOk: string;
    cloudTitle: string;
    cloudSub: string;
    cloudConnected: string;
    cloudSubDesc: string;
    dataLoading: string;
  };
  banners: {
    demoModeActiveTitle: string;
    demoModeActiveDesc: string;
    exitDemoMode: string;
    emptyPeriodTitle: string;
    emptyPeriodDesc: string;
    viewThisQuarter: string;
    enableDemoData: string;
    createFirstOrder: string;
  };
  filters: {
    timeRange: string;
    presetMonth: string;
    presetQuarter: string;
    presetYear: string;
    presetCustom: string;
    selectMonthLabel: string;
    all: string;
    allPlural: string;
    plateLabel: string;
    typeLabel: string;
    deptLabel: string;
    garageLabel: string;
    categoryLabel: string;
    serviceTypeLabel: string;
    actionLabel: string;
    poLabel: string;
    missingPoOption: string;
    activeFilterPrefix: string;
    clearAll: string;
    expandFilter: string;
    collapseFilter: string;
    selectedFiltersCount: string;
    quickSearchPlaceholder: string;
    clearSearchAria: string;
    dateFrom: string;
    dateTo: string;
    showingCount: string;
  };
  kpi: {
    totalCostLabel: string;
    totalCostTitle: string;
    vsPrevLabel: string;
    firstRecordHint: string;
    fleetProgressLabel: string;
    fleetProgressTitle: string;
    vehiclesWord: string;
    servicedPctSuffix: string;
    allServicedDone: string;
    unservicedRemainingSuffix: string;
    ordersPoLabel: string;
    ordersPoTitle: string;
    ordersUnit: string;
    poTrackingSuffix: string;
    missingPoSuffix: string;
    itemsWord: string;
    regStatusLabel: string;
    regStatusTitle: string;
    urgentActionNeeded: string;
    allFleetSafe: string;
    expiredShort: string;
    expiringSoonShort: string;
    safeShort: string;
  };
  comparison: {
    serviced: string;
    unserviced: string;
    all: string;
    vehiclesUnit: string;
    subtitleFleet: string;
    filterAll: string;
    filterServiced: string;
    filterUnserviced: string;
    addNewVehicle: string;
    noFilterMatch: string;
    regPrefix: string;
    regNotEntered: string;
    regExpiredPrefix: string;
    regExpiredSuffix: string;
    regDaysLeftPrefix: string;
    regDaysLeftSuffix: string;
    driverPrefix: string;
    currentKmLabel: string;
    cycleLabel: string;
    cycleUnit: string;
    notUpdated: string;
    overduePrefix: string;
    upcomingPrefix: string;
    daysLeftShort: string;
    ordersCountSuffix: string;
    lastServicePrefix: string;
    noOrdersInPeriod: string;
    totalCostInPrefix: string;
    compareVsPrev: string;
  };
  fuel: {
    title: string;
    subtitle: string;
    formulaShort: string;
    avgNormLabel: string;
    noData: string;
    comparePrevMonth: string;
    totalFuelCostLabel: string;
    totalFuelDistance: string;
    recordedVehiclesLabel: string;
    vehiclesUnit: string;
    litersUnit: string;
    entryHeading: string;
    entryHelp: string;
    saveAllBtn: string;
    colPlateDriver: string;
    colStartKm: string;
    colEndKm: string;
    colDistance: string;
    colLiters: string;
    colFuelCost: string;
    colNorm: string;
    colPrevNorm: string;
    colComparePrev: string;
    colSave: string;
    notEnoughData: string;
    saveBtn: string;
    savedBtn: string;
    trendUp: string;
    trendDown: string;
    trendFlat: string;
    trendNone: string;
    chartNormTitle: string;
    chartNormSub: string;
    chartCostTitle: string;
    chartCostSub: string;
    prevMonthShort: string;
    currentMonthLabel: string;
    fuelCostBarLabel: string;
    noNormDataChart: string;
    noCostDataChart: string;
    legendTitle: string;
    legendA: string;
    legendB: string;
    legendC: string;
    legend100: string;
    exampleText: string;
    toastInvalidKm: string;
    toastSavedOne: string;
    toastSavedAll: string;
  };
  alerts: {
    title: string;
    subtitle: string;
    expiredShort: string;
    expiringSoonShort: string;
    emptyTitle: string;
    emptyDesc: string;
    badgeExpired: string;
    badgeSoon: string;
  };
  charts: {
    collapseNoDataTitle: string;
    collapseDailySub: string;
    collapseDonutSub: string;
    collapseMonthlySub: string;
    collapseTopVehSub: string;
    createOrderNow: string;
    dailyTitle: string;
    dailySub: string;
    cumMode: string;
    dayMode: string;
    tooltipDayPrefix: string;
    currentLegend: string;
    prevLegend: string;
    donutTitle: string;
    donutSub: string;
    totalPeriodLabel: string;
    monthlyTitle: string;
    monthlySub: string;
    costBarLegend: string;
    topVehTitle: string;
    topVehSub: string;
    topVehHint: string;
    ordersUnit: string;
    poTitle: string;
    poSub: string;
    poItemsWord: string;
    poOrdersWord: string;
    poVehiclesWord: string;
    poMissingTag: string;
    recurringTitle: string;
    recurringSub: string;
    recurringTimesSuffix: string;
    actionMixTitle: string;
    actionMixSub: string;
    repairWord: string;
    replaceWord: string;
    collapseBtn: string;
    expandBtn: string;
  };
  ordersTable: {
    title: string;
    summaryStats: string;
    showingAllVehicles: string;
    crossFilteringBy: string;
    plateLabel: string;
    categoryLabel: string;
    actionLabel: string;
    poLabel: string;
    clearCrossFilter: string;
    emptyFiltered: string;
    emptyCreateBtn: string;
    colDate: string;
    colPlate: string;
    colOdo: string;
    colGarageDriver: string;
    colItems: string;
    colPo: string;
    colTotal: string;
    colManage: string;
    missingPoBadge: string;
    noItemsRecorded: string;
    itemsCountBadge: string;
    viewDetailTitle: string;
    editTitle: string;
    deleteTitle: string;
    detailHeading: string;
    detailCreatedAt: string;
    closeAria: string;
    colItemName: string;
    colCategory: string;
    colAction: string;
    colQty: string;
    colUnitPrice: string;
    colAmount: string;
    totalOrderFooter: string;
    notePrefix: string;
    closeBtn: string;
    editOrderBtn: string;
    confirmDeleteMsg: string;
    confirmDeleteYes: string;
    confirmDeleteNo: string;
    colActionLabel: string;
  };
  displayCustomize: {
    btnLabel: string;
    title: string;
    subtitle: string;
    showAll: string;
    hideAll: string;
    resetDefault: string;
    blocks: {
      kpi_summary: { label: string; desc: string };
      fuel_overview: { label: string; desc: string };
      charts: { label: string; desc: string };
      orders_table: { label: string; desc: string };
    };
  };
  drawer: {
    headerLabel: string;
    editVehicleTitle: string;
    closeAria: string;
    driverLabel: string;
    regDueLabel: string;
    notEntered: string;
    regExpired: string;
    regUrgent: string;
    regSafe: string;
    odoLabel: string;
    cycleLabel: string;
    cycleUnit: string;
    nextDuePrefix: string;
    overdueKmShort: string;
    upcomingKmShort: string;
    periodStatsTitle: string;
    totalSpendLabel: string;
    ordersCountLabel: string;
    historyTitle: string;
    noHistory: string;
    missingPoText: string;
    filterTableBtn: string;
    createOrderBtn: string;
  };
  searchModal: {
    placeholder: string;
    clearAria: string;
    closeAria: string;
    hintPrefix: string;
    emptyPrompt: string;
    noResults: string;
    vehiclesSection: string;
    ordersSection: string;
    poSection: string;
    itemsCountSuffix: string;
    missingPoLabel: string;
    footerHint: string;
  };
  vehiclesView: {
    title: string;
    subtitle: string;
    addBtn: string;
    searchPlaceholder: string;
    allTypes: string;
    allStatuses: string;
    kpiTotal: string;
    kpiActive: string;
    kpiMaintenance: string;
    kpiAlert: string;
    regOverdueBadge: string;
    regUrgentBadge: string;
    overdueKmBadge: string;
    upcomingKmBadge: string;
    editTooltip: string;
    deleteTooltip: string;
    driverLabel: string;
    deptLabel: string;
    currentKmLabel: string;
    cycleLabel: string;
    cycleUnit: string;
    regDueLabel: string;
    notEntered: string;
    nextCycleKmLabel: string;
    periodCostLabel: string;
    ordersCountSuffix: string;
    addOrderBtn: string;
    viewHistoryBtn: string;
    confirmDeleteTitle: string;
    confirmDeleteDesc: string;
    confirmDeleteWarning: string;
    cancel: string;
    confirmDeleteBtn: string;
    modalCreateTitle: string;
    modalEditTitle: string;
    modalSubtitle: string;
    fieldPlate: string;
    fieldType: string;
    fieldBrand: string;
    fieldBrandPlaceholder: string;
    fieldStatus: string;
    fieldDriver: string;
    fieldDriverPlaceholder: string;
    fieldDept: string;
    fieldRegDue: string;
    fieldCurrentKm: string;
    fieldIntervalKm: string;
    saveNewBtn: string;
    saveEditBtn: string;
    errPlateRequired: string;
    errPlateDuplicate: string;
  };
  poView: {
    title: string;
    subtitle: string;
    exportBtn: string;
    kpiCount: string;
    kpiTotalValue: string;
    kpiMissingCount: string;
    kpiMissingValue: string;
    missingAlertTitle: string;
    missingAlertDesc: string;
    filterMissingBtn: string;
    searchPlaceholder: string;
    allCategories: string;
    onlyMissingCheck: string;
    colPo: string;
    colOrders: string;
    colVehicles: string;
    colItems: string;
    colTotal: string;
    colDetail: string;
    noPoBadge: string;
    emptyMsg: string;
    itemsListTitle: string;
    viewOrderDetailBtn: string;
  };
  settingsView: {
    title: string;
    subtitle: string;
    tabOverview: string;
    tabAudit: string;
    tabSystem: string;
    cloudTitle: string;
    cloudDesc: string;
    cloudEngineLabel: string;
    cloudTablesLabel: string;
    cloudRefreshBtn: string;
    cloudStatsVehicles: string;
    cloudStatsOrders: string;
    cloudStatsItems: string;
    cloudStatsLogs: string;
    excelTitle: string;
    excelDesc: string;
    excelImportBtn: string;
    excelExportBtn: string;
    auditTitle: string;
    auditDesc: string;
    auditEmpty: string;
    actionCreate: string;
    actionUpdate: string;
    actionDelete: string;
    actionImport: string;
    resetTitle: string;
    resetDesc: string;
    resetWarning: string;
    resetBtn: string;
    resetConfirmTitle: string;
    resetConfirmDesc: string;
    resetConfirmYes: string;
    cancel: string;
  };
  orderModal: {
    titleEdit: string;
    titleCreate: string;
    subtitle: string;
    adminLoadPlates: string;
    closeAria: string;
    adminPanelTitle: string;
    adminPanelDesc: string;
    adminBulkLabel: string;
    adminDefaultType: string;
    adminDefaultDept: string;
    adminBulkSubmit: string;
    adminPreloadedTitle: string;
    adminBulkEmptyErr: string;
    adminBulkAddedMsg: string;
    adminBulkSkippedSuffix: string;
    adminBulkNoneAddedMsg: string;
    fieldDate: string;
    fieldPlateLabel: string;
    fieldPlatePlaceholder: string;
    fieldOdometer: string;
    fieldIntervalKm: string;
    fieldServiceType: string;
    fieldGarage: string;
    fieldGaragePlaceholder: string;
    fieldDriver: string;
    fieldDriverPlaceholder: string;
    regDuePrefix: string;
    notEntered: string;
    nextDueKmPrefix: string;
    recentLabel: string;
    sameDayTitle: string;
    sameDayDesc: string;
    sameDayMergeBtn: string;
    lowerKmWarn: string;
    lowerKmConfirm: string;
    itemsSectionTitle: string;
    itemsSectionDesc: string;
    addItemBtn: string;
    itemRowPrefix: string;
    copyPrevPo: string;
    removeRowAria: string;
    colItemName: string;
    colItemPlaceholder: string;
    colAction: string;
    colQty: string;
    colPo: string;
    totalAmountLabel: string;
    totalAmountDesc: string;
    noteLabel: string;
    notePlaceholder: string;
    footerTotalLabel: string;
    cancel: string;
    saveEditBtn: string;
    saveCreateBtn: string;
    errDateRequired: string;
    errVehicleRequired: string;
    errOdometerRequired: string;
    errGarageRequired: string;
    errDriverRequired: string;
    errLowerKmConfirm: string;
    errItemRequired: string;
    errItemRowNameRequired: string;
    errItemRowQtyRequired: string;
    errItemRowPoRequired: string;
    errTotalRequired: string;
    errMergeNeedItem: string;
    unspecifiedGarage: string;
  };
  excelModal: {
    title: string;
    subtitle: string;
    closeAria: string;
    downloadTemplate: string;
    uploadPrompt: string;
    uploadHint: string;
    parsing: string;
    selectedFile: string;
    validRows: string;
    errorRows: string;
    readyMsg: string;
    errorRowPrefix: string;
    moreErrorsSuffix: string;
    previewTitle: string;
    colRow: string;
    colDate: string;
    colPlate: string;
    colItem: string;
    colAction: string;
    colPo: string;
    colAmount: string;
    cancel: string;
    confirmImportBtn: string;
    successToast: string;
  };
  plateInput: {
    createQuickTitle: string;
    quickPlate: string;
    quickType: string;
    quickBrand: string;
    quickDriver: string;
    quickDept: string;
    quickRegDue: string;
    quickKm: string;
    quickCancel: string;
    quickSubmit: string;
    noVehicleMatch: string;
    quickCreateTrigger: string;
    preloadedDropdownHint: string;
  };
  deptField: {
    customModeOption: string;
    customPlaceholder: string;
    backToList: string;
  };
  toasts: {
    orderUpdated: string;
    orderCreated: string;
    orderMerged: string;
    orderDeleted: string;
    vehicleUpdated: string;
    vehicleCreated: string;
    vehicleDeleted: string;
    bulkPlatesAdded: string;
    resetDemoDone: string;
    demoEnabled: string;
    demoDisabled: string;
    excelExported: string;
    poExcelExported: string;
    templateDownloaded: string;
    loggedOut: string;
    needOrderPermission: string;
  };
  print: {
    reportTitle: string;
    periodPrefix: string;
    printedAtPrefix: string;
    totalOrdersLabel: string;
    totalCostLabel: string;
  };
}

export const TRANSLATIONS: Record<AppLang, Translations> = {
  vi: {
    appName: 'THAI VIET CORPORATION',
    appSubtitle: 'Quản Lý Bảo Dưỡng Đội Xe',
    htmlTitle: 'THAI VIET CORPORATION — Báo Cáo Bảo Dưỡng Đội Xe Hàng Tháng',
    nav: {
      overview: 'Tổng quan',
      overviewDesc: 'Dashboard điều hành',
      orders: 'Thông Tin Bảo Dưỡng',
      ordersDesc: 'Trạng thái tháng & lịch sử sửa chữa',
      registration: 'Đăng Kiểm',
      registrationDesc: 'Cảnh báo khẩn & hạn đăng kiểm đội xe',
      fuel: 'Định Mức Tiêu Thụ',
      fuelDesc: 'Nhập km đầu-cuối, lít & chi phí nhiên liệu',
      vehicles: 'Đội Xe & Hồ Sơ',
      vehiclesDesc: 'Theo dõi xe, đăng kiểm & lịch',
      po: 'Theo dõi PO',
      poDesc: 'Đối soát PO theo hạng mục',
      settings: 'Cài Đặt & Nhật Ký',
      settingsDesc: 'Sao lưu, Excel & lịch sử',
      mobileOverview: 'Tổng quan',
      mobileOrders: 'Bảo dưỡng',
      mobileRegistration: 'Đăng kiểm',
      mobileFuel: 'Định mức',
      mobileVehicles: 'Đội xe',
      mobilePo: 'PO',
      mobileSettings: 'Cài đặt',
      menuSection: 'Danh mục quản lý',
    },
    langSwitcher: {
      ariaLabel: 'Chọn ngôn ngữ Tiếng Việt hoặc Tiếng Thái',
      viLabel: 'Tiếng Việt',
      thLabel: 'ภาษาไทย',
      viShort: 'VN',
      thShort: 'TH',
      switchToVi: 'Chuyển sang Tiếng Việt',
      switchToTh: 'เปลี่ยนเป็นภาษาไทย',
    },
    login: {
      pullHintOn: '↓ Giật dây để tắt đèn',
      pullHintOff: '↓ Giật dây để bật đèn',
      pullCordAria: 'Giật dây để bật hoặc tắt đèn',
      subtitle: 'Hệ thống quản lý đội xe · Vui lòng xác thực',
      adminAccountLabel: 'TÀI KHOẢN QUẢN TRỊ (ADMIN)',
      adminPlaceholder: 'Nhập tài khoản quản trị...',
      passwordLabel: 'MẬT KHẨU',
      togglePasswordTitle: 'Hiện/Ẩn mật khẩu',
      signingIn: 'ĐANG XÁC THỰC...',
      signIn: 'ĐĂNG NHẬP',
      invalidCreds: 'Sai tài khoản hoặc mật khẩu!',
      networkError: 'Không kết nối được máy chủ, vui lòng thử lại',
      successTitle: 'Xác thực thành công',
      successSub: 'Đang vào hệ thống quản lý đội xe...',
    },
    header: {
      demoActiveBadge: 'Đang xem Dữ liệu mẫu',
      quickSearchShort: 'Tìm',
      quickSearchFull: 'Tìm nhanh (Ctrl+K)',
      quickSearchTitle: 'Tìm nhanh (Ctrl+K)',
      customizeDisplay: 'Tùy chỉnh',
      demoToggleLabel: 'Dữ liệu mẫu',
      demoOnTitle: 'Tắt chế độ dữ liệu mẫu để quay về dữ liệu thật',
      demoOffTitle: 'Bật chế độ dữ liệu mẫu để xem biểu đồ và báo cáo đầy đủ',
      demoBtnShort: 'Mẫu',
      demoBtnFull: 'Dữ liệu mẫu',
      importExcel: 'Nhập Excel',
      importBtnShort: 'Nhập',
      exportPdf: 'Xuất PDF',
      addOrder: 'Thêm phiếu mới',
      addOrderShort: 'Thêm phiếu',
      logout: 'Đăng xuất',
      logoutTitle: 'Đăng xuất khỏi hệ thống',
      adminRole: 'Quản trị viên (Admin)',
      syncing: 'Đang lưu...',
      realtimeOk: 'Đồng bộ trực tiếp',
      cloudTitle: 'Cloud Realtime Active',
      cloudSub: 'Mọi thiết bị tự động đồng bộ tức thì',
      cloudConnected: 'Đã kết nối Cloud',
      cloudSubDesc: 'Cập nhật dữ liệu theo thời gian thực',
      dataLoading: 'Đang tải dữ liệu đội xe từ Cloud...',
    },
    banners: {
      demoModeActiveTitle: 'Đang bật Chế độ Dữ liệu mẫu (Demo Mode)',
      demoModeActiveDesc:
        'Các biểu đồ và bảng bên dưới đang hiển thị dữ liệu minh họa để bạn kiểm tra/trình chiếu. Mọi thao tác thêm hoặc sửa dữ liệu thật đều được bảo toàn.',
      exitDemoMode: 'Tắt dữ liệu mẫu (Quay về dữ liệu thật)',
      emptyPeriodTitle: 'Kỳ {period} chưa phát sinh chi phí bảo dưỡng nào',
      emptyPeriodDesc:
        'Tháng mặc định hiện chưa có phiếu chi phí mới. Bạn có thể chuyển nhanh sang kỳ có dữ liệu hoặc bật dữ liệu mẫu để xem biểu đồ đầy đủ.',
      viewThisQuarter: 'Xem dữ liệu Quý này',
      enableDemoData: 'Bật dữ liệu mẫu',
      createFirstOrder: 'Tạo phiếu đầu tiên',
    },
    filters: {
      timeRange: 'Kỳ:',
      presetMonth: 'Tháng',
      presetQuarter: 'Quý này',
      presetYear: 'Năm nay',
      presetCustom: 'Tùy chọn',
      selectMonthLabel: 'Chọn tháng:',
      all: 'Tất cả',
      allPlural: 'Tất cả',
      plateLabel: 'Biển số',
      typeLabel: 'Loại xe',
      deptLabel: 'Đơn vị / Bộ phận',
      garageLabel: 'Gara',
      categoryLabel: 'Nhóm hạng mục',
      serviceTypeLabel: 'Loại bảo dưỡng',
      actionLabel: 'Hành động',
      poLabel: 'Số PO',
      missingPoOption: 'Chưa có PO',
      activeFilterPrefix: 'Đang lọc:',
      clearAll: 'Xóa lọc',
      expandFilter: 'Lọc chi tiết',
      collapseFilter: 'Thu gọn',
      selectedFiltersCount: 'đã chọn',
      quickSearchPlaceholder: 'Tìm nhanh biển số, hạng mục, số PO, gara, tài xế...',
      clearSearchAria: 'Xóa từ khóa tìm kiếm',
      dateFrom: 'Từ ngày',
      dateTo: 'Đến ngày',
      showingCount: 'Hiển thị',
    },
    kpi: {
      totalCostLabel: 'Tổng chi phí kỳ chọn',
      totalCostTitle: 'Tổng chi phí bảo dưỡng kỳ chọn',
      vsPrevLabel: 'so với',
      firstRecordHint: 'Kỳ đầu tiên ghi nhận chi phí bảo dưỡng',
      fleetProgressLabel: 'Tiến độ bảo dưỡng',
      fleetProgressTitle: 'Tiến độ bảo dưỡng đội xe',
      vehiclesWord: 'xe',
      servicedPctSuffix: 'đội xe đã bảo dưỡng',
      allServicedDone: 'Hoàn tất toàn bộ đội xe',
      unservicedRemainingSuffix: 'xe chưa bảo dưỡng',
      ordersPoLabel: 'Phiếu & PO phát sinh',
      ordersPoTitle: 'Số lượng phiếu & PO phát sinh',
      ordersUnit: 'phiếu',
      poTrackingSuffix: 'mã PO đang theo dõi',
      missingPoSuffix: 'mục thiếu PO',
      itemsWord: 'hạng mục',
      regStatusLabel: 'Đăng kiểm & Cảnh báo',
      regStatusTitle: 'Tình trạng đăng kiểm & Cảnh báo',
      urgentActionNeeded: 'Cần xử lý đăng kiểm gấp',
      allFleetSafe: 'Toàn đội xe còn hạn an toàn',
      expiredShort: 'quá hạn',
      expiringSoonShort: 'sắp hết hạn',
      safeShort: 'xe an toàn (>30 ngày)',
    },
    comparison: {
      serviced: 'Đã bảo dưỡng',
      unserviced: 'Chưa làm',
      all: 'Tất cả',
      vehiclesUnit: 'xe',
      subtitleFleet: 'Toàn bộ đội xe',
      filterAll: 'Tất cả',
      filterServiced: 'Đã làm',
      filterUnserviced: 'Chưa làm',
      addNewVehicle: 'Thêm xe mới',
      noFilterMatch: 'Không có xe nào khớp trạng thái hoặc bộ lọc hiện tại.',
      regPrefix: 'ĐK:',
      regNotEntered: 'Chưa nhập',
      regExpiredPrefix: 'Quá hạn',
      regExpiredSuffix: 'ngày',
      regDaysLeftPrefix: 'Còn',
      regDaysLeftSuffix: 'ngày',
      driverPrefix: 'Tài xế:',
      currentKmLabel: 'Số km hiện tại',
      cycleLabel: 'Chu kỳ',
      cycleUnit: 'km/lần',
      notUpdated: 'Chưa cập nhật',
      overduePrefix: 'Quá',
      upcomingPrefix: 'Sắp đến:',
      daysLeftShort: 'Còn',
      ordersCountSuffix: 'phiếu',
      lastServicePrefix: 'Gần nhất:',
      noOrdersInPeriod: 'Chưa có phiếu trong kỳ',
      totalCostInPrefix: 'Tổng chi phí trong',
      compareVsPrev: 'So kỳ trước:',
    },
    fuel: {
      title: 'Định mức nhiên liệu & km vận hành',
      subtitle: 'Theo dõi chỉ số km đầu (B) – cuối (C), số lít (A) và tổng chi phí nhiên liệu từng xe',
      formulaShort: 'CT: A / (C - B) × 100',
      avgNormLabel: 'Định mức TB đội xe',
      noData: 'Chưa có dữ liệu',
      comparePrevMonth: 'so với tháng trước',
      totalFuelCostLabel: 'Tổng chi phí nhiên liệu',
      totalFuelDistance: 'Tổng cộng',
      recordedVehiclesLabel: 'Số xe đã nhập liệu',
      vehiclesUnit: 'xe',
      litersUnit: 'Lít',
      entryHeading: 'Nhập liệu km đầu – cuối, số lít & chi phí nhiên liệu từng xe',
      entryHelp: 'Gõ trực tiếp số thực tế từng xe rồi bấm Lưu từng xe hoặc Lưu tất cả',
      saveAllBtn: 'Lưu tất cả',
      colPlateDriver: 'Biển số & Tài xế',
      colStartKm: 'Km đầu (B)',
      colEndKm: 'Km cuối (C)',
      colDistance: 'Quãng đường',
      colLiters: 'Xăng/dầu A (Lít)',
      colFuelCost: 'Tổng tiền nhiên liệu (VNĐ)',
      colNorm: 'Định mức',
      colPrevNorm: 'Kỳ trước',
      colComparePrev: 'So với tháng trước',
      colSave: 'Lưu',
      notEnoughData: 'Chưa đủ số liệu',
      saveBtn: 'Lưu',
      savedBtn: 'Đã lưu',
      trendUp: 'Tăng',
      trendDown: 'Giảm',
      trendFlat: 'Không đổi',
      trendNone: 'Chưa đủ dữ liệu',
      chartNormTitle: 'Biểu đồ định mức nhiên liệu từng xe',
      chartNormSub: 'So sánh định mức tháng đang chọn với tháng trước (Đơn vị: Lít / 100 km)',
      chartCostTitle: 'Chi phí nhiên liệu từng xe trong tháng',
      chartCostSub: 'Tổng tiền xăng/dầu thực chi theo từng biển số (Đơn vị: VNĐ)',
      prevMonthShort: 'Tháng trước',
      currentMonthLabel: 'Tháng này',
      fuelCostBarLabel: 'Tiền nhiên liệu',
      noNormDataChart: 'Chưa có dữ liệu định mức hợp lệ (cần Km cuối C > Km đầu B và Số lít A > 0)',
      noCostDataChart: 'Chưa có dữ liệu chi phí nhiên liệu trong tháng',
      legendTitle: 'Chú giải công thức tính định mức:',
      legendA: 'A: Số lượng xăng/dầu đổ (tính theo lít)',
      legendB: 'B: Số km ghi lại ban đầu',
      legendC: 'C: Số km ghi lại lúc sau (C > B)',
      legend100: '100: Quy chuẩn định mức trên 100 km (hiển thị 1 chữ số thập phân, VD: 7.0 L/100km)',
      exampleText: 'Ví dụ chuẩn: A = 35 lít, B = 3000 km, C = 3500 km → (35 / (3500 - 3000)) × 100 = 7.0 L/100km',
      toastInvalidKm: 'Xe {plate}: Km cuối (C) phải lớn hơn Km đầu (B) khi đã nhập km.',
      toastSavedOne: 'Đã lưu định mức nhiên liệu tháng {month} cho xe {plate}',
      toastSavedAll: 'Đã lưu chỉ số nhiên liệu tháng {month} cho {count} xe',
    },
    alerts: {
      title: 'Góc Cảnh Báo Khẩn',
      subtitle: 'Danh sách các xe đã quá hạn hoặc sắp đến hạn đăng kiểm (≤ 30 ngày) cần ưu tiên xử lý ngay',
      expiredShort: 'quá hạn',
      expiringSoonShort: 'sắp hết hạn',
      emptyTitle: 'Không có xe nào quá hạn hoặc sắp hết hạn đăng kiểm.',
      emptyDesc: 'Toàn bộ phương tiện hiện đang còn hiệu lực đăng kiểm an toàn (> 30 ngày).',
      badgeExpired: 'ĐÃ QUÁ HẠN ĐĂNG KIỂM',
      badgeSoon: 'SẮP HẾT HẠN ĐĂNG KIỂM',
    },
    charts: {
      collapseNoDataTitle: 'chưa có phát sinh dữ liệu',
      collapseDailySub: 'Biểu đồ đường xu hướng thu gọn tự động để giữ giao diện tinh gọn.',
      collapseDonutSub: 'Chưa có chi phí theo nhóm hạng mục trong kỳ chọn.',
      collapseMonthlySub: 'Chưa có chi phí phát sinh trong 6 tháng gần nhất.',
      collapseTopVehSub: 'Chưa có xe nào phát sinh chi phí bảo dưỡng trong kỳ.',
      createOrderNow: 'Tạo phiếu bảo dưỡng ngay',
      dailyTitle: 'Chi phí bảo dưỡng theo ngày',
      dailySub: 'Đường xanh dương liền: kỳ hiện tại · Đường nét đứt: cùng kỳ trước',
      cumMode: 'Lũy kế',
      dayMode: 'Theo ngày',
      tooltipDayPrefix: 'Ngày',
      currentLegend: 'Kỳ chọn',
      prevLegend: 'Kỳ trước',
      donutTitle: 'Cơ cấu chi phí theo hạng mục',
      donutSub: 'Bấm vào một phần để lọc chéo bảng phiếu bên dưới',
      totalPeriodLabel: 'Tổng kỳ',
      monthlyTitle: 'Chi phí 6 tháng gần nhất',
      monthlySub: 'Bấm vào cột tháng để chuyển nhanh bộ lọc thời gian',
      costBarLegend: 'Chi phí',
      topVehTitle: 'Chi phí từng xe trong kỳ',
      topVehSub: 'Xếp hạng xe tốn nhiều chi phí bảo dưỡng nhất (bấm vào xe để lọc chéo)',
      topVehHint: 'So với kỳ trước',
      ordersUnit: 'phiếu',
      poTitle: 'Theo dõi PO phát sinh',
      poSub: 'Tổng hợp theo từng mã PO từ hạng mục phiếu bảo dưỡng',
      poItemsWord: 'mục',
      poOrdersWord: 'phiếu',
      poVehiclesWord: 'xe',
      poMissingTag: 'Cần bổ sung mã PO',
      recurringTitle: 'Hạng mục lặp lại nhiều nhất',
      recurringSub: 'Tần suất xuất hiện cao trong kỳ chọn',
      recurringTimesSuffix: 'lần',
      actionMixTitle: 'Tỷ trọng Sửa chữa vs Thay thế',
      actionMixSub: 'Phân tách hành động theo từng nhóm hạng mục',
      repairWord: 'Sửa chữa',
      replaceWord: 'Thay thế',
      collapseBtn: 'Thu gọn biểu đồ',
      expandBtn: 'Mở rộng tất cả biểu đồ',
    },
    ordersTable: {
      title: 'Chi tiết các phiếu bảo dưỡng',
      summaryStats: 'phiếu · {items} hạng mục · Tổng {total}',
      showingAllVehicles: 'Hiển thị toàn bộ {count} xe trong kỳ',
      crossFilteringBy: 'Đang lọc chéo theo',
      plateLabel: 'Xe',
      categoryLabel: 'Hạng mục',
      actionLabel: 'Hành động',
      poLabel: 'PO',
      clearCrossFilter: 'Xóa lọc',
      emptyFiltered: 'Không có phiếu bảo dưỡng nào phù hợp với bộ lọc hiện tại.',
      emptyCreateBtn: 'Tạo phiếu bảo dưỡng mới',
      colDate: 'Ngày',
      colPlate: 'Biển số & Loại xe',
      colOdo: 'Số km & Chu kỳ',
      colGarageDriver: 'Gara & Tài xế',
      colItems: 'Hạng mục & Hành động',
      colPo: 'Số PO',
      colTotal: 'Tổng tiền',
      colManage: 'Thao tác',
      missingPoBadge: 'Thiếu PO',
      noItemsRecorded: 'Chưa có hạng mục',
      itemsCountBadge: 'hạng mục',
      viewDetailTitle: 'Xem chi tiết phiếu',
      editTitle: 'Sửa phiếu',
      deleteTitle: 'Xóa phiếu',
      detailHeading: 'Chi tiết phiếu bảo dưỡng',
      detailCreatedAt: 'Ngày tạo:',
      closeAria: 'Đóng chi tiết phiếu',
      colItemName: 'Tên hạng mục',
      colCategory: 'Nhóm',
      colAction: 'Hành động',
      colQty: 'SL',
      colUnitPrice: 'Đơn giá',
      colAmount: 'Thành tiền',
      totalOrderFooter: 'Tổng giá trị phiếu:',
      notePrefix: 'Ghi chú:',
      closeBtn: 'Đóng',
      editOrderBtn: 'Chỉnh sửa phiếu này',
      confirmDeleteMsg: 'Xóa phiếu này?',
      confirmDeleteYes: 'Xóa',
      confirmDeleteNo: 'Hủy',
      colActionLabel: 'Thao tác',
    },
    displayCustomize: {
      btnLabel: 'Tùy chỉnh',
      title: 'Tùy chỉnh hiển thị Dashboard',
      subtitle: 'Ẩn hoặc hiện từng khu vực báo cáo theo nhu cầu xem của bạn',
      showAll: 'Hiện tất cả',
      hideAll: 'Thu gọn bớt',
      resetDefault: 'Mặc định',
      blocks: {
        kpi_summary: { label: 'Thẻ KPI Tổng quan', desc: '4 chỉ số chi phí, tiến độ, phiếu/PO & đăng kiểm' },
        fuel_overview: { label: 'Định mức nhiên liệu & Tăng đột biến', desc: 'KPI nhiên liệu, xe tăng định mức đột biến & biểu đồ so sánh' },
        charts: { label: 'Hệ thống Biểu đồ phân tích', desc: 'Biểu đồ ngày, 6 tháng, hạng mục, xe & PO' },
        orders_table: { label: 'Bảng Chi tiết phiếu bảo dưỡng', desc: 'Danh sách chi tiết từng phiếu & hạng mục' },
      },
    },
    drawer: {
      headerLabel: 'Hồ sơ nhanh phương tiện',
      editVehicleTitle: 'Chỉnh sửa hồ sơ xe',
      closeAria: 'Đóng ngăn kéo',
      driverLabel: 'Tài xế phụ trách',
      regDueLabel: 'Hạn đăng kiểm',
      notEntered: 'Chưa nhập',
      regExpired: 'Quá hạn {days} ngày',
      regUrgent: 'Còn {days} ngày (Sắp hạn)',
      regSafe: 'Còn {days} ngày',
      odoLabel: 'Số km hiện tại',
      cycleLabel: 'Chu kỳ bảo dưỡng',
      cycleUnit: 'km / lần',
      nextDuePrefix: 'Mốc kế tiếp:',
      overdueKmShort: 'Quá {km} km',
      upcomingKmShort: 'Còn {km} km',
      periodStatsTitle: 'Phát sinh trong {period}',
      totalSpendLabel: 'Tổng chi phí kỳ chọn',
      ordersCountLabel: 'Số phiếu bảo dưỡng',
      historyTitle: 'Lịch sử bảo dưỡng gần nhất',
      noHistory: 'Xe này chưa có lịch sử bảo dưỡng nào được ghi nhận.',
      missingPoText: 'Thiếu PO',
      filterTableBtn: 'Lọc bảng theo xe này',
      createOrderBtn: 'Tạo phiếu cho xe này',
    },
    searchModal: {
      placeholder: 'Tìm biển số, tài xế, gara, hạng mục, số PO...',
      clearAria: 'Xóa từ khóa',
      closeAria: 'Đóng tìm kiếm',
      hintPrefix: 'Gợi ý: gõ biển số (vd 93LD), mã PO, tên tài xế hoặc tên hạng mục...',
      emptyPrompt: 'Nhập từ khóa để tìm nhanh trên toàn bộ đội xe, phiếu bảo dưỡng và mã PO',
      noResults: 'Không tìm thấy kết quả nào khớp với "{q}"',
      vehiclesSection: 'Phương tiện ({count})',
      ordersSection: 'Phiếu bảo dưỡng ({count})',
      poSection: 'Mã PO ({count})',
      itemsCountSuffix: 'hạng mục',
      missingPoLabel: 'Các mục chưa có số PO',
      footerHint: 'Esc để đóng · Bấm vào kết quả để lọc hoặc mở nhanh hồ sơ',
    },
    vehiclesView: {
      title: 'Đội xe & Hồ sơ phương tiện',
      subtitle: 'Quản lý danh sách xe, hạn đăng kiểm, số km hiện tại và chu kỳ bảo dưỡng định kỳ',
      addBtn: 'Thêm xe mới',
      searchPlaceholder: 'Tìm biển số, tài xế, dòng xe, bộ phận...',
      allTypes: 'Tất cả loại xe',
      allStatuses: 'Tất cả trạng thái',
      kpiTotal: 'Tổng số xe đội',
      kpiActive: 'Đang hoạt động',
      kpiMaintenance: 'Đang bảo dưỡng',
      kpiAlert: 'Cảnh báo ĐK / Km',
      regOverdueBadge: 'QUÁ HẠN ĐK ({days} ngày)',
      regUrgentBadge: 'Sắp hết ĐK (còn {days} ngày)',
      overdueKmBadge: 'Quá mốc km (+{km} km)',
      upcomingKmBadge: 'Sắp tới mốc km (còn {km} km)',
      editTooltip: 'Chỉnh sửa thông tin xe',
      deleteTooltip: 'Xóa xe khỏi hệ thống',
      driverLabel: 'Tài xế:',
      deptLabel: 'Đơn vị:',
      currentKmLabel: 'Số km hiện tại:',
      cycleLabel: 'Chu kỳ:',
      cycleUnit: 'km/lần',
      regDueLabel: 'Hạn đăng kiểm:',
      notEntered: 'Chưa nhập',
      nextCycleKmLabel: 'Mốc bảo dưỡng kế:',
      periodCostLabel: 'Chi phí {period}:',
      ordersCountSuffix: 'phiếu',
      addOrderBtn: 'Lập phiếu bảo dưỡng',
      viewHistoryBtn: 'Xem lịch sử',
      confirmDeleteTitle: 'Xác nhận xóa xe khỏi đội xe',
      confirmDeleteDesc: 'Bạn chắc chắn muốn xóa xe {plate} ({brand})?',
      confirmDeleteWarning: 'Lưu ý: toàn bộ phiếu bảo dưỡng gắn với xe này cũng sẽ bị xóa theo.',
      cancel: 'Hủy',
      confirmDeleteBtn: 'Xóa xe',
      modalCreateTitle: 'Thêm xe mới vào đội xe',
      modalEditTitle: 'Cập nhật hồ sơ xe {plate}',
      modalSubtitle: 'Thông tin phương tiện đồng bộ tức thì với bộ lọc và cảnh báo hạn đăng kiểm',
      fieldPlate: 'Biển số xe *',
      fieldType: 'Loại xe',
      fieldBrand: 'Nhãn hiệu / Dòng xe',
      fieldBrandPlaceholder: 'VD: Toyota Innova, Ford Ranger...',
      fieldStatus: 'Trạng thái',
      fieldDriver: 'Tài xế phụ trách',
      fieldDriverPlaceholder: 'Họ tên tài xế...',
      fieldDept: 'Đơn vị / Bộ phận',
      fieldRegDue: 'Ngày hạn cuối đăng kiểm',
      fieldCurrentKm: 'Số km hiện tại',
      fieldIntervalKm: 'Chu kỳ bảo dưỡng (km/lần)',
      saveNewBtn: 'Lưu xe mới',
      saveEditBtn: 'Lưu cập nhật',
      errPlateRequired: 'Vui lòng nhập biển số xe.',
      errPlateDuplicate: 'Biển số {plate} đã tồn tại trong hệ thống.',
    },
    poView: {
      title: 'Theo dõi PO theo hạng mục',
      subtitle: 'Đối soát số lượng hạng mục, giá trị thực chi theo từng mã PO và phát hiện mục thiếu PO',
      exportBtn: 'Xuất Excel PO',
      kpiCount: 'Số mã PO trong kỳ',
      kpiTotalValue: 'Tổng giá trị có PO',
      kpiMissingCount: 'Hạng mục thiếu PO',
      kpiMissingValue: 'Giá trị thiếu PO',
      missingAlertTitle: 'Phát hiện {count} hạng mục chưa gắn mã PO ({amount})',
      missingAlertDesc: 'Cần cập nhật bổ sung mã PO để đảm bảo đối soát thanh toán và quyết toán kế toán.',
      filterMissingBtn: 'Lọc danh sách phiếu thiếu PO',
      searchPlaceholder: 'Tìm mã PO, biển số xe, tên hạng mục...',
      allCategories: 'Tất cả nhóm hạng mục',
      onlyMissingCheck: 'Chỉ xem mục thiếu PO',
      colPo: 'Mã PO',
      colOrders: 'Số phiếu',
      colVehicles: 'Xe liên quan',
      colItems: 'Số hạng mục',
      colTotal: 'Tổng giá trị',
      colDetail: 'Chi tiết',
      noPoBadge: 'CHƯA CÓ PO',
      emptyMsg: 'Không có dữ liệu PO nào phù hợp trong kỳ hiện tại.',
      itemsListTitle: 'Danh sách hạng mục thuộc',
      viewOrderDetailBtn: 'Mở phiếu',
    },
    settingsView: {
      title: 'Cài đặt & Nhật ký hệ thống',
      subtitle: 'Quản lý đồng bộ dữ liệu đám mây, nhập xuất Excel và nhật ký thay đổi thao tác',
      tabOverview: 'Tổng quan & Sao lưu',
      tabAudit: 'Nhật ký thay đổi',
      tabSystem: 'Khôi phục dữ liệu',
      cloudTitle: 'Trạng thái đồng bộ Cloud Realtime',
      cloudDesc: 'Dữ liệu đội xe, phiếu bảo dưỡng và định mức nhiên liệu được lưu trữ an toàn trên máy chủ và tự động đồng bộ theo thời gian thực.',
      cloudEngineLabel: 'Nền tảng:',
      cloudTablesLabel: 'Bảng dữ liệu:',
      cloudRefreshBtn: 'Tải lại từ Cloud',
      cloudStatsVehicles: 'Xe trong đội',
      cloudStatsOrders: 'Phiếu bảo dưỡng',
      cloudStatsItems: 'Hạng mục',
      cloudStatsLogs: 'Nhật ký gần đây',
      excelTitle: 'Nhập / Xuất dữ liệu Excel (UPSERT)',
      excelDesc: 'Nhập hàng loạt phiếu bảo dưỡng từ tệp Excel/CSV theo mẫu chuẩn hoặc xuất báo cáo tổng hợp.',
      excelImportBtn: 'Nhập từ Excel / CSV',
      excelExportBtn: 'Xuất báo cáo Excel',
      auditTitle: 'Nhật ký thao tác hệ thống',
      auditDesc: 'Ghi nhận tự động các thao tác thêm, sửa, xóa và nhập Excel',
      auditEmpty: 'Chưa có nhật ký thay đổi nào được ghi nhận.',
      actionCreate: 'THÊM MỚI',
      actionUpdate: 'CẬP NHẬT',
      actionDelete: 'XÓA',
      actionImport: 'NHẬP EXCEL',
      resetTitle: 'Khôi phục dữ liệu mẫu ban đầu',
      resetDesc: 'Thao tác này sẽ đưa toàn bộ danh sách xe, phiếu bảo dưỡng và nhật ký về trạng thái dữ liệu mặc định ban đầu.',
      resetWarning: 'Chỉ dùng khi muốn làm sạch dữ liệu thử nghiệm.',
      resetBtn: 'Khôi phục dữ liệu mặc định',
      resetConfirmTitle: 'Xác nhận khôi phục dữ liệu mặc định?',
      resetConfirmDesc: 'Dữ liệu hiện tại sẽ được thay thế bằng bộ dữ liệu khởi tạo ban đầu.',
      resetConfirmYes: 'Xác nhận khôi phục',
      cancel: 'Hủy',
    },
    orderModal: {
      titleEdit: 'Chỉnh sửa phiếu bảo dưỡng',
      titleCreate: 'Thêm phiếu bảo dưỡng mới',
      subtitle: 'Biểu mẫu gộp 1 bước nhanh gọn · Tự động cập nhật số km, chu kỳ km/lần và cảnh báo đội xe',
      adminLoadPlates: 'Admin: Nạp biển số',
      closeAria: 'Đóng biểu mẫu',
      adminPanelTitle: 'Khu vực Admin nạp sẵn danh sách biển số xe',
      adminPanelDesc:
        'Dán danh sách biển số (mỗi dòng 1 biển hoặc cách nhau dấu phẩy). Khi bấm vào ô biển số, toàn bộ danh sách này sẽ xổ ra để tìm chọn chính xác.',
      adminBulkLabel: 'Danh sách biển số cần nạp thêm',
      adminDefaultType: 'Loại xe mặc định',
      adminDefaultDept: 'Bộ phận mặc định',
      adminBulkSubmit: 'Nạp danh sách vào hệ thống',
      adminPreloadedTitle: 'Danh sách biển số đã nạp sẵn ({count} xe — bấm để chọn nhanh):',
      adminBulkEmptyErr: 'Vui lòng nhập ít nhất 1 biển số xe (mỗi dòng 1 biển số hoặc cách nhau dấu phẩy).',
      adminBulkAddedMsg: 'Đã nạp {count} biển số mới vào danh sách xổ xuống',
      adminBulkSkippedSuffix: ' (bỏ qua {count} biển trùng/không hợp lệ)',
      adminBulkNoneAddedMsg: 'Không có biển số mới nào được thêm ({count} biển số đã tồn tại hoặc chưa hợp lệ).',
      fieldDate: 'Ngày bảo dưỡng *',
      fieldPlateLabel: 'Biển số xe * ({count} xe đã nạp)',
      fieldPlatePlaceholder: 'Bấm để xổ danh sách hoặc gõ biển số...',
      fieldOdometer: 'Số km hiện tại *',
      fieldIntervalKm: 'Chu kỳ km / lần',
      fieldServiceType: 'Loại bảo dưỡng *',
      fieldGarage: 'Gara *',
      fieldGaragePlaceholder: 'Chọn hoặc nhập tên gara',
      fieldDriver: 'Tên tài xế *',
      fieldDriverPlaceholder: 'Họ và tên tài xế',
      regDuePrefix: 'Hạn ĐK:',
      notEntered: 'Chưa nhập',
      nextDueKmPrefix: 'Mốc km bảo dưỡng tiếp theo:',
      recentLabel: 'Gần nhất:',
      sameDayTitle: 'Đã có phiếu bảo dưỡng cho xe {plate} vào ngày {date}!',
      sameDayDesc: 'Xưởng: {garage} · Loại: {type}. Có thể gộp hạng mục vào phiếu cũ để tránh trùng phiếu.',
      sameDayMergeBtn: 'Gộp vào phiếu cũ',
      lowerKmWarn: 'Số km nhập vào ({curr} km) nhỏ hơn lần trước ({prior} km).',
      lowerKmConfirm: 'Xác nhận vẫn lưu số km này',
      itemsSectionTitle: 'Danh sách hạng mục bảo dưỡng ({count})',
      itemsSectionDesc: 'Nhập Tên hạng mục, Hành động, SL và Số PO gắn theo từng hạng mục',
      addItemBtn: 'Thêm hạng mục',
      itemRowPrefix: 'Hạng mục #',
      copyPrevPo: 'Chép PO dòng trên ({po})',
      removeRowAria: 'Xóa dòng hạng mục',
      colItemName: 'Tên hạng mục *',
      colItemPlaceholder: 'VD: Thay má phanh trước, thay nhớt động cơ...',
      colAction: 'Hành động *',
      colQty: 'SL *',
      colPo: 'Số PO (hạng mục) *',
      totalAmountLabel: 'Thành tiền tổng của cả phiếu bảo dưỡng (VNĐ) *',
      totalAmountDesc: 'Nhập tổng giá trị thanh toán của cả phiếu bảo dưỡng — hệ thống tự phân bổ chính xác theo PO & hạng mục',
      noteLabel: 'Ghi chú phiếu (tùy chọn)',
      notePlaceholder: 'Ghi chú tình trạng xe, bảo hành hoặc lưu ý cho lần bảo dưỡng kế tiếp...',
      footerTotalLabel: 'Tổng phiếu:',
      cancel: 'Hủy',
      saveEditBtn: 'Lưu thay đổi',
      saveCreateBtn: 'Lưu phiếu bảo dưỡng',
      errDateRequired: 'Vui lòng chọn ngày bảo dưỡng.',
      errVehicleRequired: 'Vui lòng chọn biển số xe từ danh sách (hoặc bấm "+ Tạo nhanh xe mới" / "Admin: Nạp biển số").',
      errOdometerRequired: 'Vui lòng nhập Số km hiện tại.',
      errGarageRequired: 'Vui lòng nhập hoặc chọn tên Gara.',
      errDriverRequired: 'Vui lòng nhập Tên tài xế.',
      errLowerKmConfirm: 'Số km ({curr} km) nhỏ hơn lần bảo dưỡng trước ({prior} km). Hãy kiểm tra lại hoặc tích xác nhận giữ nguyên số km này.',
      errItemRequired: 'Cần nhập ít nhất 1 tên hạng mục bảo dưỡng.',
      errItemRowNameRequired: 'Vui lòng nhập Tên hạng mục cho Hạng mục #{index}.',
      errItemRowQtyRequired: 'Vui lòng nhập Số lượng (> 0) cho Hạng mục #{index}.',
      errItemRowPoRequired: 'Vui lòng nhập Số PO cho Hạng mục #{index}.',
      errTotalRequired: 'Vui lòng nhập Thành tiền tổng của cả phiếu bảo dưỡng (> 0 đ).',
      errMergeNeedItem: 'Hãy nhập ít nhất 1 tên hạng mục trước khi gộp vào phiếu cũ.',
      unspecifiedGarage: 'Chưa xác định',
    },
    excelModal: {
      title: 'Nhập dữ liệu bảo dưỡng từ Excel / CSV',
      subtitle: 'Hỗ trợ UPSERT thông minh: tự ghép phiếu theo Biển số + Ngày + Gara và tự tạo xe mới nếu chưa có',
      closeAria: 'Đóng hộp thoại nhập Excel',
      downloadTemplate: 'Tải file mẫu Excel (.xlsx)',
      uploadPrompt: 'Chọn hoặc kéo thả tệp Excel (.xlsx, .xls, .csv)',
      uploadHint: 'Cột chuẩn: Ngày | Biển số | Loại xe | Hạng mục | Hành động | SL | Đơn giá | Thành tiền | Số PO | Gara | Tài xế | Số km',
      parsing: 'Đang đọc và kiểm tra dữ liệu từ tệp...',
      selectedFile: 'Tệp đã chọn:',
      validRows: 'dòng hợp lệ',
      errorRows: 'dòng lỗi',
      readyMsg: 'Sẵn sàng nhập {orders} phiếu ({items} hạng mục) vào hệ thống',
      errorRowPrefix: 'Dòng',
      moreErrorsSuffix: '... và {count} lỗi khác',
      previewTitle: 'Xem trước dữ liệu hợp lệ ({count} dòng đầu)',
      colRow: 'Dòng',
      colDate: 'Ngày',
      colPlate: 'Biển số',
      colItem: 'Hạng mục',
      colAction: 'Hành động',
      colPo: 'Số PO',
      colAmount: 'Thành tiền',
      cancel: 'Hủy',
      confirmImportBtn: 'Xác nhận nhập ({orders} phiếu)',
      successToast: 'Đã nhập thành công {orders} phiếu ({items} hạng mục) từ Excel!',
    },
    plateInput: {
      createQuickTitle: 'Tạo nhanh hồ sơ xe mới',
      quickPlate: 'Biển số *',
      quickType: 'Loại xe',
      quickBrand: 'Dòng xe',
      quickDriver: 'Tài xế',
      quickDept: 'Đơn vị / Bộ phận',
      quickRegDue: 'Hạn đăng kiểm',
      quickKm: 'Số km hiện tại',
      quickCancel: 'Đóng',
      quickSubmit: 'Lưu & Chọn xe này',
      noVehicleMatch: 'Không tìm thấy xe nào khớp',
      quickCreateTrigger: 'Tạo nhanh xe "{plate}"',
      preloadedDropdownHint: 'Chọn xe từ danh sách đã nạp ({count})',
    },
    deptField: {
      customModeOption: '+ Nhập tên bộ phận mới...',
      customPlaceholder: 'Nhập tên đơn vị / bộ phận...',
      backToList: 'Chọn lại từ danh sách',
    },
    toasts: {
      orderUpdated: 'Đã cập nhật phiếu bảo dưỡng xe {plate}',
      orderCreated: 'Đã lưu phiếu bảo dưỡng mới cho xe {plate}',
      orderMerged: 'Đã gộp {count} hạng mục vào phiếu ngày {date}',
      orderDeleted: 'Đã xóa phiếu bảo dưỡng',
      vehicleUpdated: 'Đã cập nhật hồ sơ xe {plate}',
      vehicleCreated: 'Đã thêm xe {plate} vào đội xe',
      vehicleDeleted: 'Đã xóa xe {plate} khỏi đội xe',
      bulkPlatesAdded: 'Đã nạp {count} biển số xe mới vào hệ thống',
      resetDemoDone: 'Đã khôi phục dữ liệu mặc định',
      demoEnabled: 'Đã bật Chế độ Dữ liệu mẫu — Toàn bộ biểu đồ & bảng hiển thị dữ liệu trình chiếu.',
      demoDisabled: 'Đã quay về 100% Dữ liệu thật từ hệ thống.',
      excelExported: 'Đã xuất báo cáo Excel cho kỳ {period}',
      poExcelExported: 'Đã xuất bảng theo dõi PO ra Excel',
      templateDownloaded: 'Đã tải tệp mẫu Excel nhập bảo dưỡng',
      loggedOut: 'Đã đăng xuất khỏi tài khoản hiện tại.',
      needOrderPermission: 'Vui lòng sử dụng tài khoản Admin để thêm/chỉnh sửa phiếu bảo dưỡng.',
    },
    print: {
      reportTitle: 'BÁO CÁO BẢO DƯỠNG ĐỘI XE — THAI VIET CORPORATION',
      periodPrefix: 'Kỳ báo cáo:',
      printedAtPrefix: 'Ngày in:',
      totalOrdersLabel: 'Tổng số phiếu:',
      totalCostLabel: 'Tổng chi phí:',
    },
  },

  th: {
    appName: 'THAI VIET CORPORATION',
    appSubtitle: 'ระบบบริหารจัดการการบำรุงรักษากองรถ',
    htmlTitle: 'THAI VIET CORPORATION — รายงานการบำรุงรักษายานพาหนะประจำเดือน',
    nav: {
      overview: 'ภาพรวม',
      overviewDesc: 'แดชบอร์ดบริหารกองรถ',
      orders: 'ข้อมูลการบำรุงรักษา',
      ordersDesc: 'สถานะประจำเดือนและประวัติการซ่อมบำรุงรายคัน',
      registration: 'ตรวจสภาพรถ',
      registrationDesc: 'ศูนย์แจ้งเตือนเร่งด่วนและกำหนดการตรวจสภาพรถ',
      fuel: 'อัตราสิ้นเปลือง',
      fuelDesc: 'กรอกเลขไมล์ ปริมาณน้ำมัน และค่าน้ำมันรายคัน',
      vehicles: 'กองรถและทะเบียน',
      vehiclesDesc: 'ติดตามรถ ตรวจสภาพ และรอบซ่อม',
      po: 'ติดตาม PO',
      poDesc: 'ตรวจสอบเลขที่ใบสั่งซื้อรายรายการ',
      settings: 'ตั้งค่าและบันทึกประวัติ',
      settingsDesc: 'สำรองข้อมูล Excel และประวัติการใช้งาน',
      mobileOverview: 'ภาพรวม',
      mobileOrders: 'บำรุงรักษา',
      mobileRegistration: 'ตรวจสภาพ',
      mobileFuel: 'น้ำมัน',
      mobileVehicles: 'กองรถ',
      mobilePo: 'PO',
      mobileSettings: 'ตั้งค่า',
      menuSection: 'เมนูบริหารจัดการ',
    },
    langSwitcher: {
      ariaLabel: 'เลือกภาษา เวียดนาม หรือ ไทย',
      viLabel: 'Tiếng Việt',
      thLabel: 'ภาษาไทย',
      viShort: 'VN',
      thShort: 'TH',
      switchToVi: 'เปลี่ยนเป็นภาษาเวียดนาม (Tiếng Việt)',
      switchToTh: 'เปลี่ยนเป็นภาษาไทย',
    },
    login: {
      pullHintOn: '↓ ดึงสายเพื่อปิดไฟ',
      pullHintOff: '↓ ดึงสายเพื่อเปิดไฟ',
      pullCordAria: 'ดึงสายเพื่อเปิดหรือปิดไฟ',
      subtitle: 'ระบบบริหารจัดการกองรถ · กรุณายืนยันตัวตน',
      adminAccountLabel: 'บัญชีผู้ดูแลระบบ (ADMIN)',
      adminPlaceholder: 'กรอกชื่อบัญชีผู้ดูแลระบบ...',
      passwordLabel: 'รหัสผ่าน',
      togglePasswordTitle: 'แสดง/ซ่อนรหัสผ่าน',
      signingIn: 'กำลังตรวจสอบสิทธิ์...',
      signIn: 'เข้าสู่ระบบ',
      invalidCreds: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง!',
      networkError: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง',
      successTitle: 'ยืนยันตัวตนสำเร็จ',
      successSub: 'กำลังเข้าสู่ระบบบริหารจัดการกองรถ...',
    },
    header: {
      demoActiveBadge: 'กำลังดูข้อมูลตัวอย่าง',
      quickSearchShort: 'ค้นหา',
      quickSearchFull: 'ค้นหาด่วน (Ctrl+K)',
      quickSearchTitle: 'ค้นหาด่วน (Ctrl+K)',
      customizeDisplay: 'ปรับแต่งการแสดงผล',
      demoToggleLabel: 'ข้อมูลตัวอย่าง',
      demoOnTitle: 'ปิดโหมดข้อมูลตัวอย่างเพื่อกลับสู่ข้อมูลจริง',
      demoOffTitle: 'เปิดโหมดข้อมูลตัวอย่างเพื่อดูกราฟและรายงานแบบเต็ม',
      demoBtnShort: 'ตัวอย่าง',
      demoBtnFull: 'ข้อมูลตัวอย่าง',
      importExcel: 'นำเข้า Excel',
      importBtnShort: 'นำเข้า',
      exportPdf: 'ส่งออก PDF',
      addOrder: 'เพิ่มใบแจ้งซ่อมใหม่',
      addOrderShort: 'เพิ่มใบซ่อม',
      logout: 'ออกจากระบบ',
      logoutTitle: 'ออกจากระบบ',
      adminRole: 'ผู้ดูแลระบบ (Admin)',
      syncing: 'กำลังบันทึก...',
      realtimeOk: 'ซิงค์ข้อมูลเรียลไทม์',
      cloudTitle: 'ซิงค์คลาวด์เรียลไทม์',
      cloudSub: 'ทุกอุปกรณ์อัปเดตข้อมูลตรงกันทันที',
      cloudConnected: 'เชื่อมต่อคลาวด์แล้ว',
      cloudSubDesc: 'อัปเดตข้อมูลแบบเรียลไทม์',
      dataLoading: 'กำลังโหลดข้อมูลกองรถจากคลาวด์...',
    },
    banners: {
      demoModeActiveTitle: 'กำลังเปิดโหมดข้อมูลตัวอย่าง (Demo Mode)',
      demoModeActiveDesc:
        'กราฟและตารางด้านล่างกำลังแสดงข้อมูลจำลองสำหรับการตรวจสอบหรือนำเสนอ ข้อมูลจริงทั้งหมดของระบบยังคงปลอดภัยครบถ้วน',
      exitDemoMode: 'ปิดข้อมูลตัวอย่าง (กลับสู่ข้อมูลจริง)',
      emptyPeriodTitle: 'ช่วงเวลา {period} ยังไม่มีรายการค่าใช้จ่ายซ่อมบำรุง',
      emptyPeriodDesc:
        'เดือนที่เลือกยังไม่มีใบแจ้งซ่อมใหม่ สามารถสลับไปดูข้อมูลรายไตรมาส หรือเปิดโหมดข้อมูลตัวอย่างเพื่อดูภาพรวมกราฟได้ทันที',
      viewThisQuarter: 'ดูข้อมูลไตรมาสนี้',
      enableDemoData: 'เปิดข้อมูลตัวอย่าง',
      createFirstOrder: 'สร้างใบแจ้งซ่อมแรก',
    },
    filters: {
      timeRange: 'ช่วงเวลา:',
      presetMonth: 'รายเดือน',
      presetQuarter: 'ไตรมาสนี้',
      presetYear: 'ปีนี้',
      presetCustom: 'กำหนดเอง',
      selectMonthLabel: 'เลือกเดือน:',
      all: 'ทั้งหมด',
      allPlural: 'ทั้งหมด',
      plateLabel: 'ทะเบียนรถ',
      typeLabel: 'ประเภทรถ',
      deptLabel: 'หน่วยงาน / แผนก',
      garageLabel: 'อู่ซ่อมรถ / ศูนย์บริการ',
      categoryLabel: 'หมวดหมู่งานซ่อม',
      serviceTypeLabel: 'ประเภทการซ่อมบำรุง',
      actionLabel: 'การดำเนินการ',
      poLabel: 'เลขที่ใบสั่งซื้อ (PO)',
      missingPoOption: 'ยังไม่มีเลขที่ PO',
      activeFilterPrefix: 'กำลังกรอง:',
      clearAll: 'ล้างตัวกรอง',
      expandFilter: 'ตัวกรองละเอียด',
      collapseFilter: 'ย่อตัวกรอง',
      selectedFiltersCount: 'รายการที่เลือก',
      quickSearchPlaceholder: 'ค้นหาด่วน: ทะเบียนรถ, รายการซ่อม, เลขที่ PO, อู่ซ่อม, คนขับ...',
      clearSearchAria: 'ล้างคำค้นหา',
      dateFrom: 'ตั้งแต่วันที่',
      dateTo: 'ถึงวันที่',
      showingCount: 'กำลังแสดง',
    },
    kpi: {
      totalCostLabel: 'ค่าใช้จ่ายรวมช่วงเวลาที่เลือก',
      totalCostTitle: 'ค่าใช้จ่ายซ่อมบำรุงรวมตามช่วงเวลา',
      vsPrevLabel: 'เทียบกับ',
      firstRecordHint: 'ช่วงเวลาแรกที่มีการบันทึกค่าใช้จ่ายซ่อมบำรุง',
      fleetProgressLabel: 'ความคืบหน้าการบำรุงรักษา',
      fleetProgressTitle: 'ความคืบหน้าการบำรุงรักษากองรถ',
      vehiclesWord: 'คัน',
      servicedPctSuffix: 'ของกองรถเข้าบำรุงรักษาแล้ว',
      allServicedDone: 'บำรุงรักษาครบทั้งกองรถแล้ว',
      unservicedRemainingSuffix: 'คันยังไม่ได้ซ่อมบำรุง',
      ordersPoLabel: 'จำนวนใบแจ้งซ่อมและ PO',
      ordersPoTitle: 'จำนวนใบแจ้งซ่อมและใบสั่งซื้อ (PO)',
      ordersUnit: 'ใบ',
      poTrackingSuffix: 'เลขที่ PO ที่กำลังติดตาม',
      missingPoSuffix: 'รายการขาดเลข PO',
      itemsWord: 'รายการย่อย',
      regStatusLabel: 'ตรวจสภาพรถและแจ้งเตือน',
      regStatusTitle: 'สถานะการตรวจสภาพรถและแจ้งเตือน',
      urgentActionNeeded: 'ต้องดำเนินการตรวจสภาพรถเร่งด่วน',
      allFleetSafe: 'รถทุกคันอยู่ในเกณฑ์ปลอดภัย',
      expiredShort: 'เกินกำหนด',
      expiringSoonShort: 'ใกล้ครบกำหนด',
      safeShort: 'คันปลอดภัย (>30 วัน)',
    },
    comparison: {
      serviced: 'บำรุงรักษาแล้ว',
      unserviced: 'ยังไม่ดำเนินการ',
      all: 'ทั้งหมด',
      vehiclesUnit: 'คัน',
      subtitleFleet: 'กองรถทั้งหมด',
      filterAll: 'ทั้งหมด',
      filterServiced: 'ทำแล้ว',
      filterUnserviced: 'ยังไม่ทำ',
      addNewVehicle: 'เพิ่มรถใหม่',
      noFilterMatch: 'ไม่พบรถที่ตรงกับสถานะหรือตัวกรองปัจจุบัน',
      regPrefix: 'ตรวจสภาพ:',
      regNotEntered: 'ยังไม่ระบุ',
      regExpiredPrefix: 'เกินกำหนด',
      regExpiredSuffix: 'วัน',
      regDaysLeftPrefix: 'เหลืออีก',
      regDaysLeftSuffix: 'วัน',
      driverPrefix: 'พนักงานขับรถ:',
      currentKmLabel: 'เลขไมล์ปัจจุบัน',
      cycleLabel: 'รอบบำรุงรักษา',
      cycleUnit: 'กม./ครั้ง',
      notUpdated: 'ยังไม่ระบุ',
      overduePrefix: 'เกินกำหนด',
      upcomingPrefix: 'ใกล้ถึงรอบ:',
      daysLeftShort: 'เหลือ',
      ordersCountSuffix: 'ใบ',
      lastServicePrefix: 'ล่าสุด:',
      noOrdersInPeriod: 'ยังไม่มีใบแจ้งซ่อมในช่วงนี้',
      totalCostInPrefix: 'ค่าใช้จ่ายรวมใน',
      compareVsPrev: 'เทียบช่วงก่อน:',
    },
    fuel: {
      title: 'อัตราสิ้นเปลืองน้ำมันเชื้อเพลิงและระยะทางวิ่ง (กม.)',
      subtitle: 'บันทึกเลขไมล์เริ่มต้น (B) – สิ้นสุด (C) ปริมาณน้ำมันที่เติม (A) และค่าใช้จ่ายน้ำมันรวมรายคัน',
      formulaShort: 'สูตร: A / (C - B) × 100',
      avgNormLabel: 'อัตราสิ้นเปลืองเฉลี่ยของกองรถ',
      noData: 'ยังไม่มีข้อมูล',
      comparePrevMonth: 'เทียบกับเดือนก่อนหน้า',
      totalFuelCostLabel: 'ค่าใช้จ่ายน้ำมันเชื้อเพลิงรวม',
      totalFuelDistance: 'รวมทั้งหมด',
      recordedVehiclesLabel: 'จำนวนรถที่บันทึกข้อมูลแล้ว',
      vehiclesUnit: 'คัน',
      litersUnit: 'ลิตร',
      entryHeading: 'กรอกเลขไมล์เริ่มต้น – สิ้นสุด ปริมาณน้ำมัน และค่าใช้จ่ายรายคัน',
      entryHelp: 'พิมพ์ตัวเลขจริงของรถแต่ละคัน แล้วกดบันทึกทีละคันหรือบันทึกทั้งหมด',
      saveAllBtn: 'บันทึกทั้งหมด',
      colPlateDriver: 'ทะเบียนรถ & พนักงานขับรถ',
      colStartKm: 'เลขไมล์เริ่มต้น (B)',
      colEndKm: 'เลขไมล์สิ้นสุด (C)',
      colDistance: 'ระยะทางวิ่ง',
      colLiters: 'น้ำมันที่เติม A (ลิตร)',
      colFuelCost: 'ค่าน้ำมันรวม (ดอง)',
      colNorm: 'อัตราสิ้นเปลือง',
      colPrevNorm: 'เดือนก่อน',
      colComparePrev: 'เทียบเดือนก่อนหน้า',
      colSave: 'บันทึก',
      notEnoughData: 'ข้อมูลไม่เพียงพอ',
      saveBtn: 'บันทึก',
      savedBtn: 'บันทึกแล้ว',
      trendUp: 'เพิ่มขึ้น',
      trendDown: 'ลดลง',
      trendFlat: 'คงที่',
      trendNone: 'ข้อมูลไม่เพียงพอ',
      chartNormTitle: 'กราฟอัตราสิ้นเปลืองน้ำมันรายคัน',
      chartNormSub: 'เปรียบเทียบอัตราสิ้นเปลืองเดือนที่เลือกกับเดือนก่อนหน้า (หน่วย: ลิตร / 100 กม.)',
      chartCostTitle: 'ค่าใช้จ่ายน้ำมันเชื้อเพลิงรายคันประจำเดือน',
      chartCostSub: 'ยอดค่าใช้จ่ายน้ำมันจริงแยกตามทะเบียนรถ (หน่วย: ดอง)',
      prevMonthShort: 'เดือนก่อนหน้า',
      currentMonthLabel: 'เดือนนี้',
      fuelCostBarLabel: 'ค่าใช้จ่ายน้ำมัน',
      noNormDataChart: 'ยังไม่มีข้อมูลอัตราสิ้นเปลืองที่สมบูรณ์ (ต้องมีเลขไมล์สิ้นสุด C > เริ่มต้น B และปริมาณน้ำมัน A > 0)',
      noCostDataChart: 'ยังไม่มีข้อมูลค่าใช้จ่ายน้ำมันในเดือนที่เลือก',
      legendTitle: 'คำอธิบายสูตรคำนวณอัตราสิ้นเปลือง:',
      legendA: 'A: ปริมาณน้ำมันเชื้อเพลิงที่เติม (หน่วยเป็นลิตร)',
      legendB: 'B: เลขไมล์เริ่มต้น',
      legendC: 'C: เลขไมล์สิ้นสุด (ต้องมากกว่า B)',
      legend100: '100: เกณฑ์มาตรฐานต่อระยะทาง 100 กม. (แสดงทศนิยม 1 ตำแหน่ง เช่น 7.0 ลิตร/100 กม.)',
      exampleText: 'ตัวอย่างมาตรฐาน: A = 35 ลิตร, B = 3,000 กม., C = 3,500 กม. → (35 / (3500 - 3000)) × 100 = 7.0 ลิตร/100 กม.',
      toastInvalidKm: 'รถ {plate}: เลขไมล์สิ้นสุด (C) ต้องมากกว่าเลขไมล์เริ่มต้น (B)',
      toastSavedOne: 'บันทึกอัตราสิ้นเปลืองเดือน {month} สำหรับรถ {plate} เรียบร้อยแล้ว',
      toastSavedAll: 'บันทึกข้อมูลน้ำมันเชื้อเพลิงเดือน {month} จำนวน {count} คันเรียบร้อยแล้ว',
    },
    alerts: {
      title: 'ศูนย์แจ้งเตือนเร่งด่วน',
      subtitle: 'รายการรถที่เกินกำหนดหรือใกล้ครบกำหนดตรวจสภาพรถ (≤ 30 วัน) ที่ต้องดำเนินการทันที',
      expiredShort: 'เกินกำหนด',
      expiringSoonShort: 'ใกล้ครบกำหนด',
      emptyTitle: 'ไม่มีรถที่เกินกำหนดหรือใกล้ครบกำหนดตรวจสภาพรถ',
      emptyDesc: 'ยานพาหนะทุกคันยังมีอายุการตรวจสภาพรถอยู่ในเกณฑ์ปลอดภัย (> 30 วัน)',
      badgeExpired: 'เกินกำหนดตรวจสภาพรถแล้ว',
      badgeSoon: 'ใกล้ครบกำหนดตรวจสภาพรถ',
    },
    charts: {
      collapseNoDataTitle: 'ยังไม่มีข้อมูลเกิดขึ้น',
      collapseDailySub: 'ย่อกราฟแนวโน้มอัตโนมัติเพื่อให้หน้าจอดูสะอาดตาเมื่อยังไม่มีรายการ',
      collapseDonutSub: 'ยังไม่มีค่าใช้จ่ายตามหมวดหมู่งานซ่อมในช่วงเวลาที่เลือก',
      collapseMonthlySub: 'ยังไม่มีค่าใช้จ่ายเกิดขึ้นในช่วง 6 เดือนล่าสุด',
      collapseTopVehSub: 'ยังไม่มีรถที่มีค่าใช้จ่ายซ่อมบำรุงในช่วงเวลานี้',
      createOrderNow: 'สร้างใบแจ้งซ่อมทันที',
      dailyTitle: 'ค่าใช้จ่ายซ่อมบำรุงรายวัน',
      dailySub: 'เส้นทึบสีน้ำเงิน: ช่วงปัจจุบัน · เส้นประ: ช่วงก่อนหน้า',
      cumMode: 'ยอดสะสม',
      dayMode: 'รายวัน',
      tooltipDayPrefix: 'วันที่',
      currentLegend: 'ช่วงที่เลือก',
      prevLegend: 'ช่วงก่อนหน้า',
      donutTitle: 'สัดส่วนค่าใช้จ่ายตามหมวดหมู่',
      donutSub: 'คลิกที่ส่วนของกราฟเพื่อกรองตารางใบแจ้งซ่อมด้านล่างทันที',
      totalPeriodLabel: 'รวมช่วงนี้',
      monthlyTitle: 'ค่าใช้จ่ายย้อนหลัง 6 เดือน',
      monthlySub: 'คลิกที่แท่งกราฟเดือนเพื่อสลับตัวกรองเวลาได้ทันที',
      costBarLegend: 'ค่าใช้จ่าย',
      topVehTitle: 'ค่าใช้จ่ายรายคันในช่วงเวลา',
      topVehSub: 'จัดอันดับรถที่มีค่าใช้จ่ายซ่อมบำรุงสูงสุด (คลิกเพื่อกรองร่วมกัน)',
      topVehHint: 'เทียบช่วงก่อน',
      ordersUnit: 'ใบ',
      poTitle: 'ติดตามใบสั่งซื้อ (PO) ที่เกิดขึ้น',
      poSub: 'สรุปยอดตามเลขที่ PO จากรายการย่อยในใบแจ้งซ่อมบำรุง',
      poItemsWord: 'รายการ',
      poOrdersWord: 'ใบซ่อม',
      poVehiclesWord: 'คัน',
      poMissingTag: 'ต้องระบุเลขที่ PO เพิ่มเติม',
      recurringTitle: 'รายการซ่อมบำรุงที่พบบ่อยที่สุด',
      recurringSub: 'ความถี่ที่เกิดขึ้นซ้ำมากที่สุดในช่วงที่เลือก',
      recurringTimesSuffix: 'ครั้ง',
      actionMixTitle: 'สัดส่วนงานซ่อมแซม vs เปลี่ยนอะไหล่',
      actionMixSub: 'แยกประเภทการดำเนินการตามแต่ละหมวดหมู่งานซ่อม',
      repairWord: 'ซ่อมแซม',
      replaceWord: 'เปลี่ยนอะไหล่',
      collapseBtn: 'ย่อกราฟ',
      expandBtn: 'ขยายดูกราฟทั้งหมด',
    },
    ordersTable: {
      title: 'รายละเอียดใบแจ้งซ่อมบำรุง',
      summaryStats: 'ใบ · {items} รายการย่อย · รวม {total}',
      showingAllVehicles: 'กำลังแสดงรถทั้งหมด {count} คันในช่วงเวลานี้',
      crossFilteringBy: 'กำลังกรองร่วมตาม',
      plateLabel: 'ทะเบียนรถ',
      categoryLabel: 'หมวดหมู่',
      actionLabel: 'การดำเนินการ',
      poLabel: 'PO',
      clearCrossFilter: 'ล้างการกรอง',
      emptyFiltered: 'ไม่พบใบแจ้งซ่อมบำรุงที่ตรงกับตัวกรองปัจจุบัน',
      emptyCreateBtn: 'สร้างใบแจ้งซ่อมใหม่',
      colDate: 'วันที่',
      colPlate: 'ทะเบียนและประเภทรถ',
      colOdo: 'เลขไมล์และรอบบำรุงรักษา',
      colGarageDriver: 'อู่ซ่อม & คนขับ',
      colItems: 'รายการซ่อมและการดำเนินการ',
      colPo: 'เลขที่ PO',
      colTotal: 'ยอดรวม',
      colManage: 'จัดการ',
      missingPoBadge: 'ขาด PO',
      noItemsRecorded: 'ยังไม่มีรายการย่อย',
      itemsCountBadge: 'รายการ',
      viewDetailTitle: 'ดูรายละเอียดใบซ่อม',
      editTitle: 'แก้ไขใบซ่อม',
      deleteTitle: 'ลบใบซ่อม',
      detailHeading: 'รายละเอียดใบแจ้งซ่อมบำรุง',
      detailCreatedAt: 'วันที่สร้าง:',
      closeAria: 'ปิดรายละเอียดใบซ่อม',
      colItemName: 'ชื่อรายการ',
      colCategory: 'หมวดหมู่',
      colAction: 'การดำเนินการ',
      colQty: 'จำนวน',
      colUnitPrice: 'ราคาต่อหน่วย',
      colAmount: 'จำนวนเงิน',
      totalOrderFooter: 'ยอดรวมทั้งใบแจ้งซ่อม:',
      notePrefix: 'หมายเหตุ:',
      closeBtn: 'ปิด',
      editOrderBtn: 'แก้ไขใบแจ้งซ่อมนี้',
      confirmDeleteMsg: 'ยืนยันลบใบนี้?',
      confirmDeleteYes: 'ลบ',
      confirmDeleteNo: 'ยกเลิก',
      colActionLabel: 'จัดการ',
    },
    displayCustomize: {
      btnLabel: 'ปรับแต่งการแสดงผล',
      title: 'ปรับแต่งการแสดงผลแดชบอร์ด',
      subtitle: 'เลือกแสดงหรือซ่อนแต่ละส่วนของรายงานตามความต้องการของคุณ',
      showAll: 'แสดงทั้งหมด',
      hideAll: 'ซ่อนบางส่วน',
      resetDefault: 'ค่าเริ่มต้น',
      blocks: {
        kpi_summary: { label: 'การ์ดสรุป KPI ภาพรวม', desc: 'ตัวชี้วัดค่าใช้จ่าย ความคืบหน้า ใบซ่อม/PO และตรวจสภาพรถ' },
        fuel_overview: { label: 'อัตราสิ้นเปลืองน้ำมันและรถพุ่งสูงผิดปกติ', desc: 'KPI ค่าน้ำมัน รายการรถสิ้นเปลืองผิดปกติ และกราฟเปรียบเทียบ' },
        charts: { label: 'ระบบกราฟวิเคราะห์ข้อมูล', desc: 'กราฟรายวัน 6 เดือน หมวดหมู่ รายคัน และติดตาม PO' },
        orders_table: { label: 'ตารางรายละเอียดใบแจ้งซ่อม', desc: 'รายการใบแจ้งซ่อมและรายการย่อยทั้งหมด' },
      },
    },
    drawer: {
      headerLabel: 'ข้อมูลย่อประจำรถ',
      editVehicleTitle: 'แก้ไขข้อมูลทะเบียนรถ',
      closeAria: 'ปิดแถบด้านข้าง',
      driverLabel: 'พนักงานขับรถผู้รับผิดชอบ',
      regDueLabel: 'วันครบกำหนดตรวจสภาพรถ',
      notEntered: 'ยังไม่ระบุ',
      regExpired: 'เกินกำหนด {days} วัน',
      regUrgent: 'เหลือ {days} วัน (ใกล้ครบกำหนด)',
      regSafe: 'เหลืออีก {days} วัน',
      odoLabel: 'เลขไมล์ปัจจุบัน',
      cycleLabel: 'รอบการบำรุงรักษา',
      cycleUnit: 'กม. / ครั้ง',
      nextDuePrefix: 'ครบกำหนดรอบถัดไป:',
      overdueKmShort: 'เกิน {km} กม.',
      upcomingKmShort: 'เหลือ {km} กม.',
      periodStatsTitle: 'ยอดสรุปในช่วง {period}',
      totalSpendLabel: 'ค่าใช้จ่ายรวมช่วงเวลาที่เลือก',
      ordersCountLabel: 'จำนวนใบแจ้งซ่อม',
      historyTitle: 'ประวัติการบำรุงรักษาล่าสุด',
      noHistory: 'รถคันนี้ยังไม่มีประวัติการบำรุงรักษาในระบบ',
      missingPoText: 'ขาด PO',
      filterTableBtn: 'กรองตารางตามรถคันนี้',
      createOrderBtn: 'สร้างใบแจ้งซ่อมสำหรับรถคันนี้',
    },
    searchModal: {
      placeholder: 'ค้นหาทะเบียนรถ, คนขับ, อู่ซ่อม, รายการซ่อม, เลขที่ PO...',
      clearAria: 'ล้างคำค้นหา',
      closeAria: 'ปิดหน้าต่างค้นหา',
      hintPrefix: 'คำแนะนำ: พิมพ์ทะเบียนรถ (เช่น 93LD), รหัส PO, ชื่อคนขับ หรือชื่องานซ่อม...',
      emptyPrompt: 'พิมพ์คำค้นหาเพื่อค้นหาอย่างรวดเร็วทั้งกองรถ ใบแจ้งซ่อม และรหัส PO',
      noResults: 'ไม่พบผลลัพธ์ที่ตรงกับ "{q}"',
      vehiclesSection: 'ยานพาหนะ ({count})',
      ordersSection: 'ใบแจ้งซ่อมบำรุง ({count})',
      poSection: 'เลขที่ PO ({count})',
      itemsCountSuffix: 'รายการ',
      missingPoLabel: 'รายการที่ยังไม่มีเลขที่ PO',
      footerHint: 'กด Esc เพื่อปิด · คลิกที่รายการเพื่อกรองหรือเปิดดูข้อมูลทันที',
    },
    vehiclesView: {
      title: 'กองรถและทะเบียนประวัติยานพาหนะ',
      subtitle: 'จัดการรายชื่อรถ วันครบกำหนดตรวจสภาพ เลขไมล์ปัจจุบัน และรอบบำรุงรักษาตามระยะ',
      addBtn: 'เพิ่มรถใหม่',
      searchPlaceholder: 'ค้นหาทะเบียนรถ, พนักงานขับรถ, รุ่นรถ, แผนก...',
      allTypes: 'ประเภทรถทั้งหมด',
      allStatuses: 'สถานะทั้งหมด',
      kpiTotal: 'จำนวนรถทั้งหมดในกอง',
      kpiActive: 'พร้อมใช้งาน',
      kpiMaintenance: 'กำลังซ่อมบำรุง',
      kpiAlert: 'แจ้งเตือน ตรวจสภาพ / กม.',
      regOverdueBadge: 'เกินกำหนดตรวจสภาพ ({days} วัน)',
      regUrgentBadge: 'ใกล้ครบกำหนดตรวจสภาพ (เหลือ {days} วัน)',
      overdueKmBadge: 'เกินรอบ กม. (+{km} กม.)',
      upcomingKmBadge: 'ใกล้ครบกำหนด กม. (เหลือ {km} กม.)',
      editTooltip: 'แก้ไขข้อมูลรถ',
      deleteTooltip: 'ลบรถออกจากระบบ',
      driverLabel: 'พนักงานขับรถ:',
      deptLabel: 'หน่วยงาน:',
      currentKmLabel: 'เลขไมล์ปัจจุบัน:',
      cycleLabel: 'รอบบำรุงรักษา:',
      cycleUnit: 'กม./ครั้ง',
      regDueLabel: 'ครบกำหนดตรวจสภาพ:',
      notEntered: 'ยังไม่ระบุ',
      nextCycleKmLabel: 'รอบบำรุงรักษาถัดไป:',
      periodCostLabel: 'ค่าใช้จ่าย {period}:',
      ordersCountSuffix: 'ใบ',
      addOrderBtn: 'ออกใบแจ้งซ่อม',
      viewHistoryBtn: 'ดูประวัติ',
      confirmDeleteTitle: 'ยืนยันการลบรถออกจากกองรถ',
      confirmDeleteDesc: 'คุณแน่ใจหรือไม่ว่าต้องการลบรถ {plate} ({brand})?',
      confirmDeleteWarning: 'หมายเหตุ: ใบแจ้งซ่อมบำรุงทั้งหมดของรถคันนี้จะถูกลบออกด้วย',
      cancel: 'ยกเลิก',
      confirmDeleteBtn: 'ลบข้อมูลรถ',
      modalCreateTitle: 'เพิ่มรถใหม่เข้าสู่กองรถ',
      modalEditTitle: 'อัปเดตทะเบียนประวัติรถ {plate}',
      modalSubtitle: 'ข้อมูลรถจะซิงค์ทันทีกับตัวกรองและระบบแจ้งเตือนวันตรวจสภาพรถ',
      fieldPlate: 'ทะเบียนรถ *',
      fieldType: 'ประเภทรถ',
      fieldBrand: 'ยี่ห้อ / รุ่นรถ',
      fieldBrandPlaceholder: 'เช่น Toyota Innova, Ford Ranger...',
      fieldStatus: 'สถานะรถ',
      fieldDriver: 'พนักงานขับรถผู้รับผิดชอบ',
      fieldDriverPlaceholder: 'ชื่อ-นามสกุล พนักงานขับรถ...',
      fieldDept: 'หน่วยงาน / แผนก',
      fieldRegDue: 'วันครบกำหนดตรวจสภาพรถ',
      fieldCurrentKm: 'เลขไมล์ปัจจุบัน',
      fieldIntervalKm: 'รอบการบำรุงรักษา (กม./ครั้ง)',
      saveNewBtn: 'บันทึกรถใหม่',
      saveEditBtn: 'บันทึกการแก้ไข',
      errPlateRequired: 'กรุณากรอกหมายเลขทะเบียนรถ',
      errPlateDuplicate: 'ทะเบียนรถ {plate} มีอยู่ในระบบแล้ว',
    },
    poView: {
      title: 'ติดตามใบสั่งซื้อ (PO) รายรายการ',
      subtitle: 'ตรวจสอบจำนวนรายการ มูลค่าจ่ายจริงตามแต่ละเลขที่ PO และตรวจพบรายการที่ยังขาดเลข PO',
      exportBtn: 'ส่งออก Excel PO',
      kpiCount: 'จำนวนเลขที่ PO ในช่วงนี้',
      kpiTotalValue: 'มูลค่ารวมที่มี PO',
      kpiMissingCount: 'รายการที่ขาดเลข PO',
      kpiMissingValue: 'มูลค่าที่ขาดเลข PO',
      missingAlertTitle: 'พบ {count} รายการย่อยที่ยังไม่ระบุเลขที่ PO ({amount})',
      missingAlertDesc: 'ควรอัปเดตเลขที่ใบสั่งซื้อให้ครบถ้วนเพื่อความถูกต้องในการตรวจสอบและปิดบัญชี',
      filterMissingBtn: 'กรองเฉพาะใบที่ขาด PO',
      searchPlaceholder: 'ค้นหารหัส PO, ทะเบียนรถ, ชื่อรายการซ่อม...',
      allCategories: 'หมวดหมู่งานซ่อมทั้งหมด',
      onlyMissingCheck: 'แสดงเฉพาะรายการขาด PO',
      colPo: 'เลขที่ PO',
      colOrders: 'จำนวนใบ',
      colVehicles: 'รถที่เกี่ยวข้อง',
      colItems: 'จำนวนรายการ',
      colTotal: 'มูลค่ารวม',
      colDetail: 'รายละเอียด',
      noPoBadge: 'ยังไม่มีเลข PO',
      emptyMsg: 'ไม่พบข้อมูล PO ที่ตรงกับเงื่อนไขในช่วงเวลานี้',
      itemsListTitle: 'รายการย่อยภายใต้',
      viewOrderDetailBtn: 'เปิดดูใบซ่อม',
    },
    settingsView: {
      title: 'ตั้งค่าและบันทึกประวัติระบบ',
      subtitle: 'จัดการการซิงค์ข้อมูลคลาวด์ นำเข้า-ส่งออก Excel และตรวจสอบประวัติการแก้ไข',
      tabOverview: 'ภาพรวมและสำรองข้อมูล',
      tabAudit: 'บันทึกประวัติการแก้ไข',
      tabSystem: 'กู้คืนข้อมูลเริ่มต้น',
      cloudTitle: 'สถานะการซิงค์ข้อมูลคลาวด์เรียลไทม์',
      cloudDesc: 'ข้อมูลกองรถ ใบแจ้งซ่อม และอัตราสิ้นเปลืองน้ำมันถูกจัดเก็บอย่างปลอดภัยบนเซิร์ฟเวอร์และซิงค์อัตโนมัติแบบเรียลไทม์',
      cloudEngineLabel: 'แพลตฟอร์ม:',
      cloudTablesLabel: 'ตารางข้อมูล:',
      cloudRefreshBtn: 'โหลดข้อมูลใหม่จากคลาวด์',
      cloudStatsVehicles: 'จำนวนรถในกอง',
      cloudStatsOrders: 'ใบแจ้งซ่อมบำรุง',
      cloudStatsItems: 'รายการซ่อมย่อย',
      cloudStatsLogs: 'ประวัติล่าสุด',
      excelTitle: 'นำเข้า / ส่งออกข้อมูล Excel (UPSERT)',
      excelDesc: 'นำเข้าข้อมูลใบแจ้งซ่อมจำนวนมากจากไฟล์ Excel/CSV ตามเทมเพลตมาตรฐาน หรือส่งออกรายงานสรุป',
      excelImportBtn: 'นำเข้าจาก Excel / CSV',
      excelExportBtn: 'ส่งออกรายงาน Excel',
      auditTitle: 'บันทึกประวัติการทำงานในระบบ',
      auditDesc: 'บันทึกอัตโนมัติเมื่อมีการเพิ่ม แก้ไข ลบ และนำเข้าไฟล์ Excel',
      auditEmpty: 'ยังไม่มีประวัติการเปลี่ยนแปลงข้อมูลในระบบ',
      actionCreate: 'เพิ่มใหม่',
      actionUpdate: 'อัปเดต',
      actionDelete: 'ลบข้อมูล',
      actionImport: 'นำเข้า EXCEL',
      resetTitle: 'กู้คืนข้อมูลตัวอย่างเริ่มต้น',
      resetDesc: 'การดำเนินการนี้จะรีเซ็ตรายชื่อรถ ใบแจ้งซ่อม และประวัติทั้งหมดกลับสู่ข้อมูลเริ่มต้นของระบบ',
      resetWarning: 'ใช้เฉพาะเมื่อต้องการล้างข้อมูลทดสอบเท่านั้น',
      resetBtn: 'กู้คืนข้อมูลเริ่มต้น',
      resetConfirmTitle: 'ยืนยันการกู้คืนข้อมูลเริ่มต้น?',
      resetConfirmDesc: 'ข้อมูลปัจจุบันทั้งหมดจะถูกแทนที่ด้วยชุดข้อมูลเริ่มต้นของระบบ',
      resetConfirmYes: 'ยืนยันการกู้คืน',
      cancel: 'ยกเลิก',
    },
    orderModal: {
      titleEdit: 'แก้ไขใบแจ้งซ่อมบำรุง',
      titleCreate: 'เพิ่มใบแจ้งซ่อมบำรุงใหม่',
      subtitle: 'แบบฟอร์มขั้นตอนเดียวที่กระชับ · อัปเดตเลขไมล์ รอบบำรุงรักษา และการแจ้งเตือนกองรถอัตโนมัติ',
      adminLoadPlates: 'Admin: นำเข้าทะเบียนรถ',
      closeAria: 'ปิดแบบฟอร์ม',
      adminPanelTitle: 'พื้นที่ผู้ดูแลระบบสำหรับเพิ่มรายชื่อทะเบียนรถล่วงหน้า',
      adminPanelDesc:
        'วางรายการทะเบียนรถ (บรรทัดละ 1 ทะเบียน หรือคั่นด้วยเครื่องหมายจุลภาค) เพื่อแสดงในช่องเลือกทะเบียนรถทันที',
      adminBulkLabel: 'รายการทะเบียนรถที่ต้องการเพิ่ม',
      adminDefaultType: 'ประเภทรถเริ่มต้น',
      adminDefaultDept: 'แผนกเริ่มต้น',
      adminBulkSubmit: 'นำเข้ารายชื่อเข้าสู่ระบบ',
      adminPreloadedTitle: 'รายชื่อทะเบียนรถที่มีในระบบ ({count} คัน — คลิกเพื่อเลือกด่วน):',
      adminBulkEmptyErr: 'กรุณากรอกทะเบียนรถอย่างน้อย 1 คัน (บรรทัดละ 1 คัน หรือคั่นด้วยเครื่องหมายจุลภาค)',
      adminBulkAddedMsg: 'เพิ่มทะเบียนรถใหม่จำนวน {count} คันลงในรายการเรียบร้อยแล้ว',
      adminBulkSkippedSuffix: ' (ข้าม {count} ทะเบียนที่ซ้ำหรือไม่ถูกต้อง)',
      adminBulkNoneAddedMsg: 'ไม่มีทะเบียนใหม่ที่ถูกเพิ่ม ({count} ทะเบียนมีอยู่แล้วหรือไม่ถูกต้อง)',
      fieldDate: 'วันที่ซ่อมบำรุง *',
      fieldPlateLabel: 'ทะเบียนรถ * (โหลดแล้ว {count} คัน)',
      fieldPlatePlaceholder: 'คลิกเพื่อเลือกจากรายการ หรือพิมพ์ทะเบียนรถ...',
      fieldOdometer: 'เลขไมล์ปัจจุบัน *',
      fieldIntervalKm: 'รอบ กม. / ครั้ง',
      fieldServiceType: 'ประเภทการซ่อมบำรุง *',
      fieldGarage: 'อู่ซ่อมรถ / ศูนย์บริการ *',
      fieldGaragePlaceholder: 'เลือกหรือพิมพ์ชื่ออู่ซ่อมรถ',
      fieldDriver: 'ชื่อพนักงานขับรถ *',
      fieldDriverPlaceholder: 'ชื่อ-นามสกุล พนักงานขับรถ',
      regDuePrefix: 'วันตรวจสภาพ:',
      notEntered: 'ยังไม่ระบุ',
      nextDueKmPrefix: 'รอบบำรุงรักษาถัดไป:',
      recentLabel: 'ล่าสุด:',
      sameDayTitle: 'มีใบแจ้งซ่อมของรถ {plate} ในวันที่ {date} อยู่แล้ว!',
      sameDayDesc: 'อู่ซ่อม: {garage} · ประเภท: {type} สามารถรวมรายการเข้าใบเดิมเพื่อป้องกันการซ้ำซ้อนได้',
      sameDayMergeBtn: 'รวมเข้ากับใบซ่อมเดิม',
      lowerKmWarn: 'เลขไมล์ที่กรอก ({curr} กม.) น้อยกว่าครั้งก่อนหน้า ({prior} กม.)',
      lowerKmConfirm: 'ยืนยันบันทึกเลขไมล์นี้ต่อไป',
      itemsSectionTitle: 'รายการงานซ่อมบำรุง ({count})',
      itemsSectionDesc: 'กรอกชื่อรายการ การดำเนินการ จำนวน และเลขที่ PO ของแต่ละรายการย่อย',
      addItemBtn: 'เพิ่มรายการ',
      itemRowPrefix: 'รายการที่ #',
      copyPrevPo: 'คัดลอก PO แถวบน ({po})',
      removeRowAria: 'ลบรายการแถวนี้',
      colItemName: 'ชื่อรายการซ่อมบำรุง *',
      colItemPlaceholder: 'เช่น เปลี่ยนผ้าเบรกหน้า, เปลี่ยนถ่ายน้ำมันเครื่อง...',
      colAction: 'การดำเนินการ *',
      colQty: 'จำนวน *',
      colPo: 'เลขที่ PO (รายการ) *',
      totalAmountLabel: 'ยอดเงินรวมทั้งใบแจ้งซ่อมบำรุง (ดอง) *',
      totalAmountDesc: 'กรอกยอดชำระรวมของใบแจ้งซ่อมทั้งฉบับ — ระบบจะกระจายยอดตามเลขที่ PO และรายการย่อยให้อัตโนมัติ',
      noteLabel: 'หมายเหตุใบซ่อม (ไม่บังคับ)',
      notePlaceholder: 'บันทึกสภาพรถ การรับประกัน หรือข้อสังเกตสำหรับการซ่อมบำรุงครั้งถัดไป...',
      footerTotalLabel: 'ยอดรวมทั้งใบ:',
      cancel: 'ยกเลิก',
      saveEditBtn: 'บันทึกการแก้ไข',
      saveCreateBtn: 'บันทึกใบแจ้งซ่อมบำรุง',
      errDateRequired: 'กรุณาเลือกวันที่ซ่อมบำรุง',
      errVehicleRequired: 'กรุณาเลือกทะเบียนรถจากรายการ (หรือกด "+ เพิ่มรถใหม่ด่วน" / "Admin: นำเข้าทะเบียนรถ")',
      errOdometerRequired: 'กรุณากรอกเลขไมล์ปัจจุบัน',
      errGarageRequired: 'กรุณาเลือกหรือกรอกชื่ออู่ซ่อมรถ / ศูนย์บริการ',
      errDriverRequired: 'กรุณากรอกชื่อพนักงานขับรถ',
      errLowerKmConfirm: 'เลขไมล์ ({curr} กม.) น้อยกว่าครั้งก่อน ({prior} กม.) กรุณาตรวจสอบหรือติ๊กยืนยันเพื่อบันทึกค่านี้',
      errItemRequired: 'กรุณากรอกชื่อรายการซ่อมบำรุงอย่างน้อย 1 รายการ',
      errItemRowNameRequired: 'กรุณากรอกชื่อรายการซ่อมบำรุงในรายการที่ #{index}',
      errItemRowQtyRequired: 'กรุณากรอกจำนวน (> 0) ในรายการที่ #{index}',
      errItemRowPoRequired: 'กรุณากรอกเลขที่ PO ในรายการที่ #{index}',
      errTotalRequired: 'กรุณากรอกยอดเงินรวมทั้งใบแจ้งซ่อม (> 0 ดอง)',
      errMergeNeedItem: 'กรุณากรอกชื่อรายการอย่างน้อย 1 รายการก่อนรวมเข้าใบเดิม',
      unspecifiedGarage: 'ไม่ระบุอู่ซ่อม',
    },
    excelModal: {
      title: 'นำเข้าข้อมูลการซ่อมบำรุงจาก Excel / CSV',
      subtitle: 'รองรับ UPSERT อัจฉริยะ: จับคู่ใบแจ้งซ่อมตาม ทะเบียน + วันที่ + อู่ซ่อม และสร้างรถใหม่อัตโนมัติหากยังไม่มีในระบบ',
      closeAria: 'ปิดหน้าต่างนำเข้า Excel',
      downloadTemplate: 'ดาวน์โหลดไฟล์เทมเพลต Excel (.xlsx)',
      uploadPrompt: 'เลือกหรือลากไฟล์ Excel (.xlsx, .xls, .csv) มาวางที่นี่',
      uploadHint: 'คอลัมน์มาตรฐาน: วันที่ | ทะเบียนรถ | ประเภทรถ | รายการ | การดำเนินการ | จำนวน | ราคาต่อหน่วย | ยอดรวม | เลขที่ PO | อู่ซ่อม | คนขับ | เลขไมล์',
      parsing: 'กำลังอ่านและตรวจสอบความถูกต้องของข้อมูล...',
      selectedFile: 'ไฟล์ที่เลือก:',
      validRows: 'แถวที่ถูกต้อง',
      errorRows: 'แถวที่มีข้อผิดพลาด',
      readyMsg: 'พร้อมนำเข้า {orders} ใบแจ้งซ่อม ({items} รายการย่อย) เข้าสู่ระบบ',
      errorRowPrefix: 'แถว',
      moreErrorsSuffix: '... และข้อผิดพลาดอื่นอีก {count} รายการ',
      previewTitle: 'ตัวอย่างข้อมูลที่ถูกต้อง ({count} แถวแรก)',
      colRow: 'แถว',
      colDate: 'วันที่',
      colPlate: 'ทะเบียนรถ',
      colItem: 'รายการซ่อม',
      colAction: 'การดำเนินการ',
      colPo: 'เลขที่ PO',
      colAmount: 'จำนวนเงิน',
      cancel: 'ยกเลิก',
      confirmImportBtn: 'ยืนยันนำเข้า ({orders} ใบ)',
      successToast: 'นำเข้าใบแจ้งซ่อม {orders} ใบ ({items} รายการย่อย) จาก Excel สำเร็จแล้ว!',
    },
    plateInput: {
      createQuickTitle: 'เพิ่มทะเบียนรถใหม่อย่างรวดเร็ว',
      quickPlate: 'ทะเบียนรถ *',
      quickType: 'ประเภทรถ',
      quickBrand: 'ยี่ห้อ / รุ่นรถ',
      quickDriver: 'พนักงานขับรถ',
      quickDept: 'หน่วยงาน / แผนก',
      quickRegDue: 'วันครบกำหนดตรวจสภาพ',
      quickKm: 'เลขไมล์ปัจจุบัน',
      quickCancel: 'ปิด',
      quickSubmit: 'บันทึกและเลือกรถคันนี้',
      noVehicleMatch: 'ไม่พบรถที่ตรงกับคำค้นหา',
      quickCreateTrigger: 'เพิ่มรถใหม่ด่วน "{plate}"',
      preloadedDropdownHint: 'เลือกรถจากรายการที่มีในระบบ ({count})',
    },
    deptField: {
      customModeOption: '+ กรอกชื่อหน่วยงาน/แผนกใหม่...',
      customPlaceholder: 'กรอกชื่อหน่วยงาน / แผนก...',
      backToList: 'กลับไปเลือกจากรายการ',
    },
    toasts: {
      orderUpdated: 'อัปเดตใบแจ้งซ่อมบำรุงรถ {plate} เรียบร้อยแล้ว',
      orderCreated: 'บันทึกใบแจ้งซ่อมบำรุงใหม่สำหรับรถ {plate} เรียบร้อยแล้ว',
      orderMerged: 'รวม {count} รายการเข้ากับใบซ่อมวันที่ {date} เรียบร้อยแล้ว',
      orderDeleted: 'ลบใบแจ้งซ่อมบำรุงแล้ว',
      vehicleUpdated: 'อัปเดตข้อมูลรถ {plate} เรียบร้อยแล้ว',
      vehicleCreated: 'เพิ่มรถ {plate} เข้าสู่กองรถเรียบร้อยแล้ว',
      vehicleDeleted: 'ลบรถ {plate} ออกจากกองรถแล้ว',
      bulkPlatesAdded: 'เพิ่มทะเบียนรถใหม่ {count} คันเข้าสู่ระบบเรียบร้อยแล้ว',
      resetDemoDone: 'กู้คืนข้อมูลเริ่มต้นเรียบร้อยแล้ว',
      demoEnabled: 'เปิดโหมดข้อมูลตัวอย่างแล้ว — แสดงกราฟและตารางข้อมูลจำลองครบถ้วน',
      demoDisabled: 'กลับสู่ข้อมูลจริง 100% จากระบบแล้ว',
      excelExported: 'ส่งออกรายงาน Excel สำหรับช่วง {period} เรียบร้อยแล้ว',
      poExcelExported: 'ส่งออกตารางติดตาม PO เป็นไฟล์ Excel เรียบร้อยแล้ว',
      templateDownloaded: 'ดาวน์โหลดเทมเพลต Excel สำหรับนำเข้าข้อมูลซ่อมบำรุงแล้ว',
      loggedOut: 'ออกจากระบบเรียบร้อยแล้ว',
      needOrderPermission: 'กรุณาใช้บัญชีผู้ดูแลระบบเพื่อเพิ่มหรือแก้ไขใบแจ้งซ่อม',
    },
    print: {
      reportTitle: 'รายงานการบำรุงรักษายานพาหนะ — THAI VIET CORPORATION',
      periodPrefix: 'ช่วงเวลารายงาน:',
      printedAtPrefix: 'วันที่พิมพ์:',
      totalOrdersLabel: 'จำนวนใบแจ้งซ่อมรวม:',
      totalCostLabel: 'ค่าใช้จ่ายรวม:',
    },
  },
};

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}

const SERVICE_TYPE_TH: Record<string, string> = {
  'Định kỳ': 'บำรุงรักษาตามระยะ',
  'Sửa chữa đột xuất': 'ซ่อมฉุกเฉิน',
  'Tai nạn': 'อุบัติเหตุ',
  'Kiểm định': 'ตรวจสภาพรถ',
};

const ACTION_TH: Record<string, string> = {
  'THAY THẾ': 'เปลี่ยนอะไหล่',
  'SỬA CHỮA': 'ซ่อมแซม',
};

const VEHICLE_STATUS_TH: Record<string, string> = {
  'Đang hoạt động': 'พร้อมใช้งาน',
  'Đang bảo dưỡng': 'กำลังซ่อมบำรุง',
  Ngưng: 'หยุดใช้งาน',
};

const CATEGORY_TH: Record<string, string> = {
  'Động cơ': 'เครื่องยนต์',
  'Động cơ & Dầu nhớt': 'เครื่องยนต์และน้ำมันเครื่อง',
  Phanh: 'ระบบเบรก',
  'Phanh & An toàn': 'ระบบเบรกและความปลอดภัย',
  Lốp: 'ยางและล้อ',
  'Lốp & La-zăng': 'ยางและกระทะล้อ',
  'Hệ thống điện': 'ระบบไฟฟ้า',
  'Gầm-treo': 'ช่วงล่างและกันสะเทือน',
  'Gầm & Hệ thống treo': 'ช่วงล่างและระบบกันสะเทือน',
  'Dầu nhớt-lọc': 'น้ำมันเครื่องและไส้กรอง',
  'Thân vỏ': 'ตัวถังและสี',
  'Thân vỏ & Đèn': 'ตัวถังและระบบไฟส่องสว่าง',
  'Điều hòa': 'ระบบปรับอากาศ',
  'Điều hòa & Làm mát': 'ระบบปรับอากาศและหล่อเย็น',
  Khác: 'อื่นๆ',
};

const VEHICLE_TYPE_TH: Record<string, string> = {
  'Xe 4 chỗ': 'รถยนต์นั่ง 4 ที่นั่ง',
  'Xe 7 chỗ': 'รถยนต์นั่ง 7 ที่นั่ง',
  'Xe 16 chỗ': 'รถตู้ 16 ที่นั่ง',
  'Xe bán tải': 'รถกระบะ',
  'Xe tải': 'รถบรรทุก',
  'Xe đầu kéo': 'รถหัวลาก',
};

const DEPARTMENT_TH: Record<string, string> = {
  'Văn Phòng HCM': 'สำนักงานโฮจิมินห์ (HCM)',
  'Văn Phòng Bình Phước': 'สำนักงานบิ่ญเฟื้อก',
  'Văn phòng Bình Phước': 'สำนักงานบิ่ญเฟื้อก',
  'Văn Phòng Nhà Máy BGM': 'สำนักงานโรงงาน BGM',
  'Vận tải Miền Nam': 'ฝ่ายขนส่งภาคใต้',
  'Kho vận Bình Dương': 'คลังสินค้าและขนส่งบิ่ญเซือง',
  'Cảng Đồng Nai': 'ท่าเรือด่งนาย',
  'Vận tải Miền Bắc': 'ฝ่ายขนส่งภาคเหนือ',
  'Vận tải Miền Trung': 'ฝ่ายขนส่งภาคกลาง',
  'Hành chính - Điều phối': 'ธุรการและการจัดส่ง',
  'Chưa phân bộ phận': 'ยังไม่ระบุแผนก',
  Khác: 'อื่นๆ',
};

export function translateServiceType(val: string, lang: AppLang): string {
  if (lang === 'vi') return val;
  return SERVICE_TYPE_TH[val] ?? val;
}

export function translateAction(val: string, lang: AppLang): string {
  if (lang === 'vi') return val;
  return ACTION_TH[val] ?? val;
}

export function translateVehicleStatus(val: string, lang: AppLang): string {
  if (lang === 'vi') return val;
  return VEHICLE_STATUS_TH[val] ?? val;
}

export function translateCategory(val: string, lang: AppLang): string {
  if (lang === 'vi') return val;
  return CATEGORY_TH[val] ?? val;
}

export function translateVehicleType(val: string, lang: AppLang): string {
  if (lang === 'vi') return val;
  return VEHICLE_TYPE_TH[val] ?? val;
}

export function translateDepartment(val: string, lang: AppLang): string {
  if (lang === 'vi') return val;
  return DEPARTMENT_TH[val] ?? val;
}

export function translateDriverLabel(val: string | null | undefined, lang: AppLang): string {
  if (!val || !val.trim()) return lang === 'th' ? 'ยังไม่ระบุคนขับ' : 'Chưa phân công';
  if (lang === 'vi') return val;
  const trimmed = val.trim();
  if (trimmed === 'Chưa phân công') return 'ยังไม่ระบุคนขับ';
  if (trimmed === 'Chưa cập nhật') return 'ยังไม่ระบุ';
  return trimmed;
}

export function translateGarageLabel(val: string | null | undefined, lang: AppLang): string {
  if (!val || !val.trim()) return lang === 'th' ? 'ไม่ระบุอู่ซ่อม' : 'Chưa xác định';
  if (lang === 'vi') return val;
  if (val.trim() === 'Chưa xác định') return 'ไม่ระบุอู่ซ่อม';
  return val;
}

export function translateBrandModel(val: string | null | undefined, lang: AppLang): string {
  if (!val || !val.trim()) return lang === 'th' ? 'ยังไม่ระบุ' : 'Chưa cập nhật';
  if (lang === 'vi') return val;
  if (val.trim() === 'Chưa cập nhật') return 'ยังไม่ระบุ';
  return val;
}
