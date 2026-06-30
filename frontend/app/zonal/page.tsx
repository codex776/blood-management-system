"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../components/AuthContext";

interface Stats {
  total_zonal_stock: number;
  active_hospital_requests: number;
  pending_transfers: number;
  registered_donors: number;
  recent_requests: Array<{
    id: number;
    facility_name: string;
    blood_type: string;
    units_needed: number;
    urgency: string;
  }>;
}

export default function ZonalDashboard() {
  const { token, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchStats() {
      try {
        const res = await fetch("/api/zonal/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setStats(await res.json());
        }
      } catch (err) {
        console.error("Failed fetching zonal stats:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [token, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading regional console...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Zonal Regional Command
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Coordinate hospital inventory safety, review inter-facility transfers, and monitor regional supplies.
        </p>
      </div>

      {/* Main Grid area */}
      <div className="px-margin-desktop py-lg space-y-lg flex-grow">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            <span className="text-on-surface-variant font-label-md text-label-md">Total Zonal Stock</span>
            <h3 className="font-display-lg text-[32px] font-black text-on-surface mt-sm">
              {stats?.total_zonal_stock} bags
            </h3>
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Across all labs & drives</p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            <span className="text-on-surface-variant font-label-md text-label-md">Active Shortages</span>
            <h3 className="font-display-lg text-[32px] font-black text-red-600 mt-sm">
              {stats?.active_hospital_requests} hospitals
            </h3>
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Awaiting inventory match</p>
          </div>

          <Link
            href="/zonal/transfers"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-on-surface-variant font-label-md text-label-md">Pending Transfers</span>
              <h3 className="font-display-lg text-[32px] font-black text-amber-600 mt-sm">
                {stats?.pending_transfers} requests
              </h3>
            </div>
            <p className="font-label-sm text-label-sm text-primary mt-sm flex items-center gap-1">
              Review Queue
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </p>
          </Link>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            <span className="text-on-surface-variant font-label-md text-label-md">Registered Donors</span>
            <h3 className="font-display-lg text-[32px] font-black text-on-surface mt-sm">
              {stats?.registered_donors} users
            </h3>
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Active in donor database</p>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Recent Shortage Requests */}
          <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            <div className="flex justify-between items-center mb-md border-b border-surface-container pb-xs">
              <h4 className="font-headline-md text-[18px] text-on-surface">Recent Shortage Postings</h4>
              <Link href="/zonal/performance" className="font-label-sm text-label-sm text-primary hover:underline">
                View All
              </Link>
            </div>

            <div className="space-y-sm">
              {stats?.recent_requests.length === 0 ? (
                <div className="text-center py-md text-on-surface-variant text-label-md">
                  No active shortages reported.
                </div>
              ) : (
                stats?.recent_requests.map((req) => (
                  <div key={req.id} className="p-sm rounded-lg border border-outline-variant/30 bg-surface flex justify-between items-center">
                    <div>
                      <h5 className="font-bold text-on-surface">{req.facility_name}</h5>
                      <p className="text-label-sm text-on-surface-variant">Requires {req.units_needed} units of Type {req.blood_type}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-label-sm font-bold uppercase ${
                      req.urgency === "emergency" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                    }`}>
                      {req.urgency}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Zonal Alerts */}
          <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm flex flex-col justify-between">
            <div>
              <h4 className="font-headline-md text-[18px] text-on-surface mb-md">Zonal Communication Broadcast</h4>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Send emergency SMS & push broadcasts to all matched donors in the region to request instant donation bookings.
              </p>
            </div>
            
            <div className="mt-md">
              <Link
                href="/zonal/insights"
                className="w-full py-3.5 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all text-center flex items-center justify-center gap-xs"
              >
                <span className="material-symbols-outlined text-[20px]">emergency_share</span>
                Dispatch Demand Alert
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
