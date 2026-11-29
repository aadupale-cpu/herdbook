import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  GitBranch,
  HeartPulse,
  Plus,
  Scale,
  Stethoscope,
  Trash2,
  X,
} from 'lucide-react';
import {
  ANIMAL_STATUSES,
  HARVEST_CATEGORIES,
  HARVEST_GRADES,
  HARVEST_UNITS,
  HEALTH_TYPES,
  addDaysISO,
  computeADG,
  formatAge,
  formatDate,
  formatQty,
  getAnimalAlerts,
  getAnimalHeadcount,
  getLatestWeight,
  getProductsForSpecies,
  getSortedWeights,
  isWithdrawalActive,
  summarizeHarvests,
  todayISO,
  uid,
} from '../data/herdModel.js';
import {
  StatusBadge,
  animalStatusTone,
  breedingOutcomeTone,
  harvestCategoryTone,
} from './StatusBadge.jsx';
import { WeightChart } from './WeightChart.jsx';

export function AnimalDossierModal({
  animal,
  allAnimals,
  healthLogs,
  breedingLogs,
  harvestLogs = [],
  customHarvestProducts = {},
  onClose,
  onSelectAnimal,
  onUpdateAnimal,
  onDeleteAnimal,
  onAddWeight,
  onAddHealthLog,
  onAddHarvestLog,
}) {
  const [tab, setTab] = useState('overview');
  const today = todayISO();

  const [newWeightKg, setNewWeightKg] = useState('');
  const [newWeightDate, setNewWeightDate] = useState(today);
  const [newWeightNote, setNewWeightNote] = useState('');

  const [vetForm, setVetForm] = useState({
    type: 'Vaccination',
    title: '',
    medication: '',
    dosage: '',
    withdrawalDays: '0',
    nextDueDate: '',
    vetOrTech: '',
    notes: '',
  });

  const speciesProducts = useMemo(
    () => getProductsForSpecies(animal?.species || 'Cattle', customHarvestProducts),
    [animal?.species, customHarvestProducts]
  );

  const [harvestForm, setHarvestForm] = useState({
    date: today,
    productType: speciesProducts[0]?.name || 'Milk',
    category: speciesProducts[0]?.category || 'Renewable / Live',
    quantity: '',
    unit: speciesProducts[0]?.defaultUnit || 'kg',
    grade: 'Grade A / Prime',
    notes: '',
  });

  useEffect(() => {
    if (!speciesProducts.length) return;
    setHarvestForm((prev) => ({
      ...prev,
      productType: speciesProducts[0].name,
      category: speciesProducts[0].category,
      unit: speciesProducts[0].defaultUnit,
    }));
  }, [animal?.id, speciesProducts]);

  const animalById = useMemo(
    () => Object.fromEntries(allAnimals.map((a) => [a.id, a])),
    [allAnimals]
  );

  useEffect(() => {
    if (!animal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [animal, onClose]);

  if (!animal) return null;

  const sire = animal.sireId ? animalById[animal.sireId] : null;
  const dam = animal.damId ? animalById[animal.damId] : null;
  const offspring = allAnimals.filter(
    (a) => a.sireId === animal.id || a.damId === animal.id
  );
  const animalHealth = healthLogs
    .filter((h) => h.animalId === animal.id)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const animalBreeding = breedingLogs
    .filter((b) => b.damId === animal.id || b.sireId === animal.id)
    .sort((a, b) => String(b.matingDate).localeCompare(String(a.matingDate)));
  const animalHarvests = harvestLogs
    .filter((h) => h.animalId === animal.id)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const harvestSummary = summarizeHarvests(animalHarvests, null, today);
  const alerts = getAnimalAlerts(animal, healthLogs, breedingLogs, today);
  const latestWeight = getLatestWeight(animal);
  const adg = computeADG(animal);
  const sortedWeights = getSortedWeights(animal).reverse();

  const handleAddWeight = (e) => {
    e.preventDefault();
    const kg = parseFloat(newWeightKg);
    if (!Number.isFinite(kg) || kg <= 0) return;
    onAddWeight(animal.id, {
      id: uid('w'),
      date: newWeightDate || today,
      kg,
      note: newWeightNote.trim() || 'Scale weigh-in',
    });
    setNewWeightKg('');
    setNewWeightNote('');
  };

  const handleQuickVet = (e) => {
    e.preventDefault();
    if (!vetForm.title.trim()) return;
    const wDays = Math.max(0, parseInt(vetForm.withdrawalDays, 10) || 0);
    onAddHealthLog({
      id: uid('hl'),
      animalId: animal.id,
      date: today,
      type: vetForm.type,
      title: vetForm.title.trim(),
      medication: vetForm.medication.trim() || 'None',
      dosage: vetForm.dosage.trim() || '—',
      withdrawalDays: wDays,
      withdrawalEndDate: wDays > 0 ? addDaysISO(today, wDays) : '',
      nextDueDate: vetForm.nextDueDate || '',
      vetOrTech: vetForm.vetOrTech.trim() || 'On-site Staff',
      status: wDays > 0 ? 'Active Withdrawal' : vetForm.nextDueDate ? 'Scheduled' : 'Completed',
      notes: vetForm.notes.trim(),
    });
    setVetForm({
      type: 'Vaccination',
      title: '',
      medication: '',
      dosage: '',
      withdrawalDays: '0',
      nextDueDate: '',
      vetOrTech: '',
      notes: '',
    });
  };

  const handleQuickHarvest = (e) => {
    e.preventDefault();
    const qty = parseFloat(harvestForm.quantity);
    if (!onAddHarvestLog || !Number.isFinite(qty) || qty <= 0) return;
    onAddHarvestLog({
      id: uid('hv'),
      date: harvestForm.date || today,
      animalId: animal.id,
      species: animal.species,
      productType: harvestForm.productType,
      category: harvestForm.category,
      quantity: qty,
      unit: harvestForm.unit,
      grade: harvestForm.grade,
      notes: harvestForm.notes.trim(),
    });
    setHarvestForm((prev) => ({ ...prev, quantity: '', notes: '' }));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-primary/55 flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="hb-panel rounded-[3px] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Navy Corporate Header */}
        <div className="hb-navy-bar text-white px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold bg-white/15 px-2 py-0.5 rounded-[2px]">
                {animal.earTag}
              </span>
              <span className="text-sm sm:text-base font-bold truncate">
                {animal.name}
              </span>
              <span className="text-xs text-white/75 hidden sm:inline">
                {animal.species} · {animal.breed}
              </span>
            </div>
            <div className="text-[11px] font-mono text-white/70 mt-0.5">
              {animal.recordType === 'Batch' ? `Batch (${getAnimalHeadcount(animal)} head) · ` : ''}
              {animal.sex} · Age {formatAge(animal.dob, today)} · DOB {formatDate(animal.dob)} · {animal.paddock}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge label={animal.status} tone={animalStatusTone(animal.status)} />
            <button
              type="button"
              onClick={onClose}
              className="text-white/80 hover:text-white p-1"
              aria-label="Close animal dossier"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Alerts Banner */}
        {alerts.length > 0 && (
          <div className="bg-accent/15 border-b border-accent/40 px-4 py-2 flex flex-wrap items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-accent shrink-0" />
            {alerts.map((al, i) => (
              <span key={i} className="text-xs font-mono font-semibold text-primary">
                [{al.label}] {al.detail}
                {i < alerts.length - 1 ? '  |' : ''}
              </span>
            ))}
          </div>
        )}

        {/* Sub-Navigation Tabs */}
        <div className="hb-chrome-bar px-4 flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'overview', label: 'Profile & Lineage', icon: GitBranch },
            { id: 'weights', label: `Weight & ADG (${animal.weightHistory.length})`, icon: Scale },
            { id: 'health', label: `Health & Vet (${animalHealth.length})`, icon: Stethoscope },
            { id: 'breeding', label: `Breeding (${animalBreeding.length})`, icon: HeartPulse },
            { id: 'harvest', label: `Harvests (${animalHarvests.length})`, icon: Boxes },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
                  active
                    ? 'border-primary text-primary bg-white/70'
                    : 'border-transparent text-secondary hover:text-primary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4 bg-white">
          {tab === 'overview' && (
            <div className="space-y-4">
              {/* Quick Status & Paddock Update */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 hb-panel-inset p-3 rounded-[3px]">
                <div>
                  <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                    Current Status
                  </label>
                  <select
                    value={animal.status}
                    onChange={(e) => onUpdateAnimal(animal.id, { status: e.target.value })}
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
                  <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                    Paddock / Pen Location
                  </label>
                  <input
                    value={animal.paddock}
                    onChange={(e) => onUpdateAnimal(animal.id, { paddock: e.target.value })}
                    className="hb-input"
                  />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                    Latest Weight
                  </div>
                  <div className="font-mono text-base font-bold text-primary pt-1">
                    {latestWeight ? `${latestWeight.kg} kg` : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                    Average Daily Gain
                  </div>
                  <div className="font-mono text-base font-bold text-primary pt-1">
                    {adg !== null ? `${adg >= 0 ? '+' : ''}${adg.toFixed(2)} kg/d` : '—'}
                  </div>
                </div>
              </div>

              {/* Lineage & Parentage */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="hb-panel-inset p-3 rounded-[3px]">
                  <div className="text-[10px] font-mono font-bold uppercase text-secondary mb-1.5">
                    SIRE (FATHER)
                  </div>
                  {sire ? (
                    <button
                      type="button"
                      onClick={() => onSelectAnimal(sire.id)}
                      className="text-left w-full hover:underline"
                    >
                      <div className="font-mono text-xs font-bold text-primary">{sire.earTag}</div>
                      <div className="text-xs text-primary font-semibold">{sire.name}</div>
                      <div className="text-[11px] text-secondary">{sire.breed}</div>
                    </button>
                  ) : (
                    <div className="text-xs text-secondary font-mono">EXTERNAL / UNRECORDED</div>
                  )}
                </div>

                <div className="hb-panel-inset p-3 rounded-[3px]">
                  <div className="text-[10px] font-mono font-bold uppercase text-secondary mb-1.5">
                    DAM (MOTHER)
                  </div>
                  {dam ? (
                    <button
                      type="button"
                      onClick={() => onSelectAnimal(dam.id)}
                      className="text-left w-full hover:underline"
                    >
                      <div className="font-mono text-xs font-bold text-primary">{dam.earTag}</div>
                      <div className="text-xs text-primary font-semibold">{dam.name}</div>
                      <div className="text-[11px] text-secondary">{dam.breed}</div>
                    </button>
                  ) : (
                    <div className="text-xs text-secondary font-mono">EXTERNAL / UNRECORDED</div>
                  )}
                </div>

                <div className="hb-panel-inset p-3 rounded-[3px]">
                  <div className="text-[10px] font-mono font-bold uppercase text-secondary mb-1.5">
                    REGISTERED OFFSPRING ({offspring.length})
                  </div>
                  {offspring.length === 0 ? (
                    <div className="text-xs text-secondary font-mono">NONE LINKED</div>
                  ) : (
                    <div className="space-y-1">
                      {offspring.map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => onSelectAnimal(o.id)}
                          className="block text-left text-xs font-mono font-semibold text-primary hover:underline"
                        >
                          {o.earTag} · {o.name} ({o.sex})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Notes & Record Controls */}
              <div>
                <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                  Profile Notes
                </label>
                <textarea
                  rows={3}
                  value={animal.notes || ''}
                  onChange={(e) => onUpdateAnimal(animal.id, { notes: e.target.value })}
                  className="hb-input"
                />
              </div>

              <div className="flex justify-end pt-2 border-t border-secondary/20">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAnimal(animal.id);
                    onClose();
                  }}
                  className="hb-btn-secondary text-accent border-accent/40 hover:border-accent"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Record
                </button>
              </div>
            </div>
          )}

          {tab === 'weights' && (
            <div className="space-y-4">
              <WeightChart weights={animal.weightHistory} />

              <form
                onSubmit={handleAddWeight}
                className="hb-panel-inset p-3 rounded-[3px] grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
              >
                <div>
                  <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                    Weight (kg) *
                  </label>
                  <input
                    required
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={newWeightKg}
                    onChange={(e) => setNewWeightKg(e.target.value)}
                    placeholder="e.g. 210.5"
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                    Weigh Date
                  </label>
                  <input
                    type="date"
                    value={newWeightDate}
                    onChange={(e) => setNewWeightDate(e.target.value)}
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                    Note
                  </label>
                  <input
                    value={newWeightNote}
                    onChange={(e) => setNewWeightNote(e.target.value)}
                    placeholder="Monthly check"
                    className="hb-input"
                  />
                </div>
                <button type="submit" className="hb-btn-primary justify-center">
                  <Plus className="w-3.5 h-3.5" />
                  Log Weigh-In
                </button>
              </form>

              <div className="hb-panel rounded-[3px] overflow-hidden">
                <table className="hb-table w-full border-collapse">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Weight (kg)</th>
                      <th>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedWeights.map((w) => (
                      <tr key={w.id}>
                        <td className="font-mono">{formatDate(w.date)}</td>
                        <td className="font-mono font-bold tabular-nums">{w.kg} kg</td>
                        <td className="text-secondary">{w.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'health' && (
            <div className="space-y-4">
              <form
                onSubmit={handleQuickVet}
                className="hb-panel-inset p-3 rounded-[3px] space-y-2.5"
              >
                <div className="text-[11px] font-mono font-bold uppercase text-primary">
                  LOG VETERINARY / HEALTH EVENT FOR {animal.earTag}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    value={vetForm.type}
                    onChange={(e) => setVetForm({ ...vetForm, type: e.target.value })}
                    className="hb-input"
                  >
                    {HEALTH_TYPES.map((ht) => (
                      <option key={ht} value={ht}>
                        {ht}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={vetForm.title}
                    onChange={(e) => setVetForm({ ...vetForm, title: e.target.value })}
                    placeholder="Procedure / Vaccine Title *"
                    className="hb-input sm:col-span-2"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <input
                    value={vetForm.medication}
                    onChange={(e) => setVetForm({ ...vetForm, medication: e.target.value })}
                    placeholder="Medication / Product"
                    className="hb-input"
                  />
                  <input
                    value={vetForm.dosage}
                    onChange={(e) => setVetForm({ ...vetForm, dosage: e.target.value })}
                    placeholder="Dosage (e.g. 2mL SC)"
                    className="hb-input"
                  />
                  <input
                    type="number"
                    min="0"
                    value={vetForm.withdrawalDays}
                    onChange={(e) => setVetForm({ ...vetForm, withdrawalDays: e.target.value })}
                    placeholder="Withdrawal Days"
                    className="hb-input font-mono"
                    title="Withdrawal period in days"
                  />
                  <input
                    type="date"
                    value={vetForm.nextDueDate}
                    onChange={(e) => setVetForm({ ...vetForm, nextDueDate: e.target.value })}
                    className="hb-input font-mono"
                    title="Next due / follow-up date"
                  />
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="hb-btn-primary">
                    <Plus className="w-3.5 h-3.5" />
                    Record Health Event
                  </button>
                </div>
              </form>

              <div className="hb-panel rounded-[3px] overflow-hidden">
                <table className="hb-table w-full border-collapse">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type &amp; Title</th>
                      <th>Medication / Dose</th>
                      <th>Withdrawal</th>
                      <th>Next Due</th>
                    </tr>
                  </thead>
                  <tbody>
                    {animalHealth.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-6 text-xs font-mono text-secondary">
                          NO VETERINARY LOGS FOR THIS ANIMAL
                        </td>
                      </tr>
                    ) : (
                      animalHealth.map((h) => (
                        <tr key={h.id}>
                          <td className="font-mono whitespace-nowrap">{formatDate(h.date)}</td>
                          <td>
                            <div className="font-semibold text-primary">{h.title}</div>
                            <div className="text-[11px] font-mono text-secondary">{h.type}</div>
                          </td>
                          <td>
                            <div>{h.medication}</div>
                            <div className="text-[11px] font-mono text-secondary">{h.dosage}</div>
                          </td>
                          <td>
                            {isWithdrawalActive(h, today) ? (
                              <StatusBadge
                                label={`HOLD -> ${formatDate(h.withdrawalEndDate)}`}
                                tone="accentSolid"
                              />
                            ) : h.withdrawalDays > 0 ? (
                              <StatusBadge label="Cleared" tone="secondary" />
                            ) : (
                              <span className="text-xs text-secondary">None</span>
                            )}
                          </td>
                          <td className="font-mono text-xs text-secondary">
                            {formatDate(h.nextDueDate)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'breeding' && (
            <div className="hb-panel rounded-[3px] overflow-hidden">
              <table className="hb-table w-full border-collapse">
                <thead>
                  <tr>
                    <th>Mating Date</th>
                    <th>Role / Partner</th>
                    <th>Method</th>
                    <th>Expected / Actual Birth</th>
                    <th>Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {animalBreeding.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-6 text-xs font-mono text-secondary">
                        NO BREEDING RECORDS LINKED
                      </td>
                    </tr>
                  ) : (
                    animalBreeding.map((b) => {
                      const isDam = b.damId === animal.id;
                      const partner = animalById[isDam ? b.sireId : b.damId];
                      return (
                        <tr key={b.id}>
                          <td className="font-mono">{formatDate(b.matingDate)}</td>
                          <td>
                            <span className="text-[11px] font-mono uppercase text-secondary mr-1.5">
                              {isDam ? 'DAM ×' : 'SIRE ×'}
                            </span>
                            {partner ? (
                              <button
                                type="button"
                                onClick={() => onSelectAnimal(partner.id)}
                                className="font-mono font-bold text-primary hover:underline"
                              >
                                {partner.earTag} ({partner.name})
                              </button>
                            ) : (
                              <span className="text-secondary">External</span>
                            )}
                          </td>
                          <td>{b.method}</td>
                          <td className="font-mono text-xs">
                            {b.actualBirthDate
                              ? `Born ${formatDate(b.actualBirthDate)}${b.liveBorn ? ` (${b.liveBorn} alive)` : ''}`
                              : `Due ${formatDate(b.expectedDueDate)}`}
                          </td>
                          <td>
                            <StatusBadge label={b.outcome} tone={breedingOutcomeTone(b.outcome)} />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'harvest' && (
            <div className="space-y-4">
              {harvestSummary.totals.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {harvestSummary.totals.map((item) => (
                    <div
                      key={`${item.productType}_${item.unit}`}
                      className="hb-panel-inset p-2.5 rounded-[3px]"
                    >
                      <div className="text-[10px] font-mono uppercase text-secondary truncate">
                        {item.productType}
                      </div>
                      <div className="font-mono text-base font-bold text-primary mt-0.5">
                        {formatQty(item.totalQty)}{' '}
                        <span className="text-xs font-normal text-secondary">{item.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {onAddHarvestLog && (
                <form
                  onSubmit={handleQuickHarvest}
                  className="hb-panel-inset p-3 rounded-[3px] grid grid-cols-1 sm:grid-cols-6 gap-2.5 items-end"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                      Product ({animal.species})
                    </label>
                    <select
                      value={harvestForm.productType}
                      onChange={(e) => {
                        const match = speciesProducts.find((p) => p.name === e.target.value);
                        setHarvestForm({
                          ...harvestForm,
                          productType: e.target.value,
                          category: match?.category || harvestForm.category,
                          unit: match?.defaultUnit || harvestForm.unit,
                        });
                      }}
                      className="hb-input"
                    >
                      {speciesProducts.map((p) => (
                        <option key={p.name} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                      Quantity *
                    </label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={harvestForm.quantity}
                      onChange={(e) =>
                        setHarvestForm({ ...harvestForm, quantity: e.target.value })
                      }
                      placeholder="0.0"
                      className="hb-input font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                      Unit
                    </label>
                    <select
                      value={harvestForm.unit}
                      onChange={(e) => setHarvestForm({ ...harvestForm, unit: e.target.value })}
                      className="hb-input font-mono"
                    >
                      {HARVEST_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                      Grade
                    </label>
                    <select
                      value={harvestForm.grade}
                      onChange={(e) => setHarvestForm({ ...harvestForm, grade: e.target.value })}
                      className="hb-input"
                    >
                      {HARVEST_GRADES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <button type="submit" className="hb-btn-primary w-full justify-center">
                      <Plus className="w-3.5 h-3.5" />
                      Log Yield
                    </button>
                  </div>
                </form>
              )}

              <div className="hb-panel rounded-[3px] overflow-hidden">
                <table className="hb-table w-full border-collapse">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Quantity</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {animalHarvests.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-6 text-xs font-mono text-secondary">
                          NO HARVEST LOGS FOR THIS ANIMAL / FLOCK
                        </td>
                      </tr>
                    ) : (
                      animalHarvests.map((h) => (
                        <tr key={h.id}>
                          <td className="font-mono whitespace-nowrap">{formatDate(h.date)}</td>
                          <td className="font-semibold text-primary">{h.productType}</td>
                          <td>
                            <StatusBadge
                              label={h.category === 'Terminal / Processing' ? 'Terminal' : 'Renewable'}
                              tone={harvestCategoryTone(h.category)}
                            />
                          </td>
                          <td className="font-mono font-bold">
                            {formatQty(h.quantity)} {h.unit}
                          </td>
                          <td className="text-xs text-secondary">{h.grade}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
