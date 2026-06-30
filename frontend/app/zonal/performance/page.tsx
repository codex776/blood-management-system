"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../components/AuthContext";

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

export default function ZonalPerformance() {
  const { token, loading: authLoading } = useAuth();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchRequests() {
      try {
        const res = await fetch("/api/zonal/requests", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setRequests(await res.json());
      } catch (err) {
        console.error("Failed to load zonal requests:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchRequests();
  }, [token, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading hospital performance data...</div>
      </div>
    );
  }

  const filtered = filterStatus === "all"
    ? requests
    : requests.filter((r) => r.status === filterStatus);

  return (
    <div className="flex-grow flex flex-col bg-surface">
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Hospital Stocks & Shortages
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Monitor live shortage postings from regional hospitals and track fulfillment progress.
        </p>
      </div>

      <div className="px-margin-desktop py-lg space-y-md flex-grow">
        {/* Filter Tabs */}
        <div className="flex gap-sm">
          {["all", "pending", "partially_fulfilled", "fulfilled"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-full font-label-sm text-label-sm capitalize transition-all ${
                filterStatus === s
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-surface-container text-on-surface-variant border border-outline-variant hover:bg-surface-container-high"
              }`}
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Requests Table */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
          <table className="w-full border-collapse text-left text-body-md">
            <thead>
              <tr className="bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant">
                <th className="p-md">Hospital</th>
                <th className="p-md">Blood Type</th>
                <th className="p-md">Urgency</th>
                <th className="p-md">Units Needed</th>
                <th className="p-md">Fulfillment</th>
                <th className="p-md text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-lg text-center text-on-surface-variant font-label-md">
                    No records match the selected filter.
                  </td>
                </tr>
              ) : (
                filtered.map((req) => {
                  const pct = Math.min(100, Math.round((req.units_fulfilled / req.units_needed) * 100));
                  return (
                    <tr key={req.id} className="hover:bg-surface-container/20">
                      <td className="p-md">
                        <div className="font-bold text-on-surface">{req.facility_name}</div>
                        <div className="text-label-sm text-on-surface-variant">{req.created_at}</div>
                      </td>
                      <td className="p-md font-bold text-primary">{req.blood_type}</td>
                      <td className="p-md">
                        <span className={`px-2 py-0.5 rounded text-label-sm font-bold uppercase ${
                          req.urgency === "emergency"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}>
                          {req.urgency}
                        </span>
                      </td>
                      <td className="p-md font-medium">{req.units_needed} units</td>
                      <td className="p-md">
                        <div className="flex items-center gap-sm">
                          <div className="w-24 bg-surface-container rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${pct === 100 ? "bg-green-500" : "bg-primary"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-label-sm text-on-surface-variant">{req.units_fulfilled}/{req.units_needed}</span>
                        </div>
                      </td>
                      <td className="p-md text-right">
                        <span className={`px-2.5 py-1 rounded font-label-sm text-label-sm border capitalize ${
                          req.status === "fulfilled"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : req.status === "partially_fulfilled"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}>
                          {req.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
