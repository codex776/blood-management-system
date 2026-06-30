"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function DonorRequests() {
  const { token, loading: authLoading } = useAuth();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    blood_type: "O+",
    component_type: "whole_blood",
    units_needed: 1,
    urgency: "normal",
    facility_name: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchRequests() {
      try {
        const res = await fetch("/api/donor/requests", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setRequests(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch matching blood requests:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchRequests();
  }, [token, authLoading]);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/donor/requests/new", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ blood_type: "O+", component_type: "whole_blood", units_needed: 1, urgency: "normal", facility_name: "" });
        const refresh = await fetch("/api/donor/requests", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (refresh.ok) setRequests(await refresh.json());
      }
    } catch (err) {
      console.error("Failed to create request:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading matched blood requests...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
              Active Regional Shortages
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
              Below are the real-time demands in nearby facilities that match your blood type. Respond to help fill the gap.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-sm inline-flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            New Request
          </button>
        </div>
      </div>

      {/* Eligibility Info Banner */}
      <div className="px-margin-desktop pt-lg">
        <div className="bg-gradient-to-r from-primary-fixed/20 to-primary-fixed/10 border border-primary/20 rounded-xl p-md shadow-sm flex items-start gap-md">
          <span className="material-symbols-outlined text-primary text-[28px] shrink-0">info</span>
          <div>
            <h4 className="font-headline-md text-[16px] text-on-surface mb-xs">Donor Eligibility & Request Guidelines</h4>
            <p className="font-body-md text-body-md text-on-surface-variant">
              You can request blood for yourself or a family member in need. All requests are reviewed by the zonal blood bank coordinator.
              Ensure you have the recipient&apos;s blood type and required component information ready. Emergency requests are prioritized.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid List */}
      <div className="px-margin-desktop py-lg max-w-5xl w-full self-center flex-grow space-y-md">
        {requests.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg text-center shadow-sm">
            <span className="material-symbols-outlined text-green-500 text-[48px] mb-sm">
              check_circle
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-xs">
              All Stocks Stable
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-sm mx-auto">
              There are no current critical shortages matching your blood type in your zone. Thank you for keeping watch!
            </p>
          </div>
        ) : (
          requests.map((req) => (
            <div
              key={req.id}
              className="bg-surface-container-lowest border border-red-200 rounded-xl p-md shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-md"
            >
              <div className="space-y-xs">
                <div className="flex items-center gap-sm">
                  <span className="px-2.5 py-0.5 rounded bg-error-container text-on-error-container text-label-sm font-bold uppercase tracking-wide border border-error/20">
                    {req.urgency}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Posted on {req.created_at}
                  </span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-black pt-xs">
                  {req.facility_name}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Requires <span className="font-bold text-primary">{req.units_needed} units</span> of type <span className="font-bold text-primary">{req.blood_type}</span> Whole Blood.
                </p>
                <div className="w-64 pt-xs">
                  <div className="flex justify-between text-label-sm font-label-sm text-on-surface-variant mb-1">
                    <span>Progress</span>
                    <span>{req.units_fulfilled} / {req.units_needed} units</span>
                  </div>
                  <div className="w-full bg-surface-container rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (req.units_fulfilled / req.units_needed) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              <Link
                href={`/donor/schedule?request_id=${req.id}&facility=${encodeURIComponent(req.facility_name)}`}
                className="px-6 py-3 rounded-lg bg-primary text-on-primary font-headline-md text-label-md medical-glow hover:opacity-90 active:scale-95 transition-all self-stretch md:self-auto text-center"
              >
                Schedule Donation Here
              </Link>
            </div>
          ))
        )}
      </div>

      {/* Urgent Needs Glassmorphism Card */}
      {requests.filter((r) => r.urgency === "critical" || r.urgency === "emergency").length > 0 && (
        <div className="px-margin-desktop pb-lg">
          <div className="relative overflow-hidden rounded-xl border border-red-300/40 bg-gradient-to-br from-red-50/80 via-red-50/40 to-transparent backdrop-blur-sm p-md shadow-sm">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-red-200/30 rounded-full blur-2xl"></div>
            <div className="relative flex items-start gap-md">
              <span className="material-symbols-outlined text-red-600 text-[32px] animate-pulse">emergency</span>
              <div>
                <h4 className="font-headline-md text-[16px] text-red-800 mb-xs">Critical Shortage Alert</h4>
                <p className="font-body-md text-body-md text-red-700/80">
                  There {requests.filter((r) => r.urgency === "critical" || r.urgency === "emergency").length === 1 ? "is" : "are"} currently{" "}
                  <strong>{requests.filter((r) => r.urgency === "critical" || r.urgency === "emergency").length} urgent request{requests.filter((r) => r.urgency === "critical" || r.urgency === "emergency").length > 1 ? "s" : ""}</strong>{" "}
                  that require immediate attention. Your donation can make a life-saving difference today.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Request Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant shadow-2xl w-full max-w-lg mx-4 p-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-md pb-sm border-b border-surface-container">
              <h3 className="font-headline-md text-headline-md text-on-surface">New Blood Request</h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateRequest} className="space-y-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Recipient Facility / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Central Hospital or Family Member Name"
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={formData.facility_name}
                  onChange={(e) => setFormData({ ...formData, facility_name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Blood Type</label>
                  <select
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.blood_type}
                    onChange={(e) => setFormData({ ...formData, blood_type: e.target.value })}
                  >
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Component</label>
                  <select
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.component_type}
                    onChange={(e) => setFormData({ ...formData, component_type: e.target.value })}
                  >
                    {["whole_blood", "red_cells", "platelets", "plasma", "cryoprecipitate"].map((c) => (
                      <option key={c} value={c}>{c.replace("_", " ")}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Units Needed</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.units_needed}
                    onChange={(e) => setFormData({ ...formData, units_needed: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Urgency</label>
                  <select
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.urgency}
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                  >
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                    <option value="critical">Critical</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-sm pt-sm border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-lg border border-outline-variant text-on-surface font-label-md text-label-md hover:bg-surface-container transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
