import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  Fuel,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftOpen,
  Plus,
  Receipt,
  Search,
  Settings,
  Shield,
  Sparkles,
  Truck,
  Upload,
  User,
  X,
} from 'lucide-react';
import { AppPage, DashboardBlockId, EnrichedOrder, GlobalFilters, Vehicle } from './types';
import { useFleetStore } from './store/useFleetStore';
import { useAuth } from './contexts/AuthContext';
import { useLanguage } from './contexts/LanguageContext';
import {
  translateAction,
  translateCategory,
  translateDepartment,
  translateServiceType,
  translateVehicleType,
} from './i18n/translations';
import { LoginLamp } from './components/LoginLamp';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import {
  buildActionByCategory,
  buildCategoryBreakdown,
  buildDailyTrendData,
  buildMonthlyVehicleStatus,
  buildPoBreakdown,
  buildSixMonthSeries,
  buildTopRecurringItems,
  buildTopVehicles,
  computePeriodMetrics,
  computePriorityAlerts,
  filterEnrichedOrders,
  resolveDateRange,
  resolvePreviousRange,
} from './utils/analytics';
import { buildDemoDataset } from './utils/demoData';
import { exportReportToExcel } from './utils/excel';
import {
  formatDateTimeVN,
  formatMonthLabel,
  getCurrentMonthStatusTitle,
  getCurrentYearMonth,
  getLocalISODate,
  getMonthDateRange,
  getPreviousMonth,
} from './utils/format';
import { normalizePlateKey } from './utils/plate';
import { GlobalFilterBar } from './components/GlobalFilterBar';
import { KpiSummaryRow } from './components/KpiSummaryRow';
import { ComparisonOverview } from './components/ComparisonOverview';
import { FuelConsumptionSection } from './components/FuelConsumptionSection';
import { VehicleMaintenanceHistoryTable } from './components/VehicleMaintenanceHistoryTable';
import { RegistrationTabView } from './components/RegistrationTabView';
import { DashboardCharts } from './components/DashboardCharts';
import { OrdersTable } from './components/OrdersTable';
import { VehiclesView } from './components/VehiclesView';
import { PoTrackingView } from './components/PoTrackingView';
import { SettingsAuditView } from './components/SettingsAuditView';
import { OrderFormModal } from './components/OrderFormModal';
import { ExcelImportModal } from './components/ExcelImportModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { VehicleQuickDrawer } from './components/VehicleQuickDrawer';
import { DisplayCustomizePopover } from './components/DisplayCustomizePopover';
import { DashboardSkeleton } from './components/DashboardSkeleton';
import {
  CornerMoveControls,
  useDragDropReorder,
  usePersistedOrder,
} from './components/ReorderableLayout';

function createDefaultFilters(): GlobalFilters {
  const currentYM = getCurrentYearMonth();
  const range = getMonthDateRange(currentYM);
  return {
    periodPreset: 'month',
    selectedMonth: currentYM,
    customStartDate: range.start,
    customEndDate: range.end,
    plateKey: '',
    vehicleType: '',
    department: '',
    garage: '',
    category: '',
    serviceType: '',
    action: '',
    poNumber: '',
    searchQuery: '',
  };
}

const COMPANY_LOGO_SRC =
  '/assets/aistudio/23-logo-thai-viet-corporation-removebg-preview__1__370dbc13.png';

const VALID_APP_PAGES: AppPage[] = [
  'dashboard',
  'orders',
  'registration',
  'fuel',
  'vehicles',
  'po',
  'settings',
];

function resolveInitialPageFromUrl(isAdmin: boolean): AppPage {
  const defaultPage: AppPage = isAdmin ? 'dashboard' : 'orders';
  if (typeof window === 'undefined') return defaultPage;
  const hashRaw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const queryTab = (params.get('tab') || params.get('page') || '').trim().toLowerCase();
  const pathSeg = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const candidate = (hashRaw || queryTab || pathSeg) as AppPage;

  if (VALID_APP_PAGES.includes(candidate)) {
    if (!isAdmin && (candidate === 'dashboard' || candidate === 'settings')) {
      return 'orders';
    }
    return candidate;
  }
  return defaultPage;
}

