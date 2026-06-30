"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../components/AuthContext";

interface Donor {
  id: number;
  name: string;
  email: string;
  blood_type?: string | null;
  weight?: number | null;
  last_donation_date?: string | null;
  zone?: string | null;
}

export default function LabManagerDonors() {
  const { token, loading: authLoading } = useAuth();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  
  // Registration Form
  const [showRegForm, setShowRegForm] = useState(false);
  const [regData, setRegData] = useState({
    name: "",
    email: "",
    blood_type: "O+",
    weight: 70,
    zone: "Central Region",
  });
  
  // Donation Record Form
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [donationData, setDonationData] = useState({
    volume_ml: 450,
    location: "Central Lab",
    date: new Date().toISOString().split("T")[0],
  });

  const [message, setMessage] = useState("");

  const fetchDonors = async (query = "") => {
    try {
      const res = await fetch(`/api/lab-manager/donors?query=${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setDonors(await res.json());
      }
    } catch (err) {
      console.error("Failed fetching donors:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading || !token) return;
    fetchDonors();
  }, [token, authLoading]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDonors(searchQuery);
  };

  const handleRegisterDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/lab-manager/donors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(regData),
      });
      if (res.ok) {
        setMessage("Donor registered successfully!");
        setRegData({ name: "", email: "", blood_type: "O+", weight: 70, zone: "Central Region" });
        setShowRegForm(false);
        fetchDonors(searchQuery);
        setTimeout(() => setMessage(""), 3000);
      } else {
        const errData = await res.json();
        alert(`Error: ${errData.detail}`);
      }
    } catch (err) {
      console.error("Donor registration failed:", err);
    }
  };

  const handleRecordDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDonor) return;
    try {
      const res = await fetch("/api/lab-manager/donations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          donor_id: selectedDonor.id,
          volume_ml: donationData.volume_ml,
          location: donationData.location,
          date: donationData.date,
        }),
      });
      if (res.ok) {
        setMessage(`Donation registered successfully for ${selectedDonor.name}! Sent to Tech Queue.`);
        setSelectedDonor(null);
        fetchDonors(searchQuery);
        setTimeout(() => setMessage(""), 3000);
      } else {
        alert("Failed to record donation.");
      }
    } catch (err) {
      console.error("Donation recording failed:", err);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading donor profiles...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
              Donors & Blood Collections
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
              Search existing donors, record a fresh donation volume, or onboard a new blood donor.
            </p>
          </div>
          <div className="flex gap-sm">
            <button
              onClick={() => {
                setShowRegForm(!showRegForm);
                setSelectedDonor(null);
              }}
              className="px-5 py-3 rounded-lg border border-outline-variant font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors"
            >
              {showRegForm ? "Hide Form" : "Onboard New Donor"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="px-margin-desktop py-lg grid grid-cols-12 gap-gutter items-start">
        {/* Left Column: Search & List */}
        <div className="col-span-12 lg:col-span-7 space-y-md">
          {message && (
            <div className="p-md rounded-lg bg-green-50 border border-green-200 text-green-800 font-label-md text-label-md">
              {message}
            </div>
          )}

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex gap-sm bg-surface-container-lowest p-sm border border-outline-variant rounded-xl shadow-sm">
            <div className="relative flex-grow flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder="Search donor name or email..."
                className="w-full bg-surface border-none rounded-lg py-2 pl-10 pr-4 text-label-md font-label-md text-on-surface focus:ring-1 focus:ring-primary focus:outline-none transition-all placeholder:text-on-surface-variant/70"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all">
              Filter
            </button>
          </form>

          {/* Donors List */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <table className="w-full border-collapse text-left text-body-md">
              <thead>
                <tr className="bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant">
                  <th className="p-md">Name</th>
                  <th className="p-md">Blood Group</th>
                  <th className="p-md">Last Donation</th>
                  <th className="p-md">Zone</th>
                  <th className="p-md text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high">
                {donors.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-lg text-center text-on-surface-variant">
                      No matching donor records found.
                    </td>
                  </tr>
                ) : (
                  donors.map((donor) => (
                    <tr key={donor.id} className="hover:bg-surface-container/20">
                      <td className="p-md">
                        <div className="font-bold text-on-surface">{donor.name}</div>
                        <div className="text-label-sm text-on-surface-variant">{donor.email}</div>
                      </td>
                      <td className="p-md font-bold text-primary">{donor.blood_type || "O+"}</td>
                      <td className="p-md">{donor.last_donation_date || "Never"}</td>
                      <td className="p-md">{donor.zone}</td>
                      <td className="p-md text-right">
                        <button
                          onClick={() => {
                            setSelectedDonor(donor);
                            setShowRegForm(false);
                          }}
                          className="px-4 py-2 rounded bg-primary/10 text-primary hover:bg-primary hover:text-on-primary font-label-sm text-label-sm transition-colors active:scale-95"
                        >
                          Record Blood
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Interactive Forms */}
        <div className="col-span-12 lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          {showRegForm ? (
            <form onSubmit={handleRegisterDonor} className="space-y-md">
              <h3 className="font-headline-md text-headline-md text-on-surface border-b border-surface-container pb-xs mb-sm">
                Onboard New Donor
              </h3>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Jane Connor"
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={regData.name}
                  onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="jane@example.com"
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-sm">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Blood Group</label>
                  <select
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={regData.blood_type}
                    onChange={(e) => setRegData({ ...regData, blood_type: e.target.value })}
                  >
                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Weight (kg)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={regData.weight}
                    onChange={(e) => setRegData({ ...regData, weight: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Zone Region</label>
                <input
                  type="text"
                  required
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={regData.zone}
                  onChange={(e) => setRegData({ ...regData, zone: e.target.value })}
                />
              </div>

              <button type="submit" className="w-full py-3.5 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 transition-all text-center flex items-center justify-center gap-xs">
                <span className="material-symbols-outlined text-[20px]">person_add</span>
                Register Profile
              </button>
            </form>
          ) : selectedDonor ? (
            <form onSubmit={handleRecordDonation} className="space-y-md">
              <h3 className="font-headline-md text-headline-md text-on-surface border-b border-surface-container pb-xs mb-sm">
                Record Blood Donation
              </h3>
              
              <div className="bg-surface-container p-sm rounded-lg border border-outline-variant/30 text-on-surface mb-md">
                <div className="font-bold">{selectedDonor.name}</div>
                <div className="text-label-sm text-on-surface-variant">{selectedDonor.email}</div>
                <div className="text-label-sm text-primary font-bold mt-sm">Confirmed Group: {selectedDonor.blood_type || "O+"}</div>
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Volume Collected (ml)</label>
                <input
                  type="number"
                  required
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={donationData.volume_ml}
                  onChange={(e) => setDonationData({ ...donationData, volume_ml: parseInt(e.target.value) || 450 })}
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Donation Site</label>
                <input
                  type="text"
                  required
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={donationData.location}
                  onChange={(e) => setDonationData({ ...donationData, location: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-xs">Collection Date</label>
                <input
                  type="date"
                  required
                  className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                  value={donationData.date}
                  onChange={(e) => setDonationData({ ...donationData, date: e.target.value })}
                />
              </div>

              <div className="flex gap-sm pt-sm">
                <button
                  type="button"
                  onClick={() => setSelectedDonor(null)}
                  className="flex-1 py-3 border border-outline-variant text-on-surface font-label-md rounded-lg hover:bg-surface-container transition-colors"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-3 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 transition-all text-center flex items-center justify-center gap-xs">
                  <span className="material-symbols-outlined text-[20px]">science</span>
                  Submit Sample
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-xl text-on-surface-variant font-label-md">
              <span className="material-symbols-outlined text-[48px] text-surface-variant mb-sm">
                info
              </span>
              <p className="max-w-xs mx-auto">
                Onboard a new donor profile, or click &quot;Record Blood&quot; on an existing donor in the table to register a collection bag sample.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
