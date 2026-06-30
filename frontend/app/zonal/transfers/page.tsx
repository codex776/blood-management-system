"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../components/AuthContext";

interface Transfer {
  id: number;
  blood_type: string;
  units: number;
  source_facility: string;
  destination_facility: string;
  status: string;
  created_at: string;
}

export default function ZonalTransfers() {
  const { token, loading: authLoading } = useAuth();
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchTransfers = async () => {
    try {
      const res = await fetch("/api/zonal/transfers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setTransfers(await res.json());
    } catch (err) {
      console.error("Failed to load transfers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading || !token) return;
    fetchTransfers();
  }, [token, authLoading]);

  const handleAction = async (transferId: number, action: "approve" | "reject") => {
    try {
      const res = await fetch(`/api/zonal/transfers/${transferId}/${action}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMessage(`Transfer #TR-LOG-${String(transferId).padStart(4, "0")} has been ${action === "approve" ? "approved" : "rejected"}.`);
        fetchTransfers();
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      console.error(`Failed to ${action} transfer:`, err);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading transfer requests...</div>
      </div>
    );
  }

  const pending = transfers.filter((t) => t.status === "pending");
  const processed = transfers.filter((t) => t.status !== "pending");

  return (
    <div className="flex-grow flex flex-col bg-surface">
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Cross-Zone Transfer Approvals
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Review and authorize inter-facility blood transfer requests from lab managers across the zone.
        </p>
      </div>

      <div className="px-margin-desktop py-lg space-y-lg flex-grow">
        {message && (
          <div className="p-md rounded-lg bg-green-50 border border-green-200 text-green-800 font-label-md text-label-md flex items-center gap-2">
            <span className="material-symbols-outlined">check_circle</span>
            {message}
          </div>
        )}

        {/* Pending Approvals Section */}
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface mb-md flex items-center gap-xs">
            <span className="material-symbols-outlined text-amber-500">pending_actions</span>
            Awaiting Your Approval
            {pending.length > 0 && (
              <span className="ml-sm px-2.5 py-0.5 rounded-full bg-primary text-on-primary text-label-sm font-bold">
                {pending.length}
              </span>
            )}
          </h2>

          {pending.length === 0 ? (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg text-center text-on-surface-variant shadow-sm">
              <span className="material-symbols-outlined text-[48px] text-surface-variant mb-sm">task_alt</span>
              <p className="font-body-md text-body-md">All transfer requests have been reviewed. Nothing pending.</p>
            </div>
          ) : (
            <div className="space-y-sm">
              {pending.map((tr) => (
                <div key={tr.id} className="bg-surface-container-lowest border border-amber-200 rounded-xl p-md shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-md">
                  <div className="space-y-xs">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">TR-LOG-{String(tr.id).padStart(4, "0")} · {tr.created_at}</span>
                    <div className="flex items-center gap-sm">
                      <span className="font-bold text-on-surface">{tr.source_facility}</span>
                      <span className="material-symbols-outlined text-primary text-[18px]">arrow_forward</span>
                      <span className="font-bold text-on-surface">{tr.destination_facility}</span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      <span className="font-bold text-primary">{tr.units} units</span> of Type {tr.blood_type}
                    </p>
                  </div>
                  <div className="flex gap-sm self-stretch md:self-auto">
                    <button
                      onClick={() => handleAction(tr.id, "reject")}
                      className="flex-1 px-4 py-2.5 rounded-lg border border-red-200 text-red-600 font-label-md text-label-sm hover:bg-red-50 transition-colors active:scale-95"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleAction(tr.id, "approve")}
                      className="flex-1 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-sm hover:opacity-90 medical-glow transition-all active:scale-95"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Processed History Section */}
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface mb-md flex items-center gap-xs">
            <span className="material-symbols-outlined text-on-surface-variant">history</span>
            Transfer History
          </h2>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <table className="w-full border-collapse text-left text-body-md">
              <thead>
                <tr className="bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant">
                  <th className="p-md">Shipment ID</th>
                  <th className="p-md">Route</th>
                  <th className="p-md">Type / Qty</th>
                  <th className="p-md text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high">
                {processed.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-lg text-center text-on-surface-variant">No processed transfers yet.</td>
                  </tr>
                ) : (
                  processed.map((tr) => (
                    <tr key={tr.id} className="hover:bg-surface-container/20">
                      <td className="p-md font-bold text-on-surface">TR-LOG-{String(tr.id).padStart(4, "0")}</td>
                      <td className="p-md">
                        <span className="text-on-surface">{tr.source_facility}</span>
                        <span className="text-on-surface-variant"> → </span>
                        <span className="text-on-surface">{tr.destination_facility}</span>
                      </td>
                      <td className="p-md">
                        <span className="font-bold text-primary">{tr.blood_type}</span>
                        <span className="text-on-surface-variant"> · {tr.units} units</span>
                      </td>
                      <td className="p-md text-right">
                        <span className={`px-2.5 py-1 rounded border font-label-sm text-label-sm inline-flex items-center gap-1 ${
                          tr.status === "approved"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}>
                          <span className="material-symbols-outlined text-[14px]">
                            {tr.status === "approved" ? "check_circle" : "cancel"}
                          </span>
                          {tr.status === "approved" ? "Approved" : "Rejected"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
