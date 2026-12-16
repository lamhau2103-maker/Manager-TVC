import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  ChevronRight,
  Fuel,
  Gauge,
  Loader2,
  Minus,
  PencilLine,
  Save,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CornerMoveControls,
  useDragDropReorder,
  usePersistedOrder,
} from './ReorderableLayout';
import { FuelMonthlyRecord, GlobalFilters, Vehicle } from '../types';
import {
  buildMonthlyFuelAnalytics,
  computeFuelNormPer100Km,
  VehicleFuelAnalyticsRow,
} from '../utils/analytics';
import {
  formatCompactVND,
  formatFuelNorm,
  formatMonthLabel,
  formatShortMonth,
  formatVND,
} from '../utils/format';
import { useLanguage } from '../contexts/LanguageContext';
import { translateDriverLabel, translateVehicleType } from '../i18n/translations';

interface FuelDraftRow {
  startKm: string;
  endKm: string;
  fuelLiters: string;
  fuelCost: string;
  dirty: boolean;
}

interface FuelConsumptionSectionProps {
  vehicles: Vehicle[];
  selectedMonth: string;
  filters: Pick<GlobalFilters, 'plateKey' | 'vehicleType' | 'department'>;
  mode?: 'overview' | 'entry';
  demoMode?: boolean;
  onChangeMonth?: (month: string) => void;
  onOpenFuelEntryTab?: () => void;
  onSaveFuelRecord: (
    vehicleId: string,
    record: Omit<FuelMonthlyRecord, 'updated_at'>
  ) => Promise<{ ok: boolean; error?: string }>;
  onOpenVehicle?: (vehicleId: string, plate?: string) => void;
  onNotify?: (msg: string) => void;
  cornerControls?: React.ReactNode;
}

function sanitizeIntegerInput(raw: string): string {
  return raw.replace(/[^0-9]/g, '');
}

function sanitizeDecimalInput(raw: string): string {
  const normalized = raw.replace(/,/g, '.').replace(/[^0-9.]/g, '');
  const firstDot = normalized.indexOf('.');
  if (firstDot === -1) return normalized;
  const intPart = normalized.slice(0, firstDot);
  const decPart = normalized.slice(firstDot + 1).replace(/\./g, '');
  return `${intPart || '0'}.${decPart}`;
}

function handleNumericKeyDown(
  e: React.KeyboardEvent<HTMLInputElement>,
  allowDecimal: boolean
) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const allowedControlKeys = [
    'Backspace',
    'Delete',
    'Tab',
    'Escape',
    'Enter',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Home',
    'End',
  ];
  if (allowedControlKeys.includes(e.key)) return;
  if (/^[0-9]$/.test(e.key)) return;
  if (allowDecimal && (e.key === '.' || e.key === ',')) {
    const val = e.currentTarget.value;
    const selStart = e.currentTarget.selectionStart ?? val.length;
    const selEnd = e.currentTarget.selectionEnd ?? val.length;
    const remaining = val.slice(0, selStart) + val.slice(selEnd);
    if (!remaining.includes('.')) return;
  }
  if (e.key.length === 1) {
    e.preventDefault();
  }
}

function buildInitialDrafts(
  vehicles: Vehicle[],
  selectedMonth: string
): Record<string, FuelDraftRow> {
  const map: Record<string, FuelDraftRow> = {};
  for (const v of vehicles) {
    const rec = v.fuel_records?.[selectedMonth];
    map[v.id] = {
      startKm: rec && rec.start_km > 0 ? String(rec.start_km) : '',
      endKm: rec && rec.end_km > 0 ? String(rec.end_km) : '',
      fuelLiters: rec && rec.fuel_liters > 0 ? String(rec.fuel_liters) : '',
      fuelCost: rec && rec.fuel_cost > 0 ? String(rec.fuel_cost) : '',
      dirty: false,
    };
  }
  return map;
}

