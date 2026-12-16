import React, { useState } from 'react';
import { AlertTriangle, Check, Edit3, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { MaintenanceItem, MaintenanceOrder, Vehicle } from '../types';
import { buildPoBreakdown } from '../utils/analytics';
import { formatCompactVND, formatDateVN, formatVND } from '../utils/format';
import { useLanguage } from '../contexts/LanguageContext';
import { translateCategory, translateGarageLabel } from '../i18n/translations';
import {
  CornerMoveControls,
  useDragDropReorder,
  usePersistedOrder,
} from './ReorderableLayout';

interface PoTrackingViewProps {
  filteredItems: Array<MaintenanceItem & { order: MaintenanceOrder; vehicle?: Vehicle }>;
  canAssignPo?: boolean;
  onFilterByPo: (poNumber: string) => void;
  onAssignPo: (itemId: string, poNumber: string) => void;
  onEditOrder?: (orderId: string) => void;
  onOpenVehicle: (vehicleId: string, plate?: string) => void;
}

export const PoTrackingView: React.FC<PoTrackingViewProps> = ({
  filteredItems,
  canAssignPo = true,
  onFilterByPo,
  onAssignPo,
  onEditOrder,
  onOpenVehicle,
}) => {
  const { lang } = useLanguage();
  const [draftPos, setDraftPos] = useState<Record<string, string>>({});
  const { order: blockOrder, moveByDelta, moveToTarget } = usePersistedOrder<
    'po_summary' | 'po_missing' | 'po_breakdown'
  >('po_blocks_v1', ['po_summary', 'po_missing', 'po_breakdown']);
  const blockDnd = useDragDropReorder<'po_summary' | 'po_missing' | 'po_breakdown'>(moveToTarget);

  const {
    order: summaryCardOrder,
    moveByDelta: moveSummaryCard,
    moveToTarget: moveSummaryCardTarget,
  } = usePersistedOrder<'po_count' | 'po_assigned' | 'po_missing_val'>('po_summary_cards_v1', [
    'po_count',
    'po_assigned',
    'po_missing_val',
  ]);
  const summaryDnd = useDragDropReorder<'po_count' | 'po_assigned' | 'po_missing_val'>(
    moveSummaryCardTarget
  );

  const poBreakdown = buildPoBreakdown(filteredItems, lang);
  const missingItems = filteredItems.filter((it) => !it.po_number.trim());
  const assignedPos = poBreakdown.filter((p) => !p.isMissing);
  const totalMissingCost = missingItems.reduce((s, i) => s + i.amount, 0);
  const totalAssignedCost = assignedPos.reduce((s, p) => s + p.totalCost, 0);

  return (
    <div className="space-y-4">
      {blockOrder.map((blockId, blockIdx) => {
        const blockCorner = (
          <CornerMoveControls
            axis="vertical"
            index={blockIdx}
            total={blockOrder.length}
            onMoveDelta={(delta) => moveByDelta(blockId, delta)}
            {...blockDnd.getDragHandlers(blockId)}
          />
        );
        const isBlockDrop = blockDnd.dragOverId === blockId;

        if (blockId === 'po_summary') {
          return (
            <motion.div
              key={blockId}
              layout="position"
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              {...blockDnd.getDropZoneProps(blockId)}
              className={`space-y-2 rounded-2xl transition-shadow ${
                isBlockDrop ? 'ring-2 ring-sky-400/75 p-1' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {lang === 'th' ? 'ภาพรวม PO' : 'Tổng hợp chỉ số PO'}
                </span>
                {blockCorner}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {summaryCardOrder.map((cardId, cardIdx) => {
                  const cardCorner = (
                    <CornerMoveControls
                      axis="horizontal"
                      index={cardIdx}
                      total={summaryCardOrder.length}
                      onMoveDelta={(delta) => moveSummaryCard(cardId, delta)}
                      {...summaryDnd.getDragHandlers(cardId)}
                    />
                  );
                  const isCardDrop = summaryDnd.dragOverId === cardId;

                  if (cardId === 'po_count') {
                    return (
                      <motion.div
                        key={cardId}
                        layout="position"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        {...summaryDnd.getDropZoneProps(cardId)}
                        className={`glass-panel rounded-2xl p-4 ${
                          isCardDrop ? 'ring-2 ring-sky-400/75' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-semibold text-slate-500 pt-0.5">
                            {lang === 'th'
                              ? 'จำนวนเลขที่ PO ที่เกิดขึ้น (ระดับรายการย่อย)'
                              : 'Số PO phát sinh (cấp hạng mục)'}
                          </div>
                          {cardCorner}
                        </div>
                        <div className="mt-1 font-mono fluid-kpi-value font-extrabold text-slate-900 tabular-nums">
                          {assignedPos.length} PO
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {lang === 'th'
                            ? 'สรุปข้อมูลโดยตรงจากตาราง maintenance_items'
                            : 'Tổng hợp trực tiếp từ bảng maintenance_items'}
                        </div>
                      </motion.div>
                    );
                  }

                  if (cardId === 'po_assigned') {
                    return (
                      <motion.div
                        key={cardId}
                        layout="position"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        {...summaryDnd.getDropZoneProps(cardId)}
                        className={`glass-panel rounded-2xl p-4 ${
                          isCardDrop ? 'ring-2 ring-sky-400/75' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-semibold text-slate-500 pt-0.5">
                            {lang === 'th' ? 'มูลค่าที่ระบุเลขที่ PO แล้ว' : 'Giá trị đã gắn số PO'}
                          </div>
                          {cardCorner}
                        </div>
                        <div className="mt-1 font-mono fluid-kpi-value font-extrabold text-emerald-700 tabular-nums">
                          {formatCompactVND(totalAssignedCost, lang)}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-1">
                          {formatVND(totalAssignedCost, lang)}
                        </div>
                      </motion.div>
                    );
                  }

                  return (
                    <motion.div
                      key={cardId}
                      layout="position"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      {...summaryDnd.getDropZoneProps(cardId)}
                      className={`glass-panel rounded-2xl p-4 ${
                        isCardDrop ? 'ring-2 ring-sky-400/75' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-semibold text-slate-500 pt-0.5">
                          {lang === 'th' ? 'มูลค่าที่ยังไม่มีเลขที่ PO' : 'Giá trị CHƯA có số PO'}
                        </div>
                        {cardCorner}
                      </div>
                      <div
                        className={`mt-1 font-mono fluid-kpi-value font-extrabold tabular-nums ${
                          missingItems.length > 0 ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {formatCompactVND(totalMissingCost, lang)}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1">
                        {missingItems.length > 0
                          ? lang === 'th'
                            ? `${missingItems.length} รายการที่ต้องระบุเลขที่ PO เพิ่มเติม`
                            : `${missingItems.length} hạng mục cần bổ sung số PO`
                          : lang === 'th'
                          ? 'มีเลขที่ PO ครบ 100% ในช่วงเวลาที่กรอง'
                          : 'Đầy đủ 100% số PO trong kỳ lọc'}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          );
        }

        if (blockId === 'po_missing') {
          if (missingItems.length === 0) return null;
          return (
            <motion.div
              key={blockId}
              layout="position"
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              {...blockDnd.getDropZoneProps(blockId)}
              className={`glass-panel rounded-2xl overflow-hidden border border-amber-200/90 transition-shadow ${
                isBlockDrop ? 'ring-2 ring-sky-400/75' : ''
              }`}
            >
              <div className="px-4 sm:px-5 py-3.5 bg-amber-50/70 border-b border-amber-200/80 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <AlertTriangle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-amber-950 leading-snug">
                      {canAssignPo
                        ? lang === 'th'
                          ? `รายการที่ยังไม่มีเลขที่ PO (${missingItems.length}) — เพิ่มได้ทันทีตรงนี้`
                          : `Hạng mục chưa có số PO (${missingItems.length}) — Bổ sung nhanh tại chỗ`
                        : lang === 'th'
                        ? `รายการที่ยังไม่มีเลขที่ PO (${missingItems.length})`
                        : `Hạng mục chưa có số PO (${missingItems.length})`}
                    </h3>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      {canAssignPo
                        ? lang === 'th'
                          ? 'กรอกเลขที่ PO แล้วกดบันทึกเพื่ออัปเดตลงในข้อมูลและรายงานทันที'
                          : 'Nhập số PO rồi bấm Lưu để cập nhật ngay vào dữ liệu và báo cáo'
                        : lang === 'th'
                        ? 'รายการที่รอผู้ดูแลระบบอัปเดตเลขที่ใบสั่งซื้อ (PO)'
                        : 'Danh sách các hạng mục đang chờ Quản trị viên cập nhật số PO'}
                    </p>
                  </div>
                </div>
                {blockCorner}
              </div>

          {/* Mobile Stacked Quick-Fix Cards (< 768px) */}
          <div className="md:hidden divide-y divide-amber-200/60">
            {missingItems.map((it) => {
              const val = draftPos[it.id] ?? '';
              return (
                <div key={it.id} className="p-3.5 bg-white/50 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            it.vehicle && onOpenVehicle(it.vehicle.id, it.vehicle.plate)
                          }
                          className="font-mono text-sm font-extrabold text-blue-700 hover:underline"
                        >
                          {it.vehicle?.plate ?? '—'}
                        </button>
                        <span className="font-mono text-[11px] text-slate-600">
                          {formatDateVN(it.order.service_date)}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 mt-0.5 break-words">
                        {it.item_name}
                      </div>
                      <div className="text-[11px] text-slate-500 break-words">
                        {translateCategory(it.category, lang)} ·{' '}
                        {translateGarageLabel(it.order.garage, lang)}
                      </div>
                    </div>
                    <div className="font-mono text-xs font-extrabold text-slate-900 tabular-nums shrink-0">
                      {formatVND(it.amount, lang)}
                    </div>
                  </div>

                  {canAssignPo && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={val}
                          onChange={(e) =>
                            setDraftPos((prev) => ({
                              ...prev,
                              [it.id]: e.target.value.toUpperCase(),
                            }))
                          }
                          placeholder={lang === 'th' ? 'เช่น PO-2026-1120' : 'VD: PO-2026-1120'}
                          className="glass-input min-h-[44px] px-3 rounded-xl text-xs font-mono uppercase flex-1 min-w-0"
                        />
                        <button
                          type="button"
                          disabled={!val.trim()}
                          onClick={() => {
                            onAssignPo(it.id, val);
                            setDraftPos((prev) => {
                              const next = { ...prev };
                              delete next[it.id];
                              return next;
                            });
                          }}
                          className="inline-flex items-center justify-center gap-1 min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-semibold shrink-0 touch-press"
                        >
                          <Check className="w-4 h-4" />
                          {lang === 'th' ? 'บันทึก' : 'Lưu'}
                        </button>
                      </div>
                      {onEditOrder && (
                        <button
                          type="button"
                          onClick={() => onEditOrder(it.order.id)}
                          className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300/90 text-amber-950 text-xs font-bold transition-colors touch-press"
                        >
                          <Edit3 className="w-3.5 h-3.5 shrink-0" />
                          {lang === 'th' ? 'เพิ่มเลขที่ PO (แก้ไขใบแจ้งซ่อม)' : 'Bổ sung PO (sửa phiếu)'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Tablet / Desktop Quick-Fix Table (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/70 bg-white/70 text-[11px] text-slate-500">
                  <th className="sticky-col-left-head py-2.5 px-4 whitespace-nowrap">
                    {lang === 'th' ? 'วันที่' : 'Ngày'}
                  </th>
                  <th className="py-2.5 px-3 whitespace-nowrap">
                    {lang === 'th' ? 'ทะเบียนรถ' : 'Biển số'}
                  </th>
                  <th className="py-2.5 px-3">
                    {lang === 'th' ? 'หมวดหมู่ / รายการ' : 'Nhóm / Hạng mục'}
                  </th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">
                    {lang === 'th' ? 'จำนวนเงิน' : 'Thành tiền'}
                  </th>
                  {canAssignPo && (
                    <th className="py-2.5 px-4 whitespace-nowrap">
                      {lang === 'th' ? 'กรอกเลขที่ PO ใหม่' : 'Nhập số PO mới'}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {missingItems.map((it) => {
                  const val = draftPos[it.id] ?? '';
                  return (
                    <tr key={it.id} className="bg-white/50">
                      <td className="sticky-col-left py-2.5 px-4 font-mono whitespace-nowrap">
                        {formatDateVN(it.order.service_date)}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            it.vehicle && onOpenVehicle(it.vehicle.id, it.vehicle.plate)
                          }
                          className="font-mono font-bold text-blue-700 hover:underline"
                        >
                          {it.vehicle?.plate ?? '—'}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 min-w-[180px]">
                        <div className="font-semibold text-slate-900 break-words">{it.item_name}</div>
                        <div className="text-[11px] text-slate-500 break-words">
                          {translateCategory(it.category, lang)} ·{' '}
                          {translateGarageLabel(it.order.garage, lang)}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                        {formatVND(it.amount, lang)}
                      </td>
                      {canAssignPo && (
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-1.5 min-w-[290px]">
                            <input
                              type="text"
                              value={val}
                              onChange={(e) =>
                                setDraftPos((prev) => ({
                                  ...prev,
                                  [it.id]: e.target.value.toUpperCase(),
                                }))
                              }
                              placeholder={lang === 'th' ? 'เช่น PO-2026-1120' : 'VD: PO-2026-1120'}
                              className="glass-input h-9 px-2.5 rounded-lg text-xs font-mono uppercase w-36"
                            />
                            <button
                              type="button"
                              disabled={!val.trim()}
                              onClick={() => {
                                onAssignPo(it.id, val);
                                setDraftPos((prev) => {
                                  const next = { ...prev };
                                  delete next[it.id];
                                  return next;
                                });
                              }}
                              className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-semibold shrink-0 whitespace-nowrap"
                            >
                              <Check className="w-3.5 h-3.5" />
                              {lang === 'th' ? 'บันทึก' : 'Lưu'}
                            </button>
                            {onEditOrder && (
                              <button
                                type="button"
                                onClick={() => onEditOrder(it.order.id)}
                                title={
                                  lang === 'th'
                                    ? 'แก้ไขใบแจ้งซ่อมของรถคันนี้เพื่อเพิ่มเลขที่ PO'
                                    : 'Chỉnh sửa phiếu bảo dưỡng của xe này để bổ sung số PO'
                                }
                                className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300/90 text-amber-950 text-xs font-bold shrink-0 whitespace-nowrap transition-colors touch-press"
                              >
                                <Edit3 className="w-3.5 h-3.5 shrink-0" />
                                {lang === 'th' ? 'เพิ่มเลขที่ PO' : 'Bổ sung PO'}
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
          );
        }

        return (
          <motion.div
            key={blockId}
            layout="position"
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            {...blockDnd.getDropZoneProps(blockId)}
            className={`glass-panel rounded-2xl overflow-hidden transition-shadow ${
              isBlockDrop ? 'ring-2 ring-sky-400/75' : ''
            }`}
          >
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/70 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="fluid-section-title font-bold text-slate-900">
                  {lang === 'th'
                    ? 'ตารางสรุปค่าใช้จ่ายตามแต่ละเลขที่ PO'
                    : 'Bảng tổng hợp chi phí theo từng số PO'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  {lang === 'th'
                    ? 'แต่ละเลขที่ PO จะรวมยอดอย่างแม่นยำจากทุกรายการย่อยที่ผูกกับ PO นั้น (รวมถึงกรณีหนึ่งใบแจ้งซ่อมแยกหลาย PO)'
                    : 'Mỗi số PO được cộng dồn chính xác từ các hạng mục có gắn PO đó (kể cả khi một phiếu tách nhiều PO).'}
                </p>
              </div>
              {blockCorner}
            </div>

        {/* Mobile Cards (< 768px) */}
        <div className="md:hidden divide-y divide-slate-200/60">
          {poBreakdown.length === 0 ? (
            <div className="py-8 px-4 text-center text-xs text-slate-500">
              {lang === 'th'
                ? 'ยังไม่มีข้อมูล PO ในช่วงเวลาที่เลือก'
                : 'Chưa có dữ liệu PO trong kỳ chọn.'}
            </div>
          ) : (
            poBreakdown.map((row) => (
              <div key={row.poNumber} className="p-3.5 space-y-2 bg-white/30">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className={`font-mono text-sm font-extrabold break-all ${
                        row.isMissing ? 'text-amber-700' : 'text-slate-900'
                      }`}
                    >
                      {row.displayLabel}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5 font-mono break-words">
                      {lang === 'th' ? 'รถ:' : 'Xe:'} {row.vehiclePlates.join(', ') || '—'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm font-extrabold text-slate-950 tabular-nums">
                      {formatVND(row.totalCost, lang)}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                      {lang === 'th'
                        ? `${row.orderCount} ใบ · ${row.itemCount} รายการ`
                        : `${row.orderCount} phiếu · ${row.itemCount} HM`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onFilterByPo(row.poNumber)}
                  className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors touch-press"
                >
                  <Filter className="w-3.5 h-3.5" />
                  {lang === 'th' ? 'ดูรายงาน PO' : 'Xem báo cáo PO'}
                </button>
              </div>
            ))
          )}
        </div>

        {/* Tablet & Desktop Table (>= 768px) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-semibold text-slate-500">
                <th className="sticky-col-left-head py-3 px-4 whitespace-nowrap">
                  {lang === 'th' ? 'เลขที่ PO' : 'Số PO'}
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  {lang === 'th' ? 'ทะเบียนรถที่เกี่ยวข้อง' : 'Biển số liên quan'}
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  {lang === 'th' ? 'จำนวนใบ' : 'Số phiếu'}
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  {lang === 'th' ? 'จำนวนรายการ' : 'Số hạng mục'}
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  {lang === 'th' ? 'ยอดเงินรวม' : 'Tổng thành tiền'}
                </th>
                <th className="py-3 px-4 text-right whitespace-nowrap">
                  {lang === 'th' ? 'กรองบน Dashboard' : 'Lọc trên Dashboard'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {poBreakdown.map((row) => (
                <tr key={row.poNumber} className="hover:bg-white/75 transition-colors">
                  <td className="sticky-col-left py-3 px-4 font-mono font-bold whitespace-nowrap">
                    <span className={row.isMissing ? 'text-amber-700' : 'text-slate-900'}>
                      {row.displayLabel}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-700 min-w-[150px] break-words">
                    {row.vehiclePlates.join(', ') || '—'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                    {row.orderCount}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                    {row.itemCount}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatVND(row.totalCost, lang)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onFilterByPo(row.poNumber)}
                      className="inline-flex items-center gap-1 min-h-[38px] sm:min-h-[30px] px-3 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors touch-press"
                    >
                      <Filter className="w-3 h-3" />
                      {lang === 'th' ? 'ดูรายงาน PO' : 'Xem báo cáo PO'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          </motion.div>
        );
      })}
    </div>
  );
};
