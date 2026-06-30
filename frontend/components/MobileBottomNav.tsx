"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthContext";

interface NavLink {
  label: string;
  href: string;
  icon: string;
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const linksMap: Record<string, NavLink[]> = {
    donor: [
      { label: "Home", href: "/donor", icon: "dashboard" },
      { label: "History", href: "/donor/history", icon: "history" },
      { label: "Requests", href: "/donor/requests", icon: "emergency" },
      { label: "Schedule", href: "/donor/schedule", icon: "calendar_month" },
      { label: "Profile", href: "/donor/notifications", icon: "notifications" },
    ],
    doctor: [
      { label: "Home", href: "/doctor", icon: "dashboard" },
      { label: "Requests", href: "/doctor/requests", icon: "assignment" },
      { label: "New", href: "/doctor/new-request", icon: "add_circle" },
    ],
    "lab-manager": [
      { label: "Home", href: "/lab-manager", icon: "dashboard" },
      { label: "Donors", href: "/lab-manager/donors", icon: "group" },
      { label: "Inventory", href: "/lab-manager/reservations", icon: "inventory_2" },
      { label: "Transfers", href: "/lab-manager/transfers", icon: "local_shipping" },
      { label: "Insights", href: "/lab-manager/insights", icon: "analytics" },
    ],
    "lab-tech": [
      { label: "Queue", href: "/lab-tech", icon: "science" },
      { label: "Inventory", href: "/lab-tech/inventory", icon: "inventory_2" },
      { label: "Fulfill", href: "/lab-tech/fulfillment", icon: "assignment_turned_in" },
    ],
    zonal: [
      { label: "Overview", href: "/zonal", icon: "dashboard" },
      { label: "Stocks", href: "/zonal/performance", icon: "domain" },
      { label: "Transfers", href: "/zonal/transfers", icon: "swap_horiz" },
      { label: "Insights", href: "/zonal/insights", icon: "analytics" },
      { label: "Broadcast", href: "/zonal/broadcast", icon: "emergency_share" },
    ],
  };

  const navLinks = linksMap[user.role] || [];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-xl border-t border-outline-variant/30 lg:hidden">
      <div className="flex items-center justify-around px-2 py-1">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-colors min-w-0 ${
                isActive
                  ? "text-primary"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              <span
                className={`material-symbols-outlined text-[22px] ${isActive ? "fill" : ""}`}
              >
                {link.icon}
              </span>
              <span className="text-[10px] font-label-sm leading-tight truncate w-full text-center">
                {link.label}
              </span>
            </Link>
          );
        })}
        <button
          onClick={logout}
          className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-on-surface-variant hover:text-primary transition-colors min-w-0"
        >
          <span className="material-symbols-outlined text-[22px]">logout</span>
          <span className="text-[10px] font-label-sm leading-tight">Sign Out</span>
        </button>
      </div>
    </nav>
  );
}
