"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthContext";

interface CertifiedDonation {
  id: number;
  donor_name: string;
  donor_blood_type: string;
  location: string;
  date: string;
  volume_ml: number;
  status: string;
  hemoglobin: number;
  hiv_status: string;
  hepatitis_b: string;
  hepatitis_c: string;
  syphilis: string;
  technician_notes?: string;
}

export default function LabTechFulfillment() {
  const { token, loading: authLoading } = useAuth();
  const [logs, setLogs] = useState<CertifiedDonation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchLogs() {
      try {
        const res = await fetch("/api/lab-tech/logs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setLogs(await res.json());
        }
      } catch (err) {
        console.error("Failed to load logs:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchLogs();
  }, [token, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading logs list...</div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    if (status === "approved") {
      return (
        <span className="px-2.5 py-0.5 rounded bg-green-50 text-green-700 font-label-sm text-label-sm border border-green-200 flex items-center gap-1 w-fit">
          <span className="material-symbols-outlined text-[12px]">check_circle</span>
          Released to Inventory
        </span>
      );
    } else {
      return (
        <span className="px-2.5 py-0.5 rounded bg-red-50 text-red-700 font-label-sm text-label-sm border border-red-200 flex items-center gap-1 w-fit">
          <span className="material-symbols-outlined text-[12px]">cancel</span>
          Rejected & Disposed
        </span>
      );
    }
  };

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Fulfillment Logs
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          A history of recently verified, tested, and certified blood donation samples.
        </p>
      </div>

      {/* Logs Table */}
      <div className="px-margin-desktop py-lg space-y-md max-w-5xl w-full self-center">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
          <table className="w-full border-collapse text-left text-body-md">
            <thead>
              <tr className="bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant">
                <th className="p-md">Bag ID</th>
                <th className="p-md">Donor Name</th>
                <th className="p-md">Blood Type</th>
                <th className="p-md">Hemoglobin</th>
                <th className="p-md">Disease Panels</th>
                <th className="p-md text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-lg text-center text-on-surface-variant font-label-md">
                    No verified blood log records found.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-container/20">
                    <td className="p-md font-bold text-on-surface">
                      BAG-DN-{log.id.toString().padStart(4, "0")}
                    </td>
                    <td className="p-md">
                      <div className="font-semibold text-on-surface">{log.donor_name}</div>
                      <div className="text-label-sm text-on-surface-variant">{log.location} on {log.date}</div>
                    </td>
                    <td className="p-md font-bold text-primary">{log.donor_blood_type}</td>
                    <td className="p-md font-medium">{log.hemoglobin} g/dL</td>
                    <td className="p-md text-label-sm text-on-surface-variant">
                      HIV: {log.hiv_status} | HepB: {log.hepatitis_b} | HepC: {log.hepatitis_c} | Syph: {log.syphilis}
                    </td>
                    <td className="p-md text-right flex justify-end items-center">{getStatusBadge(log.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
