import { useEffect, type ReactNode } from "react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  fetchNotifications,
  fetchUnreadCount,
} from "@/features/notifications/notificationThunk";

import NotificationSocket from "@/lib/websocket/NotificationSocket";
import { selectIsAuthenticated } from "@/features/auth/authSelectors";
import { clearNotificationState } from "@/features/notifications/notificationSlice";

interface Props {
  children: ReactNode;
}

export default function NotificationProvider({ children }: Props) {
  const dispatch = useAppDispatch();

  const authenticated = useAppSelector(selectIsAuthenticated);

  useEffect(() => {
    /**
     * Notification lifecycle is tied to the
     * authenticated application lifecycle.
     */
    if (!authenticated) {
      NotificationSocket.disconnect();

      dispatch(clearNotificationState());

      return;
    }

    let cancelled = false;

    const initializeNotifications = async () => {
      /**
       * Start from a clean notification state.
       *
       * This is particularly important when a previous
       * authenticated user has logged out.
       */
      dispatch(clearNotificationState());

      /**
       * Establish the realtime channel FIRST.
       *
       * This ensures that notifications created while
       * the initial API hydration is running can still
       * reach Redux.
       */
      void NotificationSocket.connect(dispatch).catch((error) => {
        if (!cancelled) {
          console.error("Unable to connect to notification websocket:", error);
        }
      });

      if (cancelled) {
        return;
      }

      try {
        /**
         * Hydrate the notification list from the DB.
         *
         * The database remains the source of truth.
         */
        await dispatch(
          fetchNotifications({
            page: 1,
            pageSize: 20,
          }),
        ).unwrap();

        if (cancelled) {
          return;
        }

        /**
         * Hydrate the authoritative unread count
         * from the database.
         */
        await dispatch(fetchUnreadCount()).unwrap();
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to initialize notifications:", error);
        }
      }
    };

    void initializeNotifications();

    return () => {
      cancelled = true;

      NotificationSocket.disconnect();
    };
  }, [authenticated, dispatch]);

  return children;
}
