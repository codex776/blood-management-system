"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../components/AuthContext";
import Link from "next/link";

export default function DoctorDashboard() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    pending: 0,
    fulfilled: 0,
    urgent: 0
  });

  useEffect(() => {
    if (!token) return;
    async function fetchStats() {
      try {
        const res = await fetch("/api/doctor/requests", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const pending = data.filter((r: any) => r.status === "pending" || r.status === "partially_fulfilled").length;
          const fulfilled = data.filter((r: any) => r.status === "fulfilled").length;
          const urgent = data.filter((r: any) => r.urgency === "emergency" || r.urgency === "urgent").length;
          setStats({ pending, fulfilled, urgent });
        }
      } catch (err) {
        console.error("Failed to fetch doctor stats", err);
      }
    }
    fetchStats();
  }, [token]);

  return (
    <div className="flex-grow flex flex-col bg-surface w-full">
      <div className="px-4 md:px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Physician Dashboard
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Welcome back, Dr. {user?.name}. Manage your blood unit requests and monitor fulfillment status.
        </p>
      </div>

      <div className="px-4 md:px-margin-desktop py-lg grid grid-cols-1 md:grid-cols-3 gap-gutter">
        {/* Quick Stats */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center gap-sm mb-xs">
            <span className="material-symbols-outlined text-primary">pending_actions</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">Active Requests</h3>
          </div>
          <div className="text-display-md font-black text-on-surface">{stats.pending}</div>
          <p className="text-label-sm text-on-surface-variant">Units awaiting fulfillment</p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm border-l-4 border-l-error">
          <div className="flex items-center gap-sm mb-xs">
            <span className="material-symbols-outlined text-error">emergency</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">Urgent/Emergency</h3>
          </div>
          <div className="text-display-md font-black text-error">{stats.urgent}</div>
          <p className="text-label-sm text-on-surface-variant">Critical hospital shortages</p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm border-l-4 border-l-green-500">
          <div className="flex items-center gap-sm mb-xs">
            <span className="material-symbols-outlined text-green-500">check_circle</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">Completed</h3>
          </div>
          <div className="text-display-md font-black text-green-600">{stats.fulfilled}</div>
          <p className="text-label-sm text-on-surface-variant">Total requests fulfilled</p>
        </div>
      </div>

      <div className="px-margin-desktop py-md grid grid-cols-1 lg:grid-cols-2 gap-gutter">
        {/* Quick Actions */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-md">Quick Actions</h3>
          <div className="grid grid-cols-1 gap-sm">
            <Link href="/doctor/new-request" className="flex items-center gap-md p-md rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors">
              <span className="material-symbols-outlined text-primary text-[32px]">add_circle</span>
              <div>
                <div className="font-bold text-on-surface">Request Blood Units</div>
                <div className="text-label-sm text-on-surface-variant">Create a new emergency or routine request</div>
              </div>
            </Link>
            <Link href="/doctor/requests" className="flex items-center gap-md p-md rounded-lg border border-outline-variant hover:bg-surface transition-colors">
              <span className="material-symbols-outlined text-tertiary text-[32px]">assignment</span>
              <div>
                <div className="font-bold text-on-surface">View My Requests</div>
                <div className="text-label-sm text-on-surface-variant">Track status of existing reservations</div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
