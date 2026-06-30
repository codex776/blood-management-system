"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../components/AuthContext";

interface BloodRequest {
  id: number;
  blood_type: string;
  component_type: string;
  units_needed: number;
  units_fulfilled: number;
  urgency: string;
  status: string;
  created_at: string;
}

export default function DoctorRequests() {
  const { token, loading: authLoading } = useAuth();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchRequests() {
      try {
        const res = await fetch("/api/doctor/requests", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setRequests(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch doctor requests:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchRequests();
  }, [token, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading your requests...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface w-full">
      <div className="px-4 md:px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          My Blood Requests
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Track the fulfillment status of blood units you've requested for your patients.
        </p>
      </div>

      <div className="px-4 md:px-margin-desktop py-lg max-w-5xl w-full self-center flex-grow space-y-md">
        {requests.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg text-center shadow-sm">
            <span className="material-symbols-outlined text-on-surface-variant text-[48px] mb-sm">
              inbox
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-xs">
              No Requests Found
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-sm mx-auto">
              You haven't submitted any blood requests yet.
            </p>
          </div>
        ) : (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <table className="w-full border-collapse text-left text-body-md">
              <thead>
                <tr className="bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant">
                  <th className="p-md">Date</th>
                  <th className="p-md">Type</th>
                  <th className="p-md">Urgency</th>
                  <th className="p-md">Progress</th>
                  <th className="p-md">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-surface-container/20">
                    <td className="p-md text-on-surface-variant">{req.created_at}</td>
                    <td className="p-md">
                      <div className="font-bold text-primary">{req.blood_type}</div>
                      <div className="text-label-sm text-on-surface-variant capitalize">{req.component_type.replace('_', ' ')}</div>
                    </td>
                    <td className="p-md">
                      <span className={`px-2 py-0.5 rounded text-label-sm font-bold uppercase tracking-wider ${
                        req.urgency === "emergency" ? "bg-red-50 text-red-700 border border-red-200" : 
                        req.urgency === "urgent" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                        "bg-blue-50 text-blue-700 border border-blue-200"
                      }`}>
                        {req.urgency}
                      </span>
                    </td>
                    <td className="p-md">
                      <div className="flex flex-col gap-1">
                        <span className="text-label-sm font-medium">{req.units_fulfilled} / {req.units_needed} units</span>
                        <div className="w-32 bg-surface-container rounded-full h-1.5">
                          <div
                            className="bg-primary h-1.5 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, (req.units_fulfilled / req.units_needed) * 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="p-md">
                       <span className={`px-2.5 py-1 rounded font-label-sm text-label-sm inline-flex items-center gap-1 ${
                        req.status === "fulfilled" ? "bg-green-50 text-green-700 border border-green-200" :
                        req.status === "partially_fulfilled" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                        "bg-surface-container text-on-surface-variant border border-outline-variant"
                      }`}>
                        {req.status === "fulfilled" && <span className="material-symbols-outlined text-[14px]">check</span>}
                        {req.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
