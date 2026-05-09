"use client";

import { useLocalProfile } from "@/lib/profile/LocalProfileProvider";

export function NotificationBell() {
  const { profile } = useLocalProfile();
  const unreadCount = profile.notifications.filter((notification) => !notification.readAt).length;

  if (unreadCount === 0) {
    return null;
  }

  return (
    <span className="-mr-3 -mt-7 inline-flex min-w-5 items-center justify-center rounded-full bg-punch px-1.5 py-0.5 text-[0.65rem] font-black text-white">
      {unreadCount}
    </span>
  );
}
