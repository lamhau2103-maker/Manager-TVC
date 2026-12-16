import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Calendar,
  Edit3,
  History,
  Layers,
  RefreshCw,
  Search,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { EnrichedOrder, MaintenanceAction, MaintenanceItem, Vehicle } from '../types';
import { formatDateVN, formatKm, formatVND } from '../utils/format';
import { normalizePlateKey } from '../utils/plate';
import { useLanguage } from '../contexts/LanguageContext';
import {
  translateAction,
  translateCategory,
  translateDriverLabel,
  translateGarageLabel,
  translateServiceType,
} from '../i18n/translations';

interface VehicleMaintenanceHistoryTableProps {
  vehicles: Vehicle[];
  allOrders: EnrichedOrder[];
  periodOrders: EnrichedOrder[];
  periodLabel: string;
  activePlateKey?: string;
  canModifyOrders?: boolean;
  onSelectPlateFilter?: (plate: string) => void;
  onOpenVehicle: (vehicleId: string, plate?: string) => void;
  onEditOrder?: (order: EnrichedOrder) => void;
  cornerControls?: React.ReactNode;
}

interface HistoryItemRow {
  item: MaintenanceItem;
  order: EnrichedOrder;
  plate: string;
  plateKey: string;
}

export const VehicleMaintenanceHistoryTable: React.FC<VehicleMaintenanceHistoryTableProps> = ({
  vehicles,
  allOrders,
  periodOrders,
  periodLabel,
  activePlateKey = '',
  canModifyOrders = false,
  onSelectPlateFilter,
  onOpenVehicle,
  onEditOrder,
  cornerControls,
}) => {
  const { lang, t } = useLanguage();
  const [scope, setScope] = useState<'all_time' | 'period'>('all_time');
  const [actionFilter, setActionFilter] = useState<'ALL' | MaintenanceAction>('ALL');
  const [localPlateKey, setLocalPlateKey] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(false);

  const effectivePlateKey = normalizePlateKey(activePlateKey || localPlateKey);

  const sourceOrders = scope === 'period' ? periodOrders : allOrders;

  const vehicleSummaryMap = useMemo(() => {
    const map = new Map<string, { plate: string; orderCount: number; itemCount: number }>();
    for (const v of vehicles) {
      map.set(normalizePlateKey(v.plate), {
        plate: v.plate,
        orderCount: 0,
        itemCount: 0,
      });
    }
    for (const ord of sourceOrders) {
      const plate = ord.vehicle?.plate ?? ord.vehicle_id;
      const pk = normalizePlateKey(plate);
      const curr = map.get(pk) ?? { plate, orderCount: 0, itemCount: 0 };
      curr.orderCount += 1;
      curr.itemCount += ord.items.length;
      map.set(pk, curr);
    }
    return map;
  }, [vehicles, sourceOrders]);

  const flatRows = useMemo<HistoryItemRow[]>(() => {
    const rows: HistoryItemRow[] = [];
    for (const ord of sourceOrders) {
      const plate = ord.vehicle?.plate ?? ord.vehicle_id;
      const plateKey = normalizePlateKey(plate);
      if (effectivePlateKey && plateKey !== effectivePlateKey) continue;

      for (const item of ord.items) {
        if (actionFilter !== 'ALL' && item.action !== actionFilter) continue;

        if (searchTerm.trim()) {
          const q = searchTerm.trim().toLowerCase();
          const hay = [
            plate,
            ord.driver_name,
            ord.garage,
            item.item_name,
            item.part_name,
            item.category,
            item.po_number,
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) continue;
        }

        rows.push({
          item,
          order: ord,
          plate,
          plateKey,
        });
      }
    }

    rows.sort((a, b) => {
      const cmp = a.order.service_date.localeCompare(b.order.service_date);
      return sortAsc ? cmp : -cmp;
    });
    return rows;
  }, [sourceOrders, effectivePlateKey, actionFilter, searchTerm, sortAsc]);

  const stats = useMemo(() => {
    let replaceCount = 0;
    let repairCount = 0;
    let totalAmount = 0;
    const uniqueOrders = new Set<string>();
    for (const row of flatRows) {
      uniqueOrders.add(row.order.id);
      if (row.item.action === 'THAY THẾ') replaceCount += 1;
      else repairCount += 1;
      totalAmount += row.item.amount;
    }
    return {
      totalItems: flatRows.length,
      orderCount: uniqueOrders.size,
      replaceCount,
      repairCount,
      totalAmount,
    };
  }, [flatRows]);

  const handleSelectPlate = (plateOrEmpty: string) => {
    const nextKey = normalizePlateKey(plateOrEmpty);
    setLocalPlateKey(nextKey);
    if (onSelectPlateFilter) {
      onSelectPlateFilter(plateOrEmpty);
    }
  };

  const titleText =
    lang === 'th'
      ? 'ประวัติการซ่อมแซมและเปลี่ยนอะไหล่รายคัน (ตลอดอายุการใช้งาน)'
      : 'LỊCH SỬ SỬA CHỮA & THAY THẾ PHỤ TÙNG TỪNG XE';
  const subtitleText =
    lang === 'th'
      ? 'ตารางติดตามรายละเอียดว่าแต่ละคันเคยซ่อมแซมหรือเปลี่ยนอะไหล่อะไรบ้าง เลขไมล์ วันเข้าอู่ และเลขที่ PO'
      : 'Bảng thông tin trực quan giúp tra cứu nhanh từng xe đã sửa chữa hoặc thay thế hạng mục gì trong suốt quá trình bảo dưỡng';

  return (
    <section
      aria-label={titleText}
      className="glass-panel rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 sm:px-5 py-4 border-b border-white/75 bg-white/35 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/25 flex items-center justify-center shrink-0">
              <History className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="fluid-section-title font-extrabold text-slate-950 break-words">
                {titleText}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed break-words">
                {subtitleText}
              </p>
            </div>
          </div>

          {/* Scope Toggle: All time vs Current Period */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-segment">
              <button
                type="button"
                onClick={() => setScope('all_time')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                  scope === 'all_time' ? 'tab-3d-active' : 'tab-3d'
                }`}
              >
                {lang === 'th' ? 'ประวัติทั้งหมด' : 'Toàn bộ quá trình'}
              </button>
              <button
                type="button"
                onClick={() => setScope('period')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                  scope === 'period' ? 'tab-3d-active' : 'tab-3d'
                }`}
              >
                {lang === 'th' ? `เฉพาะช่วง: ${periodLabel}` : `Trong kỳ: ${periodLabel}`}
              </button>
            </div>
            {cornerControls}
          </div>
        </div>

        {/* Vehicle Quick Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto scroll-snap-x pb-0.5">
          <button
            type="button"
            onClick={() => handleSelectPlate('')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
              !effectivePlateKey
                ? 'tab-3d-active'
                : 'tab-3d'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === 'th' ? 'รถทุกคัน' : 'Tất cả xe'}</span>
            <span className="font-mono text-[10px] opacity-80">
              ({Array.from(vehicleSummaryMap.values()).reduce((s, x) => s + x.itemCount, 0)})
            </span>
          </button>

          {Array.from(vehicleSummaryMap.entries()).map(([pk, info]) => {
            const selected = effectivePlateKey === pk;
            return (
              <button
                key={pk}
                type="button"
                onClick={() => handleSelectPlate(selected ? '' : info.plate)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap shrink-0 transition-all ${
                  selected ? 'tab-3d-active' : 'tab-3d'
                }`}
              >
                <Truck className="w-3.5 h-3.5 shrink-0 opacity-75" />
                <span>{info.plate}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                    selected
                      ? 'bg-white/25 text-white'
                      : info.itemCount > 0
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                      : 'bg-indigo-950/80 text-slate-300 border border-indigo-400/20'
                  }`}
                >
                  {info.itemCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Toolbar: Action filter pills + Search + Summary KPIs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl glass-segment">
              <button
                type="button"
                onClick={() => setActionFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                  actionFilter === 'ALL' ? 'tab-3d-active' : 'tab-3d'
                }`}
              >
                {t.filters.all}
              </button>
              <button
                type="button"
                onClick={() => setActionFilter('THAY THẾ')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                  actionFilter === 'THAY THẾ' ? 'tab-3d-active-amber' : 'tab-3d text-amber-900!'
                }`}
              >
                <RefreshCw className="w-3 h-3" />
                {translateAction('THAY THẾ', lang)}
              </button>
              <button
                type="button"
                onClick={() => setActionFilter('SỬA CHỮA')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                  actionFilter === 'SỬA CHỮA' ? 'tab-3d-active' : 'tab-3d text-blue-900!'
                }`}
              >
                <Wrench className="w-3 h-3" />
                {translateAction('SỬA CHỮA', lang)}
              </button>
            </div>

            <div className="relative flex items-center w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  lang === 'th'
                    ? 'ค้นหาชื่อรายการซ่อม, อะไหล่, อู่ซ่อม, PO...'
                    : 'Tìm tên hạng mục, phụ tùng, gara, PO...'
                }
                className="glass-input w-full h-9 pl-8 pr-7 rounded-xl text-xs text-slate-900 placeholder:text-slate-400"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label={t.filters.clearSearchAria}
                  className="absolute right-2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Summary Badges */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-white/95 font-bold text-slate-800">
              {lang === 'th' ? 'รายการ:' : 'Hạng mục:'}{' '}
              <strong className="font-mono text-slate-950">{stats.totalItems}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-50/90 border border-amber-200 font-bold text-amber-800">
              {translateAction('THAY THẾ', lang)}:{' '}
              <strong className="font-mono">{stats.replaceCount}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-blue-50/90 border border-blue-200 font-bold text-blue-800">
              {translateAction('SỬA CHỮA', lang)}:{' '}
              <strong className="font-mono">{stats.repairCount}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50/90 border border-emerald-200 font-bold text-emerald-800">
              {lang === 'th' ? 'รวม:' : 'Tổng:'}{' '}
              <strong className="font-mono">{formatVND(stats.totalAmount, lang)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {flatRows.length === 0 ? (
        <div className="p-8 text-center space-y-2">
          <History className="w-7 h-7 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            {lang === 'th'
              ? 'ยังไม่มีประวัติการซ่อมแซมหรือเปลี่ยนอะไหล่ที่ตรงกับเงื่อนไขที่เลือก'
              : 'Chưa có lịch sử sửa chữa hoặc thay thế nào khớp với bộ lọc đang chọn.'}
          </p>
          <p className="text-xs text-slate-500">
            {lang === 'th'
              ? 'ลองสลับเป็น "ประวัติทั้งหมด" หรือเลือก "รถทุกคัน" เพื่อดูข้อมูลย้อนหลังครบถ้วน'
              : 'Thử chọn "Toàn bộ quá trình" hoặc "Tất cả xe" để xem đầy đủ lịch sử các lần bảo dưỡng.'}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards (< 768px) */}
          <div className="md:hidden divide-y divide-white/70">
            {flatRows.map(({ item, order, plate }) => {
              const isReplace = item.action === 'THAY THẾ';
              return (
                <div key={`${order.id}_${item.id}`} className="p-3.5 space-y-2 bg-white/30">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenVehicle(order.vehicle?.id ?? order.vehicle_id, plate)}
                          className="font-mono text-xs font-extrabold text-blue-700 hover:underline"
                        >
                          {plate}
                        </button>
                        <span className="font-mono text-[11px] font-semibold text-slate-600">
                          {formatDateVN(order.service_date)}
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-500">
                          · {formatKm(order.odometer_km, lang)}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-slate-950 leading-snug break-words">
                        {item.item_name}
                      </div>
                      {item.part_name && (
                        <div className="text-xs text-slate-600 break-words">
                          {lang === 'th' ? 'อะไหล่:' : 'Phụ tùng:'} {item.part_name}
                        </div>
                      )}
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <div className="font-mono text-xs font-extrabold text-slate-950 tabular-nums">
                        {formatVND(item.amount, lang)}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                          isReplace
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/45'
                            : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/45'
                        }`}
                      >
                        {isReplace ? (
                          <RefreshCw className="w-2.5 h-2.5" />
                        ) : (
                          <Wrench className="w-2.5 h-2.5" />
                        )}
                        {translateAction(item.action, lang)} ×{item.quantity}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-600">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-semibold text-slate-700">
                        {translateCategory(item.category, lang)}
                      </span>
                      <span>{translateGarageLabel(order.garage, lang)}</span>
                      {item.po_number ? (
                        <span className="font-mono font-bold text-indigo-700">
                          PO: {item.po_number}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 font-semibold text-amber-700">
                          <AlertTriangle className="w-3 h-3" />
                          {t.ordersTable.missingPoBadge}
                        </span>
                      )}
                    </div>
                    {canModifyOrders && onEditOrder && (
                      <button
                        type="button"
                        onClick={() => onEditOrder(order)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/80 border border-slate-200 text-blue-700 font-bold"
                      >
                        <Edit3 className="w-3 h-3" />
                        {lang === 'th' ? 'แก้ไข' : 'Sửa'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Visual Table (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[960px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/80 bg-white/55 text-[11px] font-bold text-slate-600">
                  <th className="py-2.5 px-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSortAsc((prev) => !prev)}
                      className="inline-flex items-center gap-1 hover:text-blue-700"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{t.ordersTable.colDate} &amp; Km</span>
                      <ArrowUpDown className="w-3 h-3 opacity-70" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{t.ordersTable.colPlate}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{t.ordersTable.colCategory}</th>
                  <th className="py-2.5 px-3">{t.ordersTable.colItemName}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{t.ordersTable.colAction}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{t.filters.garageLabel}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{t.ordersTable.colPo}</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">{t.ordersTable.colAmount}</th>
                  {canModifyOrders && onEditOrder && (
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">
                      {t.ordersTable.colManage}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {flatRows.map(({ item, order, plate }) => {
                  const isReplace = item.action === 'THAY THẾ';
                  return (
                    <tr
                      key={`${order.id}_${item.id}`}
                      className="hover:bg-blue-50/45 transition-colors bg-white/20"
                    >
                      <td className="py-2.5 px-3.5 align-top whitespace-nowrap">
                        <div className="font-mono font-bold text-slate-900 tabular-nums">
                          {formatDateVN(order.service_date)}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {order.odometer_km > 0 ? formatKm(order.odometer_km, lang) : '—'}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 align-top whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenVehicle(order.vehicle?.id ?? order.vehicle_id, plate)}
                          className="font-mono font-extrabold text-blue-700 hover:underline text-left"
                        >
                          {plate}
                        </button>
                        <div className="text-[11px] text-slate-500 truncate max-w-[140px]">
                          {translateDriverLabel(order.driver_name, lang)}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 align-top whitespace-nowrap">
                        <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100/90 border border-slate-200/80 text-[11px] font-semibold text-slate-700">
                          {translateCategory(item.category, lang)}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 align-top max-w-[280px]">
                        <div className="font-bold text-slate-950 leading-snug break-words">
                          {item.item_name}
                        </div>
                        {item.part_name && (
                          <div className="text-[11px] text-slate-600 mt-0.5 break-words">
                            {item.part_name}
                          </div>
                        )}
                      </td>

                      <td className="py-2.5 px-3 align-top whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-extrabold ${
                              isReplace
                                ? 'bg-amber-500/20 text-amber-200 border border-amber-400/45'
                                : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/45'
                            }`}
                          >
                            {isReplace ? (
                              <RefreshCw className="w-3 h-3 shrink-0" />
                            ) : (
                              <Wrench className="w-3 h-3 shrink-0" />
                            )}
                            {translateAction(item.action, lang)}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-slate-600">
                            ×{item.quantity}
                          </span>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 align-top max-w-[180px]">
                        <div className="font-medium text-slate-800 truncate">
                          {translateGarageLabel(order.garage, lang)}
                        </div>
                        <div className="text-[10.5px] text-slate-500">
                          {translateServiceType(order.service_type, lang)}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 align-top whitespace-nowrap">
                        {item.po_number ? (
                          <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 font-mono text-[11px] font-bold text-indigo-800">
                            {item.po_number}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[10.5px] font-bold text-amber-800">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            {t.ordersTable.missingPoBadge}
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 align-top text-right whitespace-nowrap font-mono font-extrabold text-slate-950 tabular-nums">
                        {formatVND(item.amount, lang)}
                      </td>

                      {canModifyOrders && onEditOrder && (
                        <td className="py-2.5 px-3 align-top text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onEditOrder(order)}
                            title={t.ordersTable.editTitle}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};
