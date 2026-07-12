import { useRef, useEffect, useCallback } from 'react';

const SCROLL_THRESHOLD = 150;

export default function useAutoScroll(dependencies = []) {
  const containerRef = useRef(null);
  const isNearBottomRef = useRef(true);

  const checkIfNearBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isNearBottomRef.current = distanceFromBottom < SCROLL_THRESHOLD;
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = containerRef.current;
    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'instant',
    });
  }, []);

  // Auto-scroll when dependencies change (new messages), but only if user
  // hasn't scrolled up to read older messages
  useEffect(() => {
    if (isNearBottomRef.current) {
      scrollToBottom();
    }
  }, dependencies);

  // Track scroll position
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.addEventListener('scroll', checkIfNearBottom, { passive: true });
    return () => el.removeEventListener('scroll', checkIfNearBottom);
  }, [checkIfNearBottom]);

  return { containerRef, scrollToBottom };
}
