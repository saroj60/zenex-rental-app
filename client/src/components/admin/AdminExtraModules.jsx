import React, { useState } from 'react';
import {
  Layers,
  Building2,
  Percent,
  Tag,
  Star,
  Bell,
  BarChart3,
  Settings as SettingsIcon,
  Plus,
  Download,
  CheckCircle2,
  MapPin,
  Car,
  Trash2,
} from 'lucide-react';
import AdminCharts from './AdminCharts';
import WhatsAppIcon from '../common/WhatsAppIcon';
import { WHATSAPP_NUMBER } from '../../utils/whatsappBooking';

const INITIAL_COUPONS = [
  { code: 'WHEEL10', discount: '10% Off', minTotal: 'NPR 5,000', active: true },
  { code: 'FLAT2000', discount: 'NPR 2,000 Off', minTotal: 'NPR 12,000', active: true },
  { code: 'POKHARA15', discount: '15% Off Intercity', minTotal: 'NPR 10,000', active: false },
];

const HUB_PARTNERS = [
  { city: 'Kathmandu', hub: 'Thamel & Tribhuvan Airport Desk', fleet: 18, status: 'Active' },
  { city: 'Pokhara', hub: 'Lakeside & Pokhara Airport Hub', fleet: 10, status: 'Active' },
  { city: 'Chitwan (Bharatpur)', hub: 'Sauraha Safari & Bharatpur Hub', fleet: 5, status: 'Active' },
  { city: 'Biratnagar', hub: 'Biratnagar Airport & Koshi Hub', fleet: 4, status: 'Active' },
  { city: 'Janakpur', hub: 'Janaki Chowk & Airport Desk', fleet: 3, status: 'Active' },
  { city: 'Lumbini', hub: 'Bhairahawa & Peace Park Hub', fleet: 2, status: 'Active' },
];

const INTERCITY_TARIFFS = [
  { route: 'Kathmandu ↔ Pokhara', distance: '~200 km', fee: 'NPR 3,500' },
  { route: 'Kathmandu ↔ Chitwan (Bharatpur)', distance: '~165 km', fee: 'NPR 3,000' },
  { route: 'Kathmandu ↔ Lumbini', distance: '~285 km', fee: 'NPR 4,500' },
  { route: 'Pokhara ↔ Mustang (Jomsom)', distance: '~160 km', fee: 'NPR 6,000' },
  { route: 'Kathmandu ↔ Biratnagar', distance: '~390 km', fee: 'NPR 6,500' },
  { route: 'Kathmandu ↔ Janakpur', distance: '~225 km', fee: 'NPR 4,000' },
];

