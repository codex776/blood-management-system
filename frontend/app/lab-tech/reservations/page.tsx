"use client";

import { useEffect, useState } from "react";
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

interface InventoryItem {
  id: number;
  donation_id: number;
  blood_type: string;
  volume_ml: number;
  status: string;
  expiry_date: string;
}

export default function LabTechReservations() {
  const { token, loading: authLoading } = useAuth();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Fulfillment Flow
  const [selectedReq, setSelectedReq] = useState<BloodRequest | null>(null);
  const [matchingBags, setMatchingBags] = useState<InventoryItem[]>([]);
  const [bagsLoading, setBagsLoading] = useState(false);
  const [selectedBagIds, setSelectedBagIds] = useState<number[]>([]);
  const [message, setMessage] = useState("");

  // New Request Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newReq, setNewReq] = useState({
    facility_name: "",
    blood_type: "O+",
    component_type: "whole_blood",
    units_needed: 1,
    urgency: "normal"
  });

  const fetchRequests = async () => {
    try {
      const res = await fetch("/api/lab-tech/requests", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setRequests(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading || !token) return;
    fetchRequests();
  }, [token, authLoading]);

  useEffect(() => {
    if (!selectedReq) return;
    const reqBloodType = selectedReq.blood_type;
    
    async function fetchMatchingInventory() {
      setBagsLoading(true);
      setSelectedBagIds([]);
      try {
        const res = await fetch(`/api/lab-tech/inventory-by-type?blood_type=${encodeURIComponent(reqBloodType)}&status=available`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setMatchingBags(await res.json());
        }
      } catch (err) {
        console.error("Failed fetching inventory:", err);
      } finally {
        setBagsLoading(false);
      }
    }

    fetchMatchingInventory();
  }, [selectedReq, token]);

  const toggleBagSelection = (bagId: number) => {
    if (selectedBagIds.includes(bagId)) {
      setSelectedBagIds(selectedBagIds.filter(id => id !== bagId));
    } else {
      setSelectedBagIds([...selectedBagIds, bagId]);
    }
  };

  const handleFulfill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReq) return;
    if (selectedBagIds.length === 0) {
      alert("Please select at least one blood bag to reserve.");
      return;
    }

    try {
      const res = await fetch(`/api/lab-tech/requests/${selectedReq.id}/reserve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(selectedBagIds),
      });

      if (res.ok) {
        setMessage(`Successfully reserved ${selectedBagIds.length} blood bags for ${selectedReq.facility_name}!`);
        setSelectedReq(null);
        fetchRequests();
        setTimeout(() => setMessage(""), 3000);
      } else {
        alert("Failed to fulfill request. Ensure inventory is still available.");
      }
    } catch (err) {
      console.error("Failed to fulfill request:", err);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/lab-tech/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newReq)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchRequests();
        setMessage("Blood request created successfully!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        alert("Failed to create request");
      }
    } catch (err) {
      console.error("Error creating request", err);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading hospital demands...</div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-surface w-full">
      {/* Header */}
      <div className="px-4 md:px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest flex flex-col md:flex-row justify-between items-start md:items-end gap-md">
        <div>
          <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
            Blood Reservations & Fulfillment
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
            Allocate certified safe inventory bags to matching urgent hospital shortage requests.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-on-primary font-headline-md text-label-md font-bold py-sm px-md rounded-lg flex items-center gap-sm shadow-md hover:bg-opacity-90 transition-colors whitespace-nowrap mb-2"
        >
          <span className="material-symbols-outlined">add</span>
          New Reservation
        </button>
      </div>

      {/* Main Grid */}
      <div className="px-4 md:px-margin-desktop py-lg grid grid-cols-12 gap-gutter items-start w-full">
        {/* Left Column: Requests */}
        <div className="col-span-12 lg:col-span-7 space-y-md w-full">
          {message && (
            <div className="p-md rounded-lg bg-green-50 border border-green-200 text-green-800 font-label-md text-label-md">
              {message}
            </div>
          )}

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden w-full">
            <div className="overflow-x-auto w-full">
              <table className="w-full border-collapse text-left text-body-md min-w-[600px]">
                <thead>
                  <tr className="bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant">
                    <th className="p-md">Hospital</th>
                    <th className="p-md">Blood Type</th>
                    <th className="p-md">Urgency</th>
                    <th className="p-md">Needs</th>
                    <th className="p-md text-right">Actions</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-surface-container-high">
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-lg text-center text-on-surface-variant">
                      No active blood requests.
                    </td>
                  </tr>
                ) : (
                  requests.map((req) => (
                    <tr key={req.id} className="hover:bg-surface-container/20">
                      <td className="p-md">
                        <div className="font-bold text-on-surface">{req.facility_name}</div>
                        <div className="text-label-sm text-on-surface-variant">Requested: {req.created_at}</div>
                      </td>
                      <td className="p-md font-bold text-primary">{req.blood_type}</td>
                      <td className="p-md">
                        <span className={`px-2 py-0.5 rounded text-label-sm font-bold uppercase tracking-wider ${
                          req.urgency === "emergency" ? "bg-red-50 text-red-700 border border-red-200" : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}>
                          {req.urgency}
                        </span>
                      </td>
                      <td className="p-md font-medium">
                        {req.units_fulfilled} / {req.units_needed} units
                      </td>
                      <td className="p-md text-right">
                        {req.status === "pending" || req.status === "partially_fulfilled" ? (
                          <button
                            onClick={() => setSelectedReq(req)}
                            className="px-4 py-2 rounded bg-primary text-on-primary hover:opacity-90 font-label-sm text-label-sm shadow-sm transition-all active:scale-95"
                          >
                            Fulfill Request
                          </button>
                        ) : (
                          <span className="px-2.5 py-1 rounded bg-green-50 text-green-700 border border-green-200 font-label-sm text-label-sm inline-flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">check</span>
                            Fulfilled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        </div>

        {/* Right Column: Inventory Allocation */}
        <div className="col-span-12 lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          {selectedReq ? (
            <form onSubmit={handleFulfill} className="space-y-md">
              <h3 className="font-headline-md text-headline-md text-on-surface border-b border-surface-container pb-xs mb-sm">
                Allocate Stock
              </h3>

              <div className="bg-surface-container p-sm rounded-lg border border-outline-variant/30 text-on-surface">
                <div className="font-bold text-primary-container-dark">{selectedReq.facility_name}</div>
                <div className="text-label-sm text-on-surface-variant">
                  Target Group: <span className="font-bold text-primary">{selectedReq.blood_type}</span>
                </div>
                <div className="text-label-sm text-on-surface-variant">
                  Required Remaining: <span className="font-bold">{selectedReq.units_needed - selectedReq.units_fulfilled} units</span>
                </div>
              </div>

              <div className="bg-surface-container p-sm rounded-lg border border-outline-variant/30">
                <label className="block font-label-sm text-label-sm text-primary font-bold mb-1">Blood Bag Barcode Scanner</label>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary">barcode_scanner</span>
                  <input
                    className="w-full bg-transparent border-0 border-b border-outline px-0 py-1 font-headline-md text-headline-md text-on-surface focus:ring-0 focus:border-b-2 focus:border-primary transition-all outline-none placeholder:text-on-surface-variant/30"
                    placeholder="SCAN OR TYPE BAG SERIAL"
                    type="text"
                  />
                </div>
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-sm">
                  Select Matching Safe Inventory Bags
                </label>
                
                {bagsLoading ? (
                  <div className="text-center py-md text-on-surface-variant font-label-sm">
                    Searching database inventory...
                  </div>
                ) : matchingBags.length === 0 ? (
                  <div className="text-center py-md text-red-500 font-label-md border border-red-100 bg-red-50/20 rounded-lg">
                    No available matching bags in stock.
                  </div>
                ) : (
                  <div className="max-h-60 overflow-y-auto border border-outline-variant rounded-lg divide-y divide-outline-variant/30">
                    {matchingBags.map((bag) => (
                      <div
                        key={bag.id}
                        onClick={() => toggleBagSelection(bag.id)}
                        className={`flex items-center gap-md p-sm cursor-pointer transition-colors ${
                          selectedBagIds.includes(bag.id) ? "bg-primary/5" : "hover:bg-surface"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedBagIds.includes(bag.id)}
                          onChange={() => {}} // handled by click wrapper
                          className="w-4 h-4 text-primary focus:ring-primary rounded"
                        />
                        <div className="flex-grow font-body-md text-body-md text-on-surface">
                          <div className="font-bold">BAG-DN-{bag.donation_id.toString().padStart(4, "0")}</div>
                          <div className="text-label-sm text-on-surface-variant">Expires: {bag.expiry_date}</div>
                        </div>
                        <span className="font-bold text-primary text-label-sm">{bag.volume_ml} ml</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-sm pt-sm">
                <button
                  type="button"
                  onClick={() => setSelectedReq(null)}
                  className="flex-1 py-3 border border-outline-variant text-on-surface font-label-md rounded-lg hover:bg-surface-container transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReq(null)}
                  className="flex-1 py-3 border border-outline-variant text-on-surface-variant font-label-md rounded-lg hover:bg-surface-container transition-colors"
                >
                  Save as Draft
                </button>
                <button
                  type="submit"
                  disabled={selectedBagIds.length === 0}
                  className="flex-1 py-3 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all text-center flex items-center justify-center gap-xs disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[20px]">assignment_turned_in</span>
                  Fulfill & Dispatch
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-xl text-on-surface-variant font-label-md">
              <span className="material-symbols-outlined text-[48px] text-surface-variant mb-sm">
                assignment_turned_in
              </span>
              <p className="max-w-xs mx-auto">
                Select a pending hospital blood request in the table to allocate available inventory and process reservation orders.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* New Reservation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl w-[95%] max-w-[550px] border border-outline-variant overflow-hidden flex flex-col">
            <div className="px-lg py-md border-b border-outline-variant flex justify-between items-center bg-surface">
              <h3 className="font-headline-md text-headline-md text-on-surface">Create New Reservation</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateRequest} className="p-lg space-y-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface-variant mb-xs">Facility / Patient Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Central Hospital - Ward 4"
                  className="w-full bg-surface border border-outline-variant rounded p-3 focus:border-primary outline-none"
                  value={newReq.facility_name}
                  onChange={(e) => setNewReq({...newReq, facility_name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-xs">Blood Group</label>
                  <select 
                    className="w-full bg-surface border border-outline-variant rounded p-3 focus:border-primary outline-none"
                    value={newReq.blood_type}
                    onChange={(e) => setNewReq({...newReq, blood_type: e.target.value})}
                  >
                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-on-surface-variant mb-xs">Units Needed</label>
                  <input 
                    type="number" 
                    min="1" 
                    required
                    className="w-full bg-surface border border-outline-variant rounded p-3 focus:border-primary outline-none"
                    value={newReq.units_needed}
                    onChange={(e) => setNewReq({...newReq, units_needed: parseInt(e.target.value) || 1})}
                  />
                </div>
              </div>
              <div>
                <label className="block font-label-md text-label-md text-on-surface-variant mb-xs">Urgency</label>
                <div className="flex gap-sm">
                  {["normal", "urgent", "emergency"].map(lvl => (
                    <button 
                      key={lvl}
                      type="button"
                      onClick={() => setNewReq({...newReq, urgency: lvl})}
                      className={`flex-1 py-2 rounded border font-label-sm text-label-sm capitalize transition-all ${
                        newReq.urgency === lvl ? "bg-primary text-on-primary border-primary shadow-sm" : "bg-surface text-on-surface-variant border-outline-variant hover:bg-surface-container"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-md border-t border-outline-variant flex gap-sm">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 border border-outline-variant text-on-surface font-label-md rounded-lg hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-md hover:bg-opacity-90"
                >
                  Create Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
