"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthContext";

interface InventoryItem {
  id: number;
  donation_id: number;
  blood_type: string;
  component_type: string;
  volume_ml: number;
  expiry_date: string;
  status: string;
  facility_name: string;
}

interface ExpiringItem extends InventoryItem {
  expires_in_hours: number;
  expires_in_label: string;
}

interface InventoryData {
  items: InventoryItem[];
  total_items: number;
  component_summary: Record<string, number>;
  blood_type_matrix: Record<string, Record<string, number>>;
  expiring_soon: ExpiringItem[];
}

const BLOOD_TYPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];
const COMPONENT_TYPES = ["whole_blood", "red_cells", "platelets", "plasma"];
const COMPONENT_LABELS: Record<string, string> = {
  whole_blood: "Whole Blood",
  red_cells: "Red Cells",
  platelets: "Platelets",
  plasma: "Plasma",
};
const COMPONENT_ICONS: Record<string, string> = {
  whole_blood: "water_drop",
  red_cells: "science",
  platelets: "bubble_chart",
  plasma: "coronavirus",
};

function getStatus(bt: string, ct: string, matrix: Record<string, Record<string, number>>): { label: string; color: string } {
  const count = matrix[bt]?.[ct] ?? 0;
  if (count === 0) return { label: "Out of Stock", color: "text-error" };
  if (count < 5) return { label: "Critical", color: "text-outline" };
  if (count < 15) return { label: "Low", color: "text-amber-600" };
  return { label: "Available", color: "text-primary" };
}

function getComponentStatus(count: number): { label: string; color: string } {
  if (count === 0) return { label: "Out of Stock", color: "text-error" };
  if (count < 5) return { label: "Critical", color: "text-outline" };
  if (count < 15) return { label: "Low Stock", color: "text-amber-600" };
  if (count < 30) return { label: "Adequate", color: "text-primary" };
  return { label: "Optimal", color: "text-primary" };
}