export default function AdminExtraModules({
  activeTab,
  vehicles = [],
  bookings = [],
  dashboardData,
  maintenanceLogs = [],
  onSelectVehiclesTab,
}) {
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [newCoupon, setNewCoupon] = useState({ code: '', discount: '', minTotal: 'NPR 5,000' });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('zenex_admin_settings');
      return saved
        ? JSON.parse(saved)
        : {
            businessName: 'Nepal On Wheel',
            whatsapp: '+977 9815769007',
            currency: 'NPR (Nepalese Rupee)',
            driverAllowance: 'NPR 1,500 / day',
          };
    } catch {
      return {
        businessName: 'Nepal On Wheel',
        whatsapp: '+977 9815769007',
        currency: 'NPR (Nepalese Rupee)',
        driverAllowance: 'NPR 1,500 / day',
      };
    }
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem('zenex_admin_settings', JSON.stringify(settings));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleAddCoupon = (e) => {
    e.preventDefault();
    if (!newCoupon.code.trim() || !newCoupon.discount.trim()) return;
    setCoupons((prev) => [
      { ...newCoupon, code: newCoupon.code.toUpperCase().trim(), active: true },
      ...prev,
    ]);
    setNewCoupon({ code: '', discount: '', minTotal: 'NPR 5,000' });
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Vehicle', 'Category', 'Registration', 'Self Drive (NPR)', 'With Driver (NPR)', 'Status'],
      ...vehicles.map((v) => [
        v.name,
        v.category,
        v.registrationNumber || '',
        v.pricing?.dailySelfDrive || 0,
        v.pricing?.dailyWithDriver || 0,
        v.status || 'available',
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nepal-on-wheel-fleet-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (activeTab === 'categories') {
    const grouped = vehicles.reduce((acc, v) => {
      const cat = v.category || 'Other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(v);
      return acc;
    }, {});

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Vehicle Categories ({Object.keys(grouped).length})</h2>
            <p className="text-xs text-slate-500">Live breakdown of fleet inventory by vehicle category</p>
          </div>
          {onSelectVehiclesTab && (
            <button
              type="button"
              onClick={onSelectVehiclesTab}
              className="px-3.5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-black cursor-pointer"
            >
              Manage Vehicles
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(grouped).map(([cat, list]) => {
            const avgRate = Math.round(
              list.reduce((sum, v) => sum + (v.pricing?.dailyWithDriver || 8000), 0) / list.length
            );
            return (
              <div key={cat} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#EA580C] flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">{cat}</h3>
                      <p className="text-[11px] text-slate-500">{list.length} vehicles in fleet</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#EA580C] font-mono">
                    Avg NPR {avgRate.toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                  {list.map((v) => (
                    <span key={v._id} className="px-2 py-0.5 rounded-lg bg-slate-50 text-[11px] font-semibold text-slate-700 border border-slate-200/70">
                      {v.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeTab === 'partners') {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-black text-slate-900">Nepal Rental Hubs &amp; Partners</h2>
          <p className="text-xs text-slate-500">Regional dispatch hubs supporting Self Drive, With Driver, and Intercity drops</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HUB_PARTNERS.map((p) => (
            <div key={p.city} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-black text-slate-900">
                  <MapPin className="w-4 h-4 text-[#EA580C]" />
                  {p.city}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {p.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">{p.hub}</p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1">
                  <Car className="w-3.5 h-3.5 text-slate-400" />
                  {p.fleet} Assigned Vehicles
                </span>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hub dispatch check for ${p.city}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-600 font-bold hover:underline"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  Dispatch
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'pricing') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Percent className="w-5 h-5 text-[#EA580C]" />
            <h2 className="text-base font-black text-slate-900">Intercity Route-Based Surcharges</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INTERCITY_TARIFFS.map((t) => (
              <div key={t.route} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <p className="text-xs font-black text-slate-900">{t.route}</p>
                  <p className="text-[11px] text-slate-500">{t.distance}</p>
                </div>
                <span className="text-xs font-black text-[#EA580C] font-mono">{t.fee}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft space-y-4">
          <h2 className="text-base font-black text-slate-900">Fleet Daily Tariff Rates (NPR)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-black">
                <tr>
                  <th className="py-2.5 px-3">Vehicle</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Self Drive / Day</th>
                  <th className="py-2.5 px-3">With Driver / Day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vehicles.map((v) => (
                  <tr key={v._id}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{v.name}</td>
                    <td className="py-2.5 px-3 text-slate-500">{v.category}</td>
                    <td className="py-2.5 px-3 font-mono font-bold">NPR {(v.pricing?.dailySelfDrive || 0).toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#EA580C]">NPR {(v.pricing?.dailyWithDriver || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'coupons') {
    return (
      <div className="space-y-5">
        <form onSubmit={handleAddCoupon} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Promo Code</label>
            <input
              type="text"
              placeholder="e.g. MUSTANG15"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon((p) => ({ ...p, code: e.target.value }))}
              className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#EA580C]"
            />
          </div>
          <div className="flex-1 w-full">
            <label className="text-[11px] font-black uppercase text-slate-500 block mb-1">Discount</label>
            <input
              type="text"
              placeholder="e.g. 15% Off"
              value={newCoupon.discount}
              onChange={(e) => setNewCoupon((p) => ({ ...p, discount: e.target.value }))}
              className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[#EA580C]"
            />
          </div>
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#EA580C] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0">
            <Plus className="w-4 h-4" />
            Add Coupon
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {coupons.map((c) => (
            <div key={c.code} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-soft flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#EA580C]" />
                  <span className="font-mono font-black text-sm text-slate-900">{c.code}</span>
                </div>
                <p className="text-xs font-bold text-emerald-600 mt-1">{c.discount}</p>
                <p className="text-[11px] text-slate-400">Min: {c.minTotal}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCoupons((prev) => prev.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x)))
                  }
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                    c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => setCoupons((prev) => prev.filter((x) => x.code !== c.code))}
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'reviews') {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-black text-slate-900">Fleet Ratings &amp; Customer Reviews</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((v) => (
            <div key={v._id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-soft space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-slate-900">{v.name}</span>
                <span className="inline-flex items-center gap-1 text-xs font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {v.rating || 4.8}
                </span>
              </div>
              <p className="text-xs text-slate-500">{v.reviewCount || 95} verified customer trips</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'notifications') {
    const items = dashboardData?.recentActivities || [];
    return (
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft space-y-3">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#EA580C]" />
          <h2 className="text-base font-black text-slate-900">System Alerts &amp; Activity Logs</h2>
        </div>
        {items.map((a) => (
          <div key={a.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black text-slate-900">{a.title}</p>
              <p className="text-xs text-slate-600 mt-0.5">{a.description}</p>
            </div>
            <span className="text-[10px] font-bold text-slate-400 shrink-0">{a.timestamp}</span>
          </div>
        ))}
        {maintenanceLogs.map((m, idx) => (
          <div key={m._id || idx} className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <b>Maintenance:</b> {m.description || m.title || 'Scheduled fleet inspection'}
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === 'reports') {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Analytics &amp; Financial Reports</h2>
            <p className="text-xs text-slate-500">
              {vehicles.length} vehicles • {bookings.length} recorded bookings
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Fleet CSV
          </button>
        </div>
        <AdminCharts
          monthlyRevenue={dashboardData?.monthlyRevenue || []}
          bookingTrends={dashboardData?.bookingTrends || []}
          vehicleCategories={dashboardData?.vehicleCategories || []}
          bookingStatusDistribution={dashboardData?.bookingStatusDistribution || []}
        />
      </div>
    );
  }

  // Settings tab
  return (
    <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-soft space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-[#EA580C]" />
          <h2 className="text-base font-black text-slate-900">Nepal On Wheel Platform Settings</h2>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" /> Saved
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
          <label className="font-bold text-slate-700 block mb-1">Brand Name</label>
          <input
            type="text"
            value={settings.businessName}
            onChange={(e) => setSettings((s) => ({ ...s, businessName: e.target.value }))}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 font-bold text-slate-900 outline-none focus:border-[#EA580C]"
          />
        </div>
        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
          <label className="font-bold text-slate-700 block mb-1">Official WhatsApp Number</label>
          <input
            type="text"
            value={settings.whatsapp}
            onChange={(e) => setSettings((s) => ({ ...s, whatsapp: e.target.value }))}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-900 outline-none focus:border-[#EA580C]"
          />
        </div>
        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
          <label className="font-bold text-slate-700 block mb-1">Currency</label>
          <input
            type="text"
            value={settings.currency}
            onChange={(e) => setSettings((s) => ({ ...s, currency: e.target.value }))}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 font-bold text-slate-900 outline-none focus:border-[#EA580C]"
          />
        </div>
        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
          <label className="font-bold text-slate-700 block mb-1">Standard Driver Allowance</label>
          <input
            type="text"
            value={settings.driverAllowance}
            onChange={(e) => setSettings((s) => ({ ...s, driverAllowance: e.target.value }))}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 font-bold text-slate-900 outline-none focus:border-[#EA580C]"
          />
        </div>
      </div>

      <button
        type="submit"
        className="px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-black cursor-pointer"
      >
        Save Settings
      </button>
    </form>
  );
}
