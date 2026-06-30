"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../components/AuthContext";

interface Donation {
  id: number;
  donor_id: number;
  donor_name: string;
  donor_blood_type: string;
  location: string;
  date: string;
  volume_ml: number;
  status: string;
}

interface DashboardStats {
  screened_units: number;
  unscreened_units: number;
  donations_today: number;
}

interface InventorySummary {
  whole_blood?: number;
  red_cells?: number;
  platelets?: number;
  plasma?: number;
  [key: string]: number | undefined;
}

const COMPONENT_LABELS: Record<string, string> = {
  whole_blood: "Whole Blood",
  red_cells: "Red Cells",
  platelets: "Platelets",
  plasma: "Plasma",
};

const COMPONENT_ICONS: Record<string, string> = {
  whole_blood: "water_drop",
  red_cells: "bloodtype",
  platelets: "scatter_plot",
  plasma: "science",
};

const COMPONENT_COLORS: Record<string, string> = {
  whole_blood: "text-primary",
  red_cells: "text-[#b91c1c]",
  platelets: "text-[#d97706]",
  plasma: "text-[#eab308]",
};

const COMPONENT_BORDER_COLORS: Record<string, string> = {
  whole_blood: "border-primary/20",
  red_cells: "border-[#b91c1c]/20",
  platelets: "border-[#d97706]/20",
  plasma: "border-[#eab308]/20",
};

const BLOOD_TYPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];

