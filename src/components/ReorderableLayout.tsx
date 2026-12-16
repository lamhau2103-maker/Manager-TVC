import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, GripVertical } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const STORAGE_PREFIX = 'fleet_v1_layout_order_';

function reconcileOrder<T extends string>(saved: unknown, defaults: readonly T[]): T[] {
  if (!Array.isArray(saved)) return [...defaults];
  const validSet = new Set<string>(defaults);
  const seen = new Set<string>();
  const result: T[] = [];

  for (const item of saved) {
    if (typeof item === 'string' && validSet.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item as T);
    }
  }
  for (const def of defaults) {
    if (!seen.has(def)) {
      seen.add(def);
      result.push(def);
    }
  }
  return result;
}

export function usePersistedOrder<T extends string>(
  storageKey: string,
  defaultOrder: readonly T[]
) {
  const defaultSignature = defaultOrder.join('|');

  const [order, setOrder] = useState<T[]>(() => {
    try {
      if (typeof window === 'undefined') return [...defaultOrder];
      const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${storageKey}`);
      if (!raw) return [...defaultOrder];
      return reconcileOrder(JSON.parse(raw), defaultOrder);
    } catch {
      return [...defaultOrder];
    }
  });

  useEffect(() => {
    setOrder((prev) => reconcileOrder(prev, defaultOrder));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultSignature]);

  const persist = useCallback(
    (next: T[]) => {
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(`${STORAGE_PREFIX}${storageKey}`, JSON.stringify(next));
        }
      } catch {
        // Ignore storage quota / private mode issues
      }
    },
    [storageKey]
  );

  const moveByDelta = useCallback(
    (id: T, delta: number) => {
      setOrder((prev) => {
        const idx = prev.indexOf(id);
        if (idx === -1) return prev;
        const targetIdx = Math.max(0, Math.min(prev.length - 1, idx + delta));
        if (targetIdx === idx) return prev;
        const next = [...prev];
        const [moved] = next.splice(idx, 1);
        next.splice(targetIdx, 0, moved);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const moveToTarget = useCallback(
    (sourceId: T, targetId: T) => {
      if (sourceId === targetId) return;
      setOrder((prev) => {
        const fromIdx = prev.indexOf(sourceId);
        const toIdx = prev.indexOf(targetId);
        if (fromIdx === -1 || toIdx === -1) return prev;
        const next = [...prev];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const resetOrder = useCallback(() => {
    const next = [...defaultOrder];
    setOrder(next);
    persist(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultSignature, persist]);

  return {
    order,
    moveByDelta,
    moveToTarget,
    resetOrder,
  };
}

export interface CornerMoveControlsProps {
  axis: 'vertical' | 'horizontal' | 'grid';
  index: number;
  total: number;
  rowJump?: number;
  onMoveDelta: (delta: number) => void;
  onDragStart?: (e: React.DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
  className?: string;
}

export const CornerMoveControls: React.FC<CornerMoveControlsProps> = ({
  axis,
  index,
  total,
  rowJump = 2,
  onMoveDelta,
  onDragStart,
  onDragEnd,
  className = '',
}) => {
  const { lang } = useLanguage();
  if (total <= 1) return null;

  const isFirst = index <= 0;
  const isLast = index >= total - 1;

  const btnBase =
    'w-6 h-6 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-sky-300 hover:bg-sky-500/15 disabled:opacity-25 disabled:pointer-events-none transition-colors';

  const dragTitle =
    lang === 'th'
      ? 'ลากเพื่อย้ายตำแหน่งการ์ด'
      : 'Kéo thả để di chuyển vị trí ô';

  return (
    <div
      className={`reorder-corner-bar no-print shrink-0 select-none ${className}`}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {onDragStart && (
        <span
          role="button"
          tabIndex={0}
          draggable
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          title={dragTitle}
          aria-label={dragTitle}
          className="w-5 h-6 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-sky-300 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </span>
      )}

      {(axis === 'horizontal' || axis === 'grid') && (
        <button
          type="button"
          disabled={isFirst}
          onClick={() => onMoveDelta(-1)}
          title={lang === 'th' ? 'เลื่อนไปทางซ้าย' : 'Di chuyển sang trái'}
          aria-label={lang === 'th' ? 'เลื่อนไปทางซ้าย' : 'Di chuyển sang trái'}
          className={btnBase}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
      )}

      {(axis === 'vertical' || axis === 'grid') && (
        <button
          type="button"
          disabled={isFirst}
          onClick={() => onMoveDelta(axis === 'grid' ? -rowJump : -1)}
          title={lang === 'th' ? 'เลื่อนขึ้นบน' : 'Di chuyển lên trên'}
          aria-label={lang === 'th' ? 'เลื่อนขึ้นบน' : 'Di chuyển lên trên'}
          className={btnBase}
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      )}

      {(axis === 'vertical' || axis === 'grid') && (
        <button
          type="button"
          disabled={isLast}
          onClick={() => onMoveDelta(axis === 'grid' ? rowJump : 1)}
          title={lang === 'th' ? 'เลื่อนลงล่าง' : 'Di chuyển xuống dưới'}
          aria-label={lang === 'th' ? 'เลื่อนลงล่าง' : 'Di chuyển xuống dưới'}
          className={btnBase}
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      )}

      {(axis === 'horizontal' || axis === 'grid') && (
        <button
          type="button"
          disabled={isLast}
          onClick={() => onMoveDelta(1)}
          title={lang === 'th' ? 'เลื่อนไปทางขวา' : 'Di chuyển sang phải'}
          aria-label={lang === 'th' ? 'เลื่อนไปทางขวา' : 'Di chuyển sang phải'}
          className={btnBase}
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export function useDragDropReorder<T extends string>(
  onReorder: (sourceId: T, targetId: T) => void
) {
  const [draggingId, setDraggingId] = useState<T | null>(null);
  const [dragOverId, setDragOverId] = useState<T | null>(null);

  const getDragHandlers = useCallback(
    (id: T) => ({
      onDragStart: (e: React.DragEvent<HTMLElement>) => {
        setDraggingId(id);
        e.dataTransfer.effectAllowed = 'move';
        try {
          e.dataTransfer.setData('text/plain', id);
        } catch {
          // Ignore browser restrictions
        }
      },
      onDragEnd: () => {
        setDraggingId(null);
        setDragOverId(null);
      },
    }),
    []
  );

  const getDropZoneProps = useCallback(
    (id: T) => ({
      onDragOver: (e: React.DragEvent<HTMLElement>) => {
        if (!draggingId || draggingId === id) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (dragOverId !== id) setDragOverId(id);
      },
      onDragLeave: () => {
        if (dragOverId === id) setDragOverId(null);
      },
      onDrop: (e: React.DragEvent<HTMLElement>) => {
        e.preventDefault();
        if (draggingId && draggingId !== id) {
          onReorder(draggingId, id);
        }
        setDraggingId(null);
        setDragOverId(null);
      },
    }),
    [draggingId, dragOverId, onReorder]
  );

  return {
    draggingId,
    dragOverId,
    getDragHandlers,
    getDropZoneProps,
  };
}
