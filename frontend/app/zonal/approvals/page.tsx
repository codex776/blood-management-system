"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthContext';
import { useTranslations } from 'next-intl';

interface TransferRequest {
  id: number;
  source_facility: string;
  destination_facility: string;
  blood_type: string;
  units: number;
  status: string;
  created_at: string;
}

export default function ZonalApprovalsPage() {
  const t = useTranslations('zonal.approvals');
  const { token } = useAuth();
  const [requests, setRequests] = useState<TransferRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch(`/api/zonal/transfers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setRequests(data);
        }
      } catch (err) {
        console.error('Failed to load transfer requests', err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchRequests();
  }, [token]);

  const handleDecision = async (id: number, approve: boolean) => {
    try {
      const action = approve ? 'approve' : 'reject';
      const res = await fetch(`/api/zonal/transfers/${id}/${action}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setRequests(prev => prev.filter(r => r.id !== id));
      }
    } catch (err) {
      console.error('Decision error', err);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64">{t('loading')}</div>;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">{t('heading')}</h1>
      {requests.length === 0 ? (
        <p className="text-gray-600">{t('empty')}</p>
      ) : (
        <table className="min-w-full bg-white bg-opacity-60 backdrop-blur-sm rounded-lg overflow-hidden shadow">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-2">{t('level')}</th>
              <th className="px-4 py-2">{t('from')}</th>
              <th className="px-4 py-2">{t('to')}</th>
              <th className="px-4 py-2">{t('action')}</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(r => (
              <tr key={r.id} className="border-t">
                <td className="px-4 py-2">{r.blood_type} ({r.units})</td>
                <td className="px-4 py-2">{r.source_facility}</td>
                <td className="px-4 py-2">{r.destination_facility}</td>
                <td className="px-4 py-2 space-x-2">
                  <button
                    className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                    onClick={() => handleDecision(r.id, true)}
                  >
                    {t('approve')}
                  </button>
                  <button
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    onClick={() => handleDecision(r.id, false)}
                  >
                    {t('reject')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