export default function LabTechDashboard() {
  const { token, loading: authLoading } = useAuth();

  // Queue
  const [queue, setQueue] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);

  // Stats & Inventory
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [inventory, setInventory] = useState<InventorySummary>({});

  // Test Form State
  const [hemoglobin, setHemoglobin] = useState(13.5);
  const [hiv, setHiv] = useState("negative");
  const [hepB, setHepB] = useState("negative");
  const [hepC, setHepC] = useState("negative");
  const [syphilis, setSyphilis] = useState("negative");
  const [bloodGroup, setBloodGroup] = useState("O");
  const [rhFactor, setRhFactor] = useState("pos");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  // New Collection Form State
  const [showNewCollection, setShowNewCollection] = useState(false);
  const [collectionForm, setCollectionForm] = useState({
    donor_name: "",
    phone_number: "",
    date: new Date().toISOString().split("T")[0],
    location: "",
    blood_group: "O",
    rh_factor: "pos",
    volume_ml: 450,
  });
  const [collectionSubmitting, setCollectionSubmitting] = useState(false);

  const fetchQueue = async () => {
    try {
      const res = await fetch("/api/lab-tech/queue", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setQueue(await res.json());
    } catch (err) {
      console.error("Failed fetching lab queue:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/lab-tech/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setStats(await res.json());
    } catch (err) {
      console.error("Failed fetching stats:", err);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/lab-tech/inventory-summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setInventory(await res.json());
    } catch (err) {
      console.error("Failed fetching inventory:", err);
    }
  };

  useEffect(() => {
    if (authLoading || !token) return;
    fetchQueue();
    fetchStats();
    fetchInventory();
  }, [token, authLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDonation) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/lab-tech/donations/${selectedDonation.id}/certify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          hemoglobin,
          hiv_status: hiv,
          hepatitis_b: hepB,
          hepatitis_c: hepC,
          syphilis,
          blood_group: bloodGroup,
          rh_factor: rhFactor,
          technician_notes: notes,
        }),
      });

      if (res.ok) {
        setMessage(`Successfully certified BAG-DN-${selectedDonation.id.toString().padStart(4, "0")}!`);
        setSelectedDonation(null);
        setHemoglobin(13.5);
        setHiv("negative");
        setHepB("negative");
        setHepC("negative");
        setSyphilis("negative");
        setBloodGroup("O");
        setRhFactor("pos");
        setNotes("");
        fetchQueue();
        fetchStats();
        fetchInventory();
        setTimeout(() => setMessage(""), 3500);
      } else {
        alert("Failed to certify results.");
      }
    } catch (err) {
      console.error("Screening certification failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    setCollectionSubmitting(true);
    try {
      const res = await fetch("/api/lab-tech/donations/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(collectionForm),
      });
      if (res.ok) {
        const data = await res.json();
        setMessage(data.message);
        setCollectionForm({
          donor_name: "",
          phone_number: "",
          date: new Date().toISOString().split("T")[0],
          location: "",
          blood_group: "O",
          rh_factor: "pos",
          volume_ml: 450,
        });
        setShowNewCollection(false);
        fetchQueue();
        fetchStats();
        setTimeout(() => setMessage(""), 3500);
      } else {
        const err = await res.json();
        alert(err.detail || "Failed to register collection");
      }
    } catch (err) {
      console.error("Failed to register collection:", err);
    } finally {
      setCollectionSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface w-full overflow-y-auto">
      {/* Header */}
      <div className="px-4 md:px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest flex flex-col md:flex-row justify-between items-start md:items-end gap-md">
        <div>
          <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
            Laboratory Dashboard
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
            Manage pathogen screening, register new collections, and monitor inventory levels.
          </p>
        </div>
        <button
          onClick={() => setShowNewCollection(true)}
          className="bg-primary text-on-primary font-headline-md text-label-md font-bold py-sm px-md rounded-lg flex items-center gap-sm shadow-md hover:bg-opacity-90 transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined">add</span>
          New Collection
        </button>
      </div>

      <div className="px-4 md:px-margin-desktop py-lg space-y-xl max-w-7xl w-full mx-auto">
        {message && (
          <div className="p-md rounded-lg bg-green-50 border border-green-200 text-green-800 font-label-md text-label-md flex items-center gap-2">
            <span className="material-symbols-outlined">check_circle</span>
            {message}
          </div>
        )}

        {/* Stats Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-md">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-24 h-24 bg-primary/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform" />
            <div className="flex justify-between items-start mb-sm">
              <h3 className="font-label-md text-label-md text-on-surface-variant">Total Screened Units</h3>
              <span className="material-symbols-outlined text-primary bg-primary/10 p-1.5 rounded-md">check_circle</span>
            </div>
            <p className="font-display-lg text-display-lg text-on-surface">{stats?.screened_units ?? 0}</p>
            <p className="font-label-sm text-label-sm text-tertiary mt-xs">Cleared for inventory</p>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-24 h-24 bg-error/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform" />
            <div className="flex justify-between items-start mb-sm">
              <h3 className="font-label-md text-label-md text-on-surface-variant">Total Unscreened Units</h3>
              <span className="material-symbols-outlined text-error bg-error/10 p-1.5 rounded-md">pending_actions</span>
            </div>
            <p className="font-display-lg text-display-lg text-on-surface">{stats?.unscreened_units ?? 0}</p>
            <p className="font-label-sm text-label-sm text-error mt-xs">Needs immediate attention</p>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute right-0 top-0 w-24 h-24 bg-tertiary/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform" />
            <div className="flex justify-between items-start mb-sm">
              <h3 className="font-label-md text-label-md text-on-surface-variant">Donations Today</h3>
              <span className="material-symbols-outlined text-tertiary bg-tertiary/10 p-1.5 rounded-md">volunteer_activism</span>
            </div>
            <p className="font-display-lg text-display-lg text-on-surface">{stats?.donations_today ?? 0}</p>
            <p className="font-label-sm text-label-sm text-tertiary mt-xs">Across active drives</p>
          </div>
        </section>

        {/* Inventory Levels */}
        <section>
          <div className="flex justify-between items-end mb-md border-b border-outline-variant pb-xs">
            <h2 className="font-headline-md text-headline-md text-on-surface">Inventory Levels</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-sm md:gap-md">
            {["whole_blood", "red_cells", "platelets", "plasma"].map((type) => (
              <div key={type} className="bg-surface-container-lowest border border-outline-variant rounded-lg p-sm flex items-center gap-sm">
                <div className={`w-12 h-12 rounded-full bg-surface-container flex items-center justify-center ${COMPONENT_COLORS[type]} ${COMPONENT_BORDER_COLORS[type]} border`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{COMPONENT_ICONS[type]}</span>
                </div>
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">{COMPONENT_LABELS[type]}</p>
                  <p className="font-headline-md text-headline-md text-on-surface">
                    {inventory[type] ?? 0} <span className="text-label-sm font-normal text-tertiary">units</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Split Layout: Queue + Panel */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-lg items-start">
          {/* Pending Lab Results Table */}
          <div className="xl:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm flex flex-col">
            <div className="p-md border-b border-outline-variant flex justify-between items-center bg-surface-bright">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">Pending Lab Results</h2>
                <p className="font-label-sm text-label-sm text-tertiary">Queue for pathogen screening</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="text-on-surface-variant hover:bg-surface-variant/30 p-2 rounded-full transition-colors" title="Filter">
                  <span className="material-symbols-outlined text-[20px]">filter_list</span>
                </button>
                <button className="text-on-surface-variant hover:bg-surface-variant/30 p-2 rounded-full transition-colors" title="Sort by oldest first">
                  <span className="material-symbols-outlined text-[20px]">sort</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto">
              <table className="w-full border-collapse text-left text-body-md">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface">
                    <th className="py-sm px-md font-label-sm text-label-sm text-on-surface-variant font-medium">Bag Serial</th>
                    <th className="py-sm px-md font-label-sm text-label-sm text-on-surface-variant font-medium">Donor</th>
                    <th className="py-sm px-md font-label-sm text-label-sm text-on-surface-variant font-medium">Blood Type</th>
                    <th className="py-sm px-md font-label-sm text-label-sm text-on-surface-variant font-medium">Collection Date</th>
                    <th className="py-sm px-md font-label-sm text-label-sm text-on-surface-variant font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50">
                  {queue.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-lg text-center text-on-surface-variant font-label-md">
                        No pending collection bags in screening queue.
                      </td>
                    </tr>
                  ) : (
                    queue.map((don) => (
                      <tr key={don.id} className={`hover:bg-surface-variant/20 transition-colors ${selectedDonation?.id === don.id ? "bg-primary/5" : ""}`}>
                        <td className="py-sm px-md font-body-md text-body-md font-medium">
                          BAG-DN-{don.id.toString().padStart(4, "0")}
                        </td>
                        <td className="py-sm px-md">
                          <div className="font-semibold text-on-surface">{don.donor_name}</div>
                          <div className="text-label-sm text-on-surface-variant">{don.location}</div>
                        </td>
                        <td className="py-sm px-md">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-surface-variant text-on-surface-variant">
                            {don.donor_blood_type}
                          </span>
                        </td>
                        <td className="py-sm px-md text-tertiary">{don.date}</td>
                        <td className="py-sm px-md text-right">
                          <button
                            onClick={() => setSelectedDonation(don)}
                            className="bg-primary text-on-primary font-label-sm text-label-sm px-4 py-1.5 rounded hover:bg-opacity-90 transition-colors"
                          >
                            Enter Results
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Panel: Test Form or New Collection */}
          <div className="xl:col-span-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm h-full relative overflow-hidden">
            <div className="absolute -top-10 -right-10 opacity-5 pointer-events-none">
              <span className="material-symbols-outlined text-[150px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                {selectedDonation ? "biotech" : "assignment"}
              </span>
            </div>

            {selectedDonation ? (
              <form onSubmit={handleSubmit} className="space-y-md relative z-10">
                <div className="flex justify-between items-start border-b border-surface-container pb-xs mb-sm">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-on-surface">Test Panel Form</h3>
                    <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                      BAG-DN-{selectedDonation.id.toString().padStart(4, "0")}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-primary/10 text-primary font-bold text-label-sm">
                    Type {selectedDonation.donor_blood_type}
                  </span>
                </div>

                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Hemoglobin Level (g/dL)</label>
                  <input
                    type="number" step="0.1" required
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    value={hemoglobin}
                    onChange={(e) => setHemoglobin(parseFloat(e.target.value) || 0)}
                  />
                  <span className="text-[12px] text-on-surface-variant/80 mt-1 block">Safety threshold is ≥ 12.5 g/dL</span>
                </div>

                <div className="space-y-sm bg-surface-container p-md rounded-lg border border-outline-variant/30">
                  <h4 className="font-label-md text-label-sm text-on-surface-variant uppercase tracking-wider mb-2">
                    Infectious Diseases Panel
                  </h4>
                  {[
                    { label: "HIV 1/2 Antibodies", value: hiv, set: setHiv },
                    { label: "Hepatitis B (HBsAg)", value: hepB, set: setHepB },
                    { label: "Hepatitis C (Anti-HCV)", value: hepC, set: setHepC },
                    { label: "Syphilis (RPR)", value: syphilis, set: setSyphilis },
                  ].map(({ label, value, set }) => (
                    <div key={label} className="flex justify-between items-center">
                      <span className="font-body-md text-on-surface">{label}</span>
                      <select
                        className="bg-surface border border-outline-variant text-on-surface rounded p-1.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-label-sm"
                        value={value} onChange={(e) => set(e.target.value)}
                      >
                        <option value="negative">Negative</option>
                        <option value="positive">Positive</option>
                      </select>
                    </div>
                  ))}
                </div>

                <div className="space-y-sm bg-surface-container p-md rounded-lg border border-outline-variant/30">
                  <h4 className="font-label-md text-label-sm text-on-surface-variant uppercase tracking-wider mb-2">
                    Blood Grouping & Rh Typing
                  </h4>
                  <div className="grid grid-cols-2 gap-sm">
                    <div>
                      <label className="block font-label-sm text-label-sm text-on-surface mb-xs">ABO Group</label>
                      <select
                        className="w-full bg-surface border border-outline-variant text-on-surface rounded p-1.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-label-sm"
                        value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}
                      >
                        {["O", "A", "B", "AB"].map((g) => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block font-label-sm text-label-sm text-on-surface mb-xs">Rh Factor</label>
                      <select
                        className="w-full bg-surface border border-outline-variant text-on-surface rounded p-1.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-label-sm"
                        value={rhFactor} onChange={(e) => setRhFactor(e.target.value)}
                      >
                        <option value="pos">Positive (+)</option>
                        <option value="neg">Negative (-)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-xs">Technician Laboratory Notes</label>
                  <textarea
                    className="w-full bg-surface border border-outline-variant text-on-surface rounded p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none h-20 resize-none font-body-md"
                    placeholder="Record any clinical observations..."
                    value={notes} onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="flex gap-sm pt-sm border-t border-surface-container mt-md">
                  <button type="button" onClick={() => setSelectedDonation(null)}
                    className="flex-1 py-3 border border-outline-variant text-on-surface font-label-md rounded-lg hover:bg-surface-container transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={isSubmitting}
                    className="flex-1 py-3 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all text-center flex items-center justify-center gap-xs disabled:opacity-50">
                    <span className="material-symbols-outlined text-[20px]">verified</span>
                    {isSubmitting ? "Certifying..." : "Verify & Certify"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-xl text-on-surface-variant font-label-md relative z-10">
                <span className="material-symbols-outlined text-[48px] text-surface-variant mb-sm">science</span>
                <p className="max-w-xs mx-auto">
                  Select a pending bag in the table to record test results, or use{" "}
                  <button onClick={() => setShowNewCollection(true)} className="text-primary hover:underline font-bold">
                    New Collection
                  </button>{" "}
                  to register incoming blood.
                </p>
              </div>
            )}
          </div>
        </section>

        <div className="h-xl" />
      </div>

      {/* New Collection Modal */}
      {showNewCollection && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl w-[95%] max-w-[500px] border border-outline-variant overflow-hidden">
            <div className="px-lg py-md border-b border-outline-variant flex justify-between items-center bg-surface">
              <h3 className="font-headline-md text-headline-md text-on-surface">New Collection</h3>
              <button onClick={() => setShowNewCollection(false)} className="text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleRegisterCollection} className="p-lg space-y-md">
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Donor Name</label>
                <input
                  type="text" required
                  placeholder="Full Legal Name"
                  className="w-full bg-transparent border-0 border-b border-outline px-0 py-2 font-body-md text-body-md text-on-surface focus:ring-0 focus:border-b-2 focus:border-primary outline-none placeholder:text-tertiary/50"
                  value={collectionForm.donor_name}
                  onChange={(e) => setCollectionForm({ ...collectionForm, donor_name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-sm">
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Date</label>
                  <input
                    type="date" required
                    className="w-full bg-transparent border-0 border-b border-outline px-0 py-2 font-body-md text-body-md text-on-surface focus:ring-0 focus:border-b-2 focus:border-primary outline-none"
                    value={collectionForm.date}
                    onChange={(e) => setCollectionForm({ ...collectionForm, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="(555) 000-0000"
                    className="w-full bg-transparent border-0 border-b border-outline px-0 py-2 font-body-md text-body-md text-on-surface focus:ring-0 focus:border-b-2 focus:border-primary outline-none placeholder:text-tertiary/50"
                    value={collectionForm.phone_number}
                    onChange={(e) => setCollectionForm({ ...collectionForm, phone_number: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Location / Drive ID</label>
                <input
                  type="text" required
                  placeholder="e.g., Downtown Community Center"
                  className="w-full bg-transparent border-0 border-b border-outline px-0 py-2 font-body-md text-body-md text-on-surface focus:ring-0 focus:border-b-2 focus:border-primary outline-none placeholder:text-tertiary/50"
                  value={collectionForm.location}
                  onChange={(e) => setCollectionForm({ ...collectionForm, location: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-sm">
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Blood Group</label>
                  <select
                    className="w-full bg-transparent border-0 border-b border-outline px-0 py-2 font-body-md text-body-md text-on-surface focus:ring-0 focus:border-b-2 focus:border-primary outline-none"
                    value={collectionForm.blood_group}
                    onChange={(e) => setCollectionForm({ ...collectionForm, blood_group: e.target.value })}
                  >
                    {BLOOD_TYPES.map((t) => (
                      <option key={t} value={t.replace("+", "").replace("-", "")}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Rhesus (Rh)</label>
                  <select
                    className="w-full bg-transparent border-0 border-b border-outline px-0 py-2 font-body-md text-body-md text-on-surface focus:ring-0 focus:border-b-2 focus:border-primary outline-none"
                    value={collectionForm.rh_factor}
                    onChange={(e) => setCollectionForm({ ...collectionForm, rh_factor: e.target.value })}
                  >
                    <option value="pos">Positive (+)</option>
                    <option value="neg">Negative (-)</option>
                  </select>
                </div>
              </div>
              <div className="pt-md border-t border-outline-variant flex gap-sm">
                <button type="button" onClick={() => setShowNewCollection(false)}
                  className="flex-1 py-3 border border-outline-variant text-on-surface font-label-md rounded-lg hover:bg-surface-container transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={collectionSubmitting}
                  className="flex-1 py-3 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-md hover:bg-opacity-90 transition-colors flex items-center justify-center gap-xs disabled:opacity-50">
                  <span className="material-symbols-outlined">save</span>
                  {collectionSubmitting ? "Registering..." : "Register Unit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
