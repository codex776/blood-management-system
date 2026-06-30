"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthContext";
import Link from "next/link";

interface BloodDrive {
  id: number;
  name: string;
  location: string;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
}

const STATUS_FILTERS = ["all", "active", "scheduled", "completed"];

export default function LabTechBloodDrives() {
  const { token, loading: authLoading } = useAuth();
  const [drives, setDrives] = useState<BloodDrive[]>([]);
  const [filteredDrives, setFilteredDrives] = useState<BloodDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "", location: "", date: "", start_time: "", end_time: "", status: "active",
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchDrives = async () => {
    try {
      const url = statusFilter === "all"
        ? "/api/lab-tech/drives"
        : `/api/lab-tech/drives?status=${statusFilter}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setDrives(data);
        setFilteredDrives(data);
      }
    } catch (err) {
      console.error("Failed to fetch drives:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading || !token) return;
    async function init() {
      await Promise.resolve();
      fetchDrives();
    }
    init();
  }, [token, authLoading, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/lab-tech/drives", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ name: "", location: "", date: "", start_time: "", end_time: "", status: "active" });
        fetchDrives();
      }
    } catch (err) {
      console.error("Failed to create drive:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading blood drives...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface w-full">
      {/* Header */}
      <div className="px-4 md:px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest flex flex-col md:flex-row justify-between items-start md:items-end gap-md">
        <div>
          <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">Blood Drives Management</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
            Manage logistics, monitor collection targets, and schedule new donation events.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 bg-surface-container text-on-surface font-label-md text-label-md py-2.5 px-4 rounded-lg hover:bg-surface-container-high transition-colors border border-outline-variant/30"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Export
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 bg-primary text-on-primary font-label-md text-label-md py-2.5 px-5 rounded-lg shadow-[0_0_12px_rgba(220,38,38,0.4)] hover:opacity-90 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            Create New Drive
          </button>
        </div>
      </div>

      <div className="px-4 md:px-margin-desktop py-lg space-y-xl max-w-7xl w-full mx-auto">
        {/* Filters */}
        <section className="bg-surface-container-lowest/80 backdrop-blur-md border border-outline-variant/20 rounded-xl p-4 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-sm">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="flex gap-1 bg-surface-container rounded-lg p-1">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-4 py-1.5 rounded-md font-label-sm text-label-sm capitalize transition-all ${
                    statusFilter === s
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-label-sm font-label-sm text-on-surface-variant">
            <span>{filteredDrives.length} drive{filteredDrives.length !== 1 ? "s" : ""}</span>
          </div>
        </section>

        {/* Drive Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
          {filteredDrives.length === 0 ? (
            <div className="col-span-3 bg-surface-container-lowest border border-outline-variant rounded-xl p-lg text-center text-on-surface-variant">
              No blood drives found for this filter.
            </div>
          ) : (
            filteredDrives.map((drive) => {
              const isActive = drive.status === "active";
              const isScheduled = drive.status === "scheduled";
              const isCompleted = drive.status === "completed";
              return (
                <article
                  key={drive.id}
                  className={`col-span-1 lg:col-span-${isActive ? "2" : "1"} bg-surface-container-lowest border border-outline-variant/30 rounded-xl overflow-hidden hover:shadow-md transition-shadow duration-300 relative`}
                >
                  <div className={`absolute top-0 left-0 w-1 h-full ${isActive ? "bg-primary" : isScheduled ? "bg-tertiary" : "bg-outline"}`}></div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm flex items-center gap-1 border ${isActive ? "bg-primary/10 text-primary border-primary/20" : isScheduled ? "bg-tertiary/10 text-tertiary border-tertiary/20" : "bg-surface-variant text-on-surface-variant border-outline-variant/50"}`}>
                            {isActive && <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>}
                            <span className="material-symbols-outlined text-[14px]">{isCompleted ? "check_circle" : isScheduled ? "schedule" : "play_circle"}</span>
                            {drive.status.charAt(0).toUpperCase() + drive.status.slice(1)}
                          </span>
                        </div>
                        <h3 className="font-headline-md text-headline-md text-on-surface">{drive.name}</h3>
                        <p className="font-body-md text-body-md text-on-surface-variant flex items-center gap-1 mt-1">
                          <span className="material-symbols-outlined text-[16px]">location_on</span>
                          {drive.location}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-tertiary/10 flex items-center justify-center text-tertiary">
                            <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                          </div>
                          <div>
                            <p className="font-label-sm text-label-sm text-on-surface-variant">Date</p>
                            <p className="font-label-md text-label-md text-on-surface">{drive.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-tertiary/10 flex items-center justify-center text-tertiary">
                            <span className="material-symbols-outlined text-[18px]">schedule</span>
                          </div>
                          <div>
                            <p className="font-label-sm text-label-sm text-on-surface-variant">Time</p>
                            <p className="font-label-md text-label-md text-on-surface">{drive.start_time} - {drive.end_time}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {isActive && (
                      <div className="mt-4">
                        <Link
                          href="/lab-tech"
                          className="w-full flex items-center justify-center gap-2 bg-primary/10 text-primary font-label-sm text-label-sm py-2 rounded-lg hover:bg-primary/20 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">biotech</span>
                          Process Collection Bags
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Create New Drive Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl w-[95%] max-w-[500px] border border-outline-variant overflow-hidden">
            <div className="px-lg py-md border-b border-outline-variant flex justify-between items-center bg-surface">
              <h3 className="font-headline-md text-headline-md text-on-surface">Create New Drive</h3>
              <button onClick={() => setShowModal(false)} className="text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-lg space-y-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Drive Name</label>
                <input type="text" required placeholder="e.g. Metropolitan City Hall Plaza"
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Location</label>
                <input type="text" required placeholder="e.g. 100 Civic Center Way"
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Date</label>
                  <input type="date" required
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Status</label>
                  <select
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Start Time</label>
                  <input type="time" required
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.start_time} onChange={(e) => setFormData({ ...formData, start_time: e.target.value })} />
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">End Time</label>
                  <input type="time" required
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={formData.end_time} onChange={(e) => setFormData({ ...formData, end_time: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-sm pt-sm border-t border-surface-container">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 py-3 border border-outline-variant text-on-surface font-label-md rounded-lg hover:bg-surface-container transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-3 bg-primary text-on-primary font-label-md rounded-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50">
                  {submitting ? "Creating..." : "Create Drive"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
