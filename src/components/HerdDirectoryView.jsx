import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Download,
  Filter,
  Plus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  ANIMAL_STATUSES,
  RECORD_TYPES,
  SEX_OPTIONS,
  SPECIES_LIST,
  buildHerdCSV,
  computeADG,
  formatAge,
  getAnimalAlerts,
  getAnimalHeadcount,
  getLatestWeight,
  todayISO,
  triggerDownload,
  uid,
} from '../data/herdModel.js';
import { StatusBadge, animalStatusTone } from './StatusBadge.jsx';

export function HerdDirectoryView({
  animals,
  healthLogs,
  breedingLogs,
  onSelectAnimal,
  onAddAnimal,
  openRegisterModalSignal,
  onResetRegisterSignal,
}) {
  const today = todayISO();
  const [query, setQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paddockFilter, setPaddockFilter] = useState('All');
  const [alertsOnly, setAlertsOnly] = useState(false);
  const [sortBy, setSortBy] = useState('earTag');
  const [sortDir, setSortDir] = useState('asc');
  const [showAdd, setShowAdd] = useState(false);

  const isModalOpen = showAdd || openRegisterModalSignal;
  const closeModal = () => {
    setShowAdd(false);
    if (onResetRegisterSignal) onResetRegisterSignal();
  };

  const [form, setForm] = useState({
    earTag: '',
    name: '',
    recordType: 'Individual',
    headcount: '1',
    species: 'Cattle',
    breed: '',
    sex: 'Female',
    dob: today,
    status: 'Active',
    paddock: 'North Pasture A',
    initialWeightKg: '',
    sireId: '',
    damId: '',
    notes: '',
  });

  const paddocks = useMemo(() => {
    const set = new Set();
    animals.forEach((a) => a.paddock && set.add(a.paddock));
    return ['All', ...Array.from(set).sort()];
  }, [animals]);

  const enriched = useMemo(() => {
    return animals.map((a) => ({
      ...a,
      latestWeight: getLatestWeight(a),
      adg: computeADG(a),
      alerts: getAnimalAlerts(a, healthLogs, breedingLogs, today),
    }));
  }, [animals, healthLogs, breedingLogs, today]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched
      .filter((a) => {
        if (speciesFilter !== 'All' && a.species !== speciesFilter) return false;
        if (statusFilter !== 'All' && a.status !== statusFilter) return false;
        if (paddockFilter !== 'All' && a.paddock !== paddockFilter) return false;
        if (alertsOnly && a.alerts.length === 0) return false;
        if (!q) return true;
        const hay = `${a.earTag} ${a.name} ${a.species} ${a.breed} ${a.paddock} ${a.notes}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'earTag') cmp = String(a.earTag).localeCompare(String(b.earTag));
        else if (sortBy === 'weight') cmp = (a.latestWeight?.kg || 0) - (b.latestWeight?.kg || 0);
        else if (sortBy === 'dob') cmp = String(a.dob || '').localeCompare(String(b.dob || ''));
        else if (sortBy === 'status') cmp = String(a.status).localeCompare(String(b.status));
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [enriched, query, speciesFilter, statusFilter, paddockFilter, alertsOnly, sortBy, sortDir]);

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.earTag.trim() || !form.name.trim()) return;
    const weightNum = parseFloat(form.initialWeightKg);
    const parsedHeadcount =
      form.recordType === 'Batch' ? Math.max(1, parseInt(form.headcount, 10) || 1) : 1;
    const newAnimal = {
      id: uid('ani'),
      earTag: form.earTag.trim().toUpperCase(),
      name: form.name.trim(),
      recordType: form.recordType,
      headcount: parsedHeadcount,
      species: form.species,
      breed: form.breed.trim() || 'Unspecified',
      sex: form.sex,
      dob: form.dob || today,
      status: form.status,
      paddock: form.paddock.trim() || 'Unassigned',
      sireId: form.sireId || '',
      damId: form.damId || '',
      weightHistory:
        Number.isFinite(weightNum) && weightNum > 0
          ? [{ id: uid('w'), date: today, kg: weightNum, note: 'Initial registration' }]
          : [],
      notes: form.notes.trim(),
    };
    onAddAnimal(newAnimal);
    setForm({
      earTag: '',
      name: '',
      recordType: 'Individual',
      headcount: '1',
      species: 'Cattle',
      breed: '',
      sex: 'Female',
      dob: today,
      status: 'Active',
      paddock: 'North Pasture A',
      initialWeightKg: '',
      sireId: '',
      damId: '',
      notes: '',
    });
    closeModal();
  };

  const potentialSires = animals.filter((a) => a.species === form.species && a.sex === 'Male');
  const potentialDams = animals.filter((a) => a.species === form.species && a.sex === 'Female');

  return (
    <div className="space-y-4">
      {/* Toolbar & Filters */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="hb-chrome-bar px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-secondary">
              LIVESTOCK REGISTRY // {filtered.length} OF {animals.length} SHOWN
            </div>
            <h1 className="text-base font-bold text-primary">Herd Directory &amp; Profiles</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  `herdbook-registry-${today}.csv`,
                  buildHerdCSV(filtered, healthLogs, today),
                  'text/csv;charset=utf-8'
                )
              }
              className="hb-btn-secondary"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button type="button" onClick={() => setShowAdd(true)} className="hb-btn-primary">
              <Plus className="w-3.5 h-3.5" />
              Register Animal
            </button>
          </div>
        </div>

        <div className="p-3 bg-surface/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-center">
          <div className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-secondary absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ear tag, name, breed, paddock..."
              className="hb-input pl-8"
            />
          </div>

          <select
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            className="hb-input"
            aria-label="Filter by species"
          >
            <option value="All">Species: All</option>
            {SPECIES_LIST.map((sp) => (
              <option key={sp} value={sp}>
                {sp}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="hb-input"
            aria-label="Filter by status"
          >
            <option value="All">Status: All</option>
            {ANIMAL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={paddockFilter}
            onChange={(e) => setPaddockFilter(e.target.value)}
            className="hb-input"
            aria-label="Filter by paddock"
          >
            {paddocks.map((pad) => (
              <option key={pad} value={pad}>
                {pad === 'All' ? 'Location: All' : pad}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setAlertsOnly((v) => !v)}
            className={alertsOnly ? 'hb-btn-accent justify-center' : 'hb-btn-secondary justify-center'}
          >
            <Filter className="w-3.5 h-3.5" />
            {alertsOnly ? 'Alerts Only: ON' : 'Health Alerts'}
          </button>
        </div>
      </div>

      {/* Main Sortable Data Table */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="hb-table w-full border-collapse">
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('earTag')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Ear Tag <ArrowUpDown className="w-3 h-3 text-secondary" />
                  </button>
                </th>
                <th>Name / Breed</th>
                <th>Species</th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('dob')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Sex / Age <ArrowUpDown className="w-3 h-3 text-secondary" />
                  </button>
                </th>
                <th>Paddock</th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('weight')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Weight / ADG <ArrowUpDown className="w-3 h-3 text-secondary" />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('status')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Status <ArrowUpDown className="w-3 h-3 text-secondary" />
                  </button>
                </th>
                <th>Alerts</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-xs font-mono text-secondary">
                    NO ANIMALS MATCH CURRENT FILTER CRITERIA
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => onSelectAnimal(a.id)}
                    className="cursor-pointer"
                  >
                    <td className="font-mono font-bold text-primary whitespace-nowrap">
                      <div>{a.earTag}</div>
                      {a.recordType === 'Batch' && (
                        <div className="text-[10px] font-mono font-semibold text-secondary">
                          BATCH · {getAnimalHeadcount(a)} HEAD
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="font-semibold text-primary">{a.name}</div>
                      <div className="text-[11px] text-secondary">{a.breed}</div>
                    </td>
                    <td className="whitespace-nowrap">{a.species}</td>
                    <td className="whitespace-nowrap">
                      <span className="text-primary">{a.sex}</span>
                      <span className="text-secondary font-mono text-xs ml-1.5">
                        ({formatAge(a.dob, today)})
                      </span>
                    </td>
                    <td className="text-secondary whitespace-nowrap">{a.paddock}</td>
                    <td className="font-mono tabular-nums whitespace-nowrap">
                      <div>{a.latestWeight ? `${a.latestWeight.kg} kg` : '—'}</div>
                      {a.adg !== null && (
                        <div className="text-[11px] text-secondary">
                          {a.adg >= 0 ? '+' : ''}
                          {a.adg.toFixed(2)} kg/d
                        </div>
                      )}
                    </td>
                    <td>
                      <StatusBadge label={a.status} tone={animalStatusTone(a.status)} />
                    </td>
                    <td>
                      {a.alerts.length > 0 ? (
                        <div className="flex items-center gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5 text-accent shrink-0" />
                          <StatusBadge label={a.alerts[0].label} tone="accent" />
                        </div>
                      ) : (
                        <span className="text-[11px] font-mono text-secondary">CLEAR</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Animal Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="hb-panel rounded-[3px] w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hb-navy-bar text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                REGISTER NEW ANIMAL RECORD
              </span>
              <button
                type="button"
                onClick={closeModal}
                className="text-white/80 hover:text-white"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-3 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Record Type
                  </label>
                  <select
                    value={form.recordType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        recordType: e.target.value,
                        headcount: e.target.value === 'Batch' ? '10' : '1',
                      })
                    }
                    className="hb-input"
                  >
                    {RECORD_TYPES.map((rt) => (
                      <option key={rt} value={rt}>
                        {rt === 'Batch' ? 'Batch / Flock / Litter' : 'Individual Animal'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    {form.recordType === 'Batch' ? 'Batch Headcount *' : 'Headcount'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    disabled={form.recordType !== 'Batch'}
                    value={form.recordType === 'Batch' ? form.headcount : '1'}
                    onChange={(e) => setForm({ ...form, headcount: e.target.value })}
                    className="hb-input font-mono disabled:bg-surface disabled:text-secondary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Species
                  </label>
                  <select
                    value={form.species}
                    onChange={(e) => setForm({ ...form, species: e.target.value, sireId: '', damId: '' })}
                    className="hb-input"
                  >
                    {SPECIES_LIST.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Ear Tag / Flock ID *
                  </label>
                  <input
                    required
                    value={form.earTag}
                    onChange={(e) => setForm({ ...form, earTag: e.target.value })}
                    placeholder="e.g. BOV-0108 or PLT-0502"
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Name / Group Label *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Vega or Layer Flock B"
                    className="hb-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Breed
                  </label>
                  <input
                    value={form.breed}
                    onChange={(e) => setForm({ ...form, breed: e.target.value })}
                    placeholder="e.g. Brahman Cross"
                    className="hb-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Sex
                  </label>
                  <select
                    value={form.sex}
                    onChange={(e) => setForm({ ...form, sex: e.target.value })}
                    className="hb-input"
                  >
                    {SEX_OPTIONS.map((sx) => (
                      <option key={sx} value={sx}>
                        {sx}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="hb-input"
                  >
                    {ANIMAL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Paddock / Pen
                  </label>
                  <input
                    value={form.paddock}
                    onChange={(e) => setForm({ ...form, paddock: e.target.value })}
                    placeholder="e.g. North Pasture A"
                    className="hb-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Current Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={form.initialWeightKg}
                    onChange={(e) => setForm({ ...form, initialWeightKg: e.target.value })}
                    placeholder="e.g. 240.5"
                    className="hb-input font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Sire (Father)
                  </label>
                  <select
                    value={form.sireId}
                    onChange={(e) => setForm({ ...form, sireId: e.target.value })}
                    className="hb-input"
                  >
                    <option value="">External / Unknown</option>
                    {potentialSires.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.earTag} — {s.name} ({s.breed})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                    Dam (Mother)
                  </label>
                  <select
                    value={form.damId}
                    onChange={(e) => setForm({ ...form, damId: e.target.value })}
                    className="hb-input"
                  >
                    <option value="">External / Unknown</option>
                    {potentialDams.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.earTag} — {d.name} ({d.breed})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-semibold uppercase text-secondary mb-1">
                  Operational Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Conformation, origin, or handling notes..."
                  className="hb-input"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-secondary/20">
                <button type="button" onClick={closeModal} className="hb-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="hb-btn-primary">
                  Save Animal Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
