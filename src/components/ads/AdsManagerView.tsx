import React, { useMemo, useState } from 'react';
import { Megaphone, Pause, Play, PlusCircle, X } from 'lucide-react';
import { useApp } from '../../context/appContextStore';
import { formatCompact, formatCurrency, formatPercent } from '../../services/mockData';
import { AdNetwork, AdObjective } from '../../types';

const AD_NETWORK_LABELS: Record<AdNetwork, { label: string; color: string }> = {
  meta: { label: 'Meta Ads (فيسبوك وإنستغرام)', color: '#1877F2' },
  google: { label: 'Google Ads & YouTube', color: '#4285F4' },
  tiktok: { label: 'TikTok Ads', color: '#06B6D4' },
  snapchat: { label: 'Snapchat Ads', color: '#EAB308' },
};

const OBJECTIVE_LABELS: Record<AdObjective, string> = {
  awareness: 'الوعي والانتشار',
  traffic: 'زيارات الموقع',
  engagement: 'التفاعل',
  leads: 'العملاء المحتملون',
  sales: 'المبيعات والتحويلات',
  app_installs: 'تثبيت التطبيق',
};

export const AdsManagerView: React.FC = () => {
  const { adCampaigns, toggleCampaignStatus, createCampaign } = useApp();
  const [networkFilter, setNetworkFilter] = useState<AdNetwork | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newNetwork, setNewNetwork] = useState<AdNetwork>('meta');
  const [newObjective, setNewObjective] = useState<AdObjective>('sales');
  const [newBudget, setNewBudget] = useState(50);

  const filtered = useMemo(
    () =>
      networkFilter === 'all'
        ? adCampaigns
        : adCampaigns.filter((c) => c.network === networkFilter),
    [adCampaigns, networkFilter],
  );

  const totals = useMemo(() => {
    const spend = filtered.reduce((s, c) => s + c.spend, 0);
    const impressions = filtered.reduce((s, c) => s + c.impressions, 0);
    const clicks = filtered.reduce((s, c) => s + c.clicks, 0);
    const conversions = filtered.reduce((s, c) => s + c.conversions, 0);
    const revenue = filtered.reduce((s, c) => s + c.revenue, 0);
    return {
      spend,
      impressions,
      clicks,
      conversions,
      ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
      roas: spend > 0 ? revenue / spend : 0,
    };
  }, [filtered]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createCampaign({
      name: newName.trim(),
      network: newNetwork,
      objective: newObjective,
      status: 'active',
      dailyBudget: Math.max(5, Number(newBudget) || 20),
      startDate: new Date().toISOString().slice(0, 10),
    });
    setNewName('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel gradient-border-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-600 dark:text-orange-300">
              <Megaphone className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-extrabold text-slate-900 dark:text-white">
                مدير الإعلانات الموحد | Ads Manager
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                إدارة ومتابعة حملات Meta Ads وGoogle Ads وTikTok Ads وSnapchat Ads في مكان واحد
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
          >
            <PlusCircle className="h-4 w-4" />
            <span>حملة إعلانية جديدة</span>
          </button>
        </div>

        {/* Network Filter Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setNetworkFilter('all')}
            className={`rounded-2xl px-3.5 py-2 text-xs font-extrabold ${
              networkFilter === 'all' ? 'emerald-surface-btn-active' : 'emerald-surface-btn'
            }`}
          >
            كل الشبكات
          </button>
          {(Object.keys(AD_NETWORK_LABELS) as AdNetwork[]).map((net) => (
            <button
              key={net}
              type="button"
              onClick={() => setNetworkFilter(net)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-extrabold transition ${
                networkFilter === net
                  ? 'emerald-surface-btn-active'
                  : 'emerald-surface-btn'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: AD_NETWORK_LABELS[net].color }} />
              <span>{AD_NETWORK_LABELS[net].label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'إجمالي الإنفاق', value: formatCurrency(totals.spend) },
          { label: 'مرات الظهور', value: formatCompact(totals.impressions) },
          { label: 'النقرات (CTR)', value: `${formatCompact(totals.clicks)} (${formatPercent(totals.ctr, 2)})` },
          { label: 'العائد (ROAS)', value: `${totals.roas.toFixed(2)}x (${totals.conversions} تحويل)` },
        ].map((k) => (
          <div key={k.label} className="glass-panel rounded-3xl p-4">
            <p className="text-xs font-bold text-slate-500">{k.label}</p>
            <p className="font-heading mt-1 text-xl font-extrabold text-slate-900 dark:text-white" dir="ltr">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* Campaigns Table */}
      <div className="glass-panel overflow-hidden rounded-3xl p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="pb-3 font-extrabold">الحملة</th>
                <th className="pb-3 font-extrabold">الشبكة</th>
                <th className="pb-3 font-extrabold">الهدف</th>
                <th className="pb-3 font-extrabold">الميزانية/يوم</th>
                <th className="pb-3 font-extrabold">الإنفاق</th>
                <th className="pb-3 font-extrabold">التحويلات</th>
                <th className="pb-3 font-extrabold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 font-extrabold text-slate-900 dark:text-white">{c.name}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: AD_NETWORK_LABELS[c.network].color }} />
                      <span>{c.network.toUpperCase()}</span>
                    </span>
                  </td>
                  <td className="py-3 text-slate-500 dark:text-slate-400">{OBJECTIVE_LABELS[c.objective]}</td>
                  <td className="py-3 font-bold" dir="ltr">{formatCurrency(c.dailyBudget)}</td>
                  <td className="py-3 font-bold" dir="ltr">{formatCurrency(c.spend)}</td>
                  <td className="py-3 font-extrabold text-emerald-600 dark:text-emerald-400" dir="ltr">{c.conversions}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      disabled={c.status === 'ended'}
                      onClick={() => toggleCampaignStatus(c.id)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1 text-[11px] font-extrabold ${
                        c.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : c.status === 'paused'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-slate-200 text-slate-500 dark:bg-slate-800'
                      }`}
                    >
                      {c.status === 'active' ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      <span>{c.status === 'active' ? 'نشطة (إيقاف)' : c.status === 'paused' ? 'متوقفة (تشغيل)' : 'منتهية'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Campaign Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" onClick={() => setModalOpen(false)}>
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong relative w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <button type="button" onClick={() => setModalOpen(false)} className="absolute left-4 top-4 text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-heading text-lg font-extrabold">إنشاء حملة إعلانية جديدة</h3>
            <div>
              <label className="mb-1 block text-xs font-bold">اسم الحملة</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="مثال: عرض الإطلاق — Reels"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">الشبكة</label>
                <select
                  value={newNetwork}
                  onChange={(e) => setNewNetwork(e.target.value as AdNetwork)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="meta">Meta Ads</option>
                  <option value="google">Google Ads</option>
                  <option value="tiktok">TikTok Ads</option>
                  <option value="snapchat">Snapchat Ads</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">الميزانية اليومية ($)</label>
                <input
                  type="number"
                  min={5}
                  value={newBudget}
                  onChange={(e) => setNewBudget(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">هدف الحملة</label>
              <select
                value={newObjective}
                onChange={(e) => setNewObjective(e.target.value as AdObjective)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                {(Object.keys(OBJECTIVE_LABELS) as AdObjective[]).map((obj) => (
                  <option key={obj} value={obj}>{OBJECTIVE_LABELS[obj]}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="studio-gradient-btn w-full rounded-2xl py-2.5 text-xs font-extrabold">
              إطلاق الحملة
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
