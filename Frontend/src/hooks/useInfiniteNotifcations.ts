import { useCallback, useEffect, useRef } from "react";

interface UseInfiniteNotificationsOptions {
  enabled?: boolean;
  loading?: boolean;
  hasMore?: boolean;
  onLoadMore: () => void;
  rootMargin?: string;
  threshold?: number;
}

export function useInfiniteNotifications({
  enabled = true,
  loading = false,
  hasMore = true,
  onLoadMore,
  rootMargin = "200px",
  threshold = 0,
}: UseInfiniteNotificationsOptions) {
  const observer = useRef<IntersectionObserver | null>(null);

  const lastElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!enabled) return;
      if (loading) return;

      if (observer.current) {
        observer.current.disconnect();
      }

      observer.current = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];

          if (entry.isIntersecting && hasMore && !loading) {
            onLoadMore();
          }
        },
        {
          root: null,
          rootMargin,
          threshold,
        },
      );

      if (node) {
        observer.current.observe(node);
      }
    },
    [enabled, loading, hasMore, onLoadMore, rootMargin, threshold],
  );

  useEffect(() => {
    return () => {
      observer.current?.disconnect();
    };
  }, []);

  return lastElementRef;
}
