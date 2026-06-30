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
  approved_by?: number | null;
}

export default function LabManagerTransfers() {
  const { token, loading: authLoading } = useAuth();
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Transfer Request Form
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    blood_type: "O+",
    units: 5,
    unit_ids: [] as number[],
    source_facility: "Central Region Lab",
    destination_facility: "City General Hospital",
  });
  const [message, setMessage] = useState("");

  const fetchTransfers = async () => {
    try {
      const res = await fetch("/api/lab-manager/transfers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setTransfers(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch transfers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading || !token) return;
    fetchTransfers();
  }, [token, authLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/lab-manager/transfers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          unit_ids: formData.unit_ids,
          source_facility: formData.source_facility,
          destination_facility: formData.destination_facility,
        }),
      });

      if (res.ok) {
        setMessage("Transfer request created successfully! Awaiting Zonal approval.");
        setFormData({
          blood_type: "O+",
          units: 5,
          unit_ids: [],
          source_facility: "Central Region Lab",
          destination_facility: "City General Hospital",
        });
        setShowForm(false);
        fetchTransfers();
        setTimeout(() => setMessage(""), 3000);
      } else {
        alert("Failed to submit transfer request.");
      }
    } catch (err) {
      console.error("Transfer request submission error:", err);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading transfer schedules...</div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="px-2 py-0.5 rounded bg-green-50 text-green-700 font-label-sm text-label-sm border border-green-200 inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">check_circle</span>
            In Transit
          </span>
        );
      case "rejected":
        return (
          <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 font-label-sm text-label-sm border border-red-200 inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">cancel</span>
            Denied
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-label-sm text-label-sm border border-amber-200 inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">pending</span>
            Pending Approval
          </span>
        );
    }
  };

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
              Transfer Orders & Logistics
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
              Initiate, schedule, and track regional cross-transfers of validated blood inventory.
            </p>
          </div>
          <div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-5 py-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md inline-flex items-center gap-2 medical-glow hover:opacity-90 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">local_shipping</span>
              {showForm ? "Hide Form" : "Request Transfer"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-margin-desktop py-lg grid grid-cols-12 gap-gutter items-start">
        {/* Left Column: Transfer Log */}
        <div className="col-span-12 lg:col-span-8 space-y-md">
          {message && (
            <div className="p-md rounded-lg bg-green-50 border border-green-200 text-green-800 font-label-md text-label-md">
              {message}
            </div>
          )}

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <table className="w-full border-collapse text-left text-body-md">
              <thead>
                <tr className="bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant">
                  <th className="p-md">Shipment ID</th>
                  <th className="p-md">Route</th>
                  <th className="p-md">Blood Type</th>
                  <th className="p-md">Quantity</th>
                  <th className="p-md text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high">
                {transfers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-lg text-center text-on-surface-variant">
                      No transfer log records found.
                    </td>
                  </tr>
                ) : (
                  transfers.map((tr) => (
                    <tr key={tr.id} className="hover:bg-surface-container/20">
                      <td className="p-md font-bold text-on-surface">
                        TR-LOG-{tr.id.toString().padStart(4, "0")}
                      </td>
                      <td className="p-md">
                        <div className="font-semibold text-on-surface">{tr.source_facility}</div>
                        <div className="text-label-sm text-on-surface-variant">to {tr.destination_facility}</div>
                      </td>
                      <td className="p-md font-bold text-primary">{tr.blood_type}</td>
                      <td className="p-md font-medium">{tr.units} units</td>
                      <td className="p-md text-right">{getStatusBadge(tr.status)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Request Form */}
        <div className="col-span-12 lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          {showForm ? (
            <form onSubmit={handleSubmit} className="space-y-md">
              <h3 className="font-headline-md text-headline-md text-on-surface border-b border-surface-container pb-xs mb-sm">
                Request Transfer
              </h3>

              <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Source Facility</label>
                  <input
                    type="text"
                    required
                    placeholder="Central Region Lab"
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.source_facility}
                    onChange={(e) => setFormData({ ...formData, source_facility: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Destination Facility</label>
                  <input
                    type="text"
                    required
                    placeholder="City General Hospital"
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.destination_facility}
                    onChange={(e) => setFormData({ ...formData, destination_facility: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Enter Inventory IDs to Transfer (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. 1, 2, 3"
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.unit_ids.join(", ")}
                    onChange={(e) => setFormData({ ...formData, unit_ids: e.target.value.split(",").map(s => parseInt(s.trim())).filter(n => !isNaN(n)) })}
                  />
                </div>

              <button type="submit" className="w-full py-3.5 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all text-center flex items-center justify-center gap-xs">
                <span className="material-symbols-outlined text-[20px]">local_shipping</span>
                Submit Request
              </button>
            </form>
          ) : (
            <div className="text-center py-xl text-on-surface-variant font-label-md">
              <span className="material-symbols-outlined text-[48px] text-surface-variant mb-sm">
                explore
              </span>
              <p className="max-w-xs mx-auto">
                Review shipment updates, or click &quot;Request Transfer&quot; to initiate a regional transport request for specific blood volumes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
