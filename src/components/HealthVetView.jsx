import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  Plus,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  HEALTH_TYPES,
  addDaysISO,
  daysBetween,
  formatDate,
  getWithdrawalEndDate,
  isWithdrawalActive,
  todayISO,
  uid,
} from '../data/herdModel.js';
import { StatusBadge } from './StatusBadge.jsx';

export function HealthVetView({
  animals,
  healthLogs,
  onAddHealthLog,
  onUpdateHealthLog,
  onSelectAnimal,
  openHealthModalSignal,
  onResetHealthSignal,
}) {
  const today = todayISO();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [onlyActiveHolds, setOnlyActiveHolds] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const isModalOpen = showAdd || openHealthModalSignal;
  const closeModal = () => {
    setShowAdd(false);
    if (onResetHealthSignal) onResetHealthSignal();
  };

  const [form, setForm] = useState({
    animalId: animals[0]?.id || '',
    date: today,
    type: 'Vaccination',
    title: '',
    medication: '',
    dosage: '',
    withdrawalDays: '0',
    nextDueDate: '',
    vetOrTech: '',
    notes: '',
  });

  const animalById = useMemo(
    () => Object.fromEntries(animals.map((a) => [a.id, a])),
    [animals]
  );

  const activeWithdrawals = useMemo(
    () => healthLogs.filter((h) => isWithdrawalActive(h, today)),
    [healthLogs, today]
  );

  const dueCheckups = useMemo(
    () =>
      healthLogs.filter(
        (h) => h.nextDueDate && h.status !== 'Completed' && daysBetween(today, h.nextDueDate) <= 14
      ),
    [healthLogs, today]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...healthLogs]
      .filter((h) => {
        if (typeFilter !== 'All' && h.type !== typeFilter) return false;
        if (onlyActiveHolds && !isWithdrawalActive(h, today)) return false;
        if (!q) return true;
        const a = animalById[h.animalId];
        const hay = `${a?.earTag || ''} ${a?.name || ''} ${h.type} ${h.title} ${h.medication} ${h.vetOrTech} ${h.notes}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [healthLogs, typeFilter, onlyActiveHolds, query, animalById, today]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.animalId || !form.title.trim()) return;
    const wDays = Math.max(0, parseInt(form.withdrawalDays, 10) || 0);
    const wEnd = wDays > 0 ? addDaysISO(form.date || today, wDays) : '';
    onAddHealthLog({
      id: uid('hl'),
      animalId: form.animalId,
      date: form.date || today,
      type: form.type,
      title: form.title.trim(),
      medication: form.medication.trim() || 'None',
      dosage: form.dosage.trim() || '—',
      withdrawalDays: wDays,
      withdrawalEndDate: wEnd,
      nextDueDate: form.nextDueDate || '',
      vetOrTech: form.vetOrTech.trim() || 'On-site Staff',
      status: wDays > 0 ? 'Active Withdrawal' : form.nextDueDate ? 'Scheduled' : 'Completed',
      notes: form.notes.trim(),
    });
    setForm({
      animalId: animals[0]?.id || '',
      date: today,
      type: 'Vaccination',
      title: '',
      medication: '',
      dosage: '',
      withdrawalDays: '0',
      nextDueDate: '',
      vetOrTech: '',
      notes: '',
    });
    closeModal();
  };

  return (
    <div className="space-y-4">
      {/* Summary & Withdrawal Hold Strip */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="hb-chrome-bar px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-secondary">
              VETERINARY COMPLIANCE // {healthLogs.length} RECORDS
            </div>
            <h1 className="text-base font-bold text-primary">
              Health, Medications &amp; Withdrawal Control
            </h1>
          </div>
          <button type="button" onClick={() => setShowAdd(true)} className="hb-btn-primary">
            <Plus className="w-3.5 h-3.5" />
            Log Health Event
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-secondary/25">
          <div className="p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle
                className={`w-4 h-4 ${activeWithdrawals.length > 0 ? 'text-accent' : 'text-secondary'}`}
              />
              <div>
                <div className="text-xs font-bold text-primary">
                  Active Meat / Milk Withdrawal Holds
                </div>
                <div className="text-[11px] text-secondary">
                  Animals restricted from sale or harvest until clearance date
                </div>
              </div>
            </div>
            <span className="font-mono text-xl font-bold tabular-nums text-accent">
              {activeWithdrawals.length}
            </span>
          </div>

          <div className="p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CalendarClock className="w-4 h-4 text-primary" />
              <div>
                <div className="text-xs font-bold text-primary">
                  Scheduled Checkups &amp; Boosters (≤ 14d)
                </div>
                <div className="text-[11px] text-secondary">
                  Upcoming follow-up exams and vaccination boosters
                </div>
              </div>
            </div>
            <span className="font-mono text-xl font-bold tabular-nums text-primary">
              {dueCheckups.length}
            </span>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="p-3 bg-surface/60 border-t border-secondary/20 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <div className="relative sm:col-span-2">
            <Search className="w-3.5 h-3.5 text-secondary absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ear tag, vaccine, medication, vet..."
              className="hb-input pl-8"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="hb-input"
          >
            <option value="All">Type: All</option>
            {HEALTH_TYPES.map((ht) => (
              <option key={ht} value={ht}>
                {ht}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setOnlyActiveHolds((v) => !v)}
            className={onlyActiveHolds ? 'hb-btn-accent justify-center' : 'hb-btn-secondary justify-center'}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            {onlyActiveHolds ? 'Withdrawals: ON' : 'Active Withdrawals'}
          </button>
        </div>
      </div>

      {/* Health Log Data Table */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="hb-table w-full border-collapse">
            <thead>
              <tr>
                <th>Date</th>
                <th>Animal</th>
                <th>Type &amp; Procedure</th>
                <th>Medication / Dosage</th>
                <th>Withdrawal Clearance</th>
                <th>Next Due</th>
                <th>Clinician</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-xs font-mono text-secondary">
                    NO HEALTH RECORDS MATCH CURRENT FILTER
                  </td>
                </tr>
              ) : (
                filtered.map((h) => {
                  const animal = animalById[h.animalId];
                  const wEnd = getWithdrawalEndDate(h);
                  const activeHold = isWithdrawalActive(h, today);
                  const remDays = wEnd ? daysBetween(today, wEnd) : null;
                  const dueIn = h.nextDueDate ? daysBetween(today, h.nextDueDate) : null;

                  return (
                    <tr key={h.id}>
                      <td className="font-mono whitespace-nowrap">{formatDate(h.date)}</td>
                      <td className="whitespace-nowrap">
                        {animal ? (
                          <button
                            type="button"
                            onClick={() => onSelectAnimal(animal.id)}
                            className="text-left hover:underline"
                          >
                            <div className="font-mono font-bold text-primary">{animal.earTag}</div>
                            <div className="text-[11px] text-secondary">{animal.name}</div>
                          </button>
                        ) : (
                          <span className="font-mono text-secondary">{h.animalId}</span>
                        )}
                      </td>
                      <td>
                        <div className="font-semibold text-primary">{h.title}</div>
                        <div className="text-[11px] font-mono text-secondary">{h.type}</div>
                      </td>
                      <td>
                        <div className="text-primary">{h.medication}</div>
                        <div className="text-[11px] font-mono text-secondary">{h.dosage}</div>
                      </td>
                      <td>
                        {activeHold ? (
                          <StatusBadge
                            label={`${remDays}d left · ${formatDate(wEnd)}`}
                            tone="accentSolid"
                          />
                        ) : wEnd ? (
                          <StatusBadge label={`Cleared ${formatDate(wEnd)}`} tone="secondary" />
                        ) : (
                          <span className="text-xs text-secondary">None</span>
                        )}
                      </td>
                      <td className="font-mono text-xs whitespace-nowrap">
                        {h.nextDueDate ? (
                          <span className={dueIn !== null && dueIn <= 7 ? 'text-accent font-bold' : 'text-secondary'}>
                            {formatDate(h.nextDueDate)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="text-secondary whitespace-nowrap">{h.vetOrTech}</td>
                      <td>
                        {h.status !== 'Completed' && !activeHold ? (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateHealthLog(h.id, { status: 'Completed', nextDueDate: '' })
                            }
                            className="hb-btn-secondary py-1 px-2 text-[11px]"
                            title="Mark follow-up completed"
                          >
                            <Check className="w-3 h-3" />
                            Done
                          </button>
                        ) : (
                          <StatusBadge
                            label={activeHold ? 'Hold' : 'Logged'}
                            tone={activeHold ? 'accent' : 'neutral'}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Health Event Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="hb-panel rounded-[3px] w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hb-navy-bar text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                LOG VETERINARY / HEALTH RECORD
              </span>
              <button type="button" onClick={closeModal} className="text-white/80 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Animal *
                  </label>
                  <select
                    required
                    value={form.animalId}
                    onChange={(e) => setForm({ ...form, animalId: e.target.value })}
                    className="hb-input"
                  >
                    {animals.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.earTag} — {a.name} ({a.species})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Event Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="hb-input"
                  >
                    {HEALTH_TYPES.map((ht) => (
                      <option key={ht} value={ht}>
                        {ht}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Procedure / Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. FMD Booster Vaccination"
                    className="hb-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Medication
                  </label>
                  <input
                    value={form.medication}
                    onChange={(e) => setForm({ ...form, medication: e.target.value })}
                    placeholder="Drug / Vaccine"
                    className="hb-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Dosage
                  </label>
                  <input
                    value={form.dosage}
                    onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                    placeholder="e.g. 2.0 mL SC"
                    className="hb-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Withdrawal (Days)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.withdrawalDays}
                    onChange={(e) => setForm({ ...form, withdrawalDays: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Next Checkup / Booster Date
                  </label>
                  <input
                    type="date"
                    value={form.nextDueDate}
                    onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Vet / Technician
                  </label>
                  <input
                    value={form.vetOrTech}
                    onChange={(e) => setForm({ ...form, vetOrTech: e.target.value })}
                    placeholder="e.g. Dr. H. Nguyen"
                    className="hb-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                  Clinical Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="hb-input"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-secondary/20">
                <button type="button" onClick={closeModal} className="hb-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="hb-btn-primary">
                  Save Health Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
