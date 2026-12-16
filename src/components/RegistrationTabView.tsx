import React, { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  Check,
  Edit3,
  Search,
  ShieldAlert,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AlertItem } from '../utils/analytics';
import { GlobalFilters, Vehicle } from '../types';
import { daysBetween, formatDateVN, getLocalISODate } from '../utils/format';
import { PriorityAlertsPanel } from './PriorityAlertsPanel';
import { useLanguage } from '../contexts/LanguageContext';
import {
  translateDepartment,
  translateDriverLabel,
  translateVehicleStatus,
  translateVehicleType,
} from '../i18n/translations';
import {
  CornerMoveControls,
  useDragDropReorder,
  usePersistedOrder,
} from './ReorderableLayout';

interface RegistrationTabViewProps {
  alerts: AlertItem[];
  vehicles: Vehicle[];
  liveTodayISO?: string;
  isAdmin: boolean;
  demoMode?: boolean;
  onOpenVehicle: (vehicleId: string, plate?: string) => void;
  onApplyFilter: (patch: Partial<GlobalFilters>) => void;
  onOpenNewOrderForVehicle?: (vehicleId: string) => void;
  onUpdateRegistrationDate?: (vehicleId: string, nextDate: string) => void;
}

type RegFilter = 'all' | 'expired' | 'soon' | 'safe' | 'missing';

