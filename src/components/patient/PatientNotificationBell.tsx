'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import {
  PatientNotification,
  getStoredNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  formatTimeAgo,
} from '@/lib/patient-notifications';
import { PortalSlideOver } from './PortalPrimitives';
import { GlassButton } from '@/components/ui/GlassButton';
import { getGlassButtonClasses, GlassButtonLayers } from '@/components/ui/GlassLayers';

interface PatientNotificationBellProps {
  className?: string;
}

export default function PatientNotificationBell({
  className = '',
}: PatientNotificationBellProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<PatientNotification[]>([]);

  const refreshNotifications = useCallback(() => {
    setNotifications(getStoredNotifications());
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => refreshNotifications());
    const handleStorageChange = () => refreshNotifications();
    window.addEventListener('fl_notifications_changed', handleStorageChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('fl_notifications_changed', handleStorageChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [refreshNotifications]);

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  const handleItemClick = (notif: PatientNotification) => {
    if (!notif.readAt) {
      setNotifications(markNotificationRead(notif.id));
    }
    if (notif.actionUrl) {
      setOpen(false);
      router.push(notif.actionUrl);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications(markAllNotificationsRead());
  };

  const handleClear = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(deleteNotification(id));
  };

  const noteText = unreadCount > 0 ? `${unreadCount} new` : 'All read';

  return (
    <div className={className}>
      <PortalSlideOver
        side="right"
        title="Notifications"
        note={noteText}
        closeLabel="Close notifications"
        open={open}
        onOpenChange={setOpen}
        trigger={
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} new`
                : 'Notifications'
            }
            title="Notifications"
            className={getGlassButtonClasses({
              variant: 'surface',
              size: 'icon',
              className: 'relative select-none',
            })}
          >
            <GlassButtonLayers />
            <span className="lg-button__label">
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span
                  aria-hidden
                  className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[var(--brand-green)] ring-2 ring-[var(--surface)]"
                />
              )}
            </span>
          </motion.button>
        }
      >
        {notifications.length === 0 ? (
          <div className="portal-glass flex flex-col items-start gap-1 rounded-card p-6">
            <p className="text-base font-semibold text-[var(--text)]">
              No notifications
            </p>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Updates on your consultations and 3D simulations appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            <ul className="-mx-3 grid grid-cols-1 gap-0.5">
              {notifications.map((notif, idx) => {
                const isUnread = !notif.readAt;
                return (
                  <motion.li
                    key={notif.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.2,
                      delay: Math.min(idx * 0.04, 0.16),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative flex items-start rounded-control transition-colors hover:bg-[var(--surface-2)]/80"
                  >
                    <button
                      type="button"
                      onClick={() => handleItemClick(notif)}
                      className="flex flex-1 min-w-0 items-start gap-3 px-3 py-2.5 cursor-pointer text-left rounded-control focus:outline-none"
                    >
                      <span
                        className={`mt-1.5 size-2 shrink-0 rounded-full transition-colors ${
                          isUnread ? 'bg-[var(--brand-green)]' : 'bg-transparent'
                        }`}
                      >
                        <span className="sr-only">{isUnread ? 'New:' : ''}</span>
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm leading-snug ${
                            isUnread
                              ? 'font-semibold text-[var(--text)]'
                              : 'font-medium text-[var(--text-muted)]'
                          }`}
                        >
                          {notif.title}
                        </span>
                        {notif.body && (
                          <span className="block text-[13px] text-[var(--text-muted)] leading-relaxed mt-0.5">
                            {notif.body}
                          </span>
                        )}
                      </span>

                      <span className="shrink-0 text-xs text-[var(--text-muted)] whitespace-nowrap pt-0.5">
                        {formatTimeAgo(notif.createdAt)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleClear(notif.id, e)}
                      aria-label="Dismiss notification"
                      title="Dismiss notification"
                      className="mt-1.5 mr-1.5 min-w-[28px] min-h-[28px] grid place-items-center rounded-full text-[var(--text-muted)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-[var(--text)] hover:bg-[var(--surface)] transition-all cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.li>
                );
              })}
            </ul>

            {unreadCount > 0 && (
              <GlassButton
                type="button"
                variant="soft"
                size="sm"
                onClick={handleMarkAllRead}
                className="self-start mt-5 px-5 font-semibold"
              >
                Mark all read
              </GlassButton>
            )}
          </div>
        )}
      </PortalSlideOver>
    </div>
  );
}
