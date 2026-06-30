"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../components/AuthContext";

export default function NewBloodRequest() {
  const router = useRouter();
  const { token } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    blood_type: "O+",
    component_type: "whole_blood",
    units_needed: 1,
    urgency: "normal",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/doctor/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        router.push("/doctor/requests");
      } else {
        alert("Failed to submit request.");
      }
    } catch (err) {
      console.error("Failed to submit blood request:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex flex-col bg-surface">
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Request Blood Units
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Submit a new requirement for blood components to the central blood bank.
        </p>
      </div>

      <div className="px-margin-desktop py-lg max-w-2xl w-full self-center">
        <form onSubmit={handleSubmit} className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm space-y-md">
          <div className="grid grid-cols-2 gap-md">
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-xs">Blood Group</label>
              <select
                className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary outline-none"
                value={formData.blood_type}
                onChange={(e) => setFormData({ ...formData, blood_type: e.target.value })}
              >
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-xs">Component Type</label>
              <select
                className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary outline-none"
                value={formData.component_type}
                onChange={(e) => setFormData({ ...formData, component_type: e.target.value })}
              >
                <option value="whole_blood">Whole Blood</option>
                <option value="red_cells">Packed Red Cells</option>
                <option value="platelets">Platelets</option>
                <option value="plasma">Plasma</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-xs">Units Needed</label>
            <input
              type="number"
              min="1"
              required
              className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary outline-none"
              value={formData.units_needed}
              onChange={(e) => setFormData({ ...formData, units_needed: parseInt(e.target.value) || 1 })}
            />
          </div>

          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-xs">Urgency Level</label>
            <div className="grid grid-cols-3 gap-sm">
              {["normal", "urgent", "emergency"].map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData({ ...formData, urgency: level })}
                  className={`py-3 rounded-lg border font-label-md text-label-md capitalize transition-all ${
                    formData.urgency === level 
                    ? "bg-primary text-on-primary border-primary" 
                    : "bg-surface text-on-surface-variant border-outline-variant hover:bg-surface-container"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-md border-t border-surface-container flex gap-sm">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-3 border border-outline-variant text-on-surface font-label-md rounded-lg hover:bg-surface-container transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all text-center flex items-center justify-center gap-xs disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">send</span>
              {isSubmitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
