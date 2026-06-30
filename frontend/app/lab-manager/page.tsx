"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../components/AuthContext";

interface Stats {
  pending_tests: number;
  active_inventory: number;
  active_requests: number;
  pending_transfers: number;
  inventory_breakdown: Record<string, number>;
}

export default function LabManagerDashboard() {
  const { token, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchStats() {
      try {
        const res = await fetch("/api/lab-manager/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setStats(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch lab manager stats:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [token, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading manager metrics...</div>
      </div>
    );
  }

  // Calculate highest stock level to normalize inventory bar widths
  const maxStockVal = stats ? Math.max(...Object.values(stats.inventory_breakdown), 1) : 1;

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
              Lab Management Control
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
              Overview of regional blood supply quantities, screening queues, and transfer logistics.
            </p>
          </div>
          <div>
            <Link
              href="/lab-manager/donors"
              className="px-5 py-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md inline-flex items-center gap-2 medical-glow hover:opacity-90 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Record New Donation
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="px-margin-desktop py-lg space-y-lg flex-grow">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {/* Card 1 */}
          <Link
            href="/lab-tech"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-on-surface-variant font-label-md text-label-md">Pending Tests</span>
              <h3 className="font-display-lg text-[32px] font-black text-on-surface mt-sm">
                {stats?.pending_tests}
              </h3>
            </div>
            <p className="font-label-sm text-label-sm text-primary mt-md flex items-center gap-1">
              Go to Screening Queue
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </p>
          </Link>

          {/* Card 2 */}
          <Link
            href="/lab-manager/reservations"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-on-surface-variant font-label-md text-label-md">Active Inventory</span>
              <h3 className="font-display-lg text-[32px] font-black text-on-surface mt-sm">
                {stats?.active_inventory} bags
              </h3>
            </div>
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-md">
              Safe & available units
            </p>
          </Link>

          {/* Card 3 */}
          <Link
            href="/lab-manager/reservations"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-on-surface-variant font-label-md text-label-md">Hospital Demands</span>
              <h3 className="font-display-lg text-[32px] font-black text-red-600 mt-sm">
                {stats?.active_requests} requests
              </h3>
            </div>
            <p className="font-label-sm text-label-sm text-primary mt-md flex items-center gap-1">
              Fulfill Requests
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </p>
          </Link>

          {/* Card 4 */}
          <Link
            href="/lab-manager/transfers"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-on-surface-variant font-label-md text-label-md">Pending Transfers</span>
              <h3 className="font-display-lg text-[32px] font-black text-on-surface mt-sm">
                {stats?.pending_transfers}
              </h3>
            </div>
            <p className="font-label-sm text-label-sm text-primary mt-md flex items-center gap-1">
              Track Shipments
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </p>
          </Link>
        </div>

        {/* Stock Breakdown Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center gap-xs mb-md border-b border-surface-container pb-xs">
            <span className="material-symbols-outlined text-primary">analytics</span>
            <h4 className="font-headline-md text-[18px] text-on-surface">Regional Stock Levels by Blood Group</h4>
          </div>

          <div className="space-y-md">
            {stats && Object.entries(stats.inventory_breakdown).map(([bt, count]) => {
              const widthPct = Math.max(10, (count / maxStockVal) * 100);
              return (
                <div key={bt} className="flex items-center gap-md font-body-md text-body-md">
                  <span className="w-12 font-bold text-on-surface text-right">{bt}</span>
                  <div className="flex-grow bg-surface-container rounded-full h-6 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 flex items-center justify-end px-3 text-label-sm font-bold ${
                        count === 0 ? "bg-surface-variant/30 text-on-surface-variant/40" : "bg-primary text-on-primary"
                      }`}
                      style={{ width: `${widthPct}%` }}
                    >
                      {count > 0 && `${count} bags`}
                    </div>
                  </div>
                  {count === 0 && <span className="text-red-500 font-bold text-label-sm">CRITICAL SHORTAGE</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