function DashboardApp({ onLogout }: { onLogout: () => Promise<void> }) {
  const { user, profile, isAdmin, displayName, syncVehiclesForAuth } = useAuth();
  const { lang, t, fmt } = useLanguage();
  const uiDisplayName =
    lang === 'th' && displayName === 'Quản Trị Viên / Điều Phối'
      ? 'ผู้ดูแลระบบ / ผู้ประสานงาน'
      : displayName;
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  const navItems = useMemo<
    Array<{
      id: AppPage;
      label: string;
      shortLabel: string;
      icon: React.FC<{ className?: string }>;
    }>
  >(
    () => [
      { id: 'dashboard', label: t.nav.overview, shortLabel: t.nav.mobileOverview, icon: LayoutDashboard },
      { id: 'orders', label: t.nav.orders, shortLabel: t.nav.mobileOrders, icon: ClipboardList },
      { id: 'registration', label: t.nav.registration, shortLabel: t.nav.mobileRegistration, icon: CalendarCheck2 },
      { id: 'fuel', label: t.nav.fuel, shortLabel: t.nav.mobileFuel, icon: Fuel },
      { id: 'vehicles', label: t.nav.vehicles, shortLabel: t.nav.mobileVehicles, icon: Truck },
      { id: 'po', label: t.nav.po, shortLabel: t.nav.mobilePo, icon: Receipt },
      { id: 'settings', label: t.nav.settings, shortLabel: t.nav.mobileSettings, icon: Settings },
    ],
    [t]
  );

  const store = useFleetStore({
    actorName: displayName,
    isAdmin,
    userId: user?.id ?? null,
    assignedVehiclePlate: profile?.vehicle_plate ?? null,
    onSyncError: showToast,
  });
  const effectiveAdminMode = isAdmin && store.isAdminMode;
  const [activePage, setActivePage] = useState<AppPage>(() =>
    resolveInitialPageFromUrl(isAdmin)
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [filters, setFilters] = useState<GlobalFilters>(() => createDefaultFilters());
  const [liveDateKey, setLiveDateKey] = useState<string>(() => getLocalISODate());

  const dashboardBlockDnd = useDragDropReorder<DashboardBlockId>((sourceId, targetId) => {
    store.reorderDashboardBlocks(sourceId, targetId);
  });

  const {
    order: ordersTabOrder,
    moveByDelta: moveOrdersTabBlock,
    moveToTarget: moveOrdersTabTarget,
  } = usePersistedOrder<'comparison' | 'history' | 'ledger'>('orders_tab_blocks_v1', [
    'comparison',
    'history',
    'ledger',
  ]);
  const ordersTabDnd = useDragDropReorder<'comparison' | 'history' | 'ledger'>(
    moveOrdersTabTarget
  );

  useEffect(() => {
    const refreshClock = () => {
      const nextKey = getLocalISODate();
      setLiveDateKey((prev) => (prev === nextKey ? prev : nextKey));
    };
    window.addEventListener('focus', refreshClock);
    document.addEventListener('visibilitychange', refreshClock);
    const timer = window.setInterval(refreshClock, 60_000);
    return () => {
      window.removeEventListener('focus', refreshClock);
      document.removeEventListener('visibilitychange', refreshClock);
      window.clearInterval(timer);
    };
  }, []);

  // Real-time optical pointer-tracking specular sheen across all Glassmorphism surfaces
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!supportsHover) return;

    const GLASS_SELECTOR =
      '.glass-panel, .glass-panel-strong, .glass-tile, .glass-subtle, .glass-sidebar, .tab-3d, .tab-3d-active, .tab-3d-active-amber, .nav-tab-3d, .nav-tab-3d-active, .glass-button-primary, .glass-input';

    let activeEls = new Set<HTMLElement>();
    let rafId = 0;
    let lastClientX = window.innerWidth * 0.5;
    let lastClientY = window.innerHeight * 0.32;
    let lastTarget: EventTarget | null = null;

    const clearStale = (nextSet: Set<HTMLElement>) => {
      for (const el of activeEls) {
        if (!nextSet.has(el)) {
          el.style.removeProperty('--mx');
          el.style.removeProperty('--my');
        }
      }
      activeEls = nextSet;
    };

    const flushFrame = () => {
      rafId = 0;
      const root = document.documentElement;
      root.style.setProperty('--cursor-x', `${lastClientX}px`);
      root.style.setProperty('--cursor-y', `${lastClientY}px`);

      const nextSet = new Set<HTMLElement>();
      let node = lastTarget instanceof HTMLElement ? lastTarget : null;
      while (node) {
        if (node.matches(GLASS_SELECTOR)) {
          const rect = node.getBoundingClientRect();
          node.style.setProperty('--mx', `${(lastClientX - rect.left).toFixed(1)}px`);
          node.style.setProperty('--my', `${(lastClientY - rect.top).toFixed(1)}px`);
          nextSet.add(node);
        }
        node = node.parentElement;
      }
      clearStale(nextSet);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      lastTarget = e.target;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flushFrame);
      }
    };

    const onPointerLeave = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearStale(new Set());
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      clearStale(new Set());
    };
  }, []);

  const [tabletDrawerOpen, setTabletDrawerOpen] = useState(false);
  const [mobileUserMenuOpen, setMobileUserMenuOpen] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [drawerVehicleId, setDrawerVehicleId] = useState<string | null>(null);
  const [isPeriodSwitching, setIsPeriodSwitching] = useState(false);
  const periodInitRef = useRef(true);

  useEffect(() => {
    if (periodInitRef.current) {
      periodInitRef.current = false;
      return;
    }
    setIsPeriodSwitching(true);
    const timer = window.setTimeout(() => setIsPeriodSwitching(false), 260);
    return () => window.clearTimeout(timer);
  }, [
    filters.periodPreset,
    filters.selectedMonth,
    filters.customStartDate,
    filters.customEndDate,
    demoMode,
  ]);

  // Keep AuthContext driver name reactively synced whenever fleet vehicle data changes
  useEffect(() => {
    syncVehiclesForAuth(store.vehicles);
  }, [store.vehicles, syncVehiclesForAuth]);

  // Block bypass URL routes (#dashboard, #settings, ?tab=...) for role = user
  useEffect(() => {
    const enforceRouteGuard = () => {
      const hashRaw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const queryTab = (params.get('tab') || params.get('page') || '').trim().toLowerCase();
      const pathSeg = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      const targetsRestricted =
        hashRaw === 'settings' ||
        queryTab === 'settings' ||
        pathSeg === 'settings' ||
        hashRaw === 'dashboard' ||
        queryTab === 'dashboard' ||
        pathSeg === 'dashboard';

      if (!isAdmin && targetsRestricted) {
        setActivePage('orders');
        if (window.location.hash || params.has('tab') || params.has('page')) {
          params.delete('tab');
          params.delete('page');
          const nextSearch = params.toString() ? `?${params.toString()}` : '';
          window.history.replaceState(null, '', `${window.location.pathname}${nextSearch}`);
        }
      } else if (
        VALID_APP_PAGES.includes(hashRaw as AppPage) &&
        (isAdmin || (hashRaw !== 'settings' && hashRaw !== 'dashboard'))
      ) {
        setActivePage(hashRaw as AppPage);
      }
    };

    enforceRouteGuard();
    window.addEventListener('hashchange', enforceRouteGuard);
    return () => window.removeEventListener('hashchange', enforceRouteGuard);
  }, [isAdmin]);

  // Modals
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<EnrichedOrder | null>(null);
  const [preselectedVehicleId, setPreselectedVehicleId] = useState<string | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  // Global keyboard shortcuts: Ctrl+K / Cmd+K / "/"
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      } else if (e.key === '/' && !isTyping && !orderModalOpen && !importModalOpen) {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [orderModalOpen, importModalOpen]);

  const updateFilters = (patch: Partial<GlobalFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetAllFilters = () => {
    const freshDefaults = createDefaultFilters();
    setFilters((prev) => ({
      ...freshDefaults,
      periodPreset: prev.periodPreset,
      selectedMonth: prev.selectedMonth,
      customStartDate: prev.customStartDate,
      customEndDate: prev.customEndDate,
    }));
  };

  // ==================== DATASET & ANALYTICS DERIVATIONS ====================
  const activeDataset = useMemo(() => {
    if (demoMode) {
      return buildDemoDataset(
        store.vehicles,
        filters.selectedMonth || getCurrentYearMonth()
      );
    }
    return {
      vehicles: store.vehicles,
      orders: store.orders,
      items: store.items,
    };
  }, [demoMode, store.vehicles, store.orders, store.items, filters.selectedMonth]);

  const currentRange = useMemo(() => resolveDateRange(filters, lang), [filters, lang]);
  const prevRange = useMemo(() => resolvePreviousRange(filters, lang), [filters, lang]);

  const currentFiltered = useMemo(
    () =>
      filterEnrichedOrders(
        activeDataset.vehicles,
        activeDataset.orders,
        activeDataset.items,
        filters,
        currentRange
      ),
    [activeDataset.vehicles, activeDataset.orders, activeDataset.items, filters, currentRange]
  );

  const prevFiltered = useMemo(
    () =>
      filterEnrichedOrders(
        activeDataset.vehicles,
        activeDataset.orders,
        activeDataset.items,
        filters,
        prevRange
      ),
    [activeDataset.vehicles, activeDataset.orders, activeDataset.items, filters, prevRange]
  );

  const currentMetrics = useMemo(
    () =>
      computePeriodMetrics(
        currentFiltered.orders,
        currentFiltered.items,
        activeDataset.orders,
        activeDataset.vehicles.length
      ),
    [currentFiltered, activeDataset.orders, activeDataset.vehicles.length]
  );

  const prevMetrics = useMemo(
    () =>
      computePeriodMetrics(
        prevFiltered.orders,
        prevFiltered.items,
        activeDataset.orders,
        activeDataset.vehicles.length
      ),
    [prevFiltered, activeDataset.orders, activeDataset.vehicles.length]
  );

  const sixMonthSeries = useMemo(
    () =>
      buildSixMonthSeries(
        activeDataset.vehicles,
        activeDataset.orders,
        activeDataset.items,
        filters,
        lang
      ),
    [activeDataset.vehicles, activeDataset.orders, activeDataset.items, filters, lang]
  );

  const alerts = useMemo(
    () =>
      computePriorityAlerts(
        activeDataset.vehicles,
        activeDataset.orders,
        activeDataset.items,
        currentFiltered.orders,
        currentRange.label,
        lang
      ),
    [
      activeDataset.vehicles,
      activeDataset.orders,
      activeDataset.items,
      currentFiltered.orders,
      currentRange.label,
      lang,
    ]
  );

  const dailyData = useMemo(
    () =>
      buildDailyTrendData(
        currentFiltered.orders,
        prevFiltered.orders,
        filters.selectedMonth
      ),
    [currentFiltered.orders, prevFiltered.orders, filters.selectedMonth]
  );

  const categoryData = useMemo(
    () => buildCategoryBreakdown(currentFiltered.items),
    [currentFiltered.items]
  );

  const topVehicles = useMemo(
    () => buildTopVehicles(currentFiltered.orders, prevFiltered.orders),
    [currentFiltered.orders, prevFiltered.orders]
  );

  const liveNow = useMemo(() => {
    const [y, m, d] = liveDateKey.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }, [liveDateKey]);

  const currentYearMonth = useMemo(() => getCurrentYearMonth(liveNow), [liveNow]);
  const prevCalendarMonth = useMemo(
    () => getPreviousMonth(currentYearMonth, 1),
    [currentYearMonth]
  );
  const monthlyStatusTitle = useMemo(
    () => getCurrentMonthStatusTitle(liveNow, lang),
    [liveNow, lang]
  );

  const dashboardBlockLabels = useMemo<Record<DashboardBlockId, string>>(
    () => ({
      kpi_summary: t.displayCustomize.blocks.kpi_summary.label,
      fuel_overview: t.displayCustomize.blocks.fuel_overview.label,
      charts: t.displayCustomize.blocks.charts.label,
    }),
    [t]
  );

  const currentMonthFiltered = useMemo(
    () =>
      filterEnrichedOrders(
        activeDataset.vehicles,
        activeDataset.orders,
        activeDataset.items,
        filters,
        getMonthDateRange(currentYearMonth)
      ),
    [activeDataset.vehicles, activeDataset.orders, activeDataset.items, filters, currentYearMonth]
  );

  const prevCalendarMonthFiltered = useMemo(
    () =>
      filterEnrichedOrders(
        activeDataset.vehicles,
        activeDataset.orders,
        activeDataset.items,
        filters,
        getMonthDateRange(prevCalendarMonth)
      ),
    [activeDataset.vehicles, activeDataset.orders, activeDataset.items, filters, prevCalendarMonth]
  );

  const vehicleStatuses = useMemo(
    () =>
      buildMonthlyVehicleStatus(
        activeDataset.vehicles,
        currentMonthFiltered.orders,
        prevCalendarMonthFiltered.orders,
        filters
      ),
    [
      activeDataset.vehicles,
      currentMonthFiltered.orders,
      prevCalendarMonthFiltered.orders,
      filters,
    ]
  );

  const poData = useMemo(
    () => buildPoBreakdown(currentFiltered.items, lang),
    [currentFiltered.items, lang]
  );

  const recurringItems = useMemo(
    () => buildTopRecurringItems(currentFiltered.items),
    [currentFiltered.items]
  );

  const actionByCategory = useMemo(
    () => buildActionByCategory(currentFiltered.items),
    [currentFiltered.items]
  );

  const drawerVehicle = useMemo(
    () =>
      drawerVehicleId
        ? activeDataset.vehicles.find((v) => v.id === drawerVehicleId) ?? null
        : null,
    [drawerVehicleId, activeDataset.vehicles]
  );

  const crossFilterChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; clear: () => void }> = [];
    if (filters.plateKey) {
      chips.push({
        key: 'plate',
        label: `${t.filters.plateLabel}: ${filters.plateKey}`,
        clear: () => updateFilters({ plateKey: '' }),
      });
    }
    if (filters.category) {
      chips.push({
        key: 'cat',
        label: `${t.ordersTable.categoryLabel}: ${translateCategory(filters.category, lang)}`,
        clear: () => updateFilters({ category: '' }),
      });
    }
    if (filters.poNumber) {
      chips.push({
        key: 'po',
        label:
          filters.poNumber === '__MISSING__'
            ? `PO: ${t.filters.missingPoOption}`
            : `PO: ${filters.poNumber}`,
        clear: () => updateFilters({ poNumber: '' }),
      });
    }
    if (filters.serviceType) {
      chips.push({
        key: 'stype',
        label: `${t.filters.serviceTypeLabel}: ${translateServiceType(filters.serviceType, lang)}`,
        clear: () => updateFilters({ serviceType: '' }),
      });
    }
    if (filters.action) {
      chips.push({
        key: 'action',
        label: `${t.filters.actionLabel}: ${translateAction(filters.action, lang)}`,
        clear: () => updateFilters({ action: '' }),
      });
    }
    if (filters.garage) {
      chips.push({
        key: 'garage',
        label: `${t.filters.garageLabel}: ${filters.garage}`,
        clear: () => updateFilters({ garage: '' }),
      });
    }
    if (filters.department) {
      chips.push({
        key: 'dept',
        label: `${t.filters.deptLabel}: ${translateDepartment(filters.department, lang)}`,
        clear: () => updateFilters({ department: '' }),
      });
    }
    if (filters.vehicleType) {
      chips.push({
        key: 'vtype',
        label: `${t.filters.typeLabel}: ${translateVehicleType(filters.vehicleType, lang)}`,
        clear: () => updateFilters({ vehicleType: '' }),
      });
    }
    if (filters.searchQuery.trim()) {
      chips.push({
        key: 'q',
        label: `${lang === 'th' ? 'คำค้นหา' : 'Từ khóa'}: "${filters.searchQuery.trim()}"`,
        clear: () => updateFilters({ searchQuery: '' }),
      });
    }
    return chips;
  }, [filters, lang, t]);

  // ==================== HANDLERS ====================
  const openVehicleProfile = (vehicleId: string, plate?: string) => {
    if (plate) store.pushRecentPlate(plate);
    else {
      const v = activeDataset.vehicles.find((x) => x.id === vehicleId);
      if (v) store.pushRecentPlate(v.plate);
    }
    if (demoMode) {
      setDrawerVehicleId(vehicleId);
      return;
    }
    setSelectedVehicleId(vehicleId);
    setActivePage('vehicles');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCrossFilterPlate = (vehicle: Vehicle) => {
    const targetKey = normalizePlateKey(vehicle.plate);
    const activeKey = normalizePlateKey(filters.plateKey);
    updateFilters({
      plateKey: activeKey === targetKey ? '' : vehicle.plate,
    });
  };

  const openNewOrder = (vehId?: string | null) => {
    if (demoMode) {
      showToast(
        lang === 'th'
          ? 'กำลังเปิดโหมดข้อมูลตัวอย่าง — กรุณาปิดข้อมูลตัวอย่างก่อนสร้างใบแจ้งซ่อมใหม่'
          : 'Đang bật Chế độ dữ liệu mẫu — vui lòng tắt dữ liệu mẫu trước khi lập phiếu mới.'
      );
      return;
    }
    setPreselectedVehicleId(vehId ?? null);
    setEditingOrder(null);
    setOrderModalOpen(true);
  };

  const openEditOrder = (order: EnrichedOrder) => {
    if (!isAdmin) return;
    if (demoMode) {
      showToast(
        lang === 'th'
          ? 'กำลังเปิดโหมดข้อมูลตัวอย่าง — กรุณาปิดข้อมูลตัวอย่างก่อนแก้ไขใบแจ้งซ่อม'
          : 'Đang bật Chế độ dữ liệu mẫu — vui lòng tắt dữ liệu mẫu trước khi sửa phiếu.'
      );
      return;
    }
    setEditingOrder(order);
    setPreselectedVehicleId(null);
    setOrderModalOpen(true);
  };

  const handleFilterByPoAndGoDashboard = (poNumber: string) => {
    updateFilters({ poNumber });
    if (isAdmin) {
      if (activePage !== 'dashboard' && activePage !== 'orders') {
        setActivePage('dashboard');
      }
    } else if (activePage !== 'orders') {
      setActivePage('orders');
    }
  };

  const handleExportExcel = () => {
    exportReportToExcel(currentRange.label, currentFiltered.orders, activeDataset.vehicles);
    showToast(fmt(t.toasts.excelExported, { period: currentRange.label }));
  };

  const handleExportPdf = () => {
    window.print();
  };

  const urgentVehicleAlertCount = alerts.filter((a) => a.category === 'registration').length;

  const isBlockHidden = (block: DashboardBlockId) =>
    store.hiddenDashboardBlocks.includes(block);

  const visibleNavItems = isAdmin
    ? effectiveAdminMode
      ? navItems
      : navItems.filter((item) => !store.hiddenReportTabs.includes(item.id))
    : navItems.filter(
        (item) =>
          item.id !== 'dashboard' &&
          item.id !== 'settings' &&
          (item.id === 'orders' || !store.hiddenReportTabs.includes(item.id))
      );

  const navigateToPage = (page: AppPage) => {
    if (!isAdmin && (page === 'dashboard' || page === 'settings')) {
      setActivePage('orders');
      return;
    }
    setActivePage(page);
    if (page !== 'vehicles') setSelectedVehicleId(null);
    setTabletDrawerOpen(false);
    setMobileUserMenuOpen(false);
  };

  // Redirect safely if active tab is hidden or admin-only
  useEffect(() => {
    const forbiddenForUser =
      !isAdmin && (activePage === 'dashboard' || activePage === 'settings');
    const hiddenForViewer =
      !effectiveAdminMode &&
      (isAdmin || activePage !== 'orders') &&
      store.hiddenReportTabs.includes(activePage);
    if (forbiddenForUser || hiddenForViewer) {
      setActivePage(isAdmin ? 'dashboard' : 'orders');
    }
  }, [isAdmin, effectiveAdminMode, store.hiddenReportTabs, activePage]);

  // Strictly guarded admin-only vehicle creation handlers
  const handleGuardedAddVehicle: typeof store.addVehicle = (payload) => {
    if (!isAdmin) {
      return {
        ok: false,
        error:
          lang === 'th'
            ? 'เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถเพิ่มรถใหม่ได้'
            : 'Chỉ Admin mới có quyền thêm xe mới.',
      };
    }
    return store.addVehicle(payload);
  };

  const handleGuardedBulkAddPlates: typeof store.bulkAddPlates = (
    rawEntries,
    defaultType,
    defaultDepartment
  ) => {
    if (!isAdmin) {
      return { added: [], skipped: rawEntries };
    }
    return store.bulkAddPlates(rawEntries, defaultType, defaultDepartment);
  };

  const isDashboardLoading = store.isSyncing || isPeriodSwitching;
  const isEmptyPeriod =
    !demoMode &&
    !isDashboardLoading &&
    currentMetrics.totalCost === 0 &&
    currentFiltered.orders.length === 0;

  return (
    <div className="dark-glass-shell min-h-dvh flex bg-transparent text-slate-100 relative overflow-x-clip w-full">
      {/* Atmospheric Optical Refraction Layer + Pointer Light Field */}
      <div className="glass-backdrop no-print" aria-hidden="true">
        <div className="glass-orb glass-orb-sapphire" />
        <div className="glass-orb glass-orb-indigo" />
        <div className="glass-orb glass-orb-teal" />
        <div className="glass-cursor-halo" />
        <div className="glass-noise-overlay" />
      </div>

      {/* Tablet Collapsed Icon-Only Rail (768px - 1023px) — Fixed Deep Navy Glass */}
      <aside
        aria-label={lang === 'th' ? 'แถบนำทางแบบย่อ' : 'Thanh điều hướng thu gọn'}
        className="hidden md:flex lg:hidden flex-col w-[76px] fixed inset-y-0 left-0 glass-sidebar text-slate-200 no-print z-30"
      >
        <div className="h-full py-4 px-2.5 flex flex-col items-center justify-between overflow-y-auto">
          <div className="flex flex-col items-center gap-3 w-full">
            <div
              className="no-dark-remap w-10 h-10 rounded-xl bg-white/95 p-1.5 flex items-center justify-center shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-400/40 shrink-0 overflow-hidden"
              title="THAI VIET CORPORATION"
            >
              <img
                src={COMPANY_LOGO_SRC}
                alt="THAI VIET CORPORATION"
                className="w-full h-full object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => setTabletDrawerOpen(true)}
              title={lang === 'th' ? 'ขยายแถบนำทาง' : 'Mở rộng thanh điều hướng'}
              aria-label={lang === 'th' ? 'ขยายแถบนำทาง' : 'Mở rộng thanh điều hướng'}
              className="w-11 h-11 rounded-xl bg-white/8 border border-white/15 text-slate-200 hover:text-white hover:bg-white/15 flex items-center justify-center transition-colors touch-press"
            >
              <PanelLeftOpen className="w-5 h-5" />
            </button>

            <div className="w-8 h-px bg-white/12" />

            <nav
              aria-label={lang === 'th' ? 'การนำทางบนแท็บเล็ต' : 'Điều hướng máy tính bảng'}
              className="flex flex-col items-center gap-2 w-full"
            >
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                const badgeCount =
                  isAdmin && item.id === 'registration' && urgentVehicleAlertCount > 0
                    ? urgentVehicleAlertCount
                    : item.id === 'po' && currentMetrics.missingPoItemCount > 0
                    ? currentMetrics.missingPoItemCount
                    : 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToPage(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`relative w-11 h-11 rounded-xl flex items-center justify-center ${
                      active
                        ? 'nav-tab-3d-active'
                        : 'nav-tab-3d text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {badgeCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white font-mono text-[10px] font-bold flex items-center justify-center shadow-xs">
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col items-center gap-1.5 pt-3 border-t border-white/12 w-full">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setImportModalOpen(true)}
                title={`${t.header.importExcel} / CSV (UPSERT)`}
                aria-label={`${t.header.importExcel} / CSV`}
                className="w-11 h-11 rounded-xl bg-white/8 border border-white/15 text-slate-200 hover:text-white hover:bg-white/15 flex items-center justify-center transition-colors touch-press"
              >
                <Upload className="w-4.5 h-4.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onLogout();
              }}
              title={t.header.logout}
              aria-label={t.header.logout}
              className="w-11 h-11 rounded-xl bg-white/6 border border-white/12 text-slate-300 hover:text-red-300 hover:bg-red-500/20 flex items-center justify-center transition-colors touch-press"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Desktop Sidebar (Laptop & Large Desktop >= 1024px) — Fixed Deep Navy Glass */}
      <aside className="hidden lg:flex lg:flex-col w-64 fixed inset-y-0 left-0 glass-sidebar text-slate-200 no-print z-30">
        <div className="h-full p-4 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            {/* Brand Emblem & System Title */}
            <div className="px-1 pt-1 flex items-center gap-3">
              <div className="no-dark-remap w-10 h-10 rounded-xl bg-white/95 p-1.5 flex items-center justify-center shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-400/40 shrink-0 overflow-hidden">
                <img
                  src={COMPANY_LOGO_SRC}
                  alt="THAI VIET CORPORATION"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="text-[11px] font-extrabold tracking-tight text-white leading-tight whitespace-nowrap"
                  title="THAI VIET CORPORATION"
                >
                  THAI VIET CORPORATION
                </div>
                <div className="text-[11px] font-medium text-blue-200/75 truncate mt-0.5">
                  {t.appSubtitle}
                </div>
              </div>
            </div>

            {/* Authenticated User Profile Card */}
            <div className="px-3 py-2.5 rounded-xl bg-white/8 border border-white/14 backdrop-blur-md shadow-inner flex items-center gap-2.5">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isAdmin
                    ? 'bg-blue-500/25 text-blue-200 ring-1 ring-blue-400/30'
                    : 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/30'
                }`}
              >
                {isAdmin ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="text-[11.5px] font-bold text-white leading-snug break-words"
                  title={uiDisplayName}
                >
                  {uiDisplayName}
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span
                    className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none whitespace-nowrap ${
                      isAdmin
                        ? 'bg-blue-500/25 text-blue-200 border border-blue-400/35'
                        : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/35'
                    }`}
                  >
                    {isAdmin ? 'Admin' : 'User'}
                  </span>
                  {profile?.vehicle_plate && (
                    <span className="font-mono text-[10px] font-semibold text-slate-300 truncate">
                      {profile.vehicle_plate}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Clean Enterprise Navigation — 3D Liquid Glass Tabs */}
            <nav aria-label={t.nav.menuSection} className="space-y-2">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                const isTabHidden = store.hiddenReportTabs.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToPage(item.id)}
                    className={`w-full min-w-0 min-h-[42px] flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
                      active
                        ? 'nav-tab-3d-active'
                        : isTabHidden
                        ? 'nav-tab-3d text-slate-500 line-through'
                        : 'nav-tab-3d text-slate-200 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {isAdmin && item.id === 'registration' && urgentVehicleAlertCount > 0 && (
                      <span
                        className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                          active
                            ? 'bg-white/25 text-white border border-white/30'
                            : 'bg-red-500/25 text-red-200 border border-red-400/35'
                        }`}
                      >
                        {urgentVehicleAlertCount}
                      </span>
                    )}
                    {item.id === 'po' && currentMetrics.missingPoItemCount > 0 && (
                      <span
                        className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                          active
                            ? 'bg-white/25 text-white border border-white/30'
                            : 'bg-amber-500/25 text-amber-200 border border-amber-400/35'
                        }`}
                      >
                        {currentMetrics.missingPoItemCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Clean Actions */}
          <div className="space-y-2 pt-4 border-t border-white/12">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setImportModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/16 text-xs font-semibold text-white transition-all"
              >
                <Upload className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                {t.header.importExcel} / CSV (UPSERT)
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onLogout();
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/6 hover:bg-red-500/20 border border-white/12 hover:border-red-400/40 text-xs font-semibold text-slate-300 hover:text-red-200 transition-all"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {t.header.logout}
            </button>

            <div className="px-2 pt-1 text-[11px] text-slate-400 flex items-center justify-between">
              <span>{lang === 'th' ? 'กองรถที่ดูแล' : 'Đội xe quản lý'}</span>
              <strong className="font-mono text-slate-200">
                {activeDataset.vehicles.length} {t.kpi.vehiclesWord}
              </strong>
            </div>
          </div>
        </div>
      </aside>

      {/* iPad / Mobile Slide-over Navigation Drawer — Deep Navy Glass */}
      <AnimatePresence>
        {tabletDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs lg:hidden no-print"
            onClick={() => setTabletDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: -296 }}
              animate={{ x: 0 }}
              exit={{ x: -296 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-72 max-w-[85vw] h-[100dvh] glass-sidebar text-slate-200 p-4 flex flex-col justify-between overflow-y-auto safe-top safe-bottom"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="no-dark-remap w-10 h-10 rounded-xl bg-white/95 p-1.5 flex items-center justify-center shadow-md ring-1 ring-emerald-400/35 shrink-0 overflow-hidden">
                      <img
                        src={COMPANY_LOGO_SRC}
                        alt="THAI VIET CORPORATION"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-[11px] tracking-tight text-white leading-tight whitespace-nowrap">
                        THAI VIET CORPORATION
                      </div>
                      <div className="text-[10.5px] font-medium text-blue-200/75">
                        {t.appSubtitle}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTabletDrawerOpen(false)}
                    aria-label={t.drawer.closeAria}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* User Badge */}
                <div className="px-3 py-2.5 rounded-xl bg-white/8 border border-white/14 flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isAdmin
                        ? 'bg-blue-500/25 text-blue-200'
                        : 'bg-emerald-500/25 text-emerald-200'
                    }`}
                  >
                    {isAdmin ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white leading-snug break-words">
                      {uiDisplayName}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none ${
                          isAdmin
                            ? 'bg-blue-500/25 text-blue-200 border border-blue-400/35'
                            : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/35'
                        }`}
                      >
                        {isAdmin ? 'Admin' : 'User'}
                      </span>
                      {profile?.vehicle_plate && (
                        <span className="font-mono text-[10px] font-semibold text-slate-300">
                          {profile.vehicle_plate}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <nav className="space-y-2">
                  {visibleNavItems.map((item) => {
                    const Icon = item.icon;
                    const active = activePage === item.id;
                    const isTabHidden = store.hiddenReportTabs.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateToPage(item.id)}
                        className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold ${
                          active
                            ? 'nav-tab-3d-active'
                            : isTabHidden
                            ? 'nav-tab-3d text-slate-500 line-through'
                            : 'nav-tab-3d text-slate-200 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4.5 h-4.5 shrink-0" />
                          <span>{item.label}</span>
                        </span>
                        {isAdmin && item.id === 'registration' && urgentVehicleAlertCount > 0 && (
                          <span
                            className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                              active
                                ? 'bg-white/25 text-white border border-white/30'
                                : 'bg-red-500/25 text-red-200'
                            }`}
                          >
                            {urgentVehicleAlertCount}
                          </span>
                        )}
                        {item.id === 'po' && currentMetrics.missingPoItemCount > 0 && (
                          <span
                            className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                              active
                                ? 'bg-white/25 text-white border border-white/30'
                                : 'bg-amber-500/25 text-amber-200'
                            }`}
                          >
                            {currentMetrics.missingPoItemCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-2 pt-4 border-t border-white/12">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setTabletDrawerOpen(false);
                      setImportModalOpen(true);
                    }}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/16 text-white text-xs font-semibold"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-blue-300" />
                    {t.header.importExcel} / CSV (UPSERT)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setTabletDrawerOpen(false);
                    onLogout();
                  }}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/18 hover:bg-red-500/28 text-red-200 text-xs font-semibold border border-red-400/35"
                >
                  <LogOut className="w-4 h-4" />
                  {t.header.logout}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area — padded on md/lg to clear fixed left navigation column */}
      <div className="flex-1 min-w-0 w-full flex flex-col relative z-10 md:pl-[76px] lg:pl-64 print:pl-0">
        {/* Top Bar: Sticky Frosted Glass Header */}
        <header className="sticky top-0 z-30 glass-panel-strong border-x-0! border-t-0! border-b border-white/80! px-3 sm:px-5 md:px-6 pt-3 md:py-3.5 pb-2.5 space-y-2.5 md:space-y-0 no-print safe-top w-full min-w-0">
          {/* Mobile Compact Top Row (< 768px) */}
          <div className="flex md:hidden items-center justify-between gap-2 relative min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setTabletDrawerOpen(true)}
                aria-label={lang === 'th' ? 'เปิดเมนูนำทาง' : 'Mở menu điều hướng'}
                className="min-w-[44px] min-h-[44px] rounded-xl glass-tile inline-flex items-center justify-center text-slate-700 shrink-0 touch-press"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="no-dark-remap w-9 h-9 rounded-xl bg-white/95 border border-emerald-400/40 p-1 flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
                <img
                  src={COMPANY_LOGO_SRC}
                  alt="THAI VIET CORPORATION"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-950 leading-tight truncate">
                  {activePage === 'dashboard' && (lang === 'th' ? 'กราฟสรุปภาพรวม' : 'BIỂU ĐỒ TỔNG QUAN')}
                  {activePage === 'orders' && t.nav.orders}
                  {activePage === 'registration' && t.nav.registration}
                  {activePage === 'fuel' && t.nav.fuel}
                  {activePage === 'vehicles' &&
                    (selectedVehicleId
                      ? lang === 'th'
                        ? 'ทะเบียนประวัติรถ'
                        : 'Hồ sơ phương tiện'
                      : t.nav.vehicles)}
                  {activePage === 'po' && t.nav.po}
                  {activePage === 'settings' && t.nav.settings}
                </h1>
                <div className="text-[11px] font-semibold text-slate-500 leading-tight truncate">
                  THAI VIET CORPORATION
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <LanguageSwitcher compactOnMobile />

              {isAdmin && activePage === 'dashboard' && (
                <DisplayCustomizePopover
                  isAdminMode={store.isAdminMode}
                  hiddenDashboardBlocks={store.hiddenDashboardBlocks}
                  hiddenReportTabs={store.hiddenReportTabs}
                  blockLabels={dashboardBlockLabels}
                  navTabs={navItems}
                  onToggleAdminMode={store.toggleAdminMode}
                  onToggleBlockVisibility={store.toggleDashboardBlockVisibility}
                  onToggleTabVisibility={store.toggleReportTabVisibility}
                  onResetAll={() => {
                    store.resetReportVisibility();
                    showToast(
                      lang === 'th'
                        ? 'กู้คืนการแสดงผลเริ่มต้นของรายงานทั้งหมดแล้ว'
                        : 'Đã khôi phục hiển thị mặc định toàn bộ báo cáo.'
                    );
                  }}
                />
              )}

              <button
                type="button"
                onClick={() => setMobileUserMenuOpen((prev) => !prev)}
                aria-label={t.header.logoutTitle}
                className={`min-w-[44px] min-h-[44px] rounded-xl glass-tile flex items-center justify-center touch-press ${
                  isAdmin ? 'text-blue-700' : 'text-emerald-700'
                }`}
              >
                {isAdmin ? <Shield className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </button>
            </div>

            {/* Mobile User Profile & Logout Popover */}
            <AnimatePresence>
              {mobileUserMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMobileUserMenuOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 max-w-[calc(100vw-1.5rem)] max-h-[80dvh] overflow-y-auto glass-panel-strong rounded-2xl p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start gap-2.5 pb-2.5 border-b border-slate-100">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isAdmin
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isAdmin ? <Shield className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-extrabold text-slate-950 break-words leading-snug">
                          {uiDisplayName}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
                              isAdmin
                                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {isAdmin ? 'Admin' : 'User'}
                          </span>
                          {profile?.vehicle_plate && (
                            <span className="font-mono text-[11px] font-semibold text-slate-600">
                              {profile.vehicle_plate}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileUserMenuOpen(false);
                          setImportModalOpen(true);
                        }}
                        className="w-full min-h-[44px] flex items-center gap-2 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-blue-700"
                      >
                        <Upload className="w-4 h-4" />
                        {t.header.importExcel} / CSV (UPSERT)
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMobileUserMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold"
                    >
                      <LogOut className="w-4 h-4" />
                      {t.header.logout}
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Single Unified Search Bar (< 768px, 100% width) */}
          <div className="md:hidden relative w-full flex items-center">
            <Search className="w-4 h-4 text-blue-600 absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={filters.searchQuery}
              onChange={(e) => updateFilters({ searchQuery: e.target.value })}
              placeholder={t.filters.quickSearchPlaceholder}
              aria-label={t.filters.quickSearchPlaceholder}
              className="glass-input w-full min-h-[44px] pl-10 pr-20 rounded-xl text-sm text-slate-900 placeholder:text-slate-500"
            />
            <div className="absolute right-1.5 flex items-center gap-0.5">
              {filters.searchQuery && (
                <button
                  type="button"
                  onClick={() => updateFilters({ searchQuery: '' })}
                  aria-label={t.filters.clearSearchAria}
                  className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                aria-label={t.header.quickSearchFull}
                title={t.header.quickSearchTitle}
                className="min-h-[34px] px-2.5 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold whitespace-nowrap"
              >
                {t.header.quickSearchShort}
              </button>
            </div>
          </div>

          {/* Tablet & Desktop Top Bar (>= 768px) */}
          <div className="hidden md:flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 max-w-[1520px] mx-auto w-full min-w-0">
            <div className="flex items-center gap-2.5 min-w-[200px] flex-1">
              <button
                type="button"
                onClick={() => setTabletDrawerOpen(true)}
                className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-tile text-slate-700 touch-press shrink-0"
                aria-label={t.nav.menuSection}
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="fluid-page-title font-extrabold tracking-tight text-slate-950 break-words leading-snug min-w-0">
                {activePage === 'dashboard' &&
                  (lang === 'th'
                    ? 'กราฟสรุปภาพรวม'
                    : 'BIỂU ĐỒ TỔNG QUAN')}
                {activePage === 'orders' && t.nav.orders}
                {activePage === 'registration' && t.nav.registration}
                {activePage === 'fuel' && t.nav.fuel}
                {activePage === 'vehicles' &&
                  (selectedVehicleId
                    ? lang === 'th'
                      ? 'ทะเบียนประวัติรถโดยละเอียด'
                      : 'Hồ sơ chi tiết phương tiện'
                    : t.vehiclesView.title)}
                {activePage === 'po' && t.poView.title}
                {activePage === 'settings' && t.settingsView.title}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 max-w-full">
              {/* Single Unified Search Input (>= 768px) */}
              <div className="relative flex items-center w-52 lg:w-64 xl:w-72 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={filters.searchQuery}
                  onChange={(e) => updateFilters({ searchQuery: e.target.value })}
                  placeholder={t.filters.quickSearchPlaceholder}
                  aria-label={t.filters.quickSearchPlaceholder}
                  className="glass-input w-full min-h-[40px] pl-9 pr-16 rounded-xl text-xs text-slate-900 placeholder:text-slate-500"
                />
                <div className="absolute right-1.5 flex items-center gap-1">
                  {filters.searchQuery && (
                    <button
                      type="button"
                      onClick={() => updateFilters({ searchQuery: '' })}
                      aria-label={t.filters.clearSearchAria}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSearchModalOpen(true)}
                    title={t.header.quickSearchTitle}
                    className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 hover:bg-blue-50 text-slate-600 hover:text-blue-700 shrink-0 transition-colors"
                  >
                    Ctrl K
                  </button>
                </div>
              </div>

              {isAdmin && activePage === 'dashboard' && (
                <DisplayCustomizePopover
                  isAdminMode={store.isAdminMode}
                  hiddenDashboardBlocks={store.hiddenDashboardBlocks}
                  hiddenReportTabs={store.hiddenReportTabs}
                  blockLabels={dashboardBlockLabels}
                  navTabs={navItems}
                  onToggleAdminMode={store.toggleAdminMode}
                  onToggleBlockVisibility={store.toggleDashboardBlockVisibility}
                  onToggleTabVisibility={store.toggleReportTabVisibility}
                  onResetAll={() => {
                    store.resetReportVisibility();
                    showToast(
                      lang === 'th'
                        ? 'กู้คืนการแสดงผลเริ่มต้นของรายงานทั้งหมดแล้ว'
                        : 'Đã khôi phục hiển thị mặc định toàn bộ báo cáo.'
                    );
                  }}
                />
              )}

              {/* Prominent Top-Right Flag Switcher */}
              <LanguageSwitcher compactOnMobile />
            </div>
          </div>
        </header>

        {/* Print-only executive header for PDF export */}
        <div className="print-only px-6 pt-2 pb-4 border-b border-slate-300 mb-4">
          <div className="flex items-baseline justify-between">
            <h1 className="text-xl font-extrabold text-slate-900">
              {t.print.reportTitle} — {currentRange.label.toUpperCase()}
            </h1>
            <span className="text-xs font-mono text-slate-600">
              {t.print.printedAtPrefix} {formatDateTimeVN(store.lastUpdated)}
            </span>
          </div>
        </div>

        {/* Main Viewport — reserves clearance for mobile fixed bottom nav bar + safe-area */}
        <main className="flex-1 px-3 sm:px-5 md:px-6 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] md:pb-10 pt-4 space-y-4 w-full max-w-[1560px] mx-auto min-w-0">
          {/* Demo Mode Active Banner */}
          {demoMode && (
            <div className="glass-panel rounded-2xl border-indigo-400/55! bg-linear-to-r! from-indigo-500/22! via-indigo-950/65! to-cyan-500/16! px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 no-print">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-100">
                <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>
                  <strong>{t.banners.demoModeActiveTitle}</strong> — {t.banners.demoModeActiveDesc}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDemoMode(false);
                  showToast(t.toasts.demoDisabled);
                }}
                className="px-3 py-1 rounded-lg glass-tile text-indigo-800 text-xs font-bold whitespace-nowrap"
              >
                {t.banners.exitDemoMode}
              </button>
            </div>
          )}

          {/* Global Filter Bar on analytical & ledger pages */}
          {(activePage === 'dashboard' || activePage === 'orders' || activePage === 'po') && (
            <GlobalFilterBar
              filters={filters}
              onChange={updateFilters}
              onResetAll={resetAllFilters}
              vehicles={activeDataset.vehicles}
              orders={activeDataset.orders}
              items={activeDataset.items}
              lastUpdated={store.lastUpdated}
              isSyncing={store.isSyncing}
              onRefresh={store.refreshData}
              onExportExcel={handleExportExcel}
              onExportPdf={handleExportPdf}
              demoMode={demoMode}
              onToggleDemoMode={() => {
                setDemoMode((prev) => {
                  const next = !prev;
                  showToast(next ? t.toasts.demoEnabled : t.toasts.demoDisabled);
                  return next;
                });
              }}
            />
          )}

          {/* Page Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activePage}_${selectedVehicleId ?? 'list'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4 min-w-0"
            >
              {isAdmin && activePage === 'dashboard' && (
                <>
                  {/* Smart Empty State Banner */}
                  {isEmptyPeriod && (
                    <div className="glass-panel rounded-2xl border-blue-300/75! px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20 flex items-center justify-center shrink-0">
                          <Calendar className="w-4.5 h-4.5" />
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug break-words">
                          {fmt(t.banners.emptyPeriodTitle, { period: currentRange.label })}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {filters.periodPreset !== 'quarter' && (
                          <button
                            type="button"
                            onClick={() => updateFilters({ periodPreset: 'quarter' })}
                            className="px-3.5 py-2 rounded-xl glass-tile text-slate-800 text-xs font-semibold whitespace-nowrap touch-press"
                          >
                            {t.banners.viewThisQuarter}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setDemoMode(true);
                            showToast(t.toasts.demoEnabled);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-button-primary text-white text-xs font-semibold whitespace-nowrap touch-press"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {t.banners.enableDemoData}
                        </button>
                      </div>
                    </div>
                  )}

                  {isDashboardLoading ? (
                    <DashboardSkeleton />
                  ) : (
                    /* Dynamic Overview Blocks (ordered by store.dashboardBlockOrder, cleanly hidden if toggled off) */
                    (() => {
                      const visibleDashboardBlocks = store.dashboardBlockOrder.filter(
                        (id) => !isBlockHidden(id)
                      );
                      const moveVisibleDashboardBlock = (
                        blockId: DashboardBlockId,
                        delta: number
                      ) => {
                        const visIdx = visibleDashboardBlocks.indexOf(blockId);
                        const targetId = visibleDashboardBlocks[visIdx + delta];
                        if (targetId) {
                          store.reorderDashboardBlocks(blockId, targetId);
                        } else {
                          store.moveDashboardBlock(blockId, delta < 0 ? 'up' : 'down');
                        }
                      };

                      return visibleDashboardBlocks.map((blockId, visIdx) => {
                        const cornerControls = (
                          <CornerMoveControls
                            axis="vertical"
                            index={visIdx}
                            total={visibleDashboardBlocks.length}
                            onMoveDelta={(delta) => moveVisibleDashboardBlock(blockId, delta)}
                            {...dashboardBlockDnd.getDragHandlers(blockId)}
                          />
                        );
                        const isDrop = dashboardBlockDnd.dragOverId === blockId;
                        let content: React.ReactNode = null;

                        if (blockId === 'kpi_summary') {
                          content = (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2 px-1">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                  {lang === 'th' ? 'ตัวชี้วัดหลัก (KPI)' : 'Chỉ số tổng quan (KPI)'}
                                </span>
                                {cornerControls}
                              </div>
                              <KpiSummaryRow
                                currentMetrics={currentMetrics}
                                prevMetrics={prevMetrics}
                                vehicles={activeDataset.vehicles}
                                periodLabel={currentRange.label}
                                prevLabel={prevRange.label}
                                liveTodayISO={liveDateKey}
                                isLoading={false}
                                onFilterByMissingPo={() => updateFilters({ poNumber: '__MISSING__' })}
                                onOpenVehiclesTab={() => navigateToPage('registration')}
                              />
                            </div>
                          );
                        } else if (blockId === 'fuel_overview') {
                          content = (
                            <FuelConsumptionSection
                              vehicles={activeDataset.vehicles}
                              selectedMonth={filters.selectedMonth || currentYearMonth}
                              filters={{
                                plateKey: filters.plateKey,
                                vehicleType: filters.vehicleType,
                                department: filters.department,
                              }}
                              mode="overview"
                              demoMode={demoMode}
                              onChangeMonth={(nextMonth) => {
                                const range = getMonthDateRange(nextMonth);
                                updateFilters({
                                  periodPreset: 'month',
                                  selectedMonth: nextMonth,
                                  customStartDate: range.start,
                                  customEndDate: range.end,
                                });
                              }}
                              onOpenFuelEntryTab={() => navigateToPage('fuel')}
                              onSaveFuelRecord={store.saveFuelMonthlyRecord}
                              onOpenVehicle={openVehicleProfile}
                              onNotify={showToast}
                              cornerControls={cornerControls}
                            />
                          );
                        } else if (blockId === 'charts') {
                          content = (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2 px-1">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                  {lang === 'th' ? 'กราฟวิเคราะห์ข้อมูล' : 'Phân tích biểu đồ'}
                                </span>
                                {cornerControls}
                              </div>
                              <DashboardCharts
                                dailyData={dailyData}
                                categoryData={categoryData}
                                topVehicles={topVehicles}
                                poData={poData}
                                sixMonthSeries={sixMonthSeries}
                                recurringItems={recurringItems}
                                actionByCategory={actionByCategory}
                                totalCategoryCost={currentMetrics.totalCost}
                                monthlyBudget={store.monthlyBudget}
                                periodLabel={currentRange.label}
                                prevLabel={prevRange.label}
                                activeCategory={filters.category}
                                activePo={filters.poNumber}
                                activePlateKey={filters.plateKey}
                                canCreateOrder={!demoMode}
                                onCreateOrder={!demoMode ? () => openNewOrder() : undefined}
                                onEnableDemoMode={
                                  !demoMode
                                    ? () => {
                                        setDemoMode(true);
                                        showToast(t.toasts.demoEnabled);
                                      }
                                    : undefined
                                }
                                onFilterChange={updateFilters}
                                onOpenVehicle={openVehicleProfile}
                              />
                            </div>
                          );
                        }

                        if (!content) return null;

                        return (
                          <motion.div
                            key={blockId}
                            layout="position"
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            {...dashboardBlockDnd.getDropZoneProps(blockId)}
                            className={`rounded-2xl transition-shadow ${
                              isDrop ? 'ring-2 ring-cyan-400/75' : ''
                            }`}
                          >
                            {content}
                          </motion.div>
                        );
                      });
                    })()
                  )}
                </>
              )}

              {activePage === 'orders' && (
                <div className="space-y-4">
                  {ordersTabOrder.map((blockId, idx) => {
                    const cornerControls = (
                      <CornerMoveControls
                        axis="vertical"
                        index={idx}
                        total={ordersTabOrder.length}
                        onMoveDelta={(delta) => moveOrdersTabBlock(blockId, delta)}
                        {...ordersTabDnd.getDragHandlers(blockId)}
                      />
                    );
                    const isDrop = ordersTabDnd.dragOverId === blockId;

                    if (blockId === 'comparison') {
                      return (
                        <motion.div
                          key={blockId}
                          layout="position"
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          {...ordersTabDnd.getDropZoneProps(blockId)}
                          className={`rounded-2xl transition-shadow ${
                            isDrop ? 'ring-2 ring-cyan-400/75' : ''
                          }`}
                        >
                          <ComparisonOverview
                            title={monthlyStatusTitle}
                            periodLabel={formatMonthLabel(currentYearMonth, lang)}
                            prevLabel={formatMonthLabel(prevCalendarMonth, lang)}
                            vehicleStatuses={vehicleStatuses}
                            liveTodayISO={liveDateKey}
                            activePlateKey={filters.plateKey}
                            onOpenVehicle={openVehicleProfile}
                            onOpenVehicleDrawer={(v) => setDrawerVehicleId(v.id)}
                            onToggleCrossFilterPlate={handleToggleCrossFilterPlate}
                            canCreateOrder={!demoMode}
                            onOpenNewOrderForVehicle={
                              !demoMode ? (vid) => openNewOrder(vid) : undefined
                            }
                            cornerControls={cornerControls}
                          />
                        </motion.div>
                      );
                    }

                    if (blockId === 'history') {
                      return (
                        <motion.div
                          key={blockId}
                          layout="position"
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          {...ordersTabDnd.getDropZoneProps(blockId)}
                          className={`rounded-2xl transition-shadow ${
                            isDrop ? 'ring-2 ring-cyan-400/75' : ''
                          }`}
                        >
                          <VehicleMaintenanceHistoryTable
                            vehicles={activeDataset.vehicles}
                            allOrders={
                              filterEnrichedOrders(
                                activeDataset.vehicles,
                                activeDataset.orders,
                                activeDataset.items,
                                { ...filters, plateKey: '' },
                                undefined,
                                true
                              ).orders
                            }
                            periodOrders={
                              filterEnrichedOrders(
                                activeDataset.vehicles,
                                activeDataset.orders,
                                activeDataset.items,
                                { ...filters, plateKey: '' },
                                currentRange,
                                false
                              ).orders
                            }
                            periodLabel={currentRange.label}
                            activePlateKey={filters.plateKey}
                            canModifyOrders={isAdmin && !demoMode}
                            onSelectPlateFilter={(plate) => updateFilters({ plateKey: plate })}
                            onOpenVehicle={openVehicleProfile}
                            onEditOrder={openEditOrder}
                            cornerControls={cornerControls}
                          />
                        </motion.div>
                      );
                    }

                    return (
                      <motion.div
                        key={blockId}
                        layout="position"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        {...ordersTabDnd.getDropZoneProps(blockId)}
                        className={`space-y-4 rounded-2xl transition-shadow ${
                          isDrop ? 'ring-2 ring-cyan-400/75' : ''
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 no-print">
                          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl glass-segment">
                            <button
                              type="button"
                              onClick={() => updateFilters({ poNumber: '', serviceType: '' })}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                                !filters.poNumber && !filters.serviceType
                                  ? 'tab-3d-active'
                                  : 'tab-3d'
                              }`}
                            >
                              {t.filters.all} ({currentFiltered.orders.length})
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateFilters({
                                  poNumber: filters.poNumber === '__MISSING__' ? '' : '__MISSING__',
                                })
                              }
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                                filters.poNumber === '__MISSING__'
                                  ? 'tab-3d-active-amber'
                                  : 'tab-3d text-amber-900!'
                              }`}
                            >
                              {t.filters.missingPoOption}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateFilters({
                                  serviceType:
                                    filters.serviceType === 'Sửa chữa đột xuất'
                                      ? ''
                                      : 'Sửa chữa đột xuất',
                                })
                              }
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                                filters.serviceType === 'Sửa chữa đột xuất'
                                  ? 'tab-3d-active'
                                  : 'tab-3d'
                              }`}
                            >
                              {translateServiceType('Sửa chữa đột xuất', lang)}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!demoMode && (
                              <button
                                type="button"
                                onClick={() => openNewOrder()}
                                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl glass-button-primary text-white text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-press"
                              >
                                <Plus className="w-4 h-4 shrink-0" />
                                {t.header.addOrderShort}
                              </button>
                            )}
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => setImportModalOpen(true)}
                                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl glass-tile text-xs font-semibold text-blue-800 touch-press"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                {t.header.importExcel} / CSV
                              </button>
                            )}
                          </div>
                        </div>

                        <OrdersTable
                          orders={currentFiltered.orders}
                          canModifyOrders={isAdmin && !demoMode}
                          title={`${t.nav.orders} — ${currentRange.label}`}
                          subtitle={
                            lang === 'th'
                              ? 'คลิกที่แถวใดก็ได้เพื่อดูรายการซ่อม อะไหล่ และเลขที่ PO'
                              : 'Bấm vào bất kỳ dòng nào để xem danh sách hạng mục, phụ tùng và số PO'
                          }
                          onOpenVehicle={openVehicleProfile}
                          onEditOrder={openEditOrder}
                          onDeleteOrder={(id) => {
                            if (!isAdmin || demoMode) return;
                            store.deleteOrder(id);
                            showToast(t.toasts.orderDeleted);
                          }}
                          onFilterByPo={(po) => updateFilters({ poNumber: po })}
                          onAddNew={!demoMode ? () => openNewOrder() : undefined}
                          crossFilterChips={crossFilterChips}
                          onClearAllCrossFilters={resetAllFilters}
                          cornerControls={cornerControls}
                        />
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {activePage === 'registration' && (
                <RegistrationTabView
                  alerts={alerts}
                  vehicles={activeDataset.vehicles}
                  liveTodayISO={liveDateKey}
                  isAdmin={isAdmin}
                  demoMode={demoMode}
                  onOpenVehicle={openVehicleProfile}
                  onApplyFilter={(patch) => updateFilters(patch)}
                  onOpenNewOrderForVehicle={!demoMode ? (vid) => openNewOrder(vid) : undefined}
                  onUpdateRegistrationDate={(vehicleId, nextDate) => {
                    if (!isAdmin || demoMode) return;
                    const res = store.updateVehicle(vehicleId, {
                      registration_due_date: nextDate,
                    });
                    if (res.ok) {
                      const plateStr =
                        store.vehicles.find((x) => x.id === vehicleId)?.plate || '';
                      showToast(fmt(t.toasts.vehicleUpdated, { plate: plateStr }));
                    }
                  }}
                />
              )}

              {activePage === 'fuel' && (
                <FuelConsumptionSection
                  vehicles={activeDataset.vehicles}
                  selectedMonth={filters.selectedMonth || currentYearMonth}
                  filters={{
                    plateKey: filters.plateKey,
                    vehicleType: filters.vehicleType,
                    department: filters.department,
                  }}
                  mode="entry"
                  demoMode={demoMode}
                  onChangeMonth={(nextMonth) => {
                    const range = getMonthDateRange(nextMonth);
                    updateFilters({
                      periodPreset: 'month',
                      selectedMonth: nextMonth,
                      customStartDate: range.start,
                      customEndDate: range.end,
                    });
                  }}
                  onSaveFuelRecord={store.saveFuelMonthlyRecord}
                  onOpenVehicle={openVehicleProfile}
                  onNotify={showToast}
                />
              )}

              {activePage === 'vehicles' && (
                <VehiclesView
                  vehicles={store.vehicles}
                  allOrders={store.orders}
                  allItems={store.items}
                  selectedVehicleId={selectedVehicleId}
                  isAdmin={isAdmin}
                  currentUserId={user?.id ?? null}
                  assignedVehiclePlate={profile?.vehicle_plate ?? null}
                  onSelectVehicle={(vid) => {
                    setSelectedVehicleId(vid);
                    if (vid) {
                      const v = store.vehicles.find((x) => x.id === vid);
                      if (v) store.pushRecentPlate(v.plate);
                    }
                  }}
                  onAddVehicle={(payload, opts) => {
                    const res = handleGuardedAddVehicle(payload);
                    if (res.ok && !opts?.silent) {
                      showToast(fmt(t.toasts.vehicleCreated, { plate: res.vehicle.plate }));
                    }
                    return res;
                  }}
                  onUpdateVehicle={(id, upd, opts) => {
                    if (!isAdmin) {
                      return {
                        ok: false,
                        error:
                          lang === 'th'
                            ? 'เฉพาะ Admin เท่านั้นที่มีสิทธิ์แก้ไขข้อมูลรถ'
                            : 'Chỉ Admin mới có quyền cập nhật thông tin xe.',
                      };
                    }
                    const res = store.updateVehicle(id, upd);
                    if (res.ok && !opts?.silent) {
                      const plateStr = upd.plate || store.vehicles.find((x) => x.id === id)?.plate || '';
                      showToast(fmt(t.toasts.vehicleUpdated, { plate: plateStr }));
                    }
                    return res;
                  }}
                  onDeleteVehicle={store.deleteVehicle}
                  onOpenNewOrderForVehicle={(vid) => openNewOrder(vid)}
                  onEditOrder={openEditOrder}
                  onDeleteOrder={(id) => {
                    if (!isAdmin) return;
                    store.deleteOrder(id);
                    showToast(t.toasts.orderDeleted);
                  }}
                  onFilterByPo={handleFilterByPoAndGoDashboard}
                  onNotify={showToast}
                />
              )}

              {activePage === 'po' && (
                <PoTrackingView
                  filteredItems={currentFiltered.items}
                  canAssignPo={isAdmin && !demoMode}
                  onFilterByPo={handleFilterByPoAndGoDashboard}
                  onAssignPo={(itemId, po) => {
                    if (!isAdmin || demoMode) return;
                    store.assignPoToItem(itemId, po);
                    showToast(
                      lang === 'th'
                        ? `บันทึกเลขที่ PO ${po.trim().toUpperCase()} เรียบร้อยแล้ว`
                        : `Đã gắn số PO ${po.trim().toUpperCase()} cho hạng mục.`
                    );
                  }}
                  onEditOrder={(orderId) => {
                    const targetOrder =
                      currentFiltered.orders.find((o) => o.id === orderId) ??
                      filterEnrichedOrders(
                        activeDataset.vehicles,
                        activeDataset.orders,
                        activeDataset.items,
                        { ...filters, plateKey: '', poNumber: '', serviceType: '' },
                        undefined,
                        true
                      ).orders.find((o) => o.id === orderId);
                    if (targetOrder) {
                      openEditOrder(targetOrder);
                    }
                  }}
                  onOpenVehicle={openVehicleProfile}
                />
              )}

              {isAdmin && activePage === 'settings' && (
                <SettingsAuditView
                  auditLogs={store.auditLogs}
                  vehicles={store.vehicles}
                  isAdmin={isAdmin}
                  vehicleCount={store.vehicles.length}
                  orderCount={store.orders.length}
                  itemCount={store.items.length}
                  onOpenImport={() => setImportModalOpen(true)}
                  onExportExcel={handleExportExcel}
                  onUpdateVehicle={(id, upd, opts) => {
                    const res = store.updateVehicle(id, upd);
                    if (res.ok && !opts?.silent) {
                      const plateStr = upd.plate || store.vehicles.find((x) => x.id === id)?.plate || '';
                      showToast(fmt(t.toasts.vehicleUpdated, { plate: plateStr }));
                    }
                    return res;
                  }}
                  onDeleteVehicle={store.deleteVehicle}
                  onRefreshFleet={store.refreshData}
                  onNotify={showToast}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (< 768px) */}
      <nav
        aria-label={t.nav.menuSection}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-panel-strong border-x-0! border-b-0! border-t border-white/85! px-1.5 pt-1 safe-bottom no-print shadow-[0_-8px_28px_-10px_rgba(15,23,42,0.18)]"
      >
        <div className="grid grid-flow-col auto-cols-[minmax(68px,1fr)] overflow-x-auto scroll-snap-x gap-1.5 items-stretch py-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            const badgeCount =
              isAdmin && item.id === 'registration' && urgentVehicleAlertCount > 0
                ? urgentVehicleAlertCount
                : item.id === 'po' && currentMetrics.missingPoItemCount > 0
                ? currentMetrics.missingPoItemCount
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToPage(item.id)}
                className={`relative min-w-0 min-h-[54px] py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 font-bold ${
                  active ? 'tab-3d-active' : 'tab-3d'
                }`}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" />
                  {badgeCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-red-600 text-white font-mono text-[9px] font-bold flex items-center justify-center shadow-xs">
                      {badgeCount}
                    </span>
                  )}
                </span>
                <span className="text-[11px] leading-tight text-center whitespace-nowrap truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:bottom-6 right-3 md:right-6 left-3 md:left-auto z-50 glass-panel-strong px-4 py-3 rounded-xl border-emerald-300/80! shadow-xl flex items-center gap-2 text-xs font-semibold text-slate-950 no-print"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="break-words">{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vehicle Quick Slide-over Drawer */}
      <VehicleQuickDrawer
        vehicle={drawerVehicle}
        allOrders={activeDataset.orders}
        allItems={activeDataset.items}
        liveTodayISO={liveDateKey}
        isFilteredByThisVehicle={Boolean(
          drawerVehicle &&
            normalizePlateKey(filters.plateKey) === normalizePlateKey(drawerVehicle.plate)
        )}
        canCreateOrderForVehicle={Boolean(drawerVehicle && !demoMode)}
        canEditOrders={isAdmin && !demoMode}
        onClose={() => setDrawerVehicleId(null)}
        onToggleFilterByVehicle={handleToggleCrossFilterPlate}
        onOpenFullProfile={(vid, plate) => {
          setDrawerVehicleId(null);
          if (demoMode) {
            setDemoMode(false);
            showToast(t.toasts.demoDisabled);
          }
          setSelectedVehicleId(vid);
          if (plate) store.pushRecentPlate(plate);
          setActivePage('vehicles');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onCreateOrderForVehicle={!demoMode ? (vid) => openNewOrder(vid) : undefined}
        onEditOrder={openEditOrder}
      />

      {/* Modals */}
      <OrderFormModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        isAdmin={isAdmin}
        editingOrder={isAdmin ? editingOrder : null}
        preselectedVehicleId={preselectedVehicleId}
        vehicles={store.vehicles}
        allOrders={store.orders}
        allItems={store.items}
        onQuickCreateVehicle={handleGuardedAddVehicle}
        onBulkAddPlates={handleGuardedBulkAddPlates}
        onSaveOrder={(orderPayload, itemPayloads) => {
          if (!isAdmin) return;
          const savedId = store.saveOrder(orderPayload, itemPayloads);
          if (!savedId) return;
          const targetKey = normalizePlateKey(orderPayload.vehicle_id);
          const plateStr =
            store.vehicles.find(
              (v) =>
                v.id === orderPayload.vehicle_id ||
                v.plate === orderPayload.vehicle_id ||
                (targetKey && v.plate_key === targetKey)
            )?.plate || orderPayload.vehicle_id;
          showToast(
            orderPayload.id
              ? fmt(t.toasts.orderUpdated, { plate: plateStr })
              : fmt(t.toasts.orderCreated, { plate: plateStr })
          );
        }}
        onAppendToExistingOrder={(orderId, newItems) => {
          if (!isAdmin) return;
          store.appendItemsToExistingOrder(orderId, newItems);
          showToast(
            fmt(t.toasts.orderMerged, {
              count: newItems.length,
              date: '',
            })
          );
        }}
      />

      {isAdmin && (
        <ExcelImportModal
          isOpen={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          vehicles={store.vehicles}
          orders={store.orders}
          items={store.items}
          onConfirmImport={(rows) => {
            const res = store.upsertImportRows(rows);
            showToast(
              lang === 'th'
                ? `นำเข้า Excel สำเร็จ: เพิ่มใหม่ +${res.inserted}, อัปเดต ${res.updated} รายการ (UPSERT)`
                : `Đã nhập Excel: +${res.inserted} mới, ${res.updated} cập nhật (UPSERT).`
            );
            return res;
          }}
        />
      )}

      <GlobalSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        vehicles={activeDataset.vehicles}
        orders={activeDataset.orders}
        items={activeDataset.items}
        recentPlates={store.recentPlates}
        onSelectVehicle={openVehicleProfile}
        onFilterByPo={handleFilterByPoAndGoDashboard}
        onFilterBySearch={(q) => {
          updateFilters({ searchQuery: q });
          setActivePage(isAdmin ? 'dashboard' : 'orders');
        }}
      />
    </div>
  );
}

export default function App() {
  const { session, loading, signOut } = useAuth();
  const [viewStage, setViewStage] = useState<'checking' | 'lamp' | 'revealing' | 'dashboard'>(
    'checking'
  );
  const [cameFromLamp, setCameFromLamp] = useState(false);
  const [lampInstanceKey, setLampInstanceKey] = useState(0);

  // Sync auth state without interrupting an active lamp light-bloom transition
  useEffect(() => {
    if (loading) return;

    if (!session) {
      setCameFromLamp(false);
      setViewStage((prev) => {
        if (prev !== 'lamp') {
          setLampInstanceKey((k) => k + 1);
        }
        return 'lamp';
      });
      return;
    }

    // Valid session found on initial app open -> go directly to dashboard (no lamp)
    setViewStage((prev) => (prev === 'checking' ? 'dashboard' : prev));
  }, [loading, session]);

  const handleLogout = async () => {
    await signOut();
    setCameFromLamp(false);
    setLampInstanceKey((k) => k + 1);
    setViewStage('lamp');
  };

  // While checking initial session, show dark matching canvas so neither dashboard nor lamp flashes
  if (loading || viewStage === 'checking') {
    return (
      <div
        className="fixed inset-0"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 0, #0c1424, #04060a 70%)',
        }}
        aria-busy="true"
      />
    );
  }

  // Unauthenticated or waiting for LoginLamp bloom to complete: NEVER render dashboard before auth
  const showDashboard = Boolean(session) && (viewStage === 'revealing' || viewStage === 'dashboard');
  const showLamp = !session || viewStage === 'lamp' || viewStage === 'revealing';
  const shouldAnimateReveal = cameFromLamp && viewStage === 'revealing';

  return (
    <>
      {showDashboard && (
        /* Single persistent wrapper with no resting CSS transform so DashboardApp never remounts and position:fixed bars stay anchored to viewport on iOS Safari */
        <div
          key="dashboard-shell"
          className={shouldAnimateReveal ? 'w-full animate-dashboard-reveal' : 'w-full'}
        >
          <DashboardApp onLogout={handleLogout} />
        </div>
      )}

      {showLamp && (
        <LoginLamp
          key={lampInstanceKey}
          onRevealDashboard={() => {
            setCameFromLamp(true);
            setViewStage('revealing');
          }}
          onTransitionComplete={() => {
            setViewStage('dashboard');
          }}
        />
      )}
    </>
  );
}