export const FuelConsumptionSection: React.FC<FuelConsumptionSectionProps> = ({
  vehicles,
  selectedMonth,
  filters,
  mode = 'overview',
  demoMode = false,
  onChangeMonth,
  onOpenFuelEntryTab,
  onSaveFuelRecord,
  onOpenVehicle,
  onNotify,
  cornerControls,
}) => {
  const { lang, t } = useLanguage();
  const numLocale = lang === 'th' ? 'en-US' : 'vi-VN';
  const [chartMetric, setChartMetric] = useState<'norm' | 'cost'>('norm');
  const [drafts, setDrafts] = useState<Record<string, FuelDraftRow>>(() =>
    buildInitialDrafts(vehicles, selectedMonth)
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savingAll, setSavingAll] = useState(false);
  const [rowError, setRowError] = useState<Record<string, string>>({});
  const [spikeModalOpen, setSpikeModalOpen] = useState(false);

  const {
    order: overviewSubOrder,
    moveByDelta: moveOverviewSub,
    moveToTarget: moveOverviewSubTarget,
  } = usePersistedOrder<'fuel_kpis' | 'fuel_chart'>('fuel_overview_sub_v1', [
    'fuel_kpis',
    'fuel_chart',
  ]);
  const overviewSubDnd = useDragDropReorder<'fuel_kpis' | 'fuel_chart'>(moveOverviewSubTarget);

  const {
    order: fuelKpiOrder,
    moveByDelta: moveFuelKpi,
    moveToTarget: moveFuelKpiTarget,
  } = usePersistedOrder<'total_cost' | 'avg_norm' | 'total_distance' | 'spikes'>(
    'fuel_kpi_cards_v1',
    ['total_cost', 'avg_norm', 'total_distance', 'spikes']
  );
  const fuelKpiDnd = useDragDropReorder<'total_cost' | 'avg_norm' | 'total_distance' | 'spikes'>(
    moveFuelKpiTarget
  );

  const {
    order: entrySubOrder,
    moveByDelta: moveEntrySub,
    moveToTarget: moveEntrySubTarget,
  } = usePersistedOrder<'fuel_entry_table' | 'fuel_formula_guide'>('fuel_entry_sub_v1', [
    'fuel_entry_table',
    'fuel_formula_guide',
  ]);
  const entrySubDnd = useDragDropReorder<'fuel_entry_table' | 'fuel_formula_guide'>(
    moveEntrySubTarget
  );

  useEffect(() => {
    if (!spikeModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSpikeModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [spikeModalOpen]);

  // Sync drafts cleanly when selectedMonth or persisted vehicle fuel records change (preserving dirty rows)
  useEffect(() => {
    setDrafts((prev) => {
      const next: Record<string, FuelDraftRow> = {};
      for (const v of vehicles) {
        const existing = prev[v.id];
        if (existing?.dirty) {
          next[v.id] = existing;
        } else {
          const rec = v.fuel_records?.[selectedMonth];
          next[v.id] = {
            startKm: rec && rec.start_km > 0 ? String(rec.start_km) : '',
            endKm: rec && rec.end_km > 0 ? String(rec.end_km) : '',
            fuelLiters: rec && rec.fuel_liters > 0 ? String(rec.fuel_liters) : '',
            fuelCost: rec && rec.fuel_cost > 0 ? String(rec.fuel_cost) : '',
            dirty: false,
          };
        }
      }
      return next;
    });
    setRowError({});
  }, [vehicles, selectedMonth]);

  // Reset dirty flags when month switches explicitly
  useEffect(() => {
    setDrafts(buildInitialDrafts(vehicles, selectedMonth));
    setRowError({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth]);

  const summary = useMemo(
    () => buildMonthlyFuelAnalytics(vehicles, selectedMonth, filters),
    [vehicles, selectedMonth, filters]
  );

  const monthLabel = formatMonthLabel(summary.month, lang);
  const prevMonthLabel = formatMonthLabel(summary.prevMonth, lang);
  const shortCur = formatShortMonth(summary.month, lang);
  const shortPrev = formatShortMonth(summary.prevMonth, lang);

  const chartData = useMemo(
    () =>
      summary.rows
        .filter(
          (r) =>
            r.normPer100Km !== null ||
            r.prevNormPer100Km !== null ||
            r.fuelCost > 0 ||
            r.prevFuelCost > 0
        )
        .map((r) => ({
          plate: r.vehicle.plate,
          vehicleId: r.vehicle.id,
          driver: r.vehicle.driver_name,
          currentNorm:
            r.normPer100Km !== null ? Number(formatFuelNorm(r.normPer100Km)) : 0,
          prevNorm:
            r.prevNormPer100Km !== null ? Number(formatFuelNorm(r.prevNormPer100Km)) : 0,
          hasCurrentNorm: r.normPer100Km !== null,
          hasPrevNorm: r.prevNormPer100Km !== null,
          currentCost: r.fuelCost,
          prevCost: r.prevFuelCost,
          distanceKm: r.distanceKm,
          fuelLiters: r.fuelLiters,
          normDelta: r.normDelta,
          trend: r.trend,
        })),
    [summary.rows]
  );

  const dirtyVehicleIds = useMemo(
    () => Object.entries(drafts).filter(([, d]) => d.dirty).map(([id]) => id),
    [drafts]
  );

  // Vehicles with abnormal fuel norm spike vs previous month (>= +10% or >= +1.0 L/100km)
  const spikeRows = useMemo(
    () =>
      summary.rows
        .filter(
          (r) =>
            r.normPer100Km !== null &&
            r.prevNormPer100Km !== null &&
            r.normDelta !== null &&
            r.normDelta > 0 &&
            ((r.normPctChange !== null && r.normPctChange >= 10) || r.normDelta >= 1.0)
        )
        .sort((a, b) => (b.normPctChange ?? 0) - (a.normPctChange ?? 0)),
    [summary.rows]
  );

  const updateDraft = (vehicleId: string, patch: Partial<FuelDraftRow>) => {
    setDrafts((prev) => {
      const curr = prev[vehicleId] ?? {
        startKm: '',
        endKm: '',
        fuelLiters: '',
        fuelCost: '',
        dirty: false,
      };
      return {
        ...prev,
        [vehicleId]: {
          ...curr,
          ...patch,
          dirty: true,
        },
      };
    });
    setRowError((prev) => {
      if (!prev[vehicleId]) return prev;
      const copy = { ...prev };
      delete copy[vehicleId];
      return copy;
    });
  };

  const handleSaveRow = async (row: VehicleFuelAnalyticsRow) => {
    if (demoMode) {
      onNotify?.(
        lang === 'th'
          ? 'กำลังเปิดโหมดข้อมูลตัวอย่าง — กรุณาปิดโหมดตัวอย่างเพื่อบันทึกลงฐานข้อมูลจริง'
          : 'Đang bật Chế độ dữ liệu mẫu — vui lòng tắt dữ liệu mẫu để lưu vào Supabase.'
      );
      return;
    }
    const d = drafts[row.vehicle.id];
    if (!d) return;

    const startKm = Math.max(0, Number(d.startKm) || 0);
    const endKm = Math.max(0, Number(d.endKm) || 0);
    const fuelLiters = Math.max(0, Number(d.fuelLiters) || 0);
    const fuelCost = Math.max(0, Math.round(Number(String(d.fuelCost).replace(/[^0-9]/g, '')) || 0));

    if ((endKm > 0 || fuelLiters > 0) && endKm <= startKm) {
      setRowError((prev) => ({
        ...prev,
        [row.vehicle.id]:
          lang === 'th'
            ? 'เลขไมล์สิ้นสุด (C) ต้องมากกว่าเลขไมล์เริ่มต้น (B)'
            : 'Km cuối (C) phải lớn hơn Km đầu (B).',
      }));
      return;
    }

    setSavingId(row.vehicle.id);
    const res = await onSaveFuelRecord(row.vehicle.id, {
      month: summary.month,
      start_km: startKm,
      end_km: endKm,
      fuel_liters: fuelLiters,
      fuel_cost: fuelCost,
    });
    setSavingId(null);

    if (!res.ok) {
      setRowError((prev) => ({
        ...prev,
        [row.vehicle.id]:
          res.error ||
          (lang === 'th'
            ? 'ไม่สามารถบันทึกข้อมูลน้ำมันเชื้อเพลิงได้'
            : 'Không thể lưu dữ liệu nhiên liệu.'),
      }));
      return;
    }

    setDrafts((prev) => ({
      ...prev,
      [row.vehicle.id]: {
        ...(prev[row.vehicle.id] ?? d),
        dirty: false,
      },
    }));
    const normVal = computeFuelNormPer100Km(fuelLiters, startKm, endKm);
    onNotify?.(
      lang === 'th'
        ? `บันทึกข้อมูลน้ำมันรถ ${row.vehicle.plate} (${monthLabel}) แล้ว${
            normVal !== null ? ` · อัตราสิ้นเปลือง: ${formatFuelNorm(normVal)} ลิตร/100 กม.` : ''
          }`
        : `Đã lưu nhiên liệu xe ${row.vehicle.plate} (${monthLabel})${
            normVal !== null ? ` · Định mức: ${formatFuelNorm(normVal)} L/100km` : ''
          }.`
    );
  };

  const handleSaveAllDirty = async () => {
    if (demoMode || dirtyVehicleIds.length === 0 || savingAll) return;
    setSavingAll(true);
    let savedCount = 0;
    for (const vid of dirtyVehicleIds) {
      const targetRow = summary.rows.find((r) => r.vehicle.id === vid);
      if (!targetRow) continue;
      const d = drafts[vid];
      const startKm = Math.max(0, Number(d.startKm) || 0);
      const endKm = Math.max(0, Number(d.endKm) || 0);
      const fuelLiters = Math.max(0, Number(d.fuelLiters) || 0);
      const fuelCost = Math.max(0, Math.round(Number(String(d.fuelCost).replace(/[^0-9]/g, '')) || 0));

      if ((endKm > 0 || fuelLiters > 0) && endKm <= startKm) {
        setRowError((prev) => ({
          ...prev,
          [vid]:
            lang === 'th'
              ? 'เลขไมล์สิ้นสุด (C) ต้องมากกว่าเลขไมล์เริ่มต้น (B)'
              : 'Km cuối (C) phải lớn hơn Km đầu (B).',
        }));
        continue;
      }
      const res = await onSaveFuelRecord(vid, {
        month: summary.month,
        start_km: startKm,
        end_km: endKm,
        fuel_liters: fuelLiters,
        fuel_cost: fuelCost,
      });
      if (res.ok) {
        savedCount += 1;
        setDrafts((prev) => ({
          ...prev,
          [vid]: { ...prev[vid], dirty: false },
        }));
      }
    }
    setSavingAll(false);
    if (savedCount > 0) {
      onNotify?.(
        lang === 'th'
          ? `บันทึกข้อมูลน้ำมันเชื้อเพลิงจำนวน ${savedCount} คัน (${monthLabel}) เรียบร้อยแล้ว`
          : `Đã lưu dữ liệu nhiên liệu cho ${savedCount} xe (${monthLabel}).`
      );
    }
  };

  const normUnitShort = lang === 'th' ? 'ลิตร/100 กม.' : 'L/100km';

  const renderTrendBadge = (row: VehicleFuelAnalyticsRow) => {
    if (row.normPer100Km === null) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100/80 border border-slate-200/80 text-[11px] font-medium text-slate-500 whitespace-nowrap">
          {t.fuel.notEnoughData}
        </span>
      );
    }
    if (row.trend === 'none' || row.prevNormPer100Km === null || row.normDelta === null) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100/85 border border-slate-200/80 text-[11px] font-semibold text-slate-600 whitespace-nowrap">
          {lang === 'th' ? `ยังไม่มีข้อมูล ${shortPrev}` : `Chưa có ${shortPrev}`}
        </span>
      );
    }
    if (row.trend === 'up') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50/90 border border-rose-200/90 text-[11px] font-bold text-rose-700 tabular-nums whitespace-nowrap">
          <TrendingUp className="w-3 h-3 shrink-0" />
          {t.fuel.trendUp} +{formatFuelNorm(Math.abs(row.normDelta))} {normUnitShort}
        </span>
      );
    }
    if (row.trend === 'down') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50/90 border border-emerald-200/90 text-[11px] font-bold text-emerald-700 tabular-nums whitespace-nowrap">
          <TrendingDown className="w-3 h-3 shrink-0" />
          {t.fuel.trendDown} -{formatFuelNorm(Math.abs(row.normDelta))} {normUnitShort}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 tabular-nums whitespace-nowrap">
        <Minus className="w-3 h-3 shrink-0" />
        {lang === 'th' ? 'คงที่ (0.0)' : 'Không đổi (0.0)'}
      </span>
    );
  };

  return (
    <section
      aria-label={t.fuel.title}
      className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-linear-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/20 flex items-center justify-center shrink-0">
              <Fuel className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="fluid-section-title font-extrabold text-slate-950 tracking-tight">
                {mode === 'entry'
                  ? lang === 'th'
                    ? `กรอกข้อมูลอัตราสิ้นเปลืองน้ำมันและเลขไมล์ — ${monthLabel}`
                    : `NHẬP LIỆU ĐỊNH MỨC TIÊU THỤ NHIÊN LIỆU — ${monthLabel.toUpperCase()}`
                  : lang === 'th'
                  ? `อัตราสิ้นเปลืองน้ำมันและระยะทางวิ่ง (กม.) — ${monthLabel}`
                  : `ĐỊNH MỨC NHIÊN LIỆU & KM VẬN HÀNH — ${monthLabel.toUpperCase()}`}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === 'th' ? (
                  <>
                    กรอกเลขไมล์เริ่มต้น (B), สิ้นสุด (C), ปริมาณน้ำมันที่เติม (A) และค่าน้ำมันรวม · เปรียบเทียบอัตราสิ้นเปลือง{' '}
                    <strong className="font-mono text-slate-800">(A / (C - B)) × 100</strong> กับ {prevMonthLabel}
                  </>
                ) : (
                  <>
                    Nhập km đầu (B), km cuối (C), số lít đổ (A) &amp; tổng tiền nhiên liệu · So sánh định mức{' '}
                    <strong className="font-mono text-slate-800">(A / (C - B)) × 100</strong> với {prevMonthLabel}
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onChangeMonth && (
            <label className="inline-flex items-center gap-1.5 glass-input h-9 px-2.5 rounded-xl text-xs font-semibold text-slate-800">
              <span className="text-[11px] text-slate-500 whitespace-nowrap">
                {lang === 'th' ? 'เดือน:' : 'Tháng:'}
              </span>
              <input
                type="month"
                value={summary.month}
                onChange={(e) => {
                  if (e.target.value) onChangeMonth(e.target.value);
                }}
                aria-label={lang === 'th' ? 'เลือกเดือนติดตามน้ำมันเชื้อเพลิง' : 'Chọn tháng theo dõi nhiên liệu'}
                className="bg-transparent font-mono font-bold text-xs text-slate-900 focus:outline-none"
              />
            </label>
          )}

          {mode === 'overview' && (
            <>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-segment">
                <button
                  type="button"
                  onClick={() => setChartMetric('norm')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                    chartMetric === 'norm' ? 'tab-3d-active' : 'tab-3d'
                  }`}
                >
                  {lang === 'th' ? 'อัตราสิ้นเปลือง ลิตร/100 กม.' : 'Định mức L/100km'}
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('cost')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                    chartMetric === 'cost' ? 'tab-3d-active' : 'tab-3d'
                  }`}
                >
                  {lang === 'th' ? 'ค่าน้ำมันเชื้อเพลิง' : 'Chi phí nhiên liệu'}
                </button>
              </div>

              {onOpenFuelEntryTab && (
                <button
                  type="button"
                  onClick={onOpenFuelEntryTab}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl glass-tile text-xs font-bold text-blue-800 whitespace-nowrap touch-press"
                >
                  <PencilLine className="w-3.5 h-3.5 shrink-0" />
                  {lang === 'th' ? 'กรอกเลขไมล์และน้ำมัน →' : 'Nhập liệu định mức →'}
                </button>
              )}
            </>
          )}
          {cornerControls}
        </div>
      </div>

      {mode === 'overview' && (
        <div className="space-y-4">
          {overviewSubOrder.map((subId, subIdx) => {
            const subCorner = (
              <CornerMoveControls
                axis="vertical"
                index={subIdx}
                total={overviewSubOrder.length}
                onMoveDelta={(delta) => moveOverviewSub(subId, delta)}
                {...overviewSubDnd.getDragHandlers(subId)}
              />
            );

            if (subId === 'fuel_kpis') {
              return (
                <motion.div
                  key={subId}
                  layout="position"
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  {...overviewSubDnd.getDropZoneProps(subId)}
                  className={`space-y-2 rounded-xl transition-shadow ${
                    overviewSubDnd.dragOverId === subId ? 'ring-2 ring-sky-400/75 p-1' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {lang === 'th' ? 'ตัวชี้วัดน้ำมันเชื้อเพลิง' : 'Chỉ số nhiên liệu'}
                    </span>
                    {subCorner}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                    {fuelKpiOrder.map((kpiId, kpiIdx) => {
                      const kpiCorner = (
                        <CornerMoveControls
                          axis="grid"
                          rowJump={2}
                          index={kpiIdx}
                          total={fuelKpiOrder.length}
                          onMoveDelta={(delta) => moveFuelKpi(kpiId, delta)}
                          {...fuelKpiDnd.getDragHandlers(kpiId)}
                        />
                      );
                      const isDrop = fuelKpiDnd.dragOverId === kpiId;

                      if (kpiId === 'total_cost') {
                        return (
                          <motion.div
                            key={kpiId}
                            layout="position"
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            {...fuelKpiDnd.getDropZoneProps(kpiId)}
                            className={`glass-tile rounded-xl p-3.5 space-y-1 ${
                              isDrop ? 'ring-2 ring-sky-400/75' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-[11px] font-semibold text-slate-600 pt-0.5">
                                {t.fuel.totalFuelCostLabel} ({shortCur})
                              </div>
                              {kpiCorner}
                            </div>
                            <div className="font-mono text-lg font-extrabold text-slate-950 tabular-nums">
                              {formatVND(summary.totalFuelCost, lang)}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px]">
                              {summary.fuelCostPctChange !== null && summary.prevTotalFuelCost > 0 ? (
                                <span
                                  className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                                    summary.fuelCostPctChange > 0
                                      ? 'text-rose-700'
                                      : summary.fuelCostPctChange < 0
                                      ? 'text-emerald-700'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  {summary.fuelCostPctChange > 0 ? (
                                    <TrendingUp className="w-3 h-3" />
                                  ) : summary.fuelCostPctChange < 0 ? (
                                    <TrendingDown className="w-3 h-3" />
                                  ) : (
                                    <Minus className="w-3 h-3" />
                                  )}
                                  {summary.fuelCostPctChange > 0 ? '+' : ''}
                                  {summary.fuelCostPctChange.toFixed(1)}% {t.kpi.vsPrevLabel} {shortPrev}
                                </span>
                              ) : (
                                <span className="text-slate-500">
                                  {lang === 'th'
                                    ? `เปรียบเทียบกับ ${prevMonthLabel}`
                                    : `So sánh với ${prevMonthLabel}`}
                                </span>
                              )}
                            </div>
                          </motion.div>
                        );
                      }

                      if (kpiId === 'avg_norm') {
                        return (
                          <motion.div
                            key={kpiId}
                            layout="position"
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            {...fuelKpiDnd.getDropZoneProps(kpiId)}
                            className={`glass-tile rounded-xl p-3.5 space-y-1 ${
                              isDrop ? 'ring-2 ring-sky-400/75' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-[11px] font-semibold text-slate-600 pt-0.5">
                                {t.fuel.avgNormLabel}
                              </div>
                              {kpiCorner}
                            </div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-mono text-lg font-extrabold text-amber-700 tabular-nums">
                                {summary.avgFleetNorm !== null
                                  ? formatFuelNorm(summary.avgFleetNorm)
                                  : '—'}
                              </span>
                              <span className="text-xs font-bold text-slate-600">{normUnitShort}</span>
                            </div>
                            <div className="text-[11px]">
                              {summary.avgFleetNormDelta !== null ? (
                                <span
                                  className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                                    summary.avgFleetNormDelta > 0.05
                                      ? 'text-rose-700'
                                      : summary.avgFleetNormDelta < -0.05
                                      ? 'text-emerald-700'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  {summary.avgFleetNormDelta > 0.05
                                    ? `${t.fuel.trendUp} +${formatFuelNorm(Math.abs(summary.avgFleetNormDelta))} ${t.kpi.vsPrevLabel} ${shortPrev}`
                                    : summary.avgFleetNormDelta < -0.05
                                    ? `${t.fuel.trendDown} -${formatFuelNorm(Math.abs(summary.avgFleetNormDelta))} ${t.kpi.vsPrevLabel} ${shortPrev}`
                                    : lang === 'th'
                                    ? `คงที่เทียบกับ ${shortPrev}`
                                    : `Ổn định so với ${shortPrev}`}
                                </span>
                              ) : (
                                <span className="text-slate-500">{t.fuel.formulaShort}</span>
                              )}
                            </div>
                          </motion.div>
                        );
                      }

                      if (kpiId === 'total_distance') {
                        return (
                          <motion.div
                            key={kpiId}
                            layout="position"
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            {...fuelKpiDnd.getDropZoneProps(kpiId)}
                            className={`glass-tile rounded-xl p-3.5 space-y-1 ${
                              isDrop ? 'ring-2 ring-sky-400/75' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-[11px] font-semibold text-slate-600 pt-0.5">
                                {lang === 'th' ? 'ระยะทางวิ่งรวม (C - B)' : 'Tổng quãng đường (C - B)'}
                              </div>
                              {kpiCorner}
                            </div>
                            <div className="font-mono text-lg font-extrabold text-blue-700 tabular-nums">
                              {summary.totalDistanceKm.toLocaleString(numLocale)}{' '}
                              {lang === 'th' ? 'กม.' : 'km'}
                            </div>
                            <div className="text-[11px] font-mono text-slate-600 tabular-nums">
                              {lang === 'th' ? 'ปริมาณน้ำมันรวม: ' : 'Tổng xăng/dầu: '}
                              <strong>{summary.totalFuelLiters.toLocaleString(numLocale)}</strong>{' '}
                              {lang === 'th' ? 'ลิตร' : 'lít'}
                            </div>
                          </motion.div>
                        );
                      }

                      return (
                        <motion.div
                          key={kpiId}
                          layout="position"
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          {...fuelKpiDnd.getDropZoneProps(kpiId)}
                          role="button"
                          tabIndex={0}
                          onClick={() => setSpikeModalOpen(true)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSpikeModalOpen(true);
                            }
                          }}
                          aria-label={
                            lang === 'th'
                              ? 'ดูรายละเอียดรถที่อัตราสิ้นเปลืองพุ่งสูงผิดปกติ'
                              : 'Xem chi tiết các xe tăng định mức đột biến'
                          }
                          className={`glass-tile rounded-xl p-3.5 space-y-1.5 text-left w-full transition-all touch-press cursor-pointer group ${
                            spikeRows.length > 0
                              ? 'border-rose-400/60! bg-linear-to-br! from-rose-500/20! via-indigo-950/60! to-amber-500/12! hover:border-rose-400/85! hover:shadow-md'
                              : 'hover:border-slate-300/90 hover:shadow-sm'
                          } ${isDrop ? 'ring-2 ring-sky-400/75' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2 w-full">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 pt-0.5">
                              <AlertTriangle
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  spikeRows.length > 0 ? 'text-red-600' : 'text-emerald-600'
                                }`}
                              />
                              {lang === 'th' ? 'อัตราสิ้นเปลืองพุ่งสูงผิดปกติ' : 'Tăng đột biến'}
                            </span>
                            {kpiCorner}
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            {spikeRows.length > 0 ? (
                              <div className="font-mono text-lg font-extrabold text-red-600 tabular-nums leading-tight">
                                {spikeRows.length} {lang === 'th' ? 'คัน' : 'xe'}
                              </div>
                            ) : (
                              <div className="font-mono text-lg font-extrabold text-emerald-700 tabular-nums leading-tight">
                                0 {lang === 'th' ? 'คัน' : 'xe'}
                              </div>
                            )}
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200/80 text-slate-600 whitespace-nowrap">
                              {lang === 'th' ? 'กรอกแล้ว' : 'Đã nhập'} {summary.recordedVehicleCount}/
                              {summary.totalVehicleCount} {t.fuel.vehiclesUnit}
                            </span>
                          </div>

                          {spikeRows.length > 0 ? (
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-red-700 group-hover:text-red-800">
                              <span className="truncate">
                                {lang === 'th'
                                  ? 'คลิกเพื่อดูรายชื่อรถและข้อมูล'
                                  : 'Click để xem danh sách xe & số liệu'}
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-1 text-[11px] text-slate-600 leading-snug">
                              <span className="truncate">
                                {summary.recordedVehicleCount > 0
                                  ? lang === 'th'
                                    ? `อัตราสิ้นเปลืองปกติเทียบ ${shortPrev}`
                                    : `Ổn định so với ${shortPrev} (< +10%)`
                                  : lang === 'th'
                                  ? `ยังไม่มีข้อมูลเทียบ ${shortPrev}`
                                  : `Chưa có số liệu so với ${shortPrev}`}
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400 opacity-75 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={subId}
                layout="position"
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                {...overviewSubDnd.getDropZoneProps(subId)}
                className={`glass-tile rounded-2xl p-4 space-y-3 transition-shadow ${
                  overviewSubDnd.dragOverId === subId ? 'ring-2 ring-sky-400/75' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <BarChart3 className="w-4 h-4 text-sky-400 shrink-0" />
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-950">
                      {chartMetric === 'norm'
                        ? lang === 'th'
                          ? `กราฟเปรียบเทียบอัตราสิ้นเปลืองน้ำมันรายคัน (${shortCur} เทียบ ${shortPrev})`
                          : `Biểu đồ so sánh định mức tiêu thụ từng xe (${shortCur} vs ${shortPrev})`
                        : lang === 'th'
                        ? `กราฟเปรียบเทียบค่าใช้จ่ายน้ำมันรายคัน (${shortCur} เทียบ ${shortPrev})`
                        : `Biểu đồ so sánh chi phí nhiên liệu từng xe (${shortCur} vs ${shortPrev})`}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="text-[11px] font-mono text-slate-600 bg-white/75 px-2.5 py-1 rounded-lg border border-white/90">
                      {lang === 'th' ? (
                        <>
                          ตัวอย่าง: A=35 ลิตร, B=3,000, C=3,500 → (35 / (3,500 - 3,000)) × 100 ={' '}
                          <strong>7.0</strong> ลิตร/100 กม.
                        </>
                      ) : (
                        <>
                          VD: A=35L, B=3.000, C=3.500 → (35 / (3.500 - 3.000)) × 100 ={' '}
                          <strong>7.0</strong> L/100km
                        </>
                      )}
                    </div>
                    {subCorner}
                  </div>
                </div>

                {chartData.length === 0 ? (
                  <div className="py-8 px-4 text-center rounded-xl bg-white/45 border border-dashed border-slate-300/80 space-y-2">
                    <Gauge className="w-6 h-6 text-slate-400 mx-auto" />
                    <div className="text-xs font-bold text-slate-800">
                      {lang === 'th'
                        ? `ยังไม่มีข้อมูลระยะทางและน้ำมันสำหรับ ${monthLabel}`
                        : `Chưa có dữ liệu km & nhiên liệu cho ${monthLabel}`}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      {lang === 'th'
                        ? 'กรุณาไปที่แท็บ อัตราสิ้นเปลือง เพื่อกรอกเลขไมล์เริ่มต้น (B), สิ้นสุด (C), ปริมาณน้ำมัน (A) และค่าใช้จ่ายรวม'
                        : 'Hãy chuyển sang tab Định Mức Tiêu Thụ để nhập Km đầu (B), Km cuối (C), Lượng nhiên liệu (A) và Tổng chi phí.'}
                    </div>
                    {onOpenFuelEntryTab && (
                      <button
                        type="button"
                        onClick={onOpenFuelEntryTab}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-button-primary text-white text-xs font-bold touch-press"
                      >
                        <PencilLine className="w-3.5 h-3.5" />
                        {lang === 'th' ? 'ไปที่หน้ากรอกข้อมูลน้ำมัน' : 'Mở tab Định Mức Tiêu Thụ'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-64 min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(129, 140, 248, 0.16)" vertical={false} />
                        <XAxis
                          dataKey="plate"
                          tick={{ fontSize: 11, fill: '#eef2ff', fontWeight: 700 }}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#cbd5e1' }}
                          width={chartMetric === 'norm' ? 48 : 60}
                          tickFormatter={(v) =>
                            chartMetric === 'norm'
                              ? `${formatFuelNorm(Number(v))}`
                              : formatCompactVND(Number(v), lang)
                          }
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const row = payload[0]?.payload as (typeof chartData)[number];
                            if (!row) return null;
                            return (
                              <div className="glass-panel-strong rounded-xl p-3 shadow-xl border border-indigo-400/45 text-xs space-y-1.5 min-w-[220px]">
                                <div className="font-mono font-extrabold text-slate-950">
                                  {row.plate}{' '}
                                  <span className="font-sans font-medium text-slate-600">
                                    · {translateDriverLabel(row.driver, lang)}
                                  </span>
                                </div>
                                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] tabular-nums">
                                  <span className="text-slate-600">
                                    {t.fuel.colNorm} {shortCur}:
                                  </span>
                                  <strong className="font-mono text-right text-cyan-400">
                                    {row.hasCurrentNorm ? `${formatFuelNorm(row.currentNorm)} ${normUnitShort}` : '—'}
                                  </strong>
                                  <span className="text-slate-600">
                                    {t.fuel.colNorm} {shortPrev}:
                                  </span>
                                  <strong className="font-mono text-right text-slate-700">
                                    {row.hasPrevNorm ? `${formatFuelNorm(row.prevNorm)} ${normUnitShort}` : '—'}
                                  </strong>
                                  <span className="text-slate-600">{t.fuel.colDistance}:</span>
                                  <strong className="font-mono text-right text-slate-900">
                                    {row.distanceKm.toLocaleString(numLocale)} {lang === 'th' ? 'กม.' : 'km'}
                                  </strong>
                                  <span className="text-slate-600">
                                    {lang === 'th' ? 'น้ำมัน (A):' : 'Nhiên liệu (A):'}
                                  </span>
                                  <strong className="font-mono text-right text-slate-900">
                                    {row.fuelLiters.toLocaleString(numLocale)} {lang === 'th' ? 'ลิตร' : 'lít'}
                                  </strong>
                                  <span className="text-slate-600">
                                    {lang === 'th' ? `ค่าน้ำมัน ${shortCur}:` : `Chi phí ${shortCur}:`}
                                  </span>
                                  <strong className="font-mono text-right text-amber-400">
                                    {formatVND(row.currentCost, lang)}
                                  </strong>
                                  <span className="text-slate-600">
                                    {lang === 'th' ? `ค่าน้ำมัน ${shortPrev}:` : `Chi phí ${shortPrev}:`}
                                  </span>
                                  <strong className="font-mono text-right text-slate-600">
                                    {formatVND(row.prevCost, lang)}
                                  </strong>
                                </div>
                                {row.normDelta !== null && (
                                  <div
                                    className={`pt-1 border-t border-indigo-400/25 font-bold text-[11px] ${
                                      row.trend === 'up'
                                        ? 'text-rose-400'
                                        : row.trend === 'down'
                                        ? 'text-emerald-400'
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    {row.trend === 'up'
                                      ? `${t.fuel.trendUp} +${formatFuelNorm(Math.abs(row.normDelta))} ${normUnitShort} ${t.kpi.vsPrevLabel} ${shortPrev}`
                                      : row.trend === 'down'
                                      ? `${t.fuel.trendDown} -${formatFuelNorm(Math.abs(row.normDelta))} ${normUnitShort} ${t.kpi.vsPrevLabel} ${shortPrev}`
                                      : `${t.fuel.trendFlat} ${t.kpi.vsPrevLabel} ${shortPrev}`}
                                  </div>
                                )}
                              </div>
                            );
                          }}
                        />
                        <Legend
                          wrapperStyle={{ fontSize: 11, fontWeight: 600 }}
                          formatter={(value) => <span className="text-slate-700">{value}</span>}
                        />
                        <Bar
                          name={
                            chartMetric === 'norm'
                              ? `${t.fuel.prevMonthShort} (${shortPrev})`
                              : `${lang === 'th' ? 'ค่าน้ำมัน' : 'Chi phí'} ${shortPrev}`
                          }
                          dataKey={chartMetric === 'norm' ? 'prevNorm' : 'prevCost'}
                          fill="#6366F1"
                          fillOpacity={0.72}
                          radius={[6, 6, 0, 0]}
                          barSize={22}
                        />
                        <Bar
                          name={
                            chartMetric === 'norm'
                              ? `${lang === 'th' ? 'เดือนที่เลือก' : 'Tháng chọn'} (${shortCur})`
                              : `${lang === 'th' ? 'ค่าน้ำมัน' : 'Chi phí'} ${shortCur}`
                          }
                          dataKey={chartMetric === 'norm' ? 'currentNorm' : 'currentCost'}
                          fill={chartMetric === 'norm' ? '#F59E0B' : '#22D3EE'}
                          radius={[6, 6, 0, 0]}
                          barSize={22}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Data Entry & Per-Vehicle Comparison Table (Dedicated Tab: Định Mức Tiêu Thụ) */}
      {mode === 'entry' && (
        <div className="space-y-3">
          {entrySubOrder.map((subId, subIdx) => {
            const subCorner = (
              <CornerMoveControls
                axis="vertical"
                index={subIdx}
                total={entrySubOrder.length}
                onMoveDelta={(delta) => moveEntrySub(subId, delta)}
                {...entrySubDnd.getDragHandlers(subId)}
              />
            );

            if (subId === 'fuel_formula_guide') {
              return (
                <motion.div
                  key={subId}
                  layout="position"
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  {...entrySubDnd.getDropZoneProps(subId)}
                  className={`px-3.5 py-2.5 rounded-xl bg-white/55 border border-white/90 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2 transition-shadow ${
                    entrySubDnd.dragOverId === subId ? 'ring-2 ring-sky-400/75' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <strong className="text-slate-800">{t.fuel.legendTitle}</strong>
                    <span>{t.fuel.legendA}</span>
                    <span>{t.fuel.legendB}</span>
                    <span>{t.fuel.legendC}</span>
                    <span className="font-mono text-slate-800">{t.fuel.exampleText}</span>
                  </div>
                  {subCorner}
                </motion.div>
              );
            }

            return (
              <motion.div
                key={subId}
                layout="position"
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                {...entrySubDnd.getDropZoneProps(subId)}
                className={`space-y-3 rounded-2xl transition-shadow ${
                  entrySubDnd.dragOverId === subId ? 'ring-2 ring-sky-400/75 p-1' : ''
                }`}
              >
                {/* Quick status strip for Entry tab */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl glass-subtle text-xs">
                  <div className="flex flex-wrap items-center gap-3 tabular-nums">
                    <span>
                      {lang === 'th' ? 'ค่าน้ำมันรวม:' : 'Tổng tiền nhiên liệu:'}{' '}
                      <strong className="font-mono text-slate-950">
                        {formatVND(summary.totalFuelCost, lang)}
                      </strong>
                    </span>
                    <span>
                      {lang === 'th' ? 'เฉลี่ยกองรถ:' : 'Định mức TB:'}{' '}
                      <strong className="font-mono text-amber-700">
                        {summary.avgFleetNorm !== null
                          ? `${formatFuelNorm(summary.avgFleetNorm)} ${normUnitShort}`
                          : '—'}
                      </strong>
                    </span>
                    <span>
                      {lang === 'th' ? 'กรอกแล้ว:' : 'Đã nhập:'}{' '}
                      <strong className="font-mono text-blue-700">
                        {summary.recordedVehicleCount}/{summary.totalVehicleCount} {t.fuel.vehiclesUnit}
                      </strong>
                    </span>
                    {spikeRows.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-100 border border-rose-200 font-bold text-rose-800">
                        <AlertTriangle className="w-3 h-3" />
                        {lang === 'th' ? 'พุ่งสูงผิดปกติ:' : 'Tăng đột biến:'}{' '}
                        {spikeRows.map((s) => s.vehicle.plate).join(', ')}
                      </span>
                    )}
                  </div>
                  {subCorner}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900">
                    {t.fuel.entryHeading} ({monthLabel})
                  </div>

                  <div className="flex items-center gap-2">
                    {demoMode && (
                      <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50/90 border border-indigo-200 px-2.5 py-1 rounded-lg">
                        {lang === 'th'
                          ? 'โหมดข้อมูลตัวอย่าง — ปิดข้อมูลตัวอย่างเพื่อบันทึกลงฐานข้อมูล'
                          : 'Chế độ dữ liệu mẫu — Tắt dữ liệu mẫu để lưu lên Supabase'}
                      </span>
                    )}
                    {!demoMode && dirtyVehicleIds.length > 0 && (
                      <button
                        type="button"
                        disabled={savingAll}
                        onClick={handleSaveAllDirty}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl glass-button-primary text-white text-xs font-bold touch-press"
                      >
                        {savingAll ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        {t.fuel.saveAllBtn} ({dirtyVehicleIds.length} {t.fuel.vehiclesUnit})
                      </button>
                    )}
                  </div>
                </div>

                {summary.rows.length === 0 ? (
                  <div className="glass-tile rounded-xl p-6 text-center text-xs text-slate-500">
                    {lang === 'th'
                      ? 'ไม่พบรถในกองที่ตรงกับตัวกรองปัจจุบัน กรุณาเพิ่มรถในเมนู กองรถและทะเบียน'
                      : 'Chưa có xe nào trong đội xe khớp bộ lọc hiện tại. Hãy thêm xe trong mục Đội xe & Hồ sơ.'}
                  </div>
                ) : (
                  <>
                    {/* Mobile Cards (< 768px) */}
                    <div className="md:hidden space-y-3">
                      {summary.rows.map((row) => {
                        const d = drafts[row.vehicle.id] ?? {
                          startKm: '',
                          endKm: '',
                          fuelLiters: '',
                          fuelCost: '',
                          dirty: false,
                        };
                        const b = Number(d.startKm) || 0;
                        const c = Number(d.endKm) || 0;
                        const a = Number(d.fuelLiters) || 0;
                        const cost = Number(String(d.fuelCost).replace(/[^0-9]/g, '')) || 0;
                        const dist = c > b ? c - b : 0;
                        const liveNorm = computeFuelNormPer100Km(a, b, c);
                        const err = rowError[row.vehicle.id];

                        return (
                          <div key={row.vehicle.id} className="glass-tile rounded-xl p-3.5 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenVehicle?.(row.vehicle.id, row.vehicle.plate)}
                                className="text-left"
                              >
                                <div className="font-mono text-sm font-extrabold text-slate-950">
                                  {row.vehicle.plate}
                                </div>
                                <div className="text-[11px] text-slate-600">
                                  {translateDriverLabel(row.vehicle.driver_name, lang)} ·{' '}
                                  {translateVehicleType(row.vehicle.type, lang)}
                                </div>
                              </button>
                              {renderTrendBadge(row)}
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 text-xs">
                              <div>
                                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                                  {lang === 'th' ? 'เลขไมล์ต้นเดือน (B)' : 'Km đầu tháng (B)'}
                                </label>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  autoComplete="off"
                                  spellCheck={false}
                                  disabled={demoMode}
                                  value={d.startKm}
                                  onKeyDown={(e) => handleNumericKeyDown(e, false)}
                                  onChange={(e) =>
                                    updateDraft(row.vehicle.id, {
                                      startKm: sanitizeIntegerInput(e.target.value),
                                    })
                                  }
                                  placeholder={lang === 'th' ? 'เช่น 3000' : 'VD: 3000'}
                                  className="glass-input w-full h-9 px-2.5 rounded-lg font-mono text-xs font-bold text-slate-950 placeholder:text-slate-400/75 tabular-nums"
                                />
                              </div>
                              <div>
                                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                                  {lang === 'th' ? 'เลขไมล์สิ้นเดือน (C)' : 'Km cuối tháng (C)'}
                                </label>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  autoComplete="off"
                                  spellCheck={false}
                                  disabled={demoMode}
                                  value={d.endKm}
                                  onKeyDown={(e) => handleNumericKeyDown(e, false)}
                                  onChange={(e) =>
                                    updateDraft(row.vehicle.id, {
                                      endKm: sanitizeIntegerInput(e.target.value),
                                    })
                                  }
                                  placeholder={lang === 'th' ? 'เช่น 3500' : 'VD: 3500'}
                                  className="glass-input w-full h-9 px-2.5 rounded-lg font-mono text-xs font-bold text-slate-950 placeholder:text-slate-400/75 tabular-nums"
                                />
                              </div>
                              <div>
                                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                                  {lang === 'th' ? 'ปริมาณน้ำมัน (A) ลิตร' : 'Lít đổ (A)'}
                                </label>
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  autoComplete="off"
                                  spellCheck={false}
                                  disabled={demoMode}
                                  value={d.fuelLiters}
                                  onKeyDown={(e) => handleNumericKeyDown(e, true)}
                                  onChange={(e) =>
                                    updateDraft(row.vehicle.id, {
                                      fuelLiters: sanitizeDecimalInput(e.target.value),
                                    })
                                  }
                                  placeholder={lang === 'th' ? 'เช่น 35' : 'VD: 35'}
                                  className="glass-input w-full h-9 px-2.5 rounded-lg font-mono text-xs font-bold text-slate-950 placeholder:text-slate-400/75 tabular-nums"
                                />
                              </div>
                              <div>
                                <label className="block text-[10.5px] font-semibold text-slate-600 mb-1">
                                  {t.fuel.colFuelCost}
                                </label>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  autoComplete="off"
                                  spellCheck={false}
                                  disabled={demoMode}
                                  value={d.fuelCost}
                                  onKeyDown={(e) => handleNumericKeyDown(e, false)}
                                  onChange={(e) =>
                                    updateDraft(row.vehicle.id, {
                                      fuelCost: sanitizeIntegerInput(e.target.value),
                                    })
                                  }
                                  placeholder={lang === 'th' ? 'เช่น 850000' : 'VD: 850000'}
                                  className="glass-input w-full h-9 px-2.5 rounded-lg font-mono text-xs font-bold text-slate-950 placeholder:text-slate-400/75 tabular-nums"
                                />
                              </div>
                            </div>

                            {err && (
                              <div className="text-[11px] font-semibold text-red-700 flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                {err}
                              </div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/70">
                              <div className="text-[11px] space-y-0.5 tabular-nums">
                                <div>
                                  {t.fuel.colDistance}:{' '}
                                  <strong className="font-mono">
                                    {dist.toLocaleString(numLocale)} {lang === 'th' ? 'กม.' : 'km'}
                                  </strong>
                                  {' · '}
                                  {lang === 'th' ? 'ค่าน้ำมัน:' : 'Chi phí:'}{' '}
                                  <strong className="font-mono">{formatCompactVND(cost, lang)}</strong>
                                </div>
                                <div>
                                  {t.fuel.colNorm}:{' '}
                                  <strong className="font-mono text-sm text-amber-700">
                                    {liveNorm !== null ? `${formatFuelNorm(liveNorm)} ${normUnitShort}` : '—'}
                                  </strong>
                                  {row.prevNormPer100Km !== null && (
                                    <span className="text-slate-500 ml-1">
                                      ({shortPrev}: {formatFuelNorm(row.prevNormPer100Km)})
                                    </span>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={demoMode || savingId === row.vehicle.id || !d.dirty}
                                onClick={() => handleSaveRow(row)}
                                className={`inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl text-xs font-bold transition-all shrink-0 ${
                                  d.dirty && !demoMode
                                    ? 'glass-button-primary text-white'
                                    : 'bg-white/60 text-slate-400 border border-slate-200/70 cursor-not-allowed'
                                }`}
                              >
                                {savingId === row.vehicle.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : d.dirty ? (
                                  <Save className="w-3.5 h-3.5" />
                                ) : (
                                  <Check className="w-3.5 h-3.5" />
                                )}
                                {d.dirty ? t.fuel.saveBtn : t.fuel.savedBtn}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop / Tablet Input & Comparison Table (>= 768px) */}
                    <div className="hidden md:block glass-tile rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[980px] text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-white/70 bg-white/55 text-[11px] font-semibold text-slate-600">
                              <th className="py-2.5 px-3.5 whitespace-nowrap">{t.fuel.colPlateDriver}</th>
                              <th className="py-2.5 px-2.5 whitespace-nowrap">{t.fuel.colStartKm}</th>
                              <th className="py-2.5 px-2.5 whitespace-nowrap">{t.fuel.colEndKm}</th>
                              <th className="py-2.5 px-2.5 text-right whitespace-nowrap">{t.fuel.colDistance}</th>
                              <th className="py-2.5 px-2.5 whitespace-nowrap">{t.fuel.colLiters}</th>
                              <th className="py-2.5 px-2.5 whitespace-nowrap">{t.fuel.colFuelCost}</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">
                                {t.fuel.colNorm} ({shortCur})
                              </th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">
                                {t.fuel.colPrevNorm} ({shortPrev})
                              </th>
                              <th className="py-2.5 px-3 whitespace-nowrap">{t.fuel.colComparePrev}</th>
                              <th className="py-2.5 px-3 text-right whitespace-nowrap">{t.fuel.colSave}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/60">
                            {summary.rows.map((row) => {
                              const d = drafts[row.vehicle.id] ?? {
                                startKm: '',
                                endKm: '',
                                fuelLiters: '',
                                fuelCost: '',
                                dirty: false,
                              };
                              const b = Number(d.startKm) || 0;
                              const c = Number(d.endKm) || 0;
                              const a = Number(d.fuelLiters) || 0;
                              const dist = c > b ? c - b : 0;
                              const liveNorm = computeFuelNormPer100Km(a, b, c);
                              const err = rowError[row.vehicle.id];

                              // Live trend calculation using entered numbers if dirty
                              const liveDelta =
                                liveNorm !== null && row.prevNormPer100Km !== null
                                  ? Math.round(liveNorm * 10) / 10 - Math.round(row.prevNormPer100Km * 10) / 10
                                  : row.normDelta;
                              const liveTrend: VehicleFuelAnalyticsRow['trend'] =
                                liveNorm === null || row.prevNormPer100Km === null || liveDelta === null
                                  ? 'none'
                                  : Math.abs(liveDelta) < 0.05
                                  ? 'flat'
                                  : liveDelta > 0
                                  ? 'up'
                                  : 'down';

                              return (
                                <tr key={row.vehicle.id} className="hover:bg-white/55 transition-colors">
                                  <td className="py-2.5 px-3.5 align-middle">
                                    <button
                                      type="button"
                                      onClick={() => onOpenVehicle?.(row.vehicle.id, row.vehicle.plate)}
                                      className="text-left group"
                                    >
                                      <div className="font-mono font-extrabold text-slate-950 group-hover:text-blue-700 whitespace-nowrap">
                                        {row.vehicle.plate}
                                      </div>
                                      <div className="text-[11px] text-slate-600 truncate max-w-[150px]">
                                        {translateDriverLabel(row.vehicle.driver_name, lang)}
                                      </div>
                                    </button>
                                  </td>

                                  <td className="py-2.5 px-2.5 align-middle">
                                    <input
                                      type="text"
                                      inputMode="numeric"
                                      autoComplete="off"
                                      spellCheck={false}
                                      disabled={demoMode}
                                      value={d.startKm}
                                      onKeyDown={(e) => handleNumericKeyDown(e, false)}
                                      onChange={(e) =>
                                        updateDraft(row.vehicle.id, {
                                          startKm: sanitizeIntegerInput(e.target.value),
                                        })
                                      }
                                      placeholder="3000"
                                      aria-label={`${t.fuel.colStartKm} ${row.vehicle.plate}`}
                                      className="glass-input w-24 h-8 px-2 rounded-lg font-mono text-xs font-semibold text-slate-950 placeholder:text-slate-400/75 text-right tabular-nums"
                                    />
                                  </td>

                                  <td className="py-2.5 px-2.5 align-middle">
                                    <input
                                      type="text"
                                      inputMode="numeric"
                                      autoComplete="off"
                                      spellCheck={false}
                                      disabled={demoMode}
                                      value={d.endKm}
                                      onKeyDown={(e) => handleNumericKeyDown(e, false)}
                                      onChange={(e) =>
                                        updateDraft(row.vehicle.id, {
                                          endKm: sanitizeIntegerInput(e.target.value),
                                        })
                                      }
                                      placeholder="3500"
                                      aria-label={`${t.fuel.colEndKm} ${row.vehicle.plate}`}
                                      className={`glass-input w-24 h-8 px-2 rounded-lg font-mono text-xs font-semibold text-slate-950 placeholder:text-slate-400/75 text-right tabular-nums ${
                                        err ? 'border-red-400! ring-1 ring-red-400/40' : ''
                                      }`}
                                    />
                                    {err && (
                                      <div className="text-[10px] text-red-700 font-semibold mt-0.5 max-w-[120px]">
                                        {err}
                                      </div>
                                    )}
                                  </td>

                                  <td className="py-2.5 px-2.5 text-right align-middle font-mono font-bold text-slate-800 tabular-nums whitespace-nowrap">
                                    {dist > 0
                                      ? `${dist.toLocaleString(numLocale)} ${lang === 'th' ? 'กม.' : 'km'}`
                                      : '—'}
                                  </td>

                                  <td className="py-2.5 px-2.5 align-middle">
                                    <input
                                      type="text"
                                      inputMode="decimal"
                                      autoComplete="off"
                                      spellCheck={false}
                                      disabled={demoMode}
                                      value={d.fuelLiters}
                                      onKeyDown={(e) => handleNumericKeyDown(e, true)}
                                      onChange={(e) =>
                                        updateDraft(row.vehicle.id, {
                                          fuelLiters: sanitizeDecimalInput(e.target.value),
                                        })
                                      }
                                      placeholder="35"
                                      aria-label={`${t.fuel.colLiters} ${row.vehicle.plate}`}
                                      className="glass-input w-20 h-8 px-2 rounded-lg font-mono text-xs font-semibold text-slate-950 placeholder:text-slate-400/75 text-right tabular-nums"
                                    />
                                  </td>

                                  <td className="py-2.5 px-2.5 align-middle">
                                    <input
                                      type="text"
                                      inputMode="numeric"
                                      autoComplete="off"
                                      spellCheck={false}
                                      disabled={demoMode}
                                      value={d.fuelCost}
                                      onKeyDown={(e) => handleNumericKeyDown(e, false)}
                                      onChange={(e) =>
                                        updateDraft(row.vehicle.id, {
                                          fuelCost: sanitizeIntegerInput(e.target.value),
                                        })
                                      }
                                      placeholder="850000"
                                      aria-label={`${t.fuel.colFuelCost} ${row.vehicle.plate}`}
                                      className="glass-input w-28 h-8 px-2 rounded-lg font-mono text-xs font-semibold text-slate-950 placeholder:text-slate-400/75 text-right tabular-nums"
                                    />
                                  </td>

                                  <td className="py-2.5 px-3 text-right align-middle whitespace-nowrap">
                                    {liveNorm !== null ? (
                                      <span className="inline-flex items-baseline gap-1 font-mono font-extrabold text-sm text-amber-700 tabular-nums">
                                        {formatFuelNorm(liveNorm)}
                                        <span className="text-[10px] font-semibold text-slate-500">
                                          {normUnitShort}
                                        </span>
                                      </span>
                                    ) : (
                                      <span className="text-slate-400 font-mono">—</span>
                                    )}
                                  </td>

                                  <td className="py-2.5 px-3 text-right align-middle whitespace-nowrap font-mono text-slate-600 tabular-nums">
                                    {row.prevNormPer100Km !== null
                                      ? `${formatFuelNorm(row.prevNormPer100Km)} ${lang === 'th' ? 'ล.' : 'L'}`
                                      : '—'}
                                  </td>

                                  <td className="py-2.5 px-3 align-middle whitespace-nowrap">
                                    {renderTrendBadge({
                                      ...row,
                                      normPer100Km: liveNorm,
                                      normDelta: liveDelta,
                                      trend: liveTrend,
                                    })}
                                  </td>

                                  <td className="py-2.5 px-3 text-right align-middle whitespace-nowrap">
                                    <button
                                      type="button"
                                      disabled={demoMode || savingId === row.vehicle.id || !d.dirty}
                                      onClick={() => handleSaveRow(row)}
                                      className={`inline-flex items-center justify-center gap-1 min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold transition-all ${
                                        d.dirty && !demoMode
                                          ? 'glass-button-primary text-white'
                                          : 'bg-white/65 text-slate-400 border border-slate-200/75 cursor-not-allowed'
                                      }`}
                                    >
                                      {savingId === row.vehicle.id ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : d.dirty ? (
                                        <Save className="w-3.5 h-3.5" />
                                      ) : (
                                        <Check className="w-3.5 h-3.5" />
                                      )}
                                      {d.dirty ? t.fuel.saveBtn : t.fuel.savedBtn}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Spike Vehicles Detail Modal */}
      {spikeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/45 backdrop-blur-xs"
          onClick={() => setSpikeModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === 'th'
              ? 'รายละเอียดรถที่อัตราสิ้นเปลืองพุ่งสูงผิดปกติ'
              : 'Chi tiết xe tăng định mức đột biến'
          }
        >
          <div
            className="glass-panel-strong rounded-2xl w-full max-w-3xl max-h-[86dvh] flex flex-col overflow-hidden shadow-2xl border border-white/90"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/75 bg-white/55 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    spikeRows.length > 0
                      ? 'bg-red-100 text-red-600 border border-red-200'
                      : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  <AlertTriangle className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-950 truncate">
                    {lang === 'th'
                      ? `รถที่อัตราสิ้นเปลืองพุ่งสูงผิดปกติ — ${monthLabel}`
                      : `Danh sách xe tăng định mức đột biến — ${monthLabel}`}
                  </h3>
                  <p className="text-[11px] text-slate-600 truncate">
                    {lang === 'th'
                      ? `เกณฑ์แจ้งเตือน: เพิ่มขึ้น ≥ 10% หรือ ≥ +1.0 ลิตร/100 กม. เทียบกับ ${prevMonthLabel}`
                      : `Ngưỡng cảnh báo: tăng ≥ 10% hoặc ≥ +1.0 L/100km so với ${prevMonthLabel}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSpikeModalOpen(false)}
                aria-label={lang === 'th' ? 'ปิด' : 'Đóng'}
                className="min-w-[36px] min-h-[36px] rounded-xl glass-tile inline-flex items-center justify-center text-slate-600 hover:text-slate-950 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
              {spikeRows.length === 0 ? (
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-6 text-center space-y-2">
                  <div className="font-mono text-xl font-extrabold text-emerald-700">
                    0 {lang === 'th' ? 'คัน' : 'xe'}
                  </div>
                  <div className="text-xs font-semibold text-slate-800">
                    {lang === 'th'
                      ? `ยังไม่มีรถที่มีอัตราสิ้นเปลืองพุ่งสูงผิดปกติใน${monthLabel}`
                      : `Không có xe nào tăng định mức đột biến trong ${monthLabel}.`}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {lang === 'th'
                      ? 'รถที่มีข้อมูลครบทั้งเดือนนี้และเดือนก่อนหน้าอยู่ในเกณฑ์ปกติ'
                      : `Các xe có dữ liệu đối chiếu với ${prevMonthLabel} đều đang ổn định (< +10% và < +1.0 L/100km).`}
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-red-50/85 border border-red-200/90 text-xs">
                    <span className="font-bold text-red-700">
                      {lang === 'th'
                        ? `พบทั้งหมด ${spikeRows.length} คัน เพิ่มขึ้นผิดปกติ`
                        : `Phát hiện ${spikeRows.length} xe tăng định mức đột biến`}
                    </span>
                    <span className="text-[11px] text-slate-600">
                      {lang === 'th'
                        ? 'คลิกที่ทะเบียนรถเพื่อดูประวัติรถโดยละเอียด'
                        : 'Nhấn vào biển số xe để mở hồ sơ chi tiết'}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {spikeRows.map((sr) => (
                      <div
                        key={sr.vehicle.id}
                        className="glass-tile rounded-xl p-3.5 border border-rose-400/45! bg-indigo-950/60! space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                setSpikeModalOpen(false);
                                onOpenVehicle?.(sr.vehicle.id, sr.vehicle.plate);
                              }}
                              className="inline-flex items-center gap-1.5 font-mono text-sm font-extrabold text-blue-700 hover:text-blue-900 hover:underline"
                            >
                              <span>{sr.vehicle.plate}</span>
                            </button>
                            <div className="text-[11px] text-slate-600">
                              {translateDriverLabel(sr.vehicle.driver_name, lang)} ·{' '}
                              {translateVehicleType(sr.vehicle.type, lang)}
                              {sr.vehicle.department ? ` · ${sr.vehicle.department}` : ''}
                            </div>
                          </div>

                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-100/90 border border-red-300 text-xs font-mono font-extrabold text-red-700 tabular-nums">
                            <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                            +{formatFuelNorm(Math.abs(sr.normDelta ?? 0))} {normUnitShort}
                            {sr.normPctChange !== null
                              ? ` (+${sr.normPctChange.toFixed(1)}%)`
                              : ''}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] tabular-nums">
                          <div className="rounded-lg bg-red-50/70 border border-red-200/70 px-2.5 py-2">
                            <div className="text-slate-600">
                              {lang === 'th' ? `อัตราฯ ${shortCur}` : `Định mức ${shortCur}`}
                            </div>
                            <div className="font-mono text-sm font-extrabold text-red-700 mt-0.5">
                              {formatFuelNorm(sr.normPer100Km ?? 0)} {normUnitShort}
                            </div>
                          </div>

                          <div className="rounded-lg bg-slate-50/90 border border-slate-200/80 px-2.5 py-2">
                            <div className="text-slate-600">
                              {lang === 'th' ? `อัตราฯ ${shortPrev}` : `Định mức ${shortPrev}`}
                            </div>
                            <div className="font-mono text-sm font-extrabold text-slate-800 mt-0.5">
                              {formatFuelNorm(sr.prevNormPer100Km ?? 0)} {normUnitShort}
                            </div>
                          </div>

                          <div className="rounded-lg bg-slate-50/90 border border-slate-200/80 px-2.5 py-2">
                            <div className="text-slate-600">
                              {lang === 'th' ? 'ระยะทาง (C - B)' : 'Quãng đường (C - B)'}
                            </div>
                            <div className="font-mono font-bold text-slate-900 mt-0.5">
                              {sr.distanceKm.toLocaleString(numLocale)}{' '}
                              {lang === 'th' ? 'กม.' : 'km'}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500">
                              {sr.startKm.toLocaleString(numLocale)} → {sr.endKm.toLocaleString(numLocale)}
                            </div>
                          </div>

                          <div className="rounded-lg bg-slate-50/90 border border-slate-200/80 px-2.5 py-2">
                            <div className="text-slate-600">
                              {lang === 'th' ? 'น้ำมัน (A) & ค่าน้ำมัน' : 'Số lít (A) & Chi phí'}
                            </div>
                            <div className="font-mono font-bold text-slate-900 mt-0.5">
                              {sr.fuelLiters.toLocaleString(numLocale)}{' '}
                              {lang === 'th' ? 'ลิตร' : 'lít'}
                            </div>
                            <div className="text-[10px] font-mono font-semibold text-amber-700">
                              {formatVND(sr.fuelCost, lang)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
