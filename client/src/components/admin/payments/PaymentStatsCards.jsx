import React, { useState } from 'react';
import {
  CreditCard,
  Clock,
  RotateCcw,
  Calendar,
  AlertCircle,
  TrendingUp,
  Edit3,
  Check,
  X,
} from 'lucide-react';

const PaymentStatsCards = ({ stats, activeFilter, onSelectStatus, onUpdateStat }) => {
  const [editingKey, setEditingKey] = useState(null);
  const [editValue, setEditValue] = useState('');

  const cards = [
    {
      id: 'total_revenue',
      statKey: 'totalRevenue',
      title: 'Total Revenue (Net)',
      prefix: 'NPR',
      value: stats?.totalRevenue || 0,
      subtext: 'Gross collected minus refunds',
      icon: TrendingUp,
      color: 'blue',
      badgeBg: 'bg-blue-50 text-[#0755C9] border-blue-200',
      activeRing: 'ring-2 ring-[#0755C9] bg-blue-50/40',
      iconBg: 'bg-blue-600 text-white',
    },
    {
      id: 'paid',
      statKey: 'totalCollected',
      title: 'Total Collected',
      prefix: 'NPR',
      value: stats?.totalCollected || 0,
      subtext: 'All settled transactions',
      icon: CreditCard,
      color: 'emerald',
      badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      activeRing: 'ring-2 ring-emerald-500 bg-emerald-50/40',
      iconBg: 'bg-emerald-600 text-white',
    },
    {
      id: 'pending',
      statKey: 'pendingPayments',
      title: 'Pending Payments',
      prefix: 'NPR',
      value: stats?.pendingPayments || 0,
      subtext: 'Vouchers & clearance pending',
      icon: Clock,
      color: 'amber',
      badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
      activeRing: 'ring-2 ring-amber-500 bg-amber-50/40',
      iconBg: 'bg-amber-500 text-white',
    },
    {
      id: 'refunds',
      statKey: 'refunds',
      title: 'Total Refunds',
      prefix: 'NPR',
      value: stats?.refunds || 0,
      subtext: 'Settled customer refunds',
      icon: RotateCcw,
      color: 'purple',
      badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
      activeRing: 'ring-2 ring-purple-500 bg-purple-50/40',
      iconBg: 'bg-purple-600 text-white',
    },
    {
      id: 'today',
      statKey: 'todayCollection',
      title: "Today's Collection",
      prefix: 'NPR',
      value: stats?.todayCollection || 0,
      subtext: 'Received since midnight',
      icon: Calendar,
      color: 'cyan',
      badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      activeRing: 'ring-2 ring-cyan-500 bg-cyan-50/40',
      iconBg: 'bg-cyan-600 text-white',
    },
    {
      id: 'outstanding',
      statKey: 'outstandingAmount',
      title: 'Outstanding Balance',
      prefix: 'NPR',
      value: stats?.outstandingAmount || 0,
      subtext: 'Remaining booking dues',
      icon: AlertCircle,
      color: 'rose',
      badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
      activeRing: 'ring-2 ring-rose-500 bg-rose-50/40',
      iconBg: 'bg-rose-600 text-white',
    },
  ];

  const startEdit = (e, card) => {
    e.stopPropagation();
    setEditingKey(card.statKey);
    setEditValue(String(card.value ?? 0));
  };

  const saveEdit = (e, statKey) => {
    e.stopPropagation();
    if (onUpdateStat) onUpdateStat(statKey, editValue);
    setEditingKey(null);
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.id;
        const isEditing = editingKey === card.statKey;

        return (
          <div
            key={card.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelectStatus && onSelectStatus(card.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isEditing && onSelectStatus) onSelectStatus(card.id);
            }}
            className={`text-left p-4 rounded-2xl bg-white border border-slate-100 shadow-soft transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer ${
              isActive ? card.activeRing : ''
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                {card.title}
              </span>
              <div className="flex items-center gap-1">
                {onUpdateStat && !isEditing && (
                  <button
                    type="button"
                    onClick={(e) => startEdit(e, card)}
                    title={`Edit ${card.title}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0755C9] hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-sm ${card.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-black uppercase text-slate-400 font-mono">
                {card.prefix}
              </span>
              {isEditing ? (
                <div className="flex items-center gap-1 pt-0.5" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="number"
                    min="0"
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(e, card.statKey);
                      if (e.key === 'Escape') setEditingKey(null);
                    }}
                    className="w-full px-2 py-1 text-sm font-black font-mono text-slate-900 bg-slate-50 border border-[#0755C9] rounded-lg outline-none"
                  />
                  <button
                    type="button"
                    onClick={(e) => saveEdit(e, card.statKey)}
                    className="p-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                    title="Save"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingKey(null);
                    }}
                    className="p-1 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                    title="Cancel"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="text-xl font-black text-slate-900 tracking-tight font-mono">
                  {card.value.toLocaleString()}
                </div>
              )}
              <p className="text-[11px] text-slate-400 font-medium truncate">
                {card.subtext}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PaymentStatsCards;
