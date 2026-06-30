"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../components/AuthContext";

interface InsightData {
  inventory_breakdown: Record<string, number>;
  active_inventory: number;
}

export default function LabManagerInsights() {
  const { token, loading: authLoading } = useAuth();
  const [data, setData] = useState<InsightData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchInsights() {
      try {
        const res = await fetch("/api/lab-manager/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const stats = await res.json();
          setData({
            inventory_breakdown: stats.inventory_breakdown,
            active_inventory: stats.active_inventory,
          });
        }
      } catch (err) {
        console.error("Failed to load insights:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchInsights();
  }, [token, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-lg">
        <div className="text-on-surface-variant font-label-md">Loading insights engine...</div>
      </div>
    );
  }

  // Safety margins thresholds
  // Safe: > 15 bags, Warning: 5-15, Critical: < 5
  const getSafetyStatus = (count: number) => {
    if (count >= 15) {
      return { label: "Stable Supply", color: "text-green-600 bg-green-50 border-green-200", icon: "check_circle" };
    } else if (count >= 5) {
      return { label: "Moderate Level", color: "text-amber-600 bg-amber-50 border-amber-200", icon: "warning" };
    } else {
      return { label: "Critical Stockout", color: "text-red-600 bg-red-50 border-red-200", icon: "error" };
    }
  };

  return (
    <div className="flex-grow flex flex-col bg-surface">
      {/* Header */}
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Regional Inventory Analytics & Insights
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Detailed assessment of safety margins, potential stockouts, and regional supply forecasts.
        </p>
      </div>

      {/* Grid Canvas */}
      <div className="px-margin-desktop py-lg space-y-lg max-w-5xl w-full self-center">
        {/* Top metrics summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            <span className="font-label-md text-label-sm text-on-surface-variant block mb-xs">STOCKOUT THRESHOLD</span>
            <span className="font-headline-lg text-headline-lg text-red-600 font-black">5 Units</span>
            <p className="font-body-md text-label-sm text-on-surface-variant mt-sm">
              Minimum backup level required per type to handle emergency operations.
            </p>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            <span className="font-label-md text-label-sm text-on-surface-variant block mb-xs">OPTIMAL STOCKING</span>
            <span className="font-headline-lg text-headline-lg text-green-600 font-black">15+ Units</span>
            <p className="font-body-md text-label-sm text-on-surface-variant mt-sm">
              Standard target inventory level to maintain continuous zonal stability.
            </p>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
            <span className="font-label-md text-label-sm text-on-surface-variant block mb-xs">TOTAL CURRENT VOLUME</span>
            <span className="font-headline-lg text-headline-lg text-on-surface font-black">
              {data ? data.active_inventory * 450 / 1000 : 0} Liters
            </span>
            <p className="font-body-md text-label-sm text-on-surface-variant mt-sm">
              Aggregated safe blood volume available in active storage.
            </p>
          </div>
        </div>

        {/* Safety Margin Table */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm">
          <h3 className="font-headline-md text-[18px] text-on-surface border-b border-surface-container pb-xs mb-md flex items-center gap-xs">
            <span className="material-symbols-outlined text-primary">shield</span>
            Blood Group Safety Margin Indicators
          </h3>

          <div className="space-y-sm">
            {data && Object.entries(data.inventory_breakdown).map(([bt, count]) => {
              const status = getSafetyStatus(count);
              return (
                <div key={bt} className="flex flex-col md:flex-row md:items-center justify-between p-sm border border-outline-variant/30 rounded-lg bg-surface/30">
                  <div className="flex items-center gap-md">
                    <span className="w-10 h-10 rounded bg-primary/10 text-primary font-bold flex items-center justify-center text-[18px]">
                      {bt}
                    </span>
                    <div>
                      <div className="font-bold text-on-surface">{count} Bags Available</div>
                      <div className="text-label-sm text-on-surface-variant">Estimated coverage: {Math.round(count * 1.5)} days</div>
                    </div>
                  </div>

                  <span className={`px-3 py-1 rounded border font-label-sm text-label-sm flex items-center gap-1.5 mt-sm md:mt-0 ${status.color}`}>
                    <span className="material-symbols-outlined text-[16px]">{status.icon}</span>
                    {status.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
