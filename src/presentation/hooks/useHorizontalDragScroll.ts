'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';

const DRAG_THRESHOLD_PX = 5;
const EDGE_EPSILON_PX = 4;

/**
 * Provides mouse click-and-drag horizontal scrolling, edge scroll state,
 * and step navigation for horizontal carousels while preserving native touch swipe.
 */
export function useHorizontalDragScroll(itemCount: number) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const suppressClickRef = useRef(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    hasDragged: false,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > EDGE_EPSILON_PX);
    setCanScrollRight(maxScroll - el.scrollLeft > EDGE_EPSILON_PX);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const rafId = requestAnimationFrame(updateScrollEdges);
    const observer = new ResizeObserver(updateScrollEdges);
    observer.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [itemCount, updateScrollEdges]);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (e.button !== 0 || !el) return;

    // Preserve native dragging on the bottom horizontal scrollbar
    const rect = el.getBoundingClientRect();
    if (e.clientY >= rect.top + el.clientHeight) return;

    dragCleanupRef.current?.();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      hasDragged: false,
    };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!dragRef.current.active || !scrollRef.current) return;
      const dx = moveEvent.clientX - dragRef.current.startX;

      if (!dragRef.current.hasDragged && Math.abs(dx) > DRAG_THRESHOLD_PX) {
        dragRef.current.hasDragged = true;
        suppressClickRef.current = true;
        setIsDragging(true);
      }

      if (dragRef.current.hasDragged) {
        scrollRef.current.scrollLeft = dragRef.current.startScrollLeft - dx;
      }
    };

    const cleanupListeners = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('blur', handleMouseUp);
      dragCleanupRef.current = null;
    };

    function handleMouseUp() {
      cleanupListeners();
      const didDrag = dragRef.current.hasDragged;
      dragRef.current.active = false;
      dragRef.current.hasDragged = false;

      if (didDrag) {
        setIsDragging(false);
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    }

    dragCleanupRef.current = cleanupListeners;
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('blur', handleMouseUp);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    suppressClickRef.current = false;
  };

  const scrollByStep = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(180, Math.round(el.clientWidth * 0.7));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return {
    scrollRef,
    isDragging,
    canScrollLeft,
    canScrollRight,
    updateScrollEdges,
    handleMouseDown,
    handleClickCapture,
    scrollByStep,
  };
}
