"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../../components/AuthContext";

interface Notification {
  id: number;
  user_id: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

const ITEMS_PER_PAGE = 10;

function classifyNotification(msg: string) {
  const lower = msg.toLowerCase();
  if (msg.includes("[REGIONAL EMERGENCY ALERT]")) {
    return { type: "emergency", icon: "emergency", color: "text-red-600", bg: "bg-red-50/30", border: "border-red-300" };
  }
  if (lower.includes("eligible")) {
    return { type: "eligibility", icon: "volunteer_activism", color: "text-green-600", bg: "bg-green-50/20", border: "border-green-300" };
  }
  if (lower.includes("appointment") || lower.includes("scheduled") || lower.includes("booking")) {
    return { type: "scheduling", icon: "calendar_month", color: "text-blue-600", bg: "bg-blue-50/20", border: "border-blue-300" };
  }
  if (lower.includes("results") || lower.includes("analysis") || lower.includes("test") || lower.includes("screen")) {
    return { type: "lab", icon: "science", color: "text-purple-600", bg: "bg-purple-50/20", border: "border-purple-300" };
  }
  if (lower.includes("dispatched") || lower.includes("shipped") || lower.includes("delivered")) {
    return { type: "dispatch", icon: "local_shipping", color: "text-orange-600", bg: "bg-orange-50/20", border: "border-orange-300" };
  }
  return { type: "general", icon: "notifications", color: "text-on-surface-variant", bg: "bg-surface-container", border: "border-outline-variant" };
}

export default function DonorNotifications() {
  const { token, loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayCount, setDisplayCount] = useState(ITEMS_PER_PAGE);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchNotifications() {
      try {
        const res = await fetch("/api/donor/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setNotifications(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchNotifications();
  }, [token, authLoading]);

  const handleMarkRead = async (notifId: number) => {
    try {
      const res = await fetch(`/api/donor/notifications/${notifId}/read`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setNotifications(
          notifications.map((notif) =>
            notif.id === notifId ? { ...notif, is_read: true } : notif
          )
        );
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const handleClearAll = async () => {
    try {
      const res = await fetch("/api/donor/notifications/clear-all", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setNotifications(
          notifications.map((notif) => ({ ...notif, is_read: true }))
        );
      }
    } catch (err) {
      console.error("Failed to clear all notifications:", err);
    }
  };

  const visibleNotifications = notifications.slice(0, displayCount);
  const hasMore = displayCount < notifications.length;
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
              Notifications & Messages
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
              Stay informed about regional critical events, donation fulfillment updates, and reminders.
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleClearAll}
              className="px-4 py-2.5 rounded-lg bg-surface-variant text-on-surface-variant font-label-md text-label-sm inline-flex items-center gap-2 hover:bg-surface-container-high active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">clear_all</span>
              Clear All ({unreadCount})
            </button>
          )}
        </div>
      </div>

      {/* Inbox Canvas */}
      <div className="px-margin-desktop py-lg max-w-4xl w-full self-center flex-grow space-y-sm">
        {notifications.length === 0 ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-surface-variant text-[48px] mb-xs">
              mail_outline
            </span>
            <p className="font-body-md text-body-md">Your inbox is empty.</p>
          </div>
        ) : (
          <>
            {visibleNotifications.map((notif) => {
              const klass = classifyNotification(notif.message);
              return (
                <div
                  key={notif.id}
                  className={`p-md rounded-xl border transition-all flex items-start gap-md ${
                    notif.is_read
                      ? "bg-surface-container-lowest border-outline-variant opacity-70"
                      : `${klass.bg} ${klass.border} shadow-sm`
                  }`}
                >
                  {/* Type Icon */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    notif.is_read ? "bg-surface-container text-on-surface-variant" : `${klass.color} bg-white/60`
                  }`}>
                    <span className="material-symbols-outlined text-[22px]">{klass.icon}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-xs mb-1">
                      {!notif.is_read && (
                        <span className="w-2 h-2 bg-primary rounded-full inline-block shrink-0"></span>
                      )}
                      <span className={`font-label-sm text-label-sm ${notif.is_read ? "text-on-surface-variant" : "text-on-surface font-semibold"}`}>
                        {klass.type.charAt(0).toUpperCase() + klass.type.slice(1)}
                      </span>
                      <span className="text-label-sm text-on-surface-variant">&middot;</span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {notif.created_at}
                      </span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                      {notif.message}
                    </p>
                    {/* Action buttons */}
                    {!notif.is_read && (
                      <div className="flex gap-sm mt-sm">
                        {klass.type === "scheduling" && (
                          <Link
                            href="/donor/schedule"
                            className="px-3 py-1.5 rounded bg-primary/10 text-primary font-label-sm text-label-sm inline-flex items-center gap-1 hover:bg-primary/20 transition-all"
                          >
                            <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                            View Schedule
                          </Link>
                        )}
                        {klass.type === "emergency" && (
                          <Link
                            href="/donor/schedule"
                            className="px-3 py-1.5 rounded bg-red-100 text-red-700 font-label-sm text-label-sm inline-flex items-center gap-1 hover:bg-red-200 transition-all"
                          >
                            <span className="material-symbols-outlined text-[14px]">emergency</span>
                            Respond Now
                          </Link>
                        )}
                        {klass.type === "lab" && (
                          <Link
                            href="/donor/history"
                            className="px-3 py-1.5 rounded bg-purple-100 text-purple-700 font-label-sm text-label-sm inline-flex items-center gap-1 hover:bg-purple-200 transition-all"
                          >
                            <span className="material-symbols-outlined text-[14px]">science</span>
                            View Results
                          </Link>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkRead(notif.id);
                          }}
                          className="px-3 py-1.5 rounded text-label-sm font-label-sm text-on-surface-variant hover:bg-surface-container-high transition-all"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Load Older */}
            {hasMore && (
              <div className="text-center pt-sm pb-lg">
                <button
                  onClick={() => setDisplayCount(displayCount + ITEMS_PER_PAGE)}
                  className="px-6 py-2.5 rounded-lg border border-outline-variant text-on-surface font-label-md text-label-sm hover:bg-surface-container transition-all inline-flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                  Load Older ({notifications.length - displayCount} more)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