export default function LabTechInventory() {
  const { token, loading: authLoading } = useAuth();
  const [data, setData] = useState<InventoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expiryThreshold, setExpiryThreshold] = useState(0);

  useEffect(() => {
    if (authLoading || !token) return;
    (async () => {
      try {
        const res = await fetch("/api/lab-tech/inventory", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setData(await res.json());
      } catch (err) {
        console.error("Failed to fetch inventory:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [token, authLoading]);

  useEffect(() => {
    async function init() {
      await Promise.resolve();
      setExpiryThreshold(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }
    init();
  }, []);

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading inventory...</div>
      </div>
    );
  }

  const matrix = data?.blood_type_matrix ?? {};
  const filteredItems = (data?.items ?? []).filter(
    (item) => !search || item.id.toString().includes(search) || item.blood_type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-grow flex flex-col bg-surface w-full">
      {/* Header */}
      <div className="px-4 md:px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest flex flex-col md:flex-row justify-between items-start md:items-end gap-md">
        <div>
          <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">Product Inventory</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
            Real-time stock levels and expiration monitoring.
          </p>
        </div>
        <div className="flex gap-sm">
          <button className="bg-surface-container text-on-surface px-md py-sm rounded-lg font-label-md text-label-md hover:bg-surface-variant transition-colors flex items-center gap-xs border border-surface-variant">
            <span className="material-symbols-outlined text-[18px]">filter_list</span>
            Filter
          </button>
          <button className="bg-primary text-on-primary px-md py-sm rounded-lg font-label-md text-label-md hover:opacity-90 active:scale-95 transition-all flex items-center gap-xs shadow-sm">
            <span className="material-symbols-outlined text-[18px]">local_shipping</span>
            Dispatch Unit
          </button>
        </div>
      </div>

      <div className="px-4 md:px-margin-desktop py-lg space-y-xl max-w-7xl w-full mx-auto">
        {/* Bento Grid */}
        <div className="grid grid-cols-12 gap-gutter">
          {/* Stock by Component */}
          <div className="col-span-12 lg:col-span-8 bg-surface-container-lowest rounded-xl border border-surface-variant p-lg shadow-sm flex flex-col gap-md">
            <div className="flex justify-between items-center">
              <h3 className="font-headline-md text-headline-md text-on-surface">Stock by Component</h3>
              <span className="px-sm py-xs bg-surface-container text-on-surface-variant rounded-full font-label-sm text-label-sm flex items-center gap-xs">
                <span className="material-symbols-outlined text-[14px]">refresh</span>
                {data?.total_items ?? 0} total units
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
              {COMPONENT_TYPES.map((type) => {
                const count = data?.component_summary[type] ?? 0;
                const status = getComponentStatus(count);
                return (
                  <div key={type} className="bg-surface-container rounded-lg p-md border border-outline-variant/30 flex flex-col items-start gap-sm hover:shadow-md transition-shadow">
                    <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{COMPONENT_ICONS[type]}</span>
                    </div>
                    <div>
                      <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{COMPONENT_LABELS[type]}</p>
                      <p className="font-display-lg text-display-lg text-on-surface mt-xs">{count}</p>
                      <p className={`font-label-sm text-label-sm ${status.color} mt-xs`}>{status.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expiration Alerts */}
          <div className="col-span-12 lg:col-span-4 bg-primary rounded-xl p-lg shadow-sm flex flex-col gap-md text-on-primary relative overflow-hidden">
            <div className="absolute -right-10 -top-10 opacity-10 pointer-events-none">
              <span className="material-symbols-outlined text-[200px]" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
            </div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-sm mb-md">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>timer</span>
                <h3 className="font-headline-md text-headline-md">Critical Alerts</h3>
              </div>
              {data?.expiring_soon && data.expiring_soon.length > 0 ? (
                <>
                  <ul className="flex flex-col gap-sm flex-1">
                    {data.expiring_soon.slice(0, 4).map((item) => (
                      <li key={item.id} className="bg-surface-container-lowest/10 p-sm rounded-lg border border-surface-container-lowest/20 flex justify-between items-center backdrop-blur-sm">
                        <div>
                          <p className="font-label-md text-label-md">
                            {COMPONENT_LABELS[item.component_type] ?? item.component_type} ({item.blood_type})
                          </p>
                          <p className="font-label-sm text-label-sm opacity-80">Unit #{item.donation_id}</p>
                        </div>
                        <span className="font-label-md text-label-md px-sm py-xs bg-surface-container-lowest text-primary rounded-full whitespace-nowrap">
                          {item.expires_in_label}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <button className="mt-auto w-full py-sm px-md rounded-lg bg-surface-container-lowest text-primary font-label-md text-label-md hover:bg-surface-variant transition-colors">
                    View All Alerts
                  </button>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <p className="font-label-md text-label-md opacity-80">No items expiring within 48 hours</p>
                </div>
              )}
            </div>
          </div>

          {/* Type Availability Table */}
          <div className="col-span-12 bg-surface-container-lowest rounded-xl border border-surface-variant overflow-hidden shadow-sm">
            <div className="p-md border-b border-surface-variant bg-surface-container-low flex justify-between items-center">
              <h3 className="font-headline-md text-headline-md text-on-surface">Type Availability</h3>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
                <input
                  className="pl-xl pr-md py-sm rounded-lg border-b border-on-surface-variant focus:border-primary focus:border-b-2 bg-surface-container text-body-md font-body-md outline-none transition-all w-64"
                  placeholder="Search Unit ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-surface-variant text-on-surface-variant font-label-md text-label-md uppercase tracking-wider bg-surface-bright">
                    <th className="p-md font-medium">Blood Type</th>
                    {COMPONENT_TYPES.map((ct) => (
                      <th key={ct} className="p-md font-medium">{COMPONENT_LABELS[ct]}</th>
                    ))}
                    <th className="p-md font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="font-body-md text-body-md text-on-surface">
                  {BLOOD_TYPES.map((bt) => {
                    const hasAny = COMPONENT_TYPES.some((ct) => (matrix[bt]?.[ct] ?? 0) > 0);
                    return (
                      <tr key={bt} className={`border-b border-surface-variant hover:bg-surface-container-low transition-colors ${!hasAny ? "opacity-60" : ""}`}>
                        <td className="p-md">
                          <span className={`px-sm py-xs rounded-full font-label-md text-label-md ${hasAny ? "bg-on-tertiary-fixed-variant text-on-tertiary" : "bg-surface-variant text-on-surface-variant"}`}>
                            {bt}
                          </span>
                        </td>
                        {COMPONENT_TYPES.map((ct) => {
                          const count = matrix[bt]?.[ct] ?? 0;
                          return (
                            <td key={ct} className={`p-md ${count === 0 ? "text-on-surface-variant/50" : ""}`}>
                              {count > 0 ? `${count} Units` : "—"}
                            </td>
                          );
                        })}
                        <td className="p-md text-right">
                          <span className={`font-medium flex items-center justify-end gap-xs ${getStatus(bt, "whole_blood", matrix).color}`}>
                            {!hasAny && <span className="material-symbols-outlined text-[16px]">remove_circle</span>}
                            {getStatus(bt, "whole_blood", matrix).label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* All Items List */}
          <div className="col-span-12 bg-surface-container-lowest rounded-xl border border-surface-variant overflow-hidden shadow-sm">
            <div className="p-md border-b border-surface-variant bg-surface-bright">
              <h3 className="font-headline-md text-headline-md text-on-surface">All Inventory Items</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-surface-variant text-on-surface-variant font-label-md text-label-md uppercase tracking-wider bg-surface-bright">
                    <th className="p-md font-medium">Bag ID</th>
                    <th className="p-md font-medium">Blood Type</th>
                    <th className="p-md font-medium">Component</th>
                    <th className="p-md font-medium">Volume</th>
                    <th className="p-md font-medium">Location</th>
                    <th className="p-md font-medium">Expiry Date</th>
                  </tr>
                </thead>
                <tbody className="font-body-md text-body-md text-on-surface divide-y divide-surface-variant">
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-lg text-center text-on-surface-variant font-label-md">
                        {search ? "No items match your search." : "No available inventory items."}
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-surface-container-low transition-colors">
                        <td className="p-md font-medium">BAG-DN-{item.donation_id.toString().padStart(4, "0")}</td>
                        <td className="p-md">
                          <span className="px-sm py-xs rounded-full bg-on-tertiary-fixed-variant text-on-tertiary font-label-md text-label-md">
                            {item.blood_type}
                          </span>
                        </td>
                        <td className="p-md text-on-surface-variant">{COMPONENT_LABELS[item.component_type] ?? item.component_type}</td>
                        <td className="p-md">{item.volume_ml} ml</td>
                        <td className="p-md">{item.facility_name}</td>
                        <td className={`p-md ${new Date(item.expiry_date) < new Date(expiryThreshold) ? "text-error font-medium" : ""}`}>
                          {item.expiry_date}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="h-xl" />
      </div>
    </div>
  );
}