export const RegistrationTabView: React.FC<RegistrationTabViewProps> = ({
  alerts,
  vehicles,
  liveTodayISO = getLocalISODate(),
  isAdmin,
  demoMode = false,
  onOpenVehicle,
  onApplyFilter,
  onOpenNewOrderForVehicle,
  onUpdateRegistrationDate,
}) => {
  const { lang, t } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<RegFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [draftRegDate, setDraftRegDate] = useState('');
  const { order: blockOrder, moveByDelta, moveToTarget } = usePersistedOrder<
    'priority_alerts' | 'registration_schedule'
  >('registration_blocks_v1', ['priority_alerts', 'registration_schedule']);
  const { dragOverId, getDragHandlers, getDropZoneProps } = useDragDropReorder<
    'priority_alerts' | 'registration_schedule'
  >(moveToTarget);

  const rows = useMemo(() => {
    return vehicles
      .map((v) => {
        const daysLeft = v.registration_due_date
          ? daysBetween(liveTodayISO, v.registration_due_date)
          : null;
        let state: Exclude<RegFilter, 'all'> = 'missing';
        if (daysLeft !== null) {
          if (daysLeft < 0) state = 'expired';
          else if (daysLeft <= 30) state = 'soon';
          else state = 'safe';
        }
        return { vehicle: v, daysLeft, state };
      })
      .sort((a, b) => {
        const rank = { expired: 0, soon: 1, safe: 2, missing: 3 };
        if (rank[a.state] !== rank[b.state]) return rank[a.state] - rank[b.state];
        if (a.daysLeft !== null && b.daysLeft !== null) return a.daysLeft - b.daysLeft;
        return a.vehicle.plate.localeCompare(b.vehicle.plate);
      });
  }, [vehicles, liveTodayISO]);

  const counts = useMemo(() => {
    let expired = 0;
    let soon = 0;
    let safe = 0;
    let missing = 0;
    for (const r of rows) {
      if (r.state === 'expired') expired += 1;
      else if (r.state === 'soon') soon += 1;
      else if (r.state === 'safe') safe += 1;
      else missing += 1;
    }
    return { total: rows.length, expired, soon, safe, missing };
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      if (statusFilter !== 'all' && r.state !== statusFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        const hay = [
          r.vehicle.plate,
          r.vehicle.driver_name,
          r.vehicle.department,
          r.vehicle.type,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, statusFilter, searchTerm]);

  const startEditDate = (v: Vehicle) => {
    setEditingVehicleId(v.id);
    setDraftRegDate(v.registration_due_date || '');
  };

  const commitEditDate = (vehicleId: string) => {
    if (!onUpdateRegistrationDate || demoMode) return;
    onUpdateRegistrationDate(vehicleId, draftRegDate.trim());
    setEditingVehicleId(null);
  };

  return (
    <div className="space-y-4">
      {blockOrder.map((blockId, idx) => {
        const cornerControls = (
          <CornerMoveControls
            axis="vertical"
            index={idx}
            total={blockOrder.length}
            onMoveDelta={(delta) => moveByDelta(blockId, delta)}
            {...getDragHandlers(blockId)}
          />
        );
        const isDropTarget = dragOverId === blockId;

        if (blockId === 'priority_alerts') {
          return (
            <motion.div
              key={blockId}
              layout="position"
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              {...getDropZoneProps(blockId)}
              className={`rounded-2xl transition-shadow ${
                isDropTarget ? 'ring-2 ring-sky-400/75' : ''
              }`}
            >
              <PriorityAlertsPanel
                alerts={alerts}
                onOpenVehicle={onOpenVehicle}
                onApplyFilter={onApplyFilter}
                onOpenNewOrderForVehicle={onOpenNewOrderForVehicle}
                headerAction={cornerControls}
              />
            </motion.div>
          );
        }

        return (
          <motion.div
            key={blockId}
            layout="position"
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            {...getDropZoneProps(blockId)}
            className={`rounded-2xl transition-shadow ${
              isDropTarget ? 'ring-2 ring-sky-400/75' : ''
            }`}
          >
            {/* Full Fleet Registration Schedule Overview */}
            <section
              aria-label={t.nav.registration}
              className="glass-panel rounded-2xl overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-4 border-b border-white/75 bg-white/35 space-y-3.5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-linear-to-br from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20 flex items-center justify-center shrink-0">
                      <CalendarCheck2 className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="fluid-section-title font-extrabold text-slate-950">
                        {lang === 'th'
                          ? 'ตารางติดตามวันครบกำหนดตรวจสภาพรถทั้งกองรถ'
                          : 'LỊCH THEO DÕI ĐĂNG KIỂM TOÀN ĐỘI XE'}
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {lang === 'th'
                          ? 'จัดลำดับจากรถที่เกินกำหนดหรือใกล้ครบกำหนดตรวจสภาพ (≤ 30 วัน) ก่อน เพื่อวางแผนต่ออายุได้ทันเวลา'
                          : 'Sắp xếp tự động theo mức độ khẩn cấp giúp theo dõi và cập nhật ngày hạn đăng kiểm từng xe nhanh chóng'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
                    <div className="relative flex items-center flex-1 lg:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder={
                          lang === 'th'
                            ? 'ค้นหาทะเบียนรถ, คนขับ, แผนก...'
                            : 'Tìm biển số, tài xế, bộ phận...'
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
                    {cornerControls}
                  </div>
                </div>

          {/* 4 Summary Tiles + Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: 'all',
                  label: `${t.filters.all} (${counts.total})`,
                  activeClass: 'tab-3d-active',
                  idleClass: 'tab-3d',
                },
                {
                  id: 'expired',
                  label: `${lang === 'th' ? 'เกินกำหนด' : 'Quá hạn'} (${counts.expired})`,
                  activeClass: 'tab-3d-active-amber',
                  idleClass: 'tab-3d text-red-800!',
                },
                {
                  id: 'soon',
                  label: `${lang === 'th' ? 'ใกล้ครบกำหนด ≤30 วัน' : 'Sắp hết hạn ≤30 ngày'} (${counts.soon})`,
                  activeClass: 'tab-3d-active-amber',
                  idleClass: 'tab-3d text-amber-800!',
                },
                {
                  id: 'safe',
                  label: `${lang === 'th' ? 'ปลอดภัย >30 วัน' : 'An toàn >30 ngày'} (${counts.safe})`,
                  activeClass: 'tab-3d-active',
                  idleClass: 'tab-3d text-emerald-800!',
                },
                {
                  id: 'missing',
                  label: `${lang === 'th' ? 'ยังไม่ระบุวัน' : 'Chưa nhập ngày'} (${counts.missing})`,
                  activeClass: 'tab-3d-active',
                  idleClass: 'tab-3d',
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                  statusFilter === tab.id ? tab.activeClass : tab.idleClass
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {lang === 'th'
              ? 'ไม่พบรถที่ตรงกับเงื่อนไขการตรวจสภาพที่เลือก'
              : 'Không có phương tiện nào khớp với trạng thái đăng kiểm đang lọc.'}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-white/70">
              {filteredRows.map(({ vehicle: v, daysLeft, state }) => {
                const isEditing = editingVehicleId === v.id;
                return (
                  <div key={v.id} className="p-3.5 space-y-2.5 bg-white/25">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenVehicle(v.id, v.plate)}
                        className="text-left"
                      >
                        <div className="font-mono text-sm font-extrabold text-blue-700">
                          {v.plate}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {translateVehicleType(v.type, lang)} ·{' '}
                          {translateDriverLabel(v.driver_name, lang)}
                        </div>
                      </button>

                      {state === 'expired' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white text-[10.5px] font-bold">
                          <ShieldAlert className="w-3 h-3" />
                          {t.comparison.regExpiredPrefix} {Math.abs(daysLeft ?? 0)}{' '}
                          {t.comparison.regExpiredSuffix}
                        </span>
                      ) : state === 'soon' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10.5px] font-bold">
                          <ShieldAlert className="w-3 h-3" />
                          {t.comparison.regDaysLeftPrefix} {daysLeft}{' '}
                          {t.comparison.regDaysLeftSuffix}
                        </span>
                      ) : state === 'safe' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10.5px] font-bold">
                          <ShieldCheck className="w-3 h-3" />
                          {t.comparison.regDaysLeftPrefix} {daysLeft}{' '}
                          {t.comparison.regDaysLeftSuffix}
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 text-[10.5px] font-semibold">
                          {t.comparison.regNotEntered}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">
                        {t.comparison.regPrefix}{' '}
                        <strong className="font-mono text-slate-900">
                          {v.registration_due_date
                            ? formatDateVN(v.registration_due_date)
                            : t.comparison.regNotEntered}
                        </strong>
                      </span>

                      {isAdmin && !demoMode && onUpdateRegistrationDate && !isEditing && (
                        <button
                          type="button"
                          onClick={() => startEditDate(v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 border border-slate-200 text-blue-700 text-[11px] font-bold"
                        >
                          <Edit3 className="w-3 h-3" />
                          {lang === 'th' ? 'แก้ไขอายุตรวจสภาพ' : 'Cập nhật ĐK'}
                        </button>
                      )}
                    </div>

                    {isEditing && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="date"
                          value={draftRegDate}
                          onChange={(e) => setDraftRegDate(e.target.value)}
                          className="glass-input h-9 px-2.5 rounded-lg font-mono text-xs flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => commitEditDate(v.id)}
                          className="h-9 px-3 rounded-lg glass-button-primary text-white text-xs font-bold"
                        >
                          {t.fuel.saveBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingVehicleId(null)}
                          className="h-9 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold"
                        >
                          {t.vehiclesView.cancel}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[820px] text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/80 bg-white/55 text-[11px] font-bold text-slate-600">
                    <th className="py-2.5 px-4 whitespace-nowrap">{t.filters.plateLabel}</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">
                      {t.filters.typeLabel} &amp; {t.filters.deptLabel}
                    </th>
                    <th className="py-2.5 px-3 whitespace-nowrap">{t.vehiclesView.driverLabel}</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">{t.vehiclesView.fieldStatus}</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">{t.vehiclesView.regDueLabel}</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">
                      {lang === 'th' ? 'ระยะเวลาคงเหลือ' : 'Thời hạn còn lại'}
                    </th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">
                      {t.ordersTable.colManage}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {filteredRows.map(({ vehicle: v, daysLeft, state }) => {
                    const isEditing = editingVehicleId === v.id;
                    return (
                      <tr key={v.id} className="hover:bg-blue-50/45 transition-colors bg-white/20">
                        <td className="py-3 px-4 align-middle whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onOpenVehicle(v.id, v.plate)}
                            className="inline-flex items-center gap-1.5 font-mono font-extrabold text-blue-700 hover:underline"
                          >
                            <Truck className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            <span>{v.plate}</span>
                          </button>
                        </td>
                        <td className="py-3 px-3 align-middle">
                          <div className="font-semibold text-slate-900">
                            {translateVehicleType(v.type, lang)}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {translateDepartment(v.department, lang)}
                          </div>
                        </td>
                        <td className="py-3 px-3 align-middle text-slate-800 font-medium">
                          {translateDriverLabel(v.driver_name, lang)}
                        </td>
                        <td className="py-3 px-3 align-middle whitespace-nowrap">
                          <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700">
                            {translateVehicleStatus(v.status, lang)}
                          </span>
                        </td>
                        <td className="py-3 px-3 align-middle whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="date"
                                value={draftRegDate}
                                onChange={(e) => setDraftRegDate(e.target.value)}
                                className="glass-input h-8 px-2 rounded-lg font-mono text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => commitEditDate(v.id)}
                                className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                                title={t.fuel.saveBtn}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingVehicleId(null)}
                                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                                title={t.vehiclesView.cancel}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="font-mono font-bold text-slate-900">
                              {v.registration_due_date
                                ? formatDateVN(v.registration_due_date)
                                : t.comparison.regNotEntered}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 align-middle whitespace-nowrap">
                          {state === 'expired' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-red-600 text-white text-[11px] font-bold">
                              <ShieldAlert className="w-3.5 h-3.5" />
                              {t.comparison.regExpiredPrefix} {Math.abs(daysLeft ?? 0)}{' '}
                              {t.comparison.regExpiredSuffix}
                            </span>
                          ) : state === 'soon' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-500 text-white text-[11px] font-bold">
                              <ShieldAlert className="w-3.5 h-3.5" />
                              {t.comparison.regDaysLeftPrefix} {daysLeft}{' '}
                              {t.comparison.regDaysLeftSuffix}
                            </span>
                          ) : state === 'safe' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                              {t.comparison.regDaysLeftPrefix} {daysLeft}{' '}
                              {t.comparison.regDaysLeftSuffix}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 align-middle text-right whitespace-nowrap space-x-1.5">
                          {isAdmin && !demoMode && onUpdateRegistrationDate && !isEditing && (
                            <button
                              type="button"
                              onClick={() => startEditDate(v)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 hover:bg-blue-50 border border-slate-200 text-blue-700 text-[11px] font-bold transition-colors"
                            >
                              <Edit3 className="w-3 h-3" />
                              {lang === 'th' ? 'อัปเดตวัน' : 'Cập nhật ĐK'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenVehicle(v.id, v.plate)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100/90 hover:bg-slate-200 text-slate-800 text-[11px] font-bold transition-colors"
                          >
                            {lang === 'th' ? 'ดูประวัติรถ →' : 'Hồ sơ →'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
            </section>
          </motion.div>
        );
      })}
    </div>
  );
};
