import React, { useState } from 'react';
import {
  AlertTriangle,
  Database,
  FileSpreadsheet,
  History,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { AuditLogEntry, Vehicle } from '../types';
import { formatDateTimeVN } from '../utils/format';

interface SettingsAuditViewProps {
  auditLogs: AuditLogEntry[];
  vehicles: Vehicle[];
  isAdmin: boolean;
  vehicleCount: number;
  orderCount: number;
  itemCount: number;
  onOpenImport: () => void;
  onExportExcel: () => void;
  onUpdateVehicle?: (
    vehicleId: string,
    updates: Partial<Omit<Vehicle, 'id' | 'plate_key'>>,
    opts?: { silent?: boolean }
  ) => { ok: boolean; error?: string };
  onDeleteVehicle?: (vehicleId: string) => Promise<{ ok: boolean; error?: string }>;
  onRefreshFleet?: () => void;
  onNotify?: (msg: string) => void;
}

export const SettingsAuditView: React.FC<SettingsAuditViewProps> = ({
  auditLogs,
  vehicles,
  isAdmin,
  vehicleCount,
  orderCount,
  itemCount,
  onOpenImport,
  onExportExcel,
  onDeleteVehicle,
  onRefreshFleet,
  onNotify,
}) => {
  const [filterAction, setFilterAction] = useState<'ALL' | AuditLogEntry['action']>('ALL');

  // Admin-only 2-step purge all vehicles + maintenance tickets
  const [purgeConfirmStep, setPurgeConfirmStep] = useState<0 | 1 | 2>(0);
  const [purgingAll, setPurgingAll] = useState(false);
  const [purgeError, setPurgeError] = useState<string | null>(null);

  const handlePurgeAllData = async () => {
    if (!isAdmin || purgingAll) return;
    if (purgeConfirmStep < 2) {
      setPurgeConfirmStep((s) => (s === 0 ? 1 : 2));
      return;
    }
    setPurgingAll(true);
    setPurgeError(null);
    try {
      const errors: string[] = [];
      if (onDeleteVehicle) {
        for (const v of vehicles) {
          const res = await onDeleteVehicle(v.id);
          if (!res.ok && res.error) {
            errors.push(`${v.plate}: ${res.error}`);
          }
        }
      }
      onRefreshFleet?.();
      setPurgeConfirmStep(0);
      if (errors.length > 0) {
        setPurgeError(errors[0]);
      } else {
        onNotify?.('Đã xóa toàn bộ xe và phiếu bảo dưỡng trên Supabase.');
      }
    } finally {
      setPurgingAll(false);
    }
  };

  const visibleLogs =
    filterAction === 'ALL'
      ? auditLogs
      : auditLogs.filter((l) => l.action === filterAction);

  const actionMeta: Record<AuditLogEntry['action'], { label: string; color: string }> = {
    CREATE: { label: 'Thêm mới', color: 'text-emerald-700' },
    UPDATE: { label: 'Cập nhật', color: 'text-blue-700' },
    DELETE: { label: 'Xóa', color: 'text-red-700' },
    IMPORT: { label: 'Nhập Excel', color: 'text-indigo-700' },
  };

  return (
    <div className="space-y-4">
      {/* Data Source & Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-start gap-2.5">
            <Database className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h3 className="fluid-section-title font-bold text-slate-900">
                Nguồn dữ liệu &amp; Kiến trúc 3 bảng quan hệ
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Đồng bộ dữ liệu thời gian thực trực tiếp trên Supabase Realtime giữa mọi thiết bị
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="p-3 rounded-xl bg-white/75 border border-slate-200/70">
              <div className="font-mono text-[11px] font-semibold text-slate-500 break-all">
                vehicles
              </div>
              <div className="font-mono text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {vehicleCount}
              </div>
              <div className="text-[11px] text-slate-500">hồ sơ xe</div>
            </div>
            <div className="p-3 rounded-xl bg-white/75 border border-slate-200/70">
              <div className="font-mono text-[11px] font-semibold text-slate-500 break-all">
                maintenance_tickets
              </div>
              <div className="font-mono text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {orderCount}
              </div>
              <div className="text-[11px] text-slate-500">phiếu bảo dưỡng</div>
            </div>
            <div className="p-3 rounded-xl bg-white/75 border border-slate-200/70">
              <div className="font-mono text-[11px] font-semibold text-slate-500 break-all">
                maintenance_items
              </div>
              <div className="font-mono text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {itemCount}
              </div>
              <div className="text-[11px] text-slate-500">hạng mục (gắn PO)</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div>
            <h3 className="fluid-section-title font-bold text-slate-900">Thao tác dữ liệu</h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Nhập hàng loạt từ Excel/CSV (UPSERT) hoặc xuất sao lưu dữ liệu ra Excel.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors touch-press"
            >
              <Upload className="w-3.5 h-3.5" />
              Nhập Excel / CSV
            </button>
            <button
              type="button"
              onClick={onExportExcel}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors touch-press"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Xuất sao lưu Excel
            </button>
            {isAdmin && vehicles.length > 0 && (
              <button
                type="button"
                disabled={purgingAll}
                onClick={handlePurgeAllData}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors touch-press ${
                  purgeConfirmStep === 0
                    ? 'bg-red-50/90 hover:bg-red-100 text-red-700 border border-red-200'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {purgingAll ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Đang xóa...
                  </>
                ) : purgeConfirmStep === 2 ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Xác nhận lần 2: Xóa sạch ngay
                  </>
                ) : purgeConfirmStep === 1 ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Bấm tiếp để xác nhận xóa tất cả
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa toàn bộ xe &amp; phiếu
                  </>
                )}
              </button>
            )}
          </div>
          {purgeConfirmStep > 0 && !purgingAll && (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-red-50/90 border border-red-200 text-[11px] font-semibold text-red-800">
              <span>
                Thao tác này sẽ xóa vĩnh viễn toàn bộ {vehicles.length} xe và {orderCount} phiếu bảo dưỡng trên Supabase.
              </span>
              <button
                type="button"
                onClick={() => setPurgeConfirmStep(0)}
                className="px-2.5 py-1 rounded-lg bg-white text-slate-700 border border-slate-200 shrink-0"
              >
                Hủy
              </button>
            </div>
          )}
          {purgeError && (
            <div className="p-2.5 rounded-xl bg-red-50/90 border border-red-200 text-xs font-semibold text-red-700">
              {purgeError}
            </div>
          )}
        </div>
      </div>

      {/* Audit Log */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/70 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <History className="w-4.5 h-4.5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="fluid-section-title font-bold text-slate-900">
                Nhật ký thay đổi (Audit Log)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ghi nhận tự động mọi thao tác thêm, sửa, xóa phiếu, gán PO, định mức nhiên liệu và nhập Excel
              </p>
            </div>
          </div>

          <div className="w-full sm:w-auto scroll-snap-x">
            <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl glass-segment min-w-max">
              {(
                [
                  { id: 'ALL', label: 'Tất cả' },
                  { id: 'CREATE', label: 'Thêm mới' },
                  { id: 'UPDATE', label: 'Cập nhật' },
                  { id: 'DELETE', label: 'Xóa' },
                  { id: 'IMPORT', label: 'Nhập Excel' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilterAction(t.id)}
                  className={`px-3.5 min-h-[38px] sm:min-h-[32px] py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                    filterAction === t.id
                      ? 'tab-3d-active'
                      : 'tab-3d'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Audit Cards (< 768px) */}
        <div className="md:hidden divide-y divide-slate-200/60">
          {visibleLogs.length === 0 ? (
            <div className="py-8 px-4 text-center text-xs text-slate-500">
              Chưa có thao tác nào
            </div>
          ) : (
            visibleLogs.map((log) => (
              <div key={log.id} className="p-3.5 space-y-1.5 bg-white/30">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className={`font-bold ${actionMeta[log.action].color}`}>
                    {actionMeta[log.action].label}
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {formatDateTimeVN(log.timestamp)}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-900 break-words leading-snug">
                  {log.summary}
                </div>
                <div className="text-[11px] text-slate-600 break-words">
                  <span className="font-semibold text-slate-800">{log.actor}</span>
                  {log.details ? ` · ${log.details}` : ''}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tablet & Desktop Audit Table (>= 768px) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[700px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-semibold text-slate-500">
                <th className="sticky-col-left-head py-3 px-4 whitespace-nowrap">Thời gian</th>
                <th className="py-3 px-3 whitespace-nowrap">Người thực hiện</th>
                <th className="py-3 px-3 whitespace-nowrap">Thao tác</th>
                <th className="py-3 px-3">Nội dung thay đổi</th>
                <th className="py-3 px-4">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {visibleLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    Chưa có thao tác nào
                  </td>
                </tr>
              ) : (
                visibleLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/70">
                    <td className="sticky-col-left py-3 px-4 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                      {formatDateTimeVN(log.timestamp)}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-800 whitespace-nowrap">
                      {log.actor}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`font-bold ${actionMeta[log.action].color}`}>
                        {actionMeta[log.action].label}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 min-w-[200px] break-words">
                      {log.summary}
                    </td>
                    <td className="py-3 px-4 text-slate-500 min-w-[180px] break-words">
                      {log.details || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
