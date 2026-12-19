import React, { useState } from 'react';
import { MessageSquare, Trash2, Phone, RefreshCw } from 'lucide-react';
import { getEnquiries, saveEnquiries } from '../../../utils/enquiriesStore';
import { STATIC_VEHICLES } from '../../../constants/vehiclesData';

const STATUSES = ['New', 'Contacted', 'Quoted', 'Confirmed', 'Closed'];

export default function EnquiryManagement() {
  const [enquiries, setEnquiries] = useState(getEnquiries);
  const [statusFilter, setStatusFilter] = useState('All');

  const persist = (next) => {
    setEnquiries(next);
    saveEnquiries(next);
  };

  const refresh = () => setEnquiries(getEnquiries());

  const updateField = (id, key, value) => {
    persist(enquiries.map((e) => (e.id === id ? { ...e, [key]: value } : e)));
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    persist(enquiries.filter((e) => e.id !== id));
  };

  const filtered =
    statusFilter === 'All'
      ? enquiries
      : enquiries.filter((e) => e.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#0755C9] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">Booking Enquiries &amp; Quotes</h2>
            <p className="text-xs text-slate-500">
              {enquiries.length} total enquiries • {enquiries.filter((e) => e.status === 'New').length} new (saved in browser local storage)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', ...STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                statusFilter === s
                  ? 'bg-[#0755C9] text-white'
                  : 'bg-slate-50 text-slate-600 border border-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
          <button
            type="button"
            onClick={refresh}
            title="Refresh"
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          No enquiries yet. Submit the <strong>Get a Rental Quote</strong> form on the homepage to test it live.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-3 py-3.5">Trip</th>
                  <th className="px-3 py-3.5">Assigned Vehicle</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-3 py-3.5">Follow-Up Note</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((enq) => (
                  <tr key={enq.id} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 space-y-1">
                      <div className="font-bold text-slate-900">{enq.customerName}</div>
                      <a
                        href={`tel:${enq.phone}`}
                        className="inline-flex items-center gap-1 text-[#0755C9] font-mono hover:underline"
                      >
                        <Phone className="w-3 h-3" />
                        {enq.phone}
                      </a>
                      {enq.email && <div className="text-[11px] text-slate-400">{enq.email}</div>}
                      <div className="text-[10px] text-slate-400 font-mono">{enq.id}</div>
                    </td>
                    <td className="px-3 py-3.5 space-y-0.5 text-slate-700">
                      <div className="font-bold">{enq.rentalType}</div>
                      <div>{enq.pickupLocation} → {enq.destination}</div>
                      <div className="text-[11px] text-slate-500">
                        {enq.pickupDate} to {enq.returnDate}
                      </div>
                      {enq.notes && <div className="text-[11px] text-slate-500 italic">{enq.notes}</div>}
                    </td>
                    <td className="px-3 py-3.5">
                      <select
                        value={enq.assignedVehicle || ''}
                        onChange={(e) => updateField(enq.id, 'assignedVehicle', e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                      >
                        <option value="">Unassigned</option>
                        {STATIC_VEHICLES.map((v) => (
                          <option key={v.slug} value={v.name}>{v.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3.5">
                      <select
                        value={enq.status}
                        onChange={(e) => updateField(enq.id, 'status', e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3.5">
                      <input
                        value={enq.followUpNote || ''}
                        onChange={(e) => updateField(enq.id, 'followUpNote', e.target.value)}
                        placeholder="Add follow-up note..."
                        className="w-44 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(enq.id)}
                        title="Delete"
                        className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
