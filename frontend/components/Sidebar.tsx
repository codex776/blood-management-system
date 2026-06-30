"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthContext";

interface NavLink {
  label: string;
  href: string;
  icon: string;
}

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const roleLabels: Record<string, string> = {
    donor: "Donor Dashboard",
    doctor: "Physician Panel",
    "lab-manager": "Manager Panel",
    "lab-tech": "Lab Technician",
    zonal: "Zonal Command",
  };

  const roleTitle = roleLabels[user.role] || "Dashboard";

  // Define links based on user role
  const linksMap: Record<string, NavLink[]> = {
    donor: [
      { label: "Dashboard", href: "/donor", icon: "dashboard" },
      { label: "Donation History", href: "/donor/history", icon: "history" },
      { label: "Blood Requests", href: "/donor/requests", icon: "emergency" },
      { label: "Schedule Donation", href: "/donor/schedule", icon: "calendar_month" },
      { label: "Notifications", href: "/donor/notifications", icon: "notifications" },
    ],
    doctor: [
      { label: "Dashboard", href: "/doctor", icon: "dashboard" },
      { label: "My Requests", href: "/doctor/requests", icon: "assignment" },
      { label: "New Request", href: "/doctor/new-request", icon: "add_circle" },
    ],
    "lab-manager": [
      { label: "Dashboard", href: "/lab-manager", icon: "dashboard" },
      { label: "Donors & Collections", href: "/lab-manager/donors", icon: "group" },
      { label: "Reservations", href: "/lab-manager/reservations", icon: "inventory_2" },
      { label: "Transfers", href: "/lab-manager/transfers", icon: "local_shipping" },
      { label: "Regional Insights", href: "/lab-manager/insights", icon: "analytics" },
    ],
    "lab-tech": [
      { label: "Screening Queue", href: "/lab-tech", icon: "science" },
      { label: "Blood Drives", href: "/lab-tech/blood-drives", icon: "bloodtype" },
      { label: "Reservations", href: "/lab-tech/reservations", icon: "inventory_2" },
      { label: "Fulfillment Logs", href: "/lab-tech/fulfillment", icon: "assignment_turned_in" },
    ],
    zonal: [
      { label: "Zonal Overview", href: "/zonal", icon: "dashboard" },
      { label: "Hospital Stocks", href: "/zonal/performance", icon: "domain" },
      { label: "Cross-Transfers", href: "/zonal/transfers", icon: "swap_horiz" },
      { label: "Forecast Insights", href: "/zonal/insights", icon: "analytics" },
      { label: "Emergency Broadcast", href: "/zonal/broadcast", icon: "emergency_share" },
    ],
  };

  const navLinks = linksMap[user.role] || [];

  return (
    <nav className="fixed left-0 top-0 h-screen w-64 bg-surface-container shadow-md hidden lg:flex flex-col py-md px-sm border-r border-outline-variant z-50 pt-[80px]">
      {/* Header Info */}
      <div className="mb-lg px-sm">
        <h2 className="font-headline-md text-headline-md font-black text-primary truncate">
          {user.name}
        </h2>
        <p className="font-label-md text-label-md text-on-surface-variant mt-xs">
          {roleTitle}
        </p>
      </div>

      {/* Main Nav Links */}
      <div className="flex-grow space-y-1 overflow-y-auto">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-sm px-4 py-3 rounded-lg transition-all font-label-md text-label-md hover:translate-x-1 duration-200 active:scale-95 ${
                isActive
                  ? "bg-primary-container text-on-primary-container font-bold shadow-sm"
                  : "text-on-surface-variant hover:bg-surface-variant/50"
              }`}
            >
              <span className="material-symbols-outlined">{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* Footer Nav Links */}
      <div className="mt-auto pt-md border-t border-outline-variant space-y-1">
        {user.role === "lab-tech" && (
          <Link
            href="/lab-tech/blood-drives?dispatch=1"
            className="flex items-center gap-sm px-4 py-3 rounded-lg text-error hover:bg-error/10 hover:text-error font-label-md text-label-md hover:translate-x-1 duration-200 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined">emergency</span>
            Emergency Dispatch
          </Link>
        )}
        <Link
          href="/support"
          className={`flex items-center gap-sm px-4 py-3 rounded-lg transition-colors font-label-md text-label-md hover:translate-x-1 duration-200 active:scale-95 ${
            pathname === "/support"
              ? "bg-primary-container text-on-primary-container font-bold"
              : "text-on-surface-variant hover:bg-surface-variant/50"
          }`}
        >
          <span className="material-symbols-outlined">help</span>
          Help Center
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-sm px-4 py-3 rounded-lg text-on-surface-variant hover:bg-surface-variant/50 hover:text-primary transition-colors font-label-md text-label-md hover:translate-x-1 duration-200 active:scale-95 text-left"
        >
          <span className="material-symbols-outlined">logout</span>
          Sign Out
        </button>
      </div>
    </nav>
  );
}
