import React, { useMemo, useState } from 'react';
import {
  Baby,
  CalendarClock,
  CheckCircle2,
  HeartPulse,
  Plus,
  X,
} from 'lucide-react';
import {
  BREEDING_METHODS,
  BREEDING_OUTCOMES,
  GESTATION_DAYS,
  SEX_OPTIONS,
  addDaysISO,
  daysBetween,
  formatDate,
  todayISO,
  uid,
} from '../data/herdModel.js';
import { StatusBadge, breedingOutcomeTone } from './StatusBadge.jsx';

export function BreedingView({
  animals,
  breedingLogs,
  onAddBreedingLog,
  onUpdateBreedingLog,
  onRegisterOffspring,
  onSelectAnimal,
}) {
  const today = todayISO();
  const [outcomeFilter, setOutcomeFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [birthModalRecord, setBirthModalRecord] = useState(null);

  const females = useMemo(
    () => animals.filter((a) => a.sex === 'Female' && a.status !== 'Deceased'),
    [animals]
  );
  const animalById = useMemo(
    () => Object.fromEntries(animals.map((a) => [a.id, a])),
    [animals]
  );

  const [form, setForm] = useState({
    damId: females[0]?.id || '',
    sireId: '',
    method: 'Natural Service',
    matingDate: today,
    outcome: 'Pregnant',
    notes: '',
  });

  const [birthForm, setBirthForm] = useState({
    birthDate: today,
    earTag: '',
    name: '',
    sex: 'Female',
    birthWeightKg: '',
    liveBorn: '1',
    notes: '',
  });

  const selectedDam = animalById[form.damId];
  const damSpecies = selectedDam?.species || 'Cattle';
  const compatibleSires = animals.filter(
    (a) => a.species === damSpecies && a.sex === 'Male'
  );
  const computedDueDate = addDaysISO(
    form.matingDate,
    GESTATION_DAYS[damSpecies] || 150
  );

  const activePregnancies = useMemo(
    () =>
      breedingLogs
        .filter((b) => b.outcome === 'Pregnant')
        .sort((a, b) => String(a.expectedDueDate).localeCompare(String(b.expectedDueDate))),
    [breedingLogs]
  );

  const filtered = useMemo(
    () =>
      [...breedingLogs]
        .filter((b) => outcomeFilter === 'All' || b.outcome === outcomeFilter)
        .sort((a, b) => String(b.matingDate).localeCompare(String(a.matingDate))),
    [breedingLogs, outcomeFilter]
  );

  const handleAddMating = (e) => {
    e.preventDefault();
    if (!form.damId) return;
    onAddBreedingLog({
      id: uid('br'),
      damId: form.damId,
      sireId: form.sireId || '',
      species: damSpecies,
      method: form.method,
      matingDate: form.matingDate || today,
      expectedDueDate: computedDueDate,
      actualBirthDate: '',
      outcome: form.outcome,
      offspringIds: [],
      liveBorn: 0,
      notes: form.notes.trim(),
    });
    setForm({
      damId: females[0]?.id || '',
      sireId: '',
      method: 'Natural Service',
      matingDate: today,
      outcome: 'Pregnant',
      notes: '',
    });
    setShowAdd(false);
  };

  const handleRecordBirth = (e) => {
    e.preventDefault();
    if (!birthModalRecord || !birthForm.earTag.trim() || !birthForm.name.trim()) return;
    const dam = animalById[birthModalRecord.damId];
    const sire = animalById[birthModalRecord.sireId];
    const weightNum = parseFloat(birthForm.birthWeightKg);

    const newOffspring = {
      id: uid('ani'),
      earTag: birthForm.earTag.trim().toUpperCase(),
      name: birthForm.name.trim(),
      species: birthModalRecord.species || dam?.species || 'Cattle',
      breed: dam && sire && dam.breed !== sire.breed ? `${sire.breed} x ${dam.breed}` : dam?.breed || 'Crossbred',
      sex: birthForm.sex,
      dob: birthForm.birthDate || today,
      status: 'Active',
      paddock: dam?.paddock || 'Nursery Pen',
      sireId: birthModalRecord.sireId || '',
      damId: birthModalRecord.damId || '',
      weightHistory:
        Number.isFinite(weightNum) && weightNum > 0
          ? [{ id: uid('w'), date: birthForm.birthDate || today, kg: weightNum, note: 'Birth weight' }]
          : [],
      notes: birthForm.notes.trim() || `Registered from breeding record ${birthModalRecord.id}.`,
    };

    onRegisterOffspring(birthModalRecord.id, newOffspring, {
      actualBirthDate: birthForm.birthDate || today,
      liveBorn: Math.max(1, parseInt(birthForm.liveBorn, 10) || 1),
      notes: birthForm.notes.trim() || birthModalRecord.notes,
    });

    setBirthModalRecord(null);
    setBirthForm({
      birthDate: today,
      earTag: '',
      name: '',
      sex: 'Female',
      birthWeightKg: '',
      liveBorn: '1',
      notes: '',
    });
  };

  return (
    <div className="space-y-4">
      {/* Header & Gestation Monitor */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="hb-chrome-bar px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-secondary">
              REPRODUCTION &amp; LINEAGE // {activePregnancies.length} ACTIVE PREGNANCIES
            </div>
            <h1 className="text-base font-bold text-primary">
              Breeding, Gestation &amp; Calving / Kidding Logs
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={outcomeFilter}
              onChange={(e) => setOutcomeFilter(e.target.value)}
              className="hb-input w-auto"
            >
              <option value="All">Outcome: All</option>
              {BREEDING_OUTCOMES.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setShowAdd(true)} className="hb-btn-primary">
              <Plus className="w-3.5 h-3.5" />
              Log Mating / AI
            </button>
          </div>
        </div>

        {/* Active Pregnancy Countdown Cards */}
        {activePregnancies.length > 0 && (
          <div className="p-3.5 bg-surface/60 grid grid-cols-1 md:grid-cols-3 gap-3">
            {activePregnancies.map((br) => {
              const dam = animalById[br.damId];
              const sire = animalById[br.sireId];
              const daysLeft = daysBetween(today, br.expectedDueDate);
              const totalGest = GESTATION_DAYS[br.species] || 150;
              const elapsed = Math.max(0, totalGest - (daysLeft ?? 0));
              const pct = Math.min(100, Math.max(5, Math.round((elapsed / totalGest) * 100)));

              return (
                <div key={br.id} className="hb-panel rounded-[3px] p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => dam && onSelectAnimal(dam.id)}
                        className="font-mono text-xs font-bold text-primary hover:underline"
                      >
                        {dam ? `${dam.earTag} · ${dam.name}` : br.damId}
                      </button>
                      <div className="text-[11px] text-secondary">
                        Sire: {sire ? `${sire.earTag} (${sire.name})` : 'External'} · {br.method}
                      </div>
                    </div>
                    <StatusBadge
                      label={daysLeft <= 0 ? 'DUE' : `${daysLeft}d`}
                      tone={daysLeft <= 10 ? 'accentSolid' : 'accent'}
                    />
                  </div>
                  <div className="h-2 bg-surface border border-secondary/30 rounded-[2px] overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-secondary">
                    <span>Due {formatDate(br.expectedDueDate)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setBirthModalRecord(br);
                        setBirthForm({
                          birthDate: today,
                          earTag: `${(br.species || 'ANI').slice(0, 3).toUpperCase()}-${Math.floor(500 + Math.random() * 400)}`,
                          name: '',
                          sex: 'Female',
                          birthWeightKg: '',
                          liveBorn: '1',
                          notes: '',
                        });
                      }}
                      className="text-primary font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <Baby className="w-3 h-3" />
                      Record Birth
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Breeding Log Table */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="hb-table w-full border-collapse">
            <thead>
              <tr>
                <th>Mating Date</th>
                <th>Dam (Mother)</th>
                <th>Sire (Father)</th>
                <th>Method</th>
                <th>Expected / Actual Birth</th>
                <th>Outcome</th>
                <th>Offspring Linked</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => {
                const dam = animalById[b.damId];
                const sire = animalById[b.sireId];
                return (
                  <tr key={b.id}>
                    <td className="font-mono whitespace-nowrap">{formatDate(b.matingDate)}</td>
                    <td className="whitespace-nowrap">
                      {dam ? (
                        <button
                          type="button"
                          onClick={() => onSelectAnimal(dam.id)}
                          className="font-mono font-bold text-primary hover:underline"
                        >
                          {dam.earTag} · {dam.name}
                        </button>
                      ) : (
                        b.damId
                      )}
                    </td>
                    <td className="whitespace-nowrap text-secondary">
                      {sire ? (
                        <button
                          type="button"
                          onClick={() => onSelectAnimal(sire.id)}
                          className="font-mono text-primary hover:underline"
                        >
                          {sire.earTag} · {sire.name}
                        </button>
                      ) : (
                        'External AI / Unlinked'
                      )}
                    </td>
                    <td className="whitespace-nowrap">{b.method}</td>
                    <td className="font-mono text-xs whitespace-nowrap">
                      {b.actualBirthDate ? (
                        <span className="text-primary font-semibold">
                          Born {formatDate(b.actualBirthDate)}
                        </span>
                      ) : (
                        <span className="text-secondary">
                          Due {formatDate(b.expectedDueDate)}
                        </span>
                      )}
                    </td>
                    <td>
                      <StatusBadge label={b.outcome} tone={breedingOutcomeTone(b.outcome)} />
                    </td>
                    <td>
                      {b.offspringIds && b.offspringIds.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {b.offspringIds.map((oid) => {
                            const kid = animalById[oid];
                            return (
                              <button
                                key={oid}
                                type="button"
                                onClick={() => kid && onSelectAnimal(kid.id)}
                                className="font-mono text-xs font-bold text-primary bg-surface border border-secondary/35 px-1.5 py-0.5 rounded-[2px] hover:border-primary"
                              >
                                {kid ? kid.earTag : oid}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="text-xs text-secondary">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap">
                      {b.outcome === 'Pregnant' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setBirthModalRecord(b);
                            setBirthForm({
                              birthDate: today,
                              earTag: `${(b.species || 'ANI').slice(0, 3).toUpperCase()}-${Math.floor(500 + Math.random() * 400)}`,
                              name: '',
                              sex: 'Female',
                              birthWeightKg: '',
                              liveBorn: '1',
                              notes: '',
                            });
                          }}
                          className="hb-btn-secondary py-1 px-2 text-[11px]"
                        >
                          <Baby className="w-3 h-3" />
                          Log Birth
                        </button>
                      ) : b.outcome === 'Scheduled' ? (
                        <button
                          type="button"
                          onClick={() => onUpdateBreedingLog(b.id, { outcome: 'Pregnant' })}
                          className="hb-btn-secondary py-1 px-2 text-[11px]"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Confirm
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-secondary">CLOSED</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Mating / AI Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <div
            className="hb-panel rounded-[3px] w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hb-navy-bar text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5" />
                LOG MATING / INSEMINATION
              </span>
              <button type="button" onClick={() => setShowAdd(false)} className="text-white/80 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddMating} className="p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Dam (Female) *
                  </label>
                  <select
                    required
                    value={form.damId}
                    onChange={(e) => setForm({ ...form, damId: e.target.value, sireId: '' })}
                    className="hb-input"
                  >
                    {females.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.earTag} — {f.name} ({f.species})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Sire (Male)
                  </label>
                  <select
                    value={form.sireId}
                    onChange={(e) => setForm({ ...form, sireId: e.target.value })}
                    className="hb-input"
                  >
                    <option value="">External AI Straw / Unlisted</option>
                    {compatibleSires.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.earTag} — {s.name} ({s.breed})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Method
                  </label>
                  <select
                    value={form.method}
                    onChange={(e) => setForm({ ...form, method: e.target.value })}
                    className="hb-input"
                  >
                    {BREEDING_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Service Date
                  </label>
                  <input
                    type="date"
                    value={form.matingDate}
                    onChange={(e) => setForm({ ...form, matingDate: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Est. Due ({GESTATION_DAYS[damSpecies] || 150}d)
                  </label>
                  <div className="hb-input bg-surface font-mono font-semibold text-primary">
                    {formatDate(computedDueDate)}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Heat observation, straw batch code, or ultrasound date..."
                  className="hb-input"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-secondary/20">
                <button type="button" onClick={() => setShowAdd(false)} className="hb-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="hb-btn-primary">
                  Save Breeding Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Birth & Register Offspring Modal */}
      {birthModalRecord && (
        <div
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={() => setBirthModalRecord(null)}
        >
          <div
            className="hb-panel rounded-[3px] w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hb-navy-bar text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5" />
                RECORD DELIVERY &amp; REGISTER OFFSPRING
              </span>
              <button
                type="button"
                onClick={() => setBirthModalRecord(null)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRecordBirth} className="p-4 space-y-3">
              <div className="hb-panel-inset p-2.5 rounded-[3px] text-xs font-mono text-secondary">
                Dam: <strong className="text-primary">{animalById[birthModalRecord.damId]?.earTag}</strong> ·
                Sire: <strong className="text-primary">{animalById[birthModalRecord.sireId]?.earTag || 'External'}</strong> ·
                Species: <strong className="text-primary">{birthModalRecord.species}</strong>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Offspring Ear Tag *
                  </label>
                  <input
                    required
                    value={birthForm.earTag}
                    onChange={(e) => setBirthForm({ ...birthForm, earTag: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Offspring Name *
                  </label>
                  <input
                    required
                    value={birthForm.name}
                    onChange={(e) => setBirthForm({ ...birthForm, name: e.target.value })}
                    placeholder="e.g. Sol"
                    className="hb-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Birth Date
                  </label>
                  <input
                    type="date"
                    value={birthForm.birthDate}
                    onChange={(e) => setBirthForm({ ...birthForm, birthDate: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Sex
                  </label>
                  <select
                    value={birthForm.sex}
                    onChange={(e) => setBirthForm({ ...birthForm, sex: e.target.value })}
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
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Birth Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={birthForm.birthWeightKg}
                    onChange={(e) => setBirthForm({ ...birthForm, birthWeightKg: e.target.value })}
                    placeholder="e.g. 34.5"
                    className="hb-input font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                  Delivery Notes
                </label>
                <input
                  value={birthForm.notes}
                  onChange={(e) => setBirthForm({ ...birthForm, notes: e.target.value })}
                  placeholder="Unassisted delivery, strong nursing..."
                  className="hb-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-secondary/20">
                <button
                  type="button"
                  onClick={() => setBirthModalRecord(null)}
                  className="hb-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="hb-btn-primary">
                  Save Birth &amp; Link Offspring
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
