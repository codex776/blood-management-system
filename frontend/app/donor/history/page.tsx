"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../components/AuthContext";

interface Donation {
  id: number;
  donor_id: number;
  drive_id?: number | null;
  location: string;
  date: string;
  volume_ml: number;
  status: string;
  hemoglobin?: number | null;
  hiv_status?: string | null;
  hepatitis_b?: string | null;
  hepatitis_c?: string | null;
  syphilis?: string | null;
  technician_notes?: string | null;
}

const ITEMS_PER_PAGE = 8;

export default function DonorHistory() {
  const { token, loading: authLoading } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchHistory() {
      try {
        const res = await fetch("/api/donor/history", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setDonations(data);
          if (data.length > 0) {
            setSelectedDonation(data[0]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch donation history:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [token, authLoading]);

  const totalPages = Math.max(1, Math.ceil(donations.length / ITEMS_PER_PAGE));
  const paginatedDonations = donations.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const certifiedCount = donations.filter((d) => d.status === "approved").length;
  const totalVolume = donations.reduce((sum, d) => sum + d.volume_ml, 0);

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading donation records...</div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="px-2.5 py-1 rounded bg-green-50 text-green-700 font-label-sm text-label-sm border border-green-200 flex items-center gap-1 w-fit">
            <span className="material-symbols-outlined text-[14px]">check_circle</span>
            Certified Safe
          </span>
        );
      case "rejected":
        return (
          <span className="px-2.5 py-1 rounded bg-red-50 text-red-700 font-label-sm text-label-sm border border-red-200 flex items-center gap-1 w-fit">
            <span className="material-symbols-outlined text-[14px]">cancel</span>
            Unsuitable
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-700 font-label-sm text-label-sm border border-amber-200 flex items-center gap-1 w-fit">
            <span className="material-symbols-outlined text-[14px]">science</span>
            Pending Screening
          </span>
        );
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="flex-1 flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
              Donation History & Laboratory Records
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
              Track all of your donations, quantities, and screening verification logs.
            </p>
          </div>
          <button
            onClick={handleExportPDF}
            className="px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-sm inline-flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Export PDF
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="px-margin-desktop pt-lg grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex justify-between items-start mb-sm">
            <span className="text-on-surface-variant font-label-md text-label-md">Total Donations</span>
            <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">bloodtype</span>
            </span>
          </div>
          <h3 className="font-display-lg text-[32px] font-black text-on-surface">{donations.length}</h3>
          <p className="font-body-md text-body-md text-on-surface-variant mt-xs">All-time record</p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex justify-between items-start mb-sm">
            <span className="text-on-surface-variant font-label-md text-label-md">Total Volume</span>
            <span className="w-8 h-8 rounded-full bg-secondary-container/10 text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">science</span>
            </span>
          </div>
          <h3 className="font-display-lg text-[32px] font-black text-secondary">{(totalVolume / 1000).toFixed(1)} L</h3>
          <p className="font-body-md text-body-md text-on-surface-variant mt-xs">~{Math.round(totalVolume / 450)} standard units</p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <div className="flex justify-between items-start mb-sm">
            <span className="text-on-surface-variant font-label-md text-label-md">Certified Safe</span>
            <span className="w-8 h-8 rounded-full bg-green-50 text-green-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">verified</span>
            </span>
          </div>
          <h3 className="font-display-lg text-[32px] font-black text-green-700">{certifiedCount}</h3>
          <p className="font-body-md text-body-md text-on-surface-variant mt-xs">Approved after screening</p>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-grow px-margin-desktop py-lg grid grid-cols-12 gap-gutter min-h-0 overflow-hidden">
        {/* Left Column: History List */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-sm overflow-y-auto pr-sm">
          {paginatedDonations.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-md text-center text-on-surface-variant">
              No historical donations found. Set up an appointment to get started!
            </div>
          ) : (
            paginatedDonations.map((don) => (
              <div
                key={don.id}
                onClick={() => setSelectedDonation(don)}
                className={`bg-surface-container-lowest border rounded-xl p-md cursor-pointer transition-all ${
                  selectedDonation?.id === don.id
                    ? "border-primary shadow-sm ring-1 ring-primary/20"
                    : "border-outline-variant hover:border-outline hover:shadow-sm"
                }`}
              >
                <div className="flex justify-between items-start mb-sm">
                  <h3 className="font-headline-md text-headline-md text-on-surface">
                    BAG-DN-{don.id.toString().padStart(4, "0")}
                  </h3>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {don.date}
                  </span>
                </div>
                <div className="space-y-sm mb-xs">
                  <div className="flex justify-between font-body-md text-body-md border-b border-surface-container pb-1">
                    <span className="text-on-surface-variant">Location</span>
                    <span className="text-on-surface font-medium">{don.location}</span>
                  </div>
                  <div className="flex justify-between font-body-md text-body-md border-b border-surface-container pb-1">
                    <span className="text-on-surface-variant">Quantity</span>
                    <span className="text-on-surface font-medium">{don.volume_ml} ml</span>
                  </div>
                  <div className="flex justify-between font-body-md text-body-md pt-xs">
                    <span className="text-on-surface-variant">Lab Verification</span>
                    {getStatusBadge(don.status)}
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-sm pb-xl">
              <span className="text-label-sm text-on-surface-variant">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page <= 1}
                  className="px-3 py-1.5 rounded border border-outline-variant text-label-sm font-label-sm text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page >= totalPages}
                  className="px-3 py-1.5 rounded border border-outline-variant text-label-sm font-label-sm text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Lab Screening Details */}
        <div className="col-span-12 lg:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm flex flex-col overflow-hidden">
          {selectedDonation ? (
            <div className="p-md flex-1 flex flex-col overflow-y-auto">
              <div className="border-b border-surface-container pb-md mb-md">
                <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">
                  Active Lab Record
                </p>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">
                  BAG-DN-{selectedDonation.id.toString().padStart(4, "0")}
                </h2>
                <div className="flex items-center gap-sm mt-sm">
                  <span className="font-body-md text-body-md text-on-surface-variant">
                    Collected on {selectedDonation.date} @ {selectedDonation.location}
                  </span>
                  <span>&bull;</span>
                  {getStatusBadge(selectedDonation.status)}
                </div>
              </div>

              {selectedDonation.status === "pending_test" ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-lg">
                  <span className="material-symbols-outlined text-amber-500 text-[64px] mb-md animate-pulse">
                    science
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">
                    In Screening Queue
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
                    This unit has been successfully registered. Technicians are currently conducting standard infectious disease screens.
                  </p>
                </div>
              ) : (
                <div className="space-y-lg flex-1">
                  {/* Infectious Disease Screens */}
                  <div className="bg-surface-container p-md rounded-lg border border-outline-variant/30">
                    <h3 className="font-headline-md text-[16px] text-on-surface border-b border-outline-variant/40 pb-sm mb-sm flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">coronavirus</span>
                      Infectious Disease Testing
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
                      <div className="flex justify-between border-b border-outline-variant/20 pb-2">
                        <span className="font-body-md text-on-surface-variant">HIV 1/2 Antibodies</span>
                        <span className="font-bold text-on-surface capitalize">{selectedDonation.hiv_status}</span>
                      </div>
                      <div className="flex justify-between border-b border-outline-variant/20 pb-2">
                        <span className="font-body-md text-on-surface-variant">Hepatitis B (HBsAg)</span>
                        <span className="font-bold text-on-surface capitalize">{selectedDonation.hepatitis_b}</span>
                      </div>
                      <div className="flex justify-between border-b border-outline-variant/20 pb-2 md:border-none md:pb-0">
                        <span className="font-body-md text-on-surface-variant">Hepatitis C (Anti-HCV)</span>
                        <span className="font-bold text-on-surface capitalize">{selectedDonation.hepatitis_c}</span>
                      </div>
                      <div className="flex justify-between pb-2 md:pb-0">
                        <span className="font-body-md text-on-surface-variant">Syphilis (RPR)</span>
                        <span className="font-bold text-on-surface capitalize">{selectedDonation.syphilis}</span>
                      </div>
                    </div>
                  </div>

                  {/* Hematology */}
                  <div className="bg-surface-container p-md rounded-lg border border-outline-variant/30">
                    <h3 className="font-headline-md text-[16px] text-on-surface border-b border-outline-variant/40 pb-sm mb-sm flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">analytics</span>
                      Hematology Screen
                    </h3>
                    <div className="flex justify-between items-center py-xs">
                      <div>
                        <span className="font-body-md text-on-surface-variant block">Hemoglobin Level</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">Standard threshold: &ge; 12.5 g/dL</span>
                      </div>
                      <span className="font-headline-md text-headline-md text-on-surface font-black">
                        {selectedDonation.hemoglobin} g/dL
                      </span>
                    </div>
                  </div>

                  {/* Tech Notes */}
                  {selectedDonation.technician_notes && (
                    <div className="p-md rounded-lg bg-surface border border-outline-variant/30">
                      <h4 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-2">
                        Technician Notes
                      </h4>
                      <p className="font-body-md text-body-md text-on-surface italic">
                        &quot;{selectedDonation.technician_notes}&quot;
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-on-surface-variant font-label-md p-lg">
              Select a donation from the list to view laboratory records.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
