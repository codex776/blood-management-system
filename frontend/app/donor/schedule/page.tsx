"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../../components/AuthContext";

interface BloodDrive {
  id: number;
  name: string;
  location: string;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
}

export default function DonorSchedule() {
  const { token, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const targetReqId = searchParams.get("request_id");
  const targetFacility = searchParams.get("facility");

  const [drives, setDrives] = useState<BloodDrive[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedDrive, setSelectedDrive] = useState<BloodDrive | null>(null);
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00 AM");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const timeSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM"];

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchDrives() {
      try {
        const res = await fetch("/api/donor/drives", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setDrives(data);
          
          if (targetFacility) {
            // Set location to hospital
            setDate(new Date().toISOString().split("T")[0]);
          } else if (data.length > 0) {
            setSelectedDrive(data[0]);
            setDate(data[0].date);
          }
        }
      } catch (err) {
        console.error("Failed to fetch blood drives:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDrives();
  }, [token, authLoading, targetFacility]);

  const handleDriveChange = (driveId: number) => {
    const drive = drives.find(d => d.id === driveId) || null;
    setSelectedDrive(drive);
    if (drive) {
      setDate(drive.date);
    }
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const bookingLocation = targetFacility ? targetFacility : (selectedDrive ? selectedDrive.location : "Central Lab");
    const bookingDriveId = targetFacility ? null : (selectedDrive ? selectedDrive.id : null);
    
    try {
      const res = await fetch("/api/donor/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          drive_id: bookingDriveId,
          location: bookingLocation,
          date: date,
          time_slot: timeSlot,
          request_id: targetReqId ? parseInt(targetReqId) : null
        })
      });

      if (res.ok) {
        setSuccessMsg(`Your appointment at ${bookingLocation} has been booked for ${date} at ${timeSlot}! Redirecting...`);
        setTimeout(() => {
          router.push("/donor");
        }, 3000);
      } else {
        alert("Failed to schedule appointment. Please try again.");
      }
    } catch (err) {
      console.error("Failed booking appointment:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading schedule options...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Schedule Your Donation
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Select an upcoming mobile blood drive or schedule a visit to our main center.
        </p>
      </div>

      {/* Booking Form Layout */}
      <div className="px-margin-desktop py-lg max-w-4xl w-full self-center flex-grow">
        {successMsg ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-lg text-center text-green-800 shadow-sm flex flex-col items-center">
            <span className="material-symbols-outlined text-[64px] text-green-600 mb-md animate-bounce">
              check_circle
            </span>
            <h3 className="font-headline-md text-headline-md font-bold mb-xs">Booking Confirmed!</h3>
            <p className="font-body-md text-body-md max-w-sm">{successMsg}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            {/* Form */}
            <form onSubmit={handleBook} className="md:col-span-7 space-y-md">
              <h3 className="font-headline-md text-headline-md text-on-surface border-b border-surface-container pb-xs mb-sm">
                {targetFacility ? `Responding to ${targetFacility}` : "Schedule Appointment"}
              </h3>
              
              {!targetFacility && (
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">
                    Choose Location / Event
                  </label>
                  <select
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={selectedDrive?.id || ""}
                    onChange={(e) => handleDriveChange(parseInt(e.target.value))}
                  >
                    <option value="">Central Lab (Main Clinic)</option>
                    {drives.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.location})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">
                  Preferred Date
                </label>
                <input
                  type="date"
                  required
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">
                  Preferred Time Slot
                </label>
                <div className="grid grid-cols-3 gap-sm">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`p-2 rounded border font-label-sm text-label-sm text-center transition-all ${
                        timeSlot === slot
                          ? "bg-primary border-primary text-on-primary font-bold shadow-sm"
                          : "bg-surface border-outline-variant text-on-surface hover:border-outline"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-md border-t border-surface-container mt-lg">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all medical-glow flex items-center justify-center gap-sm disabled:opacity-50"
                >
                  <span className="material-symbols-outlined">event_available</span>
                  {isSubmitting ? "Scheduling..." : "Schedule Donation"}
                </button>
              </div>
            </form>

            {/* Info Summary Panel */}
            <div className="md:col-span-5 bg-surface-container p-md rounded-lg border border-outline-variant/30 flex flex-col justify-between">
              <div>
                <h4 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-sm">
                  Booking Summary
                </h4>
                <div className="space-y-sm mt-md font-body-md text-body-md text-on-surface">
                  <div className="border-b border-outline-variant/30 pb-xs">
                    <span className="text-on-surface-variant block text-label-sm font-semibold mb-1">LOCATION</span>
                    <span className="font-bold">
                      {targetFacility ? targetFacility : (selectedDrive ? selectedDrive.location : "Central Lab")}
                    </span>
                  </div>
                  <div className="border-b border-outline-variant/30 pb-xs">
                    <span className="text-on-surface-variant block text-label-sm font-semibold mb-1">DATE</span>
                    <span className="font-bold">{date || "Select Date"}</span>
                  </div>
                  <div>
                    <span className="text-on-surface-variant block text-label-sm font-semibold mb-1">TIME SLOT</span>
                    <span className="font-bold">{timeSlot}</span>
                  </div>
                </div>
              </div>
              <div className="mt-md pt-md border-t border-outline-variant/40 text-on-surface-variant text-label-sm">
                <span className="material-symbols-outlined text-[16px] inline-block align-middle mr-1 text-primary">
                  verified
                </span>
                Please bring a government-issued photo ID and drink plenty of water prior to your scheduled donation time.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
