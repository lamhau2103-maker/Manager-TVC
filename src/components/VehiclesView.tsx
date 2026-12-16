import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Edit3,
  Fuel,
  Loader2,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'motion/react';
import {
  CornerMoveControls,
  useDragDropReorder,
  usePersistedOrder,
} from './ReorderableLayout';
import {
  EnrichedOrder,
  MaintenanceItem,
  MaintenanceOrder,
  VEHICLE_STATUSES,
  VEHICLE_TYPE_PRESETS,
  Vehicle,
  VehicleStatus,
} from '../types';
import {
  addDaysISO,
  daysBetween,
  formatCompactVND,
  formatDateVN,
  formatFuelNorm,
  formatKm,
  formatMonthLabel,
  formatShortMonth,
  formatVND,
  REFERENCE_TODAY,
} from '../utils/format';
import { computeFuelNormPer100Km } from '../utils/analytics';
import { PlateInput, VietnamesePlateBadge } from './PlateInput';
import { OrdersTable } from './OrdersTable';
import {
  buildDepartmentOptions,
  CUSTOM_DEPARTMENT_VALUE,
  resolveDepartmentInput,
} from '../utils/departments';
import { DepartmentSelectField } from './DepartmentSelectField';
import { useLanguage } from '../contexts/LanguageContext';
import {
  AppLang,
  translateBrandModel,
  translateDepartment,
  translateDriverLabel,
  translateVehicleStatus,
  translateVehicleType,
} from '../i18n/translations';

const CUSTOM_TYPE_VALUE = '__CUSTOM__';

interface VehiclesViewProps {
  vehicles: Vehicle[];
  allOrders: MaintenanceOrder[];
  allItems: MaintenanceItem[];
  selectedVehicleId: string | null;
  isAdmin: boolean;
  currentUserId?: string | null;
  assignedVehiclePlate?: string | null;
  onSelectVehicle: (vehicleId: string | null) => void;
  onAddVehicle: (
    payload: Omit<Vehicle, 'id' | 'plate_key'>,
    opts?: { silent?: boolean }
  ) => { ok: true; vehicle: Vehicle } | { ok: false; error: string };
  onUpdateVehicle: (
    vehicleId: string,
    updates: Partial<Omit<Vehicle, 'id' | 'plate_key'>>,
    opts?: { silent?: boolean }
  ) => { ok: boolean; error?: string };
  onDeleteVehicle?: (vehicleId: string) => Promise<{ ok: boolean; error?: string }>;
  onOpenNewOrderForVehicle: (vehicleId: string) => void;
  onEditOrder: (order: EnrichedOrder) => void;
  onDeleteOrder: (orderId: string) => void;
  onFilterByPo: (poNumber: string) => void;
  onNotify?: (msg: string) => void;
}

function getKmCycleState(
  v: Vehicle,
  lang: AppLang
): {
  status: 'overdue' | 'upcoming' | 'ok' | 'untracked';
  kmLeft: number;
  label: string;
} {
  if (v.next_service_km <= 0 || v.current_km <= 0) {
    return {
      status: 'untracked',
      kmLeft: 0,
      label: lang === 'th' ? 'ยังไม่บันทึกเลขไมล์' : 'Chưa ghi nhận km',
    };
  }
  const kmLeft = v.next_service_km - v.current_km;
  if (kmLeft < 0) {
    return {
      status: 'overdue',
      kmLeft,
      label: lang === 'th' ? 'เกินรอบ กม.' : 'Quá chu kỳ km',
    };
  }
  if (kmLeft < 1000) {
    return {
      status: 'upcoming',
      kmLeft,
      label: lang === 'th' ? 'ใกล้ถึงรอบ กม.' : 'Sắp chạm mốc km',
    };
  }
  return {
    status: 'ok',
    kmLeft,
    label: lang === 'th' ? 'อยู่ในรอบ กม.' : 'Trong chu kỳ km',
  };
}

function getRegState(
  v: Vehicle,
  lang: AppLang
): {
  status: 'expired' | 'urgent' | 'ok' | 'missing';
  daysLeft: number | null;
  label: string;
} {
  if (!v.registration_due_date) {
    return {
      status: 'missing',
      daysLeft: null,
      label: lang === 'th' ? 'ยังไม่มีวันตรวจสภาพ' : 'Chưa có hạn ĐK',
    };
  }
  const daysLeft = daysBetween(REFERENCE_TODAY, v.registration_due_date);
  if (daysLeft < 0) {
    return {
      status: 'expired',
      daysLeft,
      label:
        lang === 'th'
          ? `เกินกำหนด ${Math.abs(daysLeft)} วัน`
          : `Quá hạn ${Math.abs(daysLeft)} ngày`,
    };
  }
  if (daysLeft <= 30) {
    return {
      status: 'urgent',
      daysLeft,
      label:
        lang === 'th'
          ? `เหลือ ${daysLeft} วัน (เร่งด่วน)`
          : `Còn ${daysLeft} ngày (Khẩn)`,
    };
  }
  return {
    status: 'ok',
    daysLeft,
    label: lang === 'th' ? `เหลือ ${daysLeft} วัน` : `Còn ${daysLeft} ngày`,
  };
}

