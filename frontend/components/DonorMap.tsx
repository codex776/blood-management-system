'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Donor {
  id: number;
  name: string;
  blood_type: string;
  zone: string;
  latitude: number;
  longitude: number;
  last_donation_date: string | null;
}

const BLOOD_COLORS: Record<string, string> = {
  'O+': '#dc2626',
  'O-': '#b91c1c',
  'A+': '#2563eb',
  'A-': '#1d4ed8',
  'B+': '#16a34a',
  'B-': '#15803d',
  'AB+': '#9333ea',
  'AB-': '#7c3aed',
};

export default function DonorMap({ donors }: { donors: Donor[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        center: [-6.8, 39.2],
        zoom: 10,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !donors.length) return;

    const bounds = L.latLngBounds([]);
    const markers: L.Marker[] = [];

    donors.forEach((donor) => {
      const color = BLOOD_COLORS[donor.blood_type] || '#6b7280';
      const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="
          width: 20px; height: 20px;
          background: ${color};
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        "></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      const marker = L.marker([donor.latitude, donor.longitude], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif; min-width: 180px;">
            <strong style="font-size: 14px;">${donor.name}</strong><br/>
            <span style="font-size: 12px; color: #666;">
              Type <strong>${donor.blood_type}</strong> &middot; ${donor.zone}
            </span><br/>
            <span style="font-size: 11px; color: #999;">
              Last donation: ${donor.last_donation_date || 'Never'}
            </span>
          </div>
        `);

      bounds.extend([donor.latitude, donor.longitude]);
      markers.push(marker);
    });

    if (markers.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40] });
    } else if (markers.length === 1) {
      map.setView([donors[0].latitude, donors[0].longitude], 12);
    }

    return () => {
      markers.forEach((m) => m.remove());
    };
  }, [donors]);

  return (
    <div
      ref={mapRef}
      style={{ width: '100%', height: '400px', borderRadius: '12px', overflow: 'hidden' }}
      className="border border-outline-variant"
    />
  );
}
