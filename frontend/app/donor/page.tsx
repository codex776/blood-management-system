"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../components/AuthContext";

interface Stats {
  donor_class: string;
  blood_type: string;
  total_donations: number;
  lives_saved: number;
  total_units: string;
  eligible: boolean;
  eligibility_reason: string;
  last_donation_date: string;
  weight: number;
}

interface BloodDrive {
  id: number;
  name: string;
  location: string;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
}

interface BloodRequest {
  id: number;
  facility_name: string;
  blood_type: string;
  component_type: string;
  units_needed: number;
  units_fulfilled: number;
  urgency: string;
  status: string;
  created_at: string;
}

export default function DonorDashboard() {
  const { token, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [drives, setDrives] = useState<BloodDrive[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchData() {
      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [statsRes, drivesRes, requestsRes] = await Promise.all([
          fetch("/api/donor/stats", { headers }),
          fetch("/api/donor/drives", { headers }),
          fetch("/api/donor/requests", { headers }),
        ]);

        if (statsRes.ok) setStats(await statsRes.json());
        if (drivesRes.ok) setDrives(await drivesRes.json());
        if (requestsRes.ok) setRequests(await requestsRes.json());
      } catch (err) {
        console.error("Error fetching donor data:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [token, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading dashboard data...</div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-surface">
      {/* Top Welcome Panel */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-md">
          <div>
            <div className="flex items-center gap-sm mb-sm">
              <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
                Welcome back, hero
              </h1>
              <div className="hidden sm:flex items-center gap-1 px-3 py-1 bg-primary-fixed/40 text-primary rounded-full border border-primary/20 font-label-sm text-label-sm font-bold">
                <span className="material-symbols-outlined text-[16px] fill">workspace_premium</span>
                {stats?.donor_class}
              </div>
            </div>
            <div className="flex items-center gap-sm">
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                Your type <span className="text-primary font-bold">{stats?.blood_type}</span> blood is currently in high demand in your region.
              </p>
              <span className="px-2 py-0.5 rounded bg-primary-fixed/30 text-primary font-label-sm text-label-sm font-bold border border-primary/20">
                Type {stats?.blood_type}
              </span>
            </div>
          </div>
          <div>
            {stats?.eligible ? (
              <Link
                href="/donor/schedule"
                className="px-6 py-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md inline-flex items-center gap-2 medical-glow hover:opacity-90 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                Book Donation Slot
              </Link>
            ) : (
              <span className="px-4 py-2.5 rounded-full bg-surface-variant text-on-surface-variant font-label-md text-label-sm inline-flex items-center gap-1.5 border border-outline-variant">
                <span className="material-symbols-outlined text-[16px]">info</span>
                Next Donation: {stats?.eligibility_reason}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Scroll Canvas */}
      <div className="flex-grow px-margin-desktop py-lg space-y-lg">
        {/* KPI Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {/* Card 1 */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-sm">
              <span className="text-on-surface-variant font-label-md text-label-md">Total Donations</span>
              <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">bloodtype</span>
              </span>
            </div>
            <h3 className="font-display-lg text-[36px] font-black text-on-surface">
              {stats?.total_donations}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-xs">
              Milestone: {stats?.donor_class}
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-sm">
              <span className="text-on-surface-variant font-label-md text-label-md">Lives Impacted</span>
              <span className="w-8 h-8 rounded-full bg-secondary-container/10 text-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">favorite</span>
              </span>
            </div>
            <h3 className="font-display-lg text-[36px] font-black text-secondary">
              {stats?.lives_saved}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-xs">
              Every unit can save up to 3 lives.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-sm">
              <span className="text-on-surface-variant font-label-md text-label-md">Volume Contributed</span>
              <span className="w-8 h-8 rounded-full bg-tertiary-container/10 text-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">science</span>
              </span>
            </div>
            <h3 className="font-display-lg text-[36px] font-black text-on-surface">
              {stats?.total_units}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-xs">
              Based on standard 450ml units.
            </p>
          </div>
        </div>

        {/* Bento Grid Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Eligibility Bento Item */}
          <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-xs mb-sm">
                <span className="material-symbols-outlined text-primary">verified_user</span>
                <h4 className="font-headline-md text-[18px] text-on-surface">Donor Status</h4>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md">
                Eligibility criteria ensure standard wellness guidelines are met prior to each blood draw.
              </p>
            </div>
            <div className="space-y-sm bg-surface-container p-sm rounded-lg border border-outline-variant/30">
              <div className="flex justify-between font-label-md text-label-md">
                <span className="text-on-surface-variant">Last Donation</span>
                <span className="text-on-surface font-bold">{stats?.last_donation_date}</span>
              </div>
              <div className="flex justify-between font-label-md text-label-md">
                <span className="text-on-surface-variant">Next Eligible</span>
                <span className={`font-bold ${stats?.eligible ? "text-green-600" : "text-amber-600"}`}>
                  {stats?.eligible ? "Now" : stats?.eligibility_reason}
                </span>
              </div>
              <div className="flex justify-between font-label-md text-label-md">
                <span className="text-on-surface-variant">Weight Class</span>
                <span className="text-on-surface font-bold">{stats?.weight} kg</span>
              </div>
              <div className="flex justify-between font-label-md text-label-md border-t border-outline-variant/30 pt-sm mt-xs">
                <span className="text-on-surface-variant">Status</span>
                <span className={`font-bold ${stats?.eligible ? "text-green-600" : "text-amber-600"}`}>
                  {stats?.eligible ? "Available" : "On Hold"}
                </span>
              </div>
              <div className="border-t border-outline-variant/30 pt-sm mt-xs">
                <div className="flex items-center gap-1.5 text-label-sm font-label-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[14px] text-primary">near_me</span>
                  <span>Nearest Center: <strong className="text-on-surface">Central Hospital</strong></span>
                  <span className="text-primary font-bold">1.2 km</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Blood Drives Bento Item */}
          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-md border-b border-surface-container pb-xs">
              <div className="flex items-center gap-xs">
                <span className="material-symbols-outlined text-primary">explore</span>
                <h4 className="font-headline-md text-[18px] text-on-surface">Nearby Blood Drives</h4>
              </div>
              <Link href="/donor/schedule" className="font-label-sm text-label-sm text-primary hover:underline">
                View All
              </Link>
            </div>

            <div className="flex-grow space-y-sm">
              {drives.length === 0 ? (
                <div className="h-full flex items-center justify-center text-on-surface-variant text-label-md py-lg">
                  No active drives scheduled in your zone.
                </div>
              ) : (
                drives.slice(0, 2).map((drive) => (
                  <div
                    key={drive.id}
                    className="flex justify-between items-center p-sm border border-outline-variant/40 rounded-lg hover:bg-surface transition-colors"
                  >
                    <div>
                      <h5 className="font-label-md text-label-md text-on-surface font-bold">{drive.name}</h5>
                      <p className="font-body-md text-label-sm text-on-surface-variant mt-xs flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                        {drive.location}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-label-md text-label-sm text-on-surface font-semibold">{drive.date}</p>
                      <p className="font-label-sm text-label-sm text-on-surface-variant">{drive.start_time} - {drive.end_time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Urgent Hospital Demands */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex items-center gap-xs mb-md border-b border-surface-container pb-xs">
            <span className="material-symbols-outlined text-primary">emergency</span>
            <h4 className="font-headline-md text-[18px] text-on-surface">Urgent Blood Requests (Matches Your Type)</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
            {requests.length === 0 ? (
              <div className="col-span-2 text-center text-on-surface-variant text-label-md py-md">
                No active critical shortages matching your blood type.
              </div>
            ) : (
              requests.map((req) => (
                <div
                  key={req.id}
                  className="p-sm rounded-lg border border-red-200 bg-red-50/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-sm"
                >
                  <div>
                    <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container text-label-sm font-bold uppercase tracking-wide">
                      {req.urgency}
                    </span>
                    <h5 className="font-label-md text-label-md text-on-surface font-bold mt-sm">
                      {req.facility_name}
                    </h5>
                    <p className="font-body-md text-label-sm text-on-surface-variant mt-xs">
                      Requested: {req.units_needed} units of {req.blood_type} Whole Blood
                    </p>
                  </div>
                  <Link
                    href="/donor/schedule"
                    className="px-4 py-2 rounded bg-primary text-on-primary font-label-md text-label-sm medical-glow hover:opacity-90 active:scale-95 transition-all text-center self-stretch md:self-auto"
                  >
                    Respond
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