export const VehiclesView: React.FC<VehiclesViewProps> = ({
  vehicles,
  allOrders,
  allItems,
  selectedVehicleId,
  isAdmin,
  currentUserId = null,
  assignedVehiclePlate = null,
  onSelectVehicle,
  onAddVehicle,
  onUpdateVehicle,
  onDeleteVehicle,
  onOpenNewOrderForVehicle,
  onEditOrder,
  onDeleteOrder,
  onFilterByPo,
  onNotify,
}) => {
  const { lang } = useLanguage();
  const numLocale = lang === 'th' ? 'en-US' : 'vi-VN';

  const [statusFilter, setStatusFilter] = useState<'all' | 'reg_urgent' | 'overdue_km' | 'ok'>('all');
  const [searchPlate, setSearchPlate] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [confirmDeleteVehicleId, setConfirmDeleteVehicleId] = useState<string | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState(false);

  const {
    order: detailOrder,
    moveByDelta: moveDetailBlock,
    moveToTarget: moveDetailTarget,
  } = usePersistedOrder<'profile' | 'fuel_history' | 'spend_chart' | 'orders_history'>(
    'vehicle_detail_blocks_v1',
    ['profile', 'fuel_history', 'spend_chart', 'orders_history']
  );
  const detailDnd = useDragDropReorder<'profile' | 'fuel_history' | 'spend_chart' | 'orders_history'>(
    moveDetailTarget
  );

  // Streamlined Vehicle Modal form state
  const [fPlate, setFPlate] = useState('');
  const [fTypePreset, setFTypePreset] = useState<string>(VEHICLE_TYPE_PRESETS[0]);
  const [fCustomType, setFCustomType] = useState('');
  const [fBrand, setFBrand] = useState('');
  const [fDriverName, setFDriverName] = useState('');
  const [fDept, setFDept] = useState('');
  const [fCustomDept, setFCustomDept] = useState('');
  const [fDeptError, setFDeptError] = useState('');
  const [fStatus, setFStatus] = useState<VehicleStatus>('Đang hoạt động');
  const [fRegDueDate, setFRegDueDate] = useState(addDaysISO(REFERENCE_TODAY, 180));
  const [fError, setFError] = useState('');

  const departmentOptions = useMemo(
    () => buildDepartmentOptions(vehicles, { excludeLegacy: true }),
    [vehicles]
  );

  const itemsByOrder = useMemo(() => {
    const m = new Map<string, MaintenanceItem[]>();
    for (const it of allItems) {
      const arr = m.get(it.order_id);
      if (arr) arr.push(it);
      else m.set(it.order_id, [it]);
    }
    return m;
  }, [allItems]);

  const vehicleStatsMap = useMemo(() => {
    const map = new Map<string, { orderCount: number; totalCost: number; lastDate: string }>();
    for (const o of allOrders) {
      const list = itemsByOrder.get(o.id) ?? [];
      const sum = list.reduce((s, it) => s + it.amount, 0);
      const prev = map.get(o.vehicle_id);
      if (prev) {
        prev.orderCount += 1;
        prev.totalCost += sum;
        if (o.service_date > prev.lastDate) prev.lastDate = o.service_date;
      } else {
        map.set(o.vehicle_id, { orderCount: 1, totalCost: sum, lastDate: o.service_date });
      }
    }
    return map;
  }, [allOrders, itemsByOrder]);

  const openCreateModal = () => {
    if (!isAdmin) return;
    setEditingVehicle(null);
    setFPlate('');
    setFTypePreset(VEHICLE_TYPE_PRESETS[0]);
    setFCustomType('');
    setFBrand('');
    setFDriverName('');
    setFDept('');
    setFCustomDept('');
    setFDeptError('');
    setFStatus('Đang hoạt động');
    setFRegDueDate(addDaysISO(REFERENCE_TODAY, 180));
    setFError('');
    setConfirmDeleteVehicleId(null);
    setShowModal(true);
  };

  const openEditModal = (v: Vehicle) => {
    if (!isAdmin) return;
    setEditingVehicle(v);
    setFPlate(v.plate);
    if (VEHICLE_TYPE_PRESETS.includes(v.type)) {
      setFTypePreset(v.type);
      setFCustomType('');
    } else {
      setFTypePreset(CUSTOM_TYPE_VALUE);
      setFCustomType(v.type);
    }
    setFBrand(v.brand_model);
    setFDriverName(v.driver_name === 'Chưa phân công' ? '' : v.driver_name || '');
    setFDept(v.department || '');
    setFCustomDept('');
    setFDeptError('');
    setFStatus(v.status);
    setFRegDueDate(v.registration_due_date || addDaysISO(REFERENCE_TODAY, 180));
    setFError('');
    setConfirmDeleteVehicleId(null);
    setShowModal(true);
  };

  const resolveFormDepartment = (): { ok: true; value: string } | { ok: false } => {
    if (fDept === CUSTOM_DEPARTMENT_VALUE) {
      const check = resolveDepartmentInput(fCustomDept, departmentOptions, lang);
      if (!check.ok) {
        setFDeptError(check.error);
        return { ok: false };
      }
      if (check.matchedExisting) {
        setFDept(check.value);
        setFCustomDept('');
      }
      return { ok: true, value: check.value };
    }
    if (!fDept.trim()) {
      setFDeptError(
        lang === 'th'
          ? 'กรุณาเลือกหรือกรอกแผนก / พื้นที่'
          : 'Vui lòng chọn hoặc nhập bộ phận / khu vực.'
      );
      return { ok: false };
    }
    return { ok: true, value: fDept.trim() };
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    setFError('');
    setFDeptError('');

    if (!isAdmin) {
      setFError(
        lang === 'th'
          ? 'เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่มีสิทธิ์จัดการข้อมูลรถ'
          : 'Chỉ Admin mới có quyền quản lý thông tin xe.'
      );
      return;
    }

    const resolvedType =
      fTypePreset === CUSTOM_TYPE_VALUE ? fCustomType.trim() : fTypePreset;
    if (!resolvedType) {
      setFError(lang === 'th' ? 'กรุณากรอกประเภทรถ' : 'Vui lòng nhập loại xe tự điền.');
      return;
    }
    const deptRes = resolveFormDepartment();
    if (!deptRes.ok) return;
    if (!fRegDueDate) {
      setFError(
        lang === 'th'
          ? 'กรุณาเลือกวันครบกำหนดตรวจสภาพรถ'
          : 'Vui lòng chọn ngày hạn cuối đăng kiểm.'
      );
      return;
    }

    const resolvedDriverName = fDriverName.trim() || 'Chưa phân công';

    if (editingVehicle) {
      const res = onUpdateVehicle(editingVehicle.id, {
        plate: fPlate,
        type: resolvedType,
        brand_model: fBrand.trim() || 'Chưa cập nhật',
        driver_id: null,
        driver_name: resolvedDriverName,
        department: deptRes.value,
        status: fStatus,
        registration_due_date: fRegDueDate,
      });
      if (!res.ok) {
        setFError(
          res.error || (lang === 'th' ? 'เกิดข้อผิดพลาดในการอัปเดตรถ' : 'Lỗi cập nhật xe')
        );
        return;
      }
      setShowModal(false);
      return;
    }

    const payload: Omit<Vehicle, 'id' | 'plate_key'> = {
      plate: fPlate,
      type: resolvedType,
      brand_model: fBrand.trim() || 'Chưa cập nhật',
      driver_id: null,
      driver_name: resolvedDriverName,
      department: deptRes.value,
      status: fStatus,
      registration_due_date: fRegDueDate,
      current_km: 0,
      service_interval_km: 10000,
      service_interval_days: 90,
      next_service_km: 0,
      next_service_date: '',
    };

    const res = onAddVehicle(payload);
    if (!res.ok) {
      setFError(res.error);
      return;
    }
    setShowModal(false);
  };

  const handleConfirmDeleteVehicle = async (vehicle: Vehicle) => {
    if (!isAdmin || !onDeleteVehicle || deletingVehicle) return;
    if (confirmDeleteVehicleId !== vehicle.id) {
      setConfirmDeleteVehicleId(vehicle.id);
      return;
    }
    setDeletingVehicle(true);
    const res = await onDeleteVehicle(vehicle.id);
    setDeletingVehicle(false);
    if (!res.ok) {
      setFError(res.error || (lang === 'th' ? 'ไม่สามารถลบรถได้' : 'Không thể xóa xe.'));
      return;
    }
    setConfirmDeleteVehicleId(null);
    setShowModal(false);
    if (selectedVehicleId === vehicle.id) {
      onSelectVehicle(null);
    }
    onNotify?.(
      lang === 'th'
        ? `ลบรถ ${vehicle.plate} ออกจากกองรถและ Supabase เรียบร้อยแล้ว`
        : `Đã xóa xe ${vehicle.plate} khỏi đội xe và Supabase.`
    );
  };

  // ==================== VEHICLE PROFILE VIEW ====================
  const activeVehicle = vehicles.find((v) => v.id === selectedVehicleId) ?? null;

  const profileData = useMemo(() => {
    if (!activeVehicle) return null;
    const vOrders: EnrichedOrder[] = allOrders
      .filter((o) => o.vehicle_id === activeVehicle.id)
      .sort((a, b) => b.service_date.localeCompare(a.service_date))
      .map((o) => {
        const list = itemsByOrder.get(o.id) ?? [];
        const poSet = new Set(list.map((i) => i.po_number.trim()).filter(Boolean));
        return {
          ...o,
          vehicle: activeVehicle,
          items: list,
          totalAmount: list.reduce((s, x) => s + x.amount, 0),
          poNumbers: Array.from(poSet).sort(),
          hasMissingPo: list.some((i) => !i.po_number.trim()),
          repairCount: list.filter((i) => i.action === 'SỬA CHỮA').length,
          replaceCount: list.filter((i) => i.action === 'THAY THẾ').length,
        };
      });

    const totalCost = vOrders.reduce((s, o) => s + o.totalAmount, 0);

    // Monthly spend bar data
    const monthMap = new Map<string, number>();
    for (const o of vOrders) {
      const ym = o.service_date.slice(0, 7);
      monthMap.set(ym, (monthMap.get(ym) ?? 0) + o.totalAmount);
    }
    const monthlySpend = Array.from(monthMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([ym, cost]) => ({ month: formatShortMonth(ym, lang), cost }));

    return {
      orders: vOrders,
      totalCost,
      monthlySpend,
      kmState: getKmCycleState(activeVehicle, lang),
      regState: getRegState(activeVehicle, lang),
    };
  }, [activeVehicle, allOrders, itemsByOrder, lang]);

  if (activeVehicle && profileData) {
    const canCreateOrderForActiveVehicle = isAdmin;

    const kmColor =
      profileData.kmState.status === 'overdue'
        ? 'text-red-700 bg-red-50/80 border-red-200'
        : profileData.kmState.status === 'upcoming'
        ? 'text-amber-800 bg-amber-50/80 border-amber-200'
        : 'text-emerald-700 bg-emerald-50/80 border-emerald-200';

    const regColor =
      profileData.regState.status === 'expired' || profileData.regState.status === 'urgent'
        ? 'text-red-800 bg-red-50/85 border-red-300'
        : 'text-emerald-800 bg-emerald-50/75 border-emerald-200';

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onSelectVehicle(null)}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] text-xs font-semibold text-slate-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {lang === 'th' ? 'กลับไปหน้ารายการกองรถ' : 'Quay lại danh sách đội xe'}
          </button>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => openEditModal(activeVehicle)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl glass-input text-xs font-semibold text-slate-700 touch-press"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {lang === 'th' ? 'แก้ไขข้อมูลรถ' : 'Sửa thông tin xe'}
                </button>
                {onDeleteVehicle && (
                  <button
                    type="button"
                    disabled={deletingVehicle}
                    onClick={() => handleConfirmDeleteVehicle(activeVehicle)}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors touch-press ${
                      confirmDeleteVehicleId === activeVehicle.id
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-red-50/90 hover:bg-red-100 text-red-700 border border-red-200'
                    }`}
                  >
                    {deletingVehicle ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    {confirmDeleteVehicleId === activeVehicle.id
                      ? lang === 'th'
                        ? 'ยืนยันการลบรถ'
                        : 'Xác nhận xóa xe'
                      : lang === 'th'
                      ? 'ลบรถ'
                      : 'Xóa xe'}
                  </button>
                )}
              </>
            )}
            {canCreateOrderForActiveVehicle && (
              <button
                type="button"
                onClick={() => onOpenNewOrderForVehicle(activeVehicle.id)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl glass-button-primary text-white text-xs font-semibold transition-all touch-press"
              >
                <Plus className="w-4 h-4" />
                {lang === 'th' ? 'สร้างใบซ่อมสำหรับรถคันนี้' : 'Thêm phiếu cho xe này'}
              </button>
            )}
          </div>
        </div>

        {(() => {
          const hasFuelHistory = Boolean(
            activeVehicle.fuel_records && Object.keys(activeVehicle.fuel_records).length > 0
          );
          const hasSpendChart = profileData.monthlySpend.length > 0;
          const visibleDetailBlocks = detailOrder.filter((id) => {
            if (id === 'fuel_history') return hasFuelHistory;
            if (id === 'spend_chart') return hasSpendChart;
            return true;
          });

          const moveVisibleDetail = (
            id: 'profile' | 'fuel_history' | 'spend_chart' | 'orders_history',
            delta: number
          ) => {
            const visIdx = visibleDetailBlocks.indexOf(id);
            const targetId = visibleDetailBlocks[visIdx + delta];
            if (targetId) {
              moveDetailTarget(id, targetId);
            } else {
              moveDetailBlock(id, delta);
            }
          };

          return visibleDetailBlocks.map((blockId, visIdx) => {
            const cornerControls = (
              <CornerMoveControls
                axis="vertical"
                index={visIdx}
                total={visibleDetailBlocks.length}
                onMoveDelta={(delta) => moveVisibleDetail(blockId, delta)}
                {...detailDnd.getDragHandlers(blockId)}
              />
            );
            const isDrop = detailDnd.dragOverId === blockId;

            if (blockId === 'profile') {
              return (
                <motion.div
                  key={blockId}
                  layout="position"
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  {...detailDnd.getDropZoneProps(blockId)}
                  className={`glass-panel-strong rounded-2xl p-4 sm:p-5 space-y-3 transition-shadow ${
                    isDrop ? 'ring-2 ring-cyan-400/75' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {lang === 'th' ? 'ข้อมูลรถโดยสรุป' : 'Hồ sơ phương tiện'}
                    </span>
                    {cornerControls}
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-center">
                    <div className="xl:col-span-5 flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
                      <VietnamesePlateBadge plate={activeVehicle.plate} size="lg" square />
                      <div className="min-w-0 flex-1">
                        <div className="text-base sm:text-lg font-extrabold text-slate-900 break-words">
                          {translateBrandModel(activeVehicle.brand_model, lang)}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5 break-words">
                          {translateVehicleType(activeVehicle.type, lang)} ·{' '}
                          {translateDepartment(activeVehicle.department, lang)}
                        </div>
                        <div className="text-xs text-slate-600 mt-1 break-words leading-relaxed">
                          {lang === 'th' ? 'พนักงานขับรถ:' : 'Tài xế:'}{' '}
                          <strong className="text-slate-900">
                            {translateDriverLabel(activeVehicle.driver_name, lang)}
                          </strong>{' '}
                          · {lang === 'th' ? 'สถานะ:' : 'Trạng thái:'}{' '}
                          <strong className="text-slate-900">
                            {translateVehicleStatus(activeVehicle.status, lang)}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4 gap-3 min-w-0">
                      <div className="p-3 rounded-xl glass-tile">
                        <div className="text-[11px] text-slate-600">
                          {lang === 'th' ? 'ค่าใช้จ่ายสะสมทั้งหมด' : 'Tổng chi phí lũy kế'}
                        </div>
                        <div className="mt-1 font-mono text-base font-extrabold text-blue-700 tabular-nums">
                          {formatCompactVND(profileData.totalCost, lang)}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          {lang === 'th'
                            ? `${profileData.orders.length} ใบแจ้งซ่อมบำรุง`
                            : `${profileData.orders.length} phiếu bảo dưỡng`}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl glass-tile">
                        <div className="text-[11px] text-slate-600">
                          {lang === 'th' ? 'เลขไมล์และรอบบำรุงรักษา' : 'Số km & Chu kỳ'}
                        </div>
                        <div className="mt-1 font-mono text-base font-extrabold text-slate-950 tabular-nums">
                          {activeVehicle.current_km > 0
                            ? formatKm(activeVehicle.current_km, lang)
                            : lang === 'th'
                            ? 'ยังไม่บันทึก'
                            : 'Chưa ghi'}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5 font-mono">
                          {lang === 'th' ? 'รอบ:' : 'Chu kỳ:'}{' '}
                          {activeVehicle.service_interval_km.toLocaleString(numLocale)}{' '}
                          {lang === 'th' ? 'กม./ครั้ง' : 'km/lần'}
                        </div>
                      </div>

                      <div className={`p-3 rounded-xl border ${kmColor}`}>
                        <div className="text-[11px] font-semibold">
                          {lang === 'th' ? 'สถานะรอบระยะทาง (กม.)' : 'Tình trạng chu kỳ km'}
                        </div>
                        <div className="mt-1 font-mono text-sm font-extrabold tabular-nums">
                          {profileData.kmState.label}
                        </div>
                        <div className="text-[11px] mt-0.5 font-mono">
                          {profileData.kmState.status === 'untracked'
                            ? lang === 'th'
                              ? 'อัปเดตเมื่อสร้างใบซ่อม'
                              : 'Cập nhật khi lập phiếu'
                            : profileData.kmState.kmLeft < 0
                            ? lang === 'th'
                              ? `เกิน ${Math.abs(profileData.kmState.kmLeft).toLocaleString(numLocale)} กม.`
                              : `Quá ${Math.abs(profileData.kmState.kmLeft).toLocaleString(numLocale)} km`
                            : lang === 'th'
                            ? `เหลือ ${profileData.kmState.kmLeft.toLocaleString(numLocale)} กม.`
                            : `Còn ${profileData.kmState.kmLeft.toLocaleString(numLocale)} km`}
                        </div>
                      </div>

                      <div className={`p-3 rounded-xl border ${regColor}`}>
                        <div className="text-[11px] font-semibold">
                          {lang === 'th' ? 'วันครบกำหนดตรวจสภาพรถ' : 'Hạn cuối đăng kiểm'}
                        </div>
                        <div className="mt-1 font-mono text-sm font-extrabold tabular-nums">
                          {activeVehicle.registration_due_date
                            ? formatDateVN(activeVehicle.registration_due_date)
                            : '—'}
                        </div>
                        <div className="text-[11px] mt-0.5 font-semibold">
                          {profileData.regState.label}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            }

            if (blockId === 'fuel_history' && activeVehicle.fuel_records) {
              return (
                <motion.div
                  key={blockId}
                  layout="position"
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  {...detailDnd.getDropZoneProps(blockId)}
                  className={`glass-panel rounded-2xl p-4 sm:p-5 space-y-3 transition-shadow ${
                    isDrop ? 'ring-2 ring-cyan-400/75' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Fuel className="w-4.5 h-4.5 text-amber-500 shrink-0" />
                      <h3 className="fluid-section-title font-bold text-slate-900">
                        {lang === 'th'
                          ? `ประวัติอัตราสิ้นเปลืองน้ำมัน — ${activeVehicle.plate}`
                          : `Lịch sử định mức nhiên liệu — ${activeVehicle.plate}`}
                      </h3>
                    </div>
                    {cornerControls}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/60 text-[11px] font-semibold text-slate-600">
                          <th className="py-2 px-3">{lang === 'th' ? 'เดือน' : 'Tháng'}</th>
                          <th className="py-2 px-3 text-right">
                            {lang === 'th' ? 'กม. เริ่มต้น (B)' : 'Km đầu (B)'}
                          </th>
                          <th className="py-2 px-3 text-right">
                            {lang === 'th' ? 'กม. สิ้นสุด (C)' : 'Km cuối (C)'}
                          </th>
                          <th className="py-2 px-3 text-right">
                            {lang === 'th' ? 'ระยะทาง' : 'Quãng đường'}
                          </th>
                          <th className="py-2 px-3 text-right">
                            {lang === 'th' ? 'น้ำมัน (A)' : 'Nhiên liệu (A)'}
                          </th>
                          <th className="py-2 px-3 text-right">
                            {lang === 'th' ? 'อัตราสิ้นเปลือง' : 'Định mức'}
                          </th>
                          <th className="py-2 px-3 text-right">
                            {lang === 'th' ? 'ค่าน้ำมันเชื้อเพลิง' : 'Chi phí nhiên liệu'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/60 tabular-nums">
                        {Object.values(activeVehicle.fuel_records)
                          .sort((a, b) => b.month.localeCompare(a.month))
                          .map((rec) => {
                            const dist = rec.end_km > rec.start_km ? rec.end_km - rec.start_km : 0;
                            const norm = computeFuelNormPer100Km(
                              rec.fuel_liters,
                              rec.start_km,
                              rec.end_km
                            );
                            return (
                              <tr key={rec.month} className="hover:bg-white/50">
                                <td className="py-2 px-3 font-semibold text-slate-900">
                                  {formatMonthLabel(rec.month, lang)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono">
                                  {rec.start_km.toLocaleString(numLocale)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono">
                                  {rec.end_km.toLocaleString(numLocale)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono font-semibold">
                                  {dist.toLocaleString(numLocale)} {lang === 'th' ? 'กม.' : 'km'}
                                </td>
                                <td className="py-2 px-3 text-right font-mono">
                                  {rec.fuel_liters.toLocaleString(numLocale)}{' '}
                                  {lang === 'th' ? 'ลิตร' : 'lít'}
                                </td>
                                <td className="py-2 px-3 text-right font-mono font-extrabold text-amber-700">
                                  {norm !== null
                                    ? `${formatFuelNorm(norm)} ${lang === 'th' ? 'ลิตร/100 กม.' : 'L/100km'}`
                                    : '—'}
                                </td>
                                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                  {formatVND(rec.fuel_cost, lang)}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              );
            }

            if (blockId === 'spend_chart') {
              return (
                <motion.div
                  key={blockId}
                  layout="position"
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  {...detailDnd.getDropZoneProps(blockId)}
                  className={`glass-panel rounded-2xl p-4 sm:p-5 min-w-0 transition-shadow ${
                    isDrop ? 'ring-2 ring-cyan-400/75' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="fluid-section-title font-bold text-slate-900 break-words">
                        {lang === 'th'
                          ? `ค่าใช้จ่ายบำรุงรักษารายเดือนของรถ ${activeVehicle.plate}`
                          : `Chi phí bảo dưỡng theo từng tháng của xe ${activeVehicle.plate}`}
                      </h3>
                      <p className="text-xs sm:text-[11px] text-slate-500 mt-0.5">
                        {lang === 'th'
                          ? 'ติดตามความผันผวนของค่าใช้จ่ายเพื่อตรวจจับความเสื่อมสภาพของรถได้ตั้งแต่เนิ่นๆ'
                          : 'Theo dõi biến động chi phí để phát hiện sớm xe xuống cấp'}
                      </p>
                    </div>
                    {cornerControls}
                  </div>
                  <div className="w-full h-52 sm:h-60 min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={profileData.monthlySpend} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(129, 140, 248, 0.16)" vertical={false} />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#cbd5e1' }} />
                        <YAxis
                          tickFormatter={(v) => formatCompactVND(Number(v), lang)}
                          tick={{ fontSize: 11, fill: '#94a3b8' }}
                          width={56}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(17, 21, 44, 0.95)',
                            borderRadius: 12,
                            border: '1px solid rgba(129, 140, 248, 0.45)',
                            color: '#eef2ff',
                            fontSize: 12,
                          }}
                          formatter={(v: unknown) => formatVND(Number(v) || 0, lang)}
                        />
                        <Bar dataKey="cost" fill="#22D3EE" radius={[6, 6, 0, 0]} barSize={32} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={blockId}
                layout="position"
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                {...detailDnd.getDropZoneProps(blockId)}
                className={`rounded-2xl transition-shadow ${
                  isDrop ? 'ring-2 ring-cyan-400/75' : ''
                }`}
              >
                <OrdersTable
                  orders={profileData.orders}
                  canModifyOrders={isAdmin}
                  title={
                    lang === 'th'
                      ? `ประวัติใบแจ้งซ่อมบำรุงทั้งหมด — ${activeVehicle.plate}`
                      : `Lịch sử toàn bộ phiếu bảo dưỡng — ${activeVehicle.plate}`
                  }
                  subtitle={
                    lang === 'th'
                      ? 'คลิกที่แต่ละใบเพื่อดูรายการซ่อมย่อยและเลขที่ PO ทั้งหมด'
                      : 'Bấm vào từng phiếu để xem đầy đủ hạng mục và số PO'
                  }
                  onOpenVehicle={(vid) => onSelectVehicle(vid)}
                  onEditOrder={onEditOrder}
                  onDeleteOrder={onDeleteOrder}
                  onFilterByPo={onFilterByPo}
                  onAddNew={
                    canCreateOrderForActiveVehicle
                      ? () => onOpenNewOrderForVehicle(activeVehicle.id)
                      : undefined
                  }
                  cornerControls={cornerControls}
                />
              </motion.div>
            );
          });
        })()}

        {showModal && renderVehicleModal()}
      </div>
    );
  }

  // ==================== FLEET LIST VIEW ====================
  const regUrgentCount = vehicles.filter((v) => {
    const r = getRegState(v, lang);
    return r.status === 'expired' || r.status === 'urgent';
  }).length;
  const overdueKmCount = vehicles.filter((v) => getKmCycleState(v, lang).status === 'overdue').length;

  const filteredVehicles = vehicles.filter((v) => {
    const km = getKmCycleState(v, lang);
    const reg = getRegState(v, lang);
    if (statusFilter === 'reg_urgent' && reg.status !== 'expired' && reg.status !== 'urgent') {
      return false;
    }
    if (statusFilter === 'overdue_km' && km.status !== 'overdue') {
      return false;
    }
    if (
      statusFilter === 'ok' &&
      (km.status === 'overdue' || reg.status === 'expired' || reg.status === 'urgent')
    ) {
      return false;
    }

    if (searchPlate.trim()) {
      const q = searchPlate.trim().toLowerCase();
      const qKey = searchPlate.toUpperCase().replace(/[^A-Z0-9]/g, '');
      return (
        v.plate_key.includes(qKey) ||
        v.driver_name.toLowerCase().includes(q) ||
        v.brand_model.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q) ||
        v.department.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function renderVehicleModal() {
    if (!isAdmin) return null;
    const previewRegDays = fRegDueDate ? daysBetween(REFERENCE_TODAY, fRegDueDate) : null;

    const handleModalFocusCapture = (e: React.FocusEvent<HTMLFormElement>) => {
      if (typeof window === 'undefined' || window.innerWidth >= 768) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        window.setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 260);
      }
    };

    return (
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/40 backdrop-blur-md no-print"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowModal(false);
        }}
      >
        <form
          onSubmit={handleSaveVehicle}
          onFocusCapture={handleModalFocusCapture}
          className="w-full sm:max-w-[720px] max-h-[92dvh] flex flex-col glass-panel-strong rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/90 animate-sheet-up"
        >
          <div className="sm:hidden flex justify-center pt-2.5 pb-0.5">
            <span className="w-10 h-1 rounded-full bg-slate-300/90" />
          </div>

          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/75 flex items-center justify-between gap-2 bg-white/55 backdrop-blur-xl">
            <div className="min-w-0 flex-1">
              <h3 className="fluid-section-title font-extrabold text-slate-950">
                {editingVehicle
                  ? lang === 'th'
                    ? `อัปเดตข้อมูลรถ ${editingVehicle.plate}`
                    : `Cập nhật xe ${editingVehicle.plate}`
                  : lang === 'th'
                  ? 'เพิ่มรถใหม่เข้าสู่กองรถ'
                  : 'Thêm xe mới vào đội xe'}
              </h3>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                {lang === 'th'
                  ? 'กรอกข้อมูลยานพาหนะและวันครบกำหนดตรวจสภาพ · เลขไมล์และรอบบำรุงรักษาจะอัปเดตอัตโนมัติเมื่อสร้างใบแจ้งซ่อม'
                  : 'Nhập thông tin phương tiện và hạn cuối đăng kiểm · Số km & chu kỳ km/lần sẽ tự cập nhật khi lập phiếu bảo dưỡng'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label={lang === 'th' ? 'ปิด' : 'Đóng'}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl glass-tile text-slate-500 hover:text-slate-800 shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-4 sm:p-6 space-y-4 overflow-y-auto">
            {fError && (
              <div className="p-3 rounded-xl bg-red-50/90 border border-red-200 text-red-700 text-xs font-semibold">
                {fError}
              </div>
            )}

            <PlateInput
              label={
                lang === 'th'
                  ? 'ทะเบียนรถ * (ตรวจสอบทะเบียนซ้ำอัตโนมัติ)'
                  : 'Biển số xe * (tự động kiểm tra trùng)'
              }
              vehicles={vehicles}
              value={fPlate}
              onChange={(plate) => setFPlate(plate)}
              showPlatePreview
              allowQuickCreate={false}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Loại xe: 4 presets + Tự điền */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'th' ? 'ประเภทรถ *' : 'Loại xe *'}
                </label>
                <select
                  value={fTypePreset}
                  onChange={(e) => setFTypePreset(e.target.value)}
                  className="glass-input w-full h-10 px-3 rounded-xl text-xs font-medium text-slate-900"
                >
                  {VEHICLE_TYPE_PRESETS.map((vt) => (
                    <option key={vt} value={vt}>
                      {translateVehicleType(vt, lang)}
                    </option>
                  ))}
                  <option value={CUSTOM_TYPE_VALUE}>
                    {lang === 'th' ? 'อื่นๆ (ระบุเอง)...' : 'Khác (tự điền)...'}
                  </option>
                </select>
                {fTypePreset === CUSTOM_TYPE_VALUE && (
                  <input
                    type="text"
                    required
                    value={fCustomType}
                    onChange={(e) => setFCustomType(e.target.value)}
                    placeholder={
                      lang === 'th'
                        ? 'กรอกประเภทรถ (เช่น รถบรรทุก 5 ตัน, หัวลาก...)'
                        : 'Nhập loại xe (VD: Xe tải 5T, Đầu kéo...)'
                    }
                    className="glass-input w-full h-10 px-3 rounded-xl text-xs mt-2 border-blue-300!"
                    autoFocus
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'th' ? 'ยี่ห้อ / รุ่นรถ' : 'Hãng / Model'}
                </label>
                <input
                  type="text"
                  value={fBrand}
                  onChange={(e) => setFBrand(e.target.value)}
                  placeholder={
                    lang === 'th'
                      ? 'เช่น Toyota Fortuner, Ford Ranger...'
                      : 'VD: Toyota Fortuner, Ford Ranger...'
                  }
                  className="glass-input w-full h-10 px-3 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'th' ? 'พนักงานขับรถผู้รับผิดชอบ' : 'Tài xế phụ trách'}
                </label>
                <input
                  type="text"
                  value={fDriverName}
                  onChange={(e) => setFDriverName(e.target.value)}
                  placeholder={
                    lang === 'th'
                      ? 'กรอกชื่อ-นามสกุล พนักงานขับรถ...'
                      : 'Nhập họ tên tài xế phụ trách...'
                  }
                  className="glass-input w-full h-10 px-3 rounded-xl text-xs font-medium text-slate-900"
                />
              </div>

              <DepartmentSelectField
                options={departmentOptions}
                selectedValue={fDept}
                customValue={fCustomDept}
                error={fDeptError}
                onSelectChange={(val) => {
                  setFDept(val);
                  if (val !== CUSTOM_DEPARTMENT_VALUE) setFCustomDept('');
                  if (fDeptError) setFDeptError('');
                }}
                onCustomChange={(val) => {
                  setFCustomDept(val);
                  if (fDeptError) setFDeptError('');
                }}
                onCancelCustom={() => {
                  setFDept(editingVehicle?.department || '');
                  setFCustomDept('');
                  setFDeptError('');
                }}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'th' ? 'สถานะรถ' : 'Trạng thái'}
                </label>
                <select
                  value={fStatus}
                  onChange={(e) => setFStatus(e.target.value as VehicleStatus)}
                  className="glass-input w-full h-10 px-3 rounded-xl text-xs"
                >
                  {VEHICLE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {translateVehicleStatus(s, lang)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Ngày hạn cuối đăng kiểm */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'th' ? 'วันครบกำหนดตรวจสภาพรถ *' : 'Ngày hạn cuối đăng kiểm *'}
                </label>
                <input
                  type="date"
                  required
                  value={fRegDueDate}
                  onChange={(e) => setFRegDueDate(e.target.value)}
                  className="glass-input w-full h-10 px-3 rounded-xl text-xs font-mono font-semibold text-slate-900"
                />
                {previewRegDays !== null && (
                  <div
                    className={`mt-1 text-[11px] font-semibold flex items-center gap-1 ${
                      previewRegDays < 0
                        ? 'text-red-700'
                        : previewRegDays <= 30
                        ? 'text-amber-800'
                        : 'text-emerald-700'
                    }`}
                  >
                    <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                    {previewRegDays < 0
                      ? lang === 'th'
                        ? `เกินกำหนดตรวจสภาพมาแล้ว ${Math.abs(previewRegDays)} วัน`
                        : `Đã quá hạn đăng kiểm ${Math.abs(previewRegDays)} ngày`
                      : previewRegDays <= 30
                      ? lang === 'th'
                        ? `ใกล้ครบกำหนดตรวจสภาพด่วน (เหลือ ${previewRegDays} วัน)`
                        : `Sắp đến hạn đăng kiểm khẩn cấp (còn ${previewRegDays} ngày)`
                      : lang === 'th'
                      ? `ปกติ · เหลืออีก ${previewRegDays} วันก่อนครบกำหนดตรวจสภาพ`
                      : `An toàn · Còn ${previewRegDays} ngày đến hạn đăng kiểm`}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-white/75 bg-white/85 backdrop-blur-xl flex flex-wrap items-center justify-between gap-2 safe-bottom">
            <div>
              {isAdmin && editingVehicle && onDeleteVehicle && (
                <button
                  type="button"
                  disabled={deletingVehicle}
                  onClick={() => handleConfirmDeleteVehicle(editingVehicle)}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    confirmDeleteVehicleId === editingVehicle.id
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-red-50/90 hover:bg-red-100 text-red-700 border border-red-200'
                  }`}
                >
                  {deletingVehicle ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  {confirmDeleteVehicleId === editingVehicle.id
                    ? lang === 'th'
                      ? 'ยืนยันการลบรถคันนี้'
                      : 'Xác nhận xóa xe này'
                    : lang === 'th'
                    ? 'ลบรถ'
                    : 'Xóa xe'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteVehicleId(null);
                  setShowModal(false);
                }}
                className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100/90 sm:bg-transparent hover:bg-white/80"
              >
                {lang === 'th' ? 'ยกเลิก' : 'Hủy'}
              </button>
              <button
                type="submit"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-xl glass-button-primary text-white text-xs font-bold"
              >
                <Save className="w-4 h-4" />
                {lang === 'th' ? 'บันทึกข้อมูลรถ' : 'Lưu hồ sơ xe'}
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass-panel rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 min-w-0 flex-1">
          <div className="w-full sm:w-64 shrink-0">
            <PlateInput
              vehicles={vehicles}
              value={searchPlate}
              onChange={(plate) => setSearchPlate(plate)}
              onSelectVehicle={(v) => onSelectVehicle(v.id)}
              showPlatePreview={false}
              compact
              placeholder={
                lang === 'th'
                  ? 'ค้นหาทะเบียนรถ / เลือกเปิดดูประวัติ...'
                  : 'Tìm biển số / chọn mở hồ sơ...'
              }
            />
          </div>

          <div className="w-full sm:w-auto scroll-snap-x">
            <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl glass-segment min-w-max">
              {(
                [
                  {
                    id: 'all',
                    label: lang === 'th' ? `ทั้งหมด (${vehicles.length})` : `Tất cả (${vehicles.length})`,
                  },
                  {
                    id: 'reg_urgent',
                    label:
                      lang === 'th'
                        ? `ตรวจสภาพเร่งด่วน (${regUrgentCount})`
                        : `Đăng kiểm khẩn (${regUrgentCount})`,
                  },
                  {
                    id: 'overdue_km',
                    label:
                      lang === 'th'
                        ? `เกินรอบ กม. (${overdueKmCount})`
                        : `Quá chu kỳ km (${overdueKmCount})`,
                  },
                  { id: 'ok', label: lang === 'th' ? 'พร้อมใช้งานปกติ' : 'An toàn' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`min-h-[38px] sm:min-h-[34px] px-3.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                    statusFilter === tab.id ? 'tab-3d-active' : 'tab-3d'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Strictly render "Thêm xe mới" ONLY for Admin */}
        {isAdmin && (
          <button
            type="button"
            onClick={openCreateModal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl glass-button-primary text-white text-xs font-bold transition-all shrink-0 touch-press"
          >
            <Plus className="w-4 h-4 shrink-0" />
            {lang === 'th' ? 'เพิ่มรถใหม่' : 'Thêm xe mới'}
          </button>
        )}
      </div>

      {/* MOBILE VIEW (< 768px): Vertical Glass Cards showing ALL fields cleanly without clipping */}
      <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredVehicles.length === 0 ? (
          <div className="sm:col-span-2 glass-panel rounded-2xl p-6 text-center text-sm text-slate-500">
            {lang === 'th'
              ? 'ไม่พบรถที่ตรงกับตัวกรองปัจจุบัน'
              : 'Không có xe nào khớp với bộ lọc hiện tại.'}
          </div>
        ) : (
          filteredVehicles.map((v) => {
            const km = getKmCycleState(v, lang);
            const reg = getRegState(v, lang);
            const st = vehicleStatsMap.get(v.id);
            const regUrgent = reg.status === 'expired' || reg.status === 'urgent';
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVehicle(v.id)}
                className={`w-full text-left glass-panel rounded-2xl p-4 space-y-3 transition-all touch-press ${
                  regUrgent
                    ? 'border-rose-400/60! bg-linear-to-br! from-rose-500/18! via-indigo-950/60! to-pink-500/10!'
                    : km.status === 'overdue'
                    ? 'border-amber-400/60! bg-linear-to-br! from-amber-500/18! via-indigo-950/60! to-orange-500/10!'
                    : ''
                }`}
              >
                {/* Header: Biển số + Loại xe + Trạng thái */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <VietnamesePlateBadge plate={v.plate} size="sm" />
                    <div className="text-xs font-bold text-slate-900 break-words">
                      {translateVehicleType(v.type, lang)}
                      {v.brand_model ? ` · ${translateBrandModel(v.brand_model, lang)}` : ''}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold shrink-0 border ${
                      v.status === 'Đang hoạt động'
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35'
                        : v.status === 'Đang bảo dưỡng'
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/35'
                        : 'bg-indigo-950/80 text-slate-300 border-indigo-400/25'
                    }`}
                  >
                    {translateVehicleStatus(v.status, lang)}
                  </span>
                </div>

                {/* Details Grid: Tài xế / Bộ phận / Hạn đăng kiểm / Chu kỳ km */}
                <div className="grid grid-cols-2 gap-2.5 pt-2.5 border-t border-white/70 text-xs">
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold text-slate-500">
                      {lang === 'th' ? 'พนักงานขับรถ' : 'Tài xế'}
                    </div>
                    <div className="font-semibold text-slate-900 break-words mt-0.5">
                      {translateDriverLabel(v.driver_name, lang)}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold text-slate-500">
                      {lang === 'th' ? 'แผนก / พื้นที่' : 'Bộ phận / khu vực'}
                    </div>
                    <div className="font-medium text-slate-800 break-words mt-0.5">
                      {translateDepartment(v.department, lang)}
                    </div>
                  </div>

                  <div
                    className={`p-2 rounded-xl border ${
                      regUrgent
                        ? 'bg-rose-500/18 border-rose-400/40'
                        : 'bg-indigo-950/55 border-indigo-400/20'
                    }`}
                  >
                    <div className="text-[10.5px] font-semibold text-slate-500">
                      {lang === 'th' ? 'กำหนดตรวจสภาพ' : 'Hạn đăng kiểm'}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      {regUrgent ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                      <span className="font-mono font-bold text-slate-900">
                        {v.registration_due_date ? formatDateVN(v.registration_due_date) : '—'}
                      </span>
                    </div>
                    <div
                      className={`text-[10.5px] font-bold mt-0.5 break-words ${
                        regUrgent ? 'text-red-700' : 'text-emerald-700'
                      }`}
                    >
                      {reg.label}
                    </div>
                  </div>

                  <div
                    className={`p-2 rounded-xl border ${
                      km.status === 'overdue'
                        ? 'bg-rose-500/18 border-rose-400/40'
                        : km.status === 'upcoming'
                        ? 'bg-amber-500/18 border-amber-400/40'
                        : 'bg-indigo-950/55 border-indigo-400/20'
                    }`}
                  >
                    <div className="text-[10.5px] font-semibold text-slate-500">
                      {lang === 'th' ? 'รอบ กม. / ปัจจุบัน' : 'Chu kỳ km / Hiện tại'}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      {km.status === 'overdue' ? (
                        <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      ) : km.status === 'upcoming' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                      <span className="font-mono font-bold text-slate-900">
                        {v.current_km > 0
                          ? formatKm(v.current_km, lang)
                          : lang === 'th'
                          ? 'ยังไม่บันทึก'
                          : 'Chưa ghi'}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-mono text-slate-600 mt-0.5 break-words">
                      {km.status === 'untracked'
                        ? `${lang === 'th' ? 'รอบ' : 'CK'} ${v.service_interval_km.toLocaleString(numLocale)} ${lang === 'th' ? 'กม.' : 'km'}`
                        : km.kmLeft < 0
                        ? `${lang === 'th' ? 'เกิน' : 'Quá'} ${Math.abs(km.kmLeft).toLocaleString(numLocale)} ${lang === 'th' ? 'กม.' : 'km'}`
                        : `${lang === 'th' ? 'เหลือ' : 'Còn'} ${km.kmLeft.toLocaleString(numLocale)} ${lang === 'th' ? 'กม.' : 'km'}`}
                    </div>
                  </div>
                </div>

                {/* Footer: Chi phí lũy kế */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/70">
                  <span className="text-[11px] font-semibold text-slate-600">
                    {lang === 'th'
                      ? `ค่าใช้จ่ายสะสม (${st?.orderCount ?? 0} ใบ)`
                      : `Chi phí lũy kế (${st?.orderCount ?? 0} phiếu)`}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-blue-700 tabular-nums">
                    {formatVND(st?.totalCost ?? 0, lang)}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* IPAD / TABLET COMPACT TABLE (768px - 1023px): Grouped columns with sticky first column */}
      <div className="hidden md:block lg:hidden glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/60 bg-white/45 backdrop-blur-md text-[11px] font-semibold text-slate-600">
                <th className="sticky-col-left-head py-3 px-3.5 whitespace-nowrap">
                  {lang === 'th' ? 'ทะเบียนและยานพาหนะ' : 'Biển số & Phương tiện'}
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  {lang === 'th' ? 'คนขับ / แผนก' : 'Tài xế / Bộ phận'}
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  {lang === 'th' ? 'ตรวจสภาพ & รอบ กม.' : 'Đăng kiểm & Chu kỳ km'}
                </th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">
                  {lang === 'th' ? 'ค่าใช้จ่ายสะสม' : 'Chi phí lũy kế'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {filteredVehicles.map((v) => {
                const km = getKmCycleState(v, lang);
                const reg = getRegState(v, lang);
                const st = vehicleStatsMap.get(v.id);
                return (
                  <tr
                    key={v.id}
                    onClick={() => onSelectVehicle(v.id)}
                    className="cursor-pointer hover:bg-blue-50/45 transition-colors"
                  >
                    <td className="sticky-col-left py-3 px-3.5 align-top">
                      <VietnamesePlateBadge plate={v.plate} size="sm" />
                      <div className="font-semibold text-slate-900 mt-1 break-words">
                        {translateBrandModel(v.brand_model, lang)}
                      </div>
                      <div className="text-[11px] text-slate-500 break-words">
                        {translateVehicleType(v.type, lang)} ·{' '}
                        <span
                          className={`font-semibold ${
                            v.status === 'Đang hoạt động'
                              ? 'text-emerald-700'
                              : v.status === 'Đang bảo dưỡng'
                              ? 'text-amber-700'
                              : 'text-slate-500'
                          }`}
                        >
                          {translateVehicleStatus(v.status, lang)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 align-top">
                      <div className="font-semibold text-slate-900 break-words">
                        {translateDriverLabel(v.driver_name, lang)}
                      </div>
                      <div className="text-[11px] text-slate-600 break-words mt-0.5">
                        {translateDepartment(v.department, lang)}
                      </div>
                    </td>
                    <td className="py-3 px-3 align-top space-y-1.5">
                      <div>
                        <div className="flex items-center gap-1">
                          {reg.status === 'expired' || reg.status === 'urgent' ? (
                            <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          <span className="font-mono font-semibold text-slate-900">
                            {lang === 'th' ? 'ตรวจสภาพ:' : 'ĐK:'}{' '}
                            {v.registration_due_date ? formatDateVN(v.registration_due_date) : '—'}
                          </span>
                        </div>
                        <div
                          className={`text-[11px] font-semibold ${
                            reg.status === 'expired' || reg.status === 'urgent'
                              ? 'text-red-700'
                              : 'text-slate-500'
                          }`}
                        >
                          {reg.label}
                        </div>
                      </div>
                      <div className="text-[11px] font-mono text-slate-600">
                        {v.current_km > 0
                          ? formatKm(v.current_km, lang)
                          : lang === 'th'
                          ? 'ยังไม่บันทึก กม.'
                          : 'Chưa ghi km'}{' '}
                        ·{' '}
                        <span
                          className={
                            km.status === 'overdue'
                              ? 'text-red-700 font-bold'
                              : km.status === 'upcoming'
                              ? 'text-amber-800 font-semibold'
                              : ''
                          }
                        >
                          {km.status === 'untracked'
                            ? `${lang === 'th' ? 'รอบ' : 'CK'} ${v.service_interval_km.toLocaleString(numLocale)}`
                            : km.kmLeft < 0
                            ? `${lang === 'th' ? 'เกิน' : 'Quá'} ${Math.abs(km.kmLeft).toLocaleString(numLocale)} ${lang === 'th' ? 'กม.' : 'km'}`
                            : `${lang === 'th' ? 'เหลือ' : 'Còn'} ${km.kmLeft.toLocaleString(numLocale)} ${lang === 'th' ? 'กม.' : 'km'}`}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3.5 align-top text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatVND(st?.totalCost ?? 0, lang)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* LAPTOP / DESKTOP FULL TABLE (>= 1024px) */}
      <div className="hidden lg:block glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/60 bg-white/40 backdrop-blur-md text-[11px] font-semibold text-slate-600">
                <th className="sticky-col-left-head py-3 px-4 whitespace-nowrap">
                  {lang === 'th' ? 'ทะเบียนและประเภทรถ' : 'Biển số & Loại xe'}
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  {lang === 'th' ? 'คนขับ / แผนก' : 'Tài xế / Bộ phận'}
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  {lang === 'th' ? 'สถานะ' : 'Trạng thái'}
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  {lang === 'th' ? 'วันครบกำหนดตรวจสภาพ' : 'Hạn cuối đăng kiểm'}
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  {lang === 'th' ? 'รอบ กม. / ปัจจุบัน' : 'Chu kỳ km / Hiện tại'}
                </th>
                <th className="py-3 px-4 text-right whitespace-nowrap">
                  {lang === 'th' ? 'ค่าใช้จ่ายสะสม' : 'Chi phí lũy kế'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {filteredVehicles.map((v) => {
                const km = getKmCycleState(v, lang);
                const reg = getRegState(v, lang);
                const st = vehicleStatsMap.get(v.id);
                return (
                  <tr
                    key={v.id}
                    onClick={() => onSelectVehicle(v.id)}
                    className="cursor-pointer hover:bg-blue-50/45 transition-colors"
                  >
                    <td className="sticky-col-left py-3 px-4">
                      <div className="flex items-center gap-3">
                        <VietnamesePlateBadge plate={v.plate} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 break-words">
                            {translateBrandModel(v.brand_model, lang)}
                          </div>
                          <div className="text-[11px] text-slate-500 break-words">
                            {translateVehicleType(v.type, lang)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-800 break-words">
                        {translateDriverLabel(v.driver_name, lang)}
                      </div>
                      <div className="text-[11px] text-slate-500 break-words">
                        {translateDepartment(v.department, lang)}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          v.status === 'Đang hoạt động'
                            ? 'text-emerald-700'
                            : v.status === 'Đang bảo dưỡng'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {translateVehicleStatus(v.status, lang)}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        {reg.status === 'expired' || reg.status === 'urgent' ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        <span className="font-mono font-semibold text-slate-900">
                          {v.registration_due_date ? formatDateVN(v.registration_due_date) : '—'}
                        </span>
                      </div>
                      <div
                        className={`text-[11px] font-semibold mt-0.5 ${
                          reg.status === 'expired' || reg.status === 'urgent'
                            ? 'text-red-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {reg.label}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        {km.status === 'overdue' ? (
                          <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        ) : km.status === 'upcoming' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        )}
                        <span
                          className={`font-mono font-semibold ${
                            km.status === 'overdue'
                              ? 'text-red-700'
                              : km.status === 'upcoming'
                              ? 'text-amber-800'
                              : 'text-slate-800'
                          }`}
                        >
                          {v.current_km > 0
                            ? formatKm(v.current_km, lang)
                            : lang === 'th'
                            ? 'ยังไม่บันทึก'
                            : 'Chưa ghi nhận'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        {km.status === 'untracked'
                          ? `${lang === 'th' ? 'รอบ' : 'Chu kỳ'} ${v.service_interval_km.toLocaleString(numLocale)} ${lang === 'th' ? 'กม./ครั้ง' : 'km/lần'}`
                          : km.kmLeft < 0
                          ? `${lang === 'th' ? 'เกิน' : 'Quá'} ${Math.abs(km.kmLeft).toLocaleString(numLocale)} ${lang === 'th' ? 'กม.' : 'km'} (${lang === 'th' ? 'รอบ' : 'CK'} ${v.service_interval_km.toLocaleString(numLocale)})`
                          : `${lang === 'th' ? 'เหลือ' : 'Còn'} ${km.kmLeft.toLocaleString(numLocale)} ${lang === 'th' ? 'กม.' : 'km'} (${lang === 'th' ? 'รอบ' : 'CK'} ${v.service_interval_km.toLocaleString(numLocale)})`}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatVND(st?.totalCost ?? 0, lang)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && renderVehicleModal()}
    </div>
  );
};
