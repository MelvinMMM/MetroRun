'use client';

import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TransitLine } from '@/domain/types';
import { useHorizontalDragScroll } from '../hooks/useHorizontalDragScroll';

interface StoryLineCarouselProps {
  lines: TransitLine[];
  selectedLineCode?: string;
  onSelectLine: (code: string) => void;
}

const ARROW_BUTTON_BASE_CLASS =
  'absolute top-[34px] -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-[#121524]/90 backdrop-blur-md border border-white/15 text-slate-100 flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.7)] hover:border-orange-500/70 hover:text-orange-400 active:scale-90 transition-all';

/** Horizontal scrollable and mouse-draggable carousel of Metro/RER line chips. */
export const StoryLineCarousel: React.FC<StoryLineCarouselProps> = ({
  lines,
  selectedLineCode,
  onSelectLine,
}) => {
  const {
    scrollRef,
    isDragging,
    canScrollLeft,
    canScrollRight,
    updateScrollEdges,
    handleMouseDown,
    handleClickCapture,
    scrollByStep,
  } = useHorizontalDragScroll(lines.length);

  // Center the selected line horizontally without scrolling the parent page
  useEffect(() => {
    if (!selectedLineCode || !scrollRef.current) return;
    const container = scrollRef.current;
    const targetEl = container.querySelector<HTMLElement>(
      `[data-line-code="${CSS.escape(selectedLineCode)}"]`
    );
    if (!targetEl) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const rawLeft =
      container.scrollLeft +
      (targetRect.left - containerRect.left) -
      (container.clientWidth / 2 - targetRect.width / 2);
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    const clampedLeft = Math.min(maxScroll, Math.max(0, rawLeft));

    if (Math.abs(clampedLeft - container.scrollLeft) > 4) {
      container.scrollTo({ left: clampedLeft, behavior: 'smooth' });
    }
  }, [selectedLineCode, scrollRef]);

  const edgeStops = [
    canScrollLeft ? 'transparent 0%, black 28px' : 'black 0%',
    canScrollRight ? 'black calc(100% - 28px), transparent 100%' : 'black 100%',
  ];
  const edgeMask =
    canScrollLeft || canScrollRight
      ? `linear-gradient(to right, ${edgeStops.join(', ')})`
      : undefined;

  const navArrows = [
    {
      visible: canScrollLeft,
      direction: -1 as const,
      positionClass: 'left-0',
      label: 'Voir les lignes précédentes',
      Icon: ChevronLeft,
    },
    {
      visible: canScrollRight,
      direction: 1 as const,
      positionClass: 'right-0',
      label: 'Voir les lignes suivantes',
      Icon: ChevronRight,
    },
  ];

  return (
    <div className="relative w-full">
      {navArrows.map(
        ({ visible, direction, positionClass, label, Icon }) =>
          visible && (
            <button
              key={label}
              type="button"
              onClick={() => scrollByStep(direction)}
              aria-label={label}
              className={`${ARROW_BUTTON_BASE_CLASS} ${positionClass}`}
            >
              <Icon className="w-4 h-4" />
            </button>
          )
      )}

      <div
        ref={scrollRef}
        onScroll={updateScrollEdges}
        onMouseDown={handleMouseDown}
        onClickCapture={handleClickCapture}
        onDragStart={e => e.preventDefault()}
        style={edgeMask ? { maskImage: edgeMask, WebkitMaskImage: edgeMask } : undefined}
        className={`flex items-center gap-4 overflow-x-auto py-2.5 pl-1.5 pr-3 pb-3 select-none custom-scrollbar-x ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {lines.map(line => {
          const isSelected = selectedLineCode === line.code;
          const isRer = line.mode === 'rer';

          return (
            <button
              key={line.code}
              type="button"
              draggable={false}
              data-line-code={line.code}
              onClick={() => onSelectLine(line.code)}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
            >
              {/* Cercle Story avec Ring iOS */}
              <div
                className={`p-0.5 rounded-full transition-all duration-200 ${
                  isSelected
                    ? 'ring-2 ring-orange-400 ring-offset-2 ring-offset-black scale-105 shadow-[0_0_12px_rgba(255,153,0,0.4)]'
                    : 'group-hover:scale-105'
                }`}
              >
                <div
                  style={{ backgroundColor: line.color, color: line.textColor }}
                  className={`w-13 h-13 flex items-center justify-center font-mono font-black text-base shadow-md select-none transition-transform ${
                    isRer ? 'rounded-2xl' : 'rounded-full'
                  }`}
                >
                  {line.code}
                </div>
              </div>

              {/* Libellé sous le cercle */}
              <span
                className={`text-[10px] font-sans font-semibold tracking-tight whitespace-nowrap transition-colors ${
                  isSelected ? 'text-orange-400 font-bold' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              >
                {line.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
