"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthContext";

export default function ZonalBroadcastPage() {
  const { token } = useAuth();
  const [bloodType, setBloodType] = useState("O+");
  const [message, setMessage] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [sendSms, setSendSms] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ sent: number; smsSent: number; smsResults?: unknown[] } | null>(null);
  const [error, setError] = useState("");

  const bloodTypes = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSending(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/zonal/broadcast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          blood_type: bloodType,
          message: message || `Urgent need for ${bloodType} blood donation in your area. Please schedule an appointment.`,
          send_sms: sendSms,
          phone_number: phoneNumber || undefined,
        }),
      });

      if (res.ok) {
        setResult(await res.json());
      } else {
        const err = await res.json();
        setError(err.detail || "Broadcast failed");
      }
    } catch {
      setError("Failed to connect to server");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex-grow flex flex-col bg-surface">
      <div className="px-margin-desktop py-lg pb-md border-b border-surface-container-highest bg-surface-container-lowest">
        <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
          Emergency Broadcast
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">
          Send emergency alerts to donors via in-app notifications and SMS.
        </p>
      </div>

      <div className="px-margin-desktop py-lg max-w-2xl w-full self-center">
        <form onSubmit={handleBroadcast} className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm space-y-md">
          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-xs" htmlFor="bloodType">
              Target Blood Type
            </label>
            <select
              id="bloodType"
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              className="w-full px-3 py-2.5 bg-surface border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface"
            >
              {bloodTypes.map((bt) => (
                <option key={bt} value={bt}>{bt}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-label-md text-label-md text-on-surface mb-xs" htmlFor="message">
              Alert Message
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Urgent need for ${bloodType} blood donation in your area. Please schedule an appointment.`}
              rows={4}
              className="w-full px-3 py-2.5 bg-surface border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50"
            />
          </div>

          <div className="flex items-center gap-sm">
            <input
              type="checkbox"
              id="sendSms"
              checked={sendSms}
              onChange={(e) => setSendSms(e.target.checked)}
              className="w-4 h-4 rounded border-outline-variant text-primary"
            />
            <label htmlFor="sendSms" className="font-label-md text-label-md text-on-surface cursor-pointer">
              Also send via SMS (requires Africa&apos;s Talking API key)
            </label>
          </div>

          {sendSms && (
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-xs" htmlFor="phoneNumber">
                Test Phone Number (for sandbox)
              </label>
              <input
                id="phoneNumber"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+255712345678"
                className="w-full px-3 py-2.5 bg-surface border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50"
              />
              <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">
                Set AT_API_KEY and AT_USERNAME env vars to enable real SMS delivery.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full py-3.5 bg-primary text-on-primary font-headline-md text-label-md rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-xs disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[20px]">emergency_share</span>
            {sending ? "Sending..." : "Dispatch Alert"}
          </button>
        </form>

        {error && (
          <div className="mt-md p-3 bg-error-container text-on-error-container rounded-lg border border-error font-label-md text-label-md">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-md p-4 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">Broadcast Result</h3>
            <div className="space-y-1 font-body-md text-body-md text-on-surface-variant">
              <p>In-app notifications sent to: <strong className="text-on-surface">{result.sent}</strong> donors</p>
              <p>SMS messages sent: <strong className="text-on-surface">{result.smsSent}</strong></p>
            </div>
            {result.smsResults && result.smsResults.length > 0 && (
              <div className="mt-sm pt-sm border-t border-surface-container">
                <p className="font-label-sm text-label-sm text-on-surface-variant mb-xs">SMS delivery details:</p>
                <pre className="text-label-sm text-on-surface-variant bg-surface rounded p-sm overflow-x-auto">
                  {JSON.stringify(result.smsResults, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        <div className="mt-lg p-4 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">SMS Integration Guide</h3>
          <div className="font-body-md text-body-md text-on-surface-variant space-y-2">
            <p>To enable real SMS delivery via Africa&apos;s Talking:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Sign up at <a href="https://africastalking.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">africastalking.com</a></li>
              <li>Get your API key from the dashboard</li>
              <li>Set these environment variables:
                <pre className="mt-1 p-2 bg-surface rounded text-label-sm">AT_API_KEY=your_key_here
AT_USERNAME=sandbox  # or your username
AT_SENDER_ID=BDMS    # optional</pre>
              </li>
              <li>Restart the backend server</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
