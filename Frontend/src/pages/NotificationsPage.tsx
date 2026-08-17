import { useEffect, useRef, useState } from "react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  fetchNotifications,
  loadMoreNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/features/notifications/notificationThunk";

import {
  selectNotifications,
  selectNotificationLoading,
  selectNotificationState,
  selectNotificationHydrated,
} from "@/features/notifications/notificationSelector";

import { NotificationToolbar } from "@/components/notifications/NotificationToolbar";

import { NotificationItem } from "@/components/notifications/NotificationItem";

import type {
  NotificationFilter,
  NotificationSort,
} from "@/features/notifications/types";

export default function NotificationsPage() {
  const dispatch = useAppDispatch();

  const notifications = useAppSelector(selectNotifications);

  const loading = useAppSelector(selectNotificationLoading);

  const notificationState = useAppSelector(selectNotificationState);

  const hydrated = useAppSelector(selectNotificationHydrated);

  const { page, pageSize, hasMore, loadingMore } = notificationState;

  const [searchInput, setSearchInput] = useState("");

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState<NotificationFilter>("all");

  const [sort, setSort] = useState<NotificationSort>("newest");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [searchInput]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    /**
     * The provider already hydrated the default view.
     */
    const isDefaultQuery =
      search === "" && filter === "all" && sort === "newest";

    if (isDefaultQuery) {
      return;
    }

    dispatch(
      fetchNotifications({
        page: 1,
        pageSize,
        search,
        filter,
        sort,
      }),
    );
  }, [dispatch, hydrated, search, filter, sort, pageSize]);

  const observerRef = useRef<IntersectionObserver | null>(null);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hydrated || !loadMoreRef.current || loadingMore || !hasMore) {
      return;
    }

    const element = loadMoreRef.current;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (!entry?.isIntersecting || loadingMore || !hasMore) {
          return;
        }

        dispatch(
          loadMoreNotifications({
            page: page + 1,
            pageSize,
            search,
            filter,
            sort,
          }),
        );
      },
      {
        threshold: 0.1,
      },
    );

    observerRef.current.observe(element);

    return () => {
      observerRef.current?.disconnect();
      observerRef.current = null;
    };
  }, [
    dispatch,
    hydrated,
    page,
    pageSize,
    search,
    filter,
    sort,
    loadingMore,
    hasMore,
  ]);

  /**
   * --------------------------------------------------
   * Refresh
   * --------------------------------------------------
   */

  const handleRefresh = () => {
    dispatch(
      fetchNotifications({
        page: 1,
        pageSize,
        search,
        filter,
        sort,
      }),
    );
  };

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsRead());
  };

  const handleNotificationClick = (id: number) => {
    dispatch(markNotificationRead(id));
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <NotificationToolbar
        search={searchInput}
        filter={filter}
        sort={sort}
        loading={loading}
        onSearchChange={setSearchInput}
        onFilterChange={setFilter}
        onSortChange={setSort}
        onRefresh={handleRefresh}
        onMarkAllRead={handleMarkAllRead}
      />

      <div className="flex-1 overflow-y-auto">
        {!hydrated || loading ? (
          <div className="flex justify-center p-6">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex justify-center p-6">No notifications found</div>
        ) : (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onClick={() => handleNotificationClick(notification.id)}
            />
          ))
        )}

        <div ref={loadMoreRef} className="flex justify-center p-4">
          {loadingMore && <div>Loading more...</div>}

          {!loadingMore && hydrated && !hasMore && notifications.length > 0 && (
            <div className="text-sm text-muted-foreground">
              No more notifications
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
