import React, { useEffect, useMemo, useState } from 'react';
import {
  Baby,
  CalendarClock,
  CheckCircle2,
  HeartPulse,
  Layers,
  Plus,
  Users,
  X,
} from 'lucide-react';
import {
  BREEDING_METHODS,
  BREEDING_OUTCOMES,
  GESTATION_DAYS,
  SEX_OPTIONS,
  SPECIES_META,
  addDaysISO,
  daysBetween,
  formatDate,
  formatIncrementedTag,
  generateNextTagSeed,
  getAnimalHeadcount,
  todayISO,
  uid,
} from '../data/herdModel.js';
import { StatusBadge, breedingOutcomeTone } from './StatusBadge.jsx';

export function BreedingView({
  animals,
  breedingLogs,
  onAddBreedingLog,
  onUpdateBreedingLog,
  onRegisterBirthEvent,
  onSelectAnimal,
}) {
  const today = todayISO();
  const [outcomeFilter, setOutcomeFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [birthModalRecord, setBirthModalRecord] = useState(null);
  const [quickBirthMode, setQuickBirthMode] = useState(false);

  const females = useMemo(
    () =>
      animals.filter(
        (a) => (a.sex === 'Female' || a.recordType === 'Batch') && a.status !== 'Deceased'
      ),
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
    damId: females[0]?.id || '',
    sireId: '',
    birthDate: today,
    liveBorn: '1',
    stillbornOrUnhatched: '0',
    avgBirthWeightKg: '',
    registrationMode: 'individual', // 'individual' | 'batch' | 'none'
    tagPrefix: 'BOV',
    startTagNum: 104,
    baseName: '',
    sexMode: 'Mixed', // 'Mixed' | 'Female' | 'Male'
    paddock: 'Nursery Pen',
    notes: '',
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowAdd(false);
        setBirthModalRecord(null);
        setQuickBirthMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
        .filter((b) => b.outcome === 'Pregnant' || b.outcome === 'Incubating')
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

  const openBirthModalForRecord = (br) => {
    const dam = animalById[br.damId];
    const sp = br.species || dam?.species || 'Cattle';
    const meta = SPECIES_META[sp] || SPECIES_META.Cattle;
    const { prefix, startNumber } = generateNextTagSeed(animals, sp);
    const defaultCount = sp === 'Swine' ? '10' : sp === 'Poultry' ? '18' : sp === 'Rabbit' ? '6' : '1';

    setQuickBirthMode(false);
    setBirthModalRecord(br);
    setBirthForm({
      damId: br.damId,
      sireId: br.sireId || '',
      birthDate: today,
      liveBorn: defaultCount,
      stillbornOrUnhatched: '0',
      avgBirthWeightKg: String(meta.defaultBirthWeightKg ?? ''),
      registrationMode: meta.defaultRegMode || 'individual',
      tagPrefix: prefix,
      startTagNum: startNumber,
      baseName: `${dam?.name || sp} ${meta.eventLabel === 'Hatching' ? 'Hatch' : 'Offspring'}`,
      sexMode: sp === 'Poultry' || sp === 'Rabbit' ? 'Mixed' : 'Female',
      paddock: dam?.paddock || 'Nursery Pen',
      notes: '',
    });
  };

  const openQuickBirthModal = () => {
    const dam = females[0];
    const sp = dam?.species || 'Cattle';
    const meta = SPECIES_META[sp] || SPECIES_META.Cattle;
    const { prefix, startNumber } = generateNextTagSeed(animals, sp);

    setBirthModalRecord(null);
    setQuickBirthMode(true);
    setBirthForm({
      damId: dam?.id || '',
      sireId: '',
      birthDate: today,
      liveBorn: sp === 'Swine' ? '10' : sp === 'Poultry' ? '18' : sp === 'Rabbit' ? '6' : '1',
      stillbornOrUnhatched: '0',
      avgBirthWeightKg: String(meta.defaultBirthWeightKg ?? ''),
      registrationMode: meta.defaultRegMode || 'individual',
      tagPrefix: prefix,
      startTagNum: startNumber,
      baseName: `${dam?.name || sp} ${meta.eventLabel === 'Hatching' ? 'Hatch' : 'Litter'}`,
      sexMode: 'Mixed',
      paddock: dam?.paddock || 'Nursery Pen',
      notes: '',
    });
  };

  const handleQuickBirthDamChange = (damId) => {
    const dam = animalById[damId];
    const sp = dam?.species || 'Cattle';
    const meta = SPECIES_META[sp] || SPECIES_META.Cattle;
    const { prefix, startNumber } = generateNextTagSeed(animals, sp);
    setBirthForm((prev) => ({
      ...prev,
      damId,
      sireId: '',
      tagPrefix: prefix,
      startTagNum: startNumber,
      avgBirthWeightKg: String(meta.defaultBirthWeightKg ?? ''),
      registrationMode: meta.defaultRegMode || 'individual',
      paddock: dam?.paddock || prev.paddock,
      baseName: `${dam?.name || sp} ${meta.eventLabel === 'Hatching' ? 'Hatch' : 'Litter'}`,
    }));
  };

  const handleAddMating = (e) => {
    e.preventDefault();
    if (!form.damId) return;
    const outcome =
      form.method === 'Clutch Incubation' && form.outcome === 'Pregnant'
        ? 'Incubating'
        : form.outcome;
    onAddBreedingLog({
      id: uid('br'),
      damId: form.damId,
      sireId: form.sireId || '',
      species: damSpecies,
      method: form.method,
      matingDate: form.matingDate || today,
      expectedDueDate: computedDueDate,
      actualBirthDate: '',
      outcome,
      offspringIds: [],
      liveBorn: 0,
      stillbornOrUnhatched: 0,
      avgBirthWeightKg: null,
      registrationMode: '',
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

  const isBirthModalOpen = Boolean(birthModalRecord) || quickBirthMode;
  const activeBirthDam = animalById[birthModalRecord?.damId || birthForm.damId];
  const activeBirthSire = animalById[birthModalRecord?.sireId || birthForm.sireId];
  const activeBirthSpecies = birthModalRecord?.species || activeBirthDam?.species || 'Cattle';
  const activeBirthMeta = SPECIES_META[activeBirthSpecies] || SPECIES_META.Cattle;
  const quickBirthSires = animals.filter(
    (a) => a.species === activeBirthSpecies && a.sex === 'Male'
  );

  const liveCountNum = Math.max(0, parseInt(birthForm.liveBorn, 10) || 0);
  const lossCountNum = Math.max(0, parseInt(birthForm.stillbornOrUnhatched, 10) || 0);
  const totalCountNum = liveCountNum + lossCountNum;
  const startNum = Math.max(1, parseInt(birthForm.startTagNum, 10) || 1);

  const tagPreview = useMemo(() => {
    if (liveCountNum <= 0) return 'No live offspring records to generate';
    if (birthForm.registrationMode === 'batch') {
      return `1 linked batch record: ${formatIncrementedTag(birthForm.tagPrefix, startNum)} (${liveCountNum} head)`;
    }
    if (birthForm.registrationMode === 'none') {
      return 'Count logged on breeding record only (no new registry entries)';
    }
    const first = formatIncrementedTag(birthForm.tagPrefix, startNum);
    if (liveCountNum === 1) return `1 individual record: ${first}`;
    const last = formatIncrementedTag(birthForm.tagPrefix, startNum + liveCountNum - 1);
    return `${liveCountNum} individual records: ${first} through ${last}`;
  }, [liveCountNum, birthForm.registrationMode, birthForm.tagPrefix, startNum]);

  const handleRecordBirth = (e) => {
    e.preventDefault();
    const damId = birthModalRecord?.damId || birthForm.damId;
    const sireId = birthModalRecord?.sireId || birthForm.sireId || '';
    if (!damId || totalCountNum <= 0) return;

    const dam = animalById[damId];
    const sire = animalById[sireId];
    const sp = birthModalRecord?.species || dam?.species || 'Cattle';
    const meta = SPECIES_META[sp] || SPECIES_META.Cattle;
    const avgWeight = parseFloat(birthForm.avgBirthWeightKg);
    const hasWeight = Number.isFinite(avgWeight) && avgWeight > 0;
    const breedLabel =
      dam && sire && dam.breed !== sire.breed
        ? `${sire.breed} x ${dam.breed}`
        : dam?.breed || 'Crossbred';
    const bDate = birthForm.birthDate || today;
    const cleanBase = birthForm.baseName.trim() || `${dam?.name || sp} ${meta.offspringTerm}`;

    const createdAnimals = [];

    if (liveCountNum > 0 && birthForm.registrationMode === 'individual') {
      for (let i = 0; i < liveCountNum; i += 1) {
        const tag = formatIncrementedTag(birthForm.tagPrefix, startNum + i);
        const assignedSex =
          birthForm.sexMode === 'Mixed'
            ? i % 2 === 0
              ? 'Female'
              : 'Male'
            : birthForm.sexMode;
        createdAnimals.push({
          id: uid(`ani_${i}`),
          earTag: tag,
          name: liveCountNum === 1 ? cleanBase : `${cleanBase} #${i + 1}`,
          recordType: 'Individual',
          headcount: 1,
          species: sp,
          breed: breedLabel,
          sex: assignedSex,
          dob: bDate,
          status: 'Active',
          paddock: birthForm.paddock.trim() || dam?.paddock || 'Nursery Pen',
          sireId,
          damId,
          weightHistory: hasWeight
            ? [{ id: uid(`w_${i}`), date: bDate, kg: avgWeight, note: 'Birth / hatch weight' }]
            : [],
          notes:
            birthForm.notes.trim() ||
            `Born in ${liveCountNum}-live ${meta.eventLabel.toLowerCase()} from ${dam?.earTag || damId}.`,
        });
      }
    } else if (liveCountNum > 0 && birthForm.registrationMode === 'batch') {
      const tag = formatIncrementedTag(birthForm.tagPrefix, startNum);
      createdAnimals.push({
        id: uid('ani_batch'),
        earTag: tag,
        name: `${cleanBase} (${liveCountNum} ${meta.offspringTerm.split(' ')[0]})`,
        recordType: 'Batch',
        headcount: liveCountNum,
        species: sp,
        breed: breedLabel,
        sex: birthForm.sexMode === 'Mixed' ? 'Mixed' : birthForm.sexMode,
        dob: bDate,
        status: 'Active',
        paddock: birthForm.paddock.trim() || dam?.paddock || 'Nursery Pen',
        sireId,
        damId,
        weightHistory: hasWeight
          ? [
              {
                id: uid('w_batch'),
                date: bDate,
                kg: avgWeight,
                note: 'Avg birth / hatch weight',
              },
            ]
          : [],
        notes:
          birthForm.notes.trim() ||
          `Linked ${meta.eventLabel.toLowerCase()} batch (${liveCountNum} alive, ${lossCountNum} stillborn/unhatched).`,
      });
    }

    onRegisterBirthEvent({
      existingBreedingId: birthModalRecord?.id || null,
      newBreedingRecord: birthModalRecord
        ? null
        : {
            id: uid('br'),
            damId,
            sireId,
            species: sp,
            method: sp === 'Poultry' ? 'Clutch Incubation' : 'Natural Service',
            matingDate: addDaysISO(bDate, -(meta.gestationDays || 114)),
            expectedDueDate: bDate,
            actualBirthDate: bDate,
            outcome: 'Delivered',
            offspringIds: createdAnimals.map((a) => a.id),
            liveBorn: liveCountNum,
            stillbornOrUnhatched: lossCountNum,
            avgBirthWeightKg: hasWeight ? avgWeight : null,
            registrationMode: birthForm.registrationMode,
            notes:
              birthForm.notes.trim() ||
              `${meta.eventLabel}: ${liveCountNum} alive, ${lossCountNum} stillborn/unhatched.`,
          },
      createdAnimals,
      birthMeta: {
        actualBirthDate: bDate,
        liveBorn: liveCountNum,
        stillbornOrUnhatched: lossCountNum,
        avgBirthWeightKg: hasWeight ? avgWeight : null,
        registrationMode: birthForm.registrationMode,
        notes:
          birthForm.notes.trim() ||
          birthModalRecord?.notes ||
          `${meta.eventLabel}: ${liveCountNum} alive, ${lossCountNum} stillborn/unhatched.`,
      },
    });

    setBirthModalRecord(null);
    setQuickBirthMode(false);
  };

  return (
    <div className="space-y-4">
      {/* Header & Gestation / Incubation Monitor */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="hb-chrome-bar px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-secondary">
              REPRODUCTION &amp; HATCHING // {activePregnancies.length} ACTIVE GESTATION / INCUBATION
            </div>
            <h1 className="text-base font-bold text-primary">
              Breeding, Multi-Offspring Birthing &amp; Hatching Logs
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
            <button type="button" onClick={openQuickBirthModal} className="hb-btn-secondary">
              <Baby className="w-3.5 h-3.5" />
              Log Birth / Hatch
            </button>
            <button type="button" onClick={() => setShowAdd(true)} className="hb-btn-primary">
              <Plus className="w-3.5 h-3.5" />
              Log Mating / AI
            </button>
          </div>
        </div>

        {/* Active Pregnancy & Incubation Countdown Cards */}
        {activePregnancies.length > 0 && (
          <div className="p-3.5 bg-surface/60 grid grid-cols-1 md:grid-cols-3 gap-3">
            {activePregnancies.map((br) => {
              const dam = animalById[br.damId];
              const sire = animalById[br.sireId];
              const daysLeft = daysBetween(today, br.expectedDueDate);
              const meta = SPECIES_META[br.species] || SPECIES_META.Cattle;
              const totalGest = meta.gestationDays || 150;
              const elapsed = Math.max(0, totalGest - (daysLeft ?? 0));
              const pct = Math.min(100, Math.max(5, Math.round((elapsed / totalGest) * 100)));

              return (
                <div key={br.id} className="hb-panel rounded-[3px] p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => dam && onSelectAnimal(dam.id)}
                        className="font-mono text-xs font-bold text-primary hover:underline truncate block"
                      >
                        {dam ? `${dam.earTag} · ${dam.name}` : br.damId}
                      </button>
                      <div className="text-[11px] text-secondary truncate">
                        {br.species} ({meta.typicalRange}) ·{' '}
                        {sire ? sire.earTag : br.method === 'Clutch Incubation' ? 'Incubator' : 'External'}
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
                    <span>
                      {br.outcome === 'Incubating' ? 'Hatch' : 'Due'} {formatDate(br.expectedDueDate)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openBirthModalForRecord(br)}
                      className="text-primary font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <Baby className="w-3 h-3" />
                      Record {meta.eventLabel}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Breeding & Delivery Table */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="hb-table w-full border-collapse">
            <thead>
              <tr>
                <th>Date Set / Mated</th>
                <th>Dam / Flock</th>
                <th>Sire / Method</th>
                <th>Expected / Actual</th>
                <th>Outcome</th>
                <th>Birth / Hatch Count</th>
                <th>Offspring Linked</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => {
                const dam = animalById[b.damId];
                const sire = animalById[b.sireId];
                const meta = SPECIES_META[b.species] || SPECIES_META.Cattle;
                const alive = Number(b.liveBorn) || 0;
                const lost = Number(b.stillbornOrUnhatched) || 0;
                const linkedCount = (b.offspringIds || []).length;

                return (
                  <tr key={b.id}>
                    <td className="font-mono whitespace-nowrap">{formatDate(b.matingDate)}</td>
                    <td className="whitespace-nowrap">
                      {dam ? (
                        <button
                          type="button"
                          onClick={() => onSelectAnimal(dam.id)}
                          className="text-left hover:underline"
                        >
                          <div className="font-mono font-bold text-primary">
                            {dam.earTag} · {dam.name}
                          </div>
                          <div className="text-[11px] text-secondary">{b.species}</div>
                        </button>
                      ) : (
                        b.damId
                      )}
                    </td>
                    <td className="whitespace-nowrap text-xs">
                      <div className="text-primary font-mono">
                        {sire ? (
                          <button
                            type="button"
                            onClick={() => onSelectAnimal(sire.id)}
                            className="hover:underline"
                          >
                            {sire.earTag} · {sire.name}
                          </button>
                        ) : (
                          <span className="text-secondary">
                            {b.method === 'Clutch Incubation' ? 'Flock Clutch' : 'External Sire'}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-secondary">{b.method}</div>
                    </td>
                    <td className="font-mono text-xs whitespace-nowrap">
                      {b.actualBirthDate ? (
                        <span className="text-primary font-semibold">
                          {meta.eventLabel === 'Hatching' ? 'Hatched' : 'Born'}{' '}
                          {formatDate(b.actualBirthDate)}
                        </span>
                      ) : (
                        <span className="text-secondary">
                          Due {formatDate(b.expectedDueDate)}
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap">
                      <StatusBadge label={b.outcome} tone={breedingOutcomeTone(b.outcome)} />
                    </td>
                    <td className="font-mono text-xs whitespace-nowrap">
                      {alive > 0 || lost > 0 ? (
                        <div>
                          <span className="font-bold text-primary">{alive} alive</span>
                          {lost > 0 ? (
                            <span className="text-accent ml-1.5">/ {lost} lost</span>
                          ) : null}
                          {b.avgBirthWeightKg ? (
                            <div className="text-[10px] text-secondary">
                              avg {b.avgBirthWeightKg} kg
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-secondary">-</span>
                      )}
                    </td>
                    <td>
                      {linkedCount > 0 ? (
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {(b.offspringIds || []).slice(0, 3).map((oid) => {
                            const kid = animalById[oid];
                            return (
                              <button
                                key={oid}
                                type="button"
                                onClick={() => kid && onSelectAnimal(kid.id)}
                                className="font-mono text-[11px] font-bold text-primary bg-surface border border-secondary/35 px-1.5 py-0.5 rounded-[2px] hover:border-primary"
                              >
                                {kid
                                  ? kid.recordType === 'Batch'
                                    ? `${kid.earTag} (${getAnimalHeadcount(kid)})`
                                    : kid.earTag
                                  : oid}
                              </button>
                            );
                          })}
                          {linkedCount > 3 && (
                            <span className="font-mono text-[10px] text-secondary px-1 py-0.5">
                              +{linkedCount - 3} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-secondary">-</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap">
                      {b.outcome === 'Pregnant' ||
                      b.outcome === 'Incubating' ||
                      b.outcome === 'Scheduled' ? (
                        <button
                          type="button"
                          onClick={() => openBirthModalForRecord(b)}
                          className="hb-btn-secondary py-1 px-2 text-[11px]"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Log {meta.eventLabel === 'Hatching' ? 'Hatch' : 'Birth'}
                        </button>
                      ) : (
                        <span className="font-mono text-[10px] text-secondary uppercase">
                          Closed
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Mating / AI / Incubation Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 bg-primary/55 flex items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <div
            className="hb-panel rounded-[3px] w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hb-navy-bar text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5" />
                LOG MATING, AI OR CLUTCH INCUBATION
              </span>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="text-white/80 hover:text-white"
                aria-label="Close breeding modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddMating} className="p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Dam / Breeding Flock *
                  </label>
                  <select
                    required
                    value={form.damId}
                    onChange={(e) => {
                      const nextDam = animalById[e.target.value];
                      const isPoultry = nextDam?.species === 'Poultry';
                      setForm({
                        ...form,
                        damId: e.target.value,
                        sireId: '',
                        method: isPoultry ? 'Clutch Incubation' : 'Natural Service',
                        outcome: isPoultry ? 'Incubating' : 'Pregnant',
                      });
                    }}
                    className="hb-input"
                  >
                    {females.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.earTag} · {f.name} ({f.species})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Sire (Father)
                  </label>
                  <select
                    value={form.sireId}
                    onChange={(e) => setForm({ ...form, sireId: e.target.value })}
                    className="hb-input"
                  >
                    <option value="">External / Flock / AI Straw</option>
                    {compatibleSires.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.earTag} · {s.name} ({s.breed})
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
                    {form.method === 'Clutch Incubation' ? 'Set Date' : 'Mating Date'}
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
                  placeholder="Heat observation, straw batch code, egg count set, or ultrasound date..."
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

      {/* Multi-Offspring Birthing & Hatching Modal */}
      {isBirthModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/55 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => {
            setBirthModalRecord(null);
            setQuickBirthMode(false);
          }}
        >
          <div
            className="hb-panel rounded-[3px] w-full max-w-2xl overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hb-navy-bar text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5" />
                RECORD {activeBirthMeta.eventLabel.toUpperCase()} &amp; REGISTER OFFSPRING
              </span>
              <button
                type="button"
                onClick={() => {
                  setBirthModalRecord(null);
                  setQuickBirthMode(false);
                }}
                className="text-white/80 hover:text-white"
                aria-label="Close birth modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordBirth} className="p-4 space-y-3.5">
              {/* Parentage Selection or Summary */}
              {quickBirthMode ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                      Dam / Parent Flock *
                    </label>
                    <select
                      required
                      value={birthForm.damId}
                      onChange={(e) => handleQuickBirthDamChange(e.target.value)}
                      className="hb-input"
                    >
                      {females.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.earTag} · {f.name} ({f.species})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                      Sire (Optional)
                    </label>
                    <select
                      value={birthForm.sireId}
                      onChange={(e) => setBirthForm({ ...birthForm, sireId: e.target.value })}
                      className="hb-input"
                    >
                      <option value="">External / Flock / Unrecorded</option>
                      {quickBirthSires.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.earTag} · {s.name} ({s.breed})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="hb-panel-inset p-2.5 rounded-[3px] text-xs font-mono text-secondary flex flex-wrap items-center justify-between gap-2">
                  <div>
                    Dam: <strong className="text-primary">{activeBirthDam?.earTag}</strong> ({activeBirthDam?.name}) ·
                    Sire: <strong className="text-primary">{activeBirthSire?.earTag || 'External'}</strong>
                  </div>
                  <span className="text-primary font-semibold">
                    {activeBirthSpecies} ({activeBirthMeta.typicalRange})
                  </span>
                </div>
              )}

              {/* Event Counts & Date */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    {activeBirthMeta.eventLabel} Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={birthForm.birthDate}
                    onChange={(e) => setBirthForm({ ...birthForm, birthDate: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Born Alive *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    max="200"
                    value={birthForm.liveBorn}
                    onChange={(e) => setBirthForm({ ...birthForm, liveBorn: e.target.value })}
                    className="hb-input font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    {activeBirthSpecies === 'Poultry' ? 'Unhatched' : 'Stillborn'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="200"
                    value={birthForm.stillbornOrUnhatched}
                    onChange={(e) =>
                      setBirthForm({ ...birthForm, stillbornOrUnhatched: e.target.value })
                    }
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Avg Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={birthForm.avgBirthWeightKg}
                    onChange={(e) =>
                      setBirthForm({ ...birthForm, avgBirthWeightKg: e.target.value })
                    }
                    placeholder="e.g. 1.4"
                    className="hb-input font-mono"
                  />
                </div>
              </div>

              {/* Registration Mode Selector */}
              <div className="hb-panel-inset p-3 rounded-[3px] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase font-bold text-primary">
                    OFFSPRING REGISTRY MODE (TOTAL: {totalCountNum} · ALIVE: {liveCountNum})
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    {
                      id: 'individual',
                      label: 'Bulk Individual IDs',
                      sub: 'Auto-increment ear tags',
                      icon: Users,
                    },
                    {
                      id: 'batch',
                      label: 'Linked Batch / Flock',
                      sub: 'Single litter or hatch lot',
                      icon: Layers,
                    },
                    {
                      id: 'none',
                      label: 'Log Counts Only',
                      sub: 'No new herd entries',
                      icon: CalendarClock,
                    },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = birthForm.registrationMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBirthForm({ ...birthForm, registrationMode: opt.id })}
                        className={`text-left p-2.5 rounded-[3px] border transition-colors ${
                          active
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-primary border-secondary/35 hover:border-primary'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          <Icon className="w-3.5 h-3.5" />
                          <span>{opt.label}</span>
                        </div>
                        <div
                          className={`text-[10px] font-mono mt-0.5 ${
                            active ? 'text-white/75' : 'text-secondary'
                          }`}
                        >
                          {opt.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Tag Prefix / Base Name / Sex / Paddock for Individual or Batch */}
                {birthForm.registrationMode !== 'none' && liveCountNum > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    <div>
                      <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                        Tag Prefix
                      </label>
                      <input
                        required
                        value={birthForm.tagPrefix}
                        onChange={(e) =>
                          setBirthForm({ ...birthForm, tagPrefix: e.target.value.toUpperCase() })
                        }
                        className="hb-input font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                        Start #
                      </label>
                      <input
                        required
                        type="number"
                        min="1"
                        value={birthForm.startTagNum}
                        onChange={(e) =>
                          setBirthForm({ ...birthForm, startTagNum: e.target.value })
                        }
                        className="hb-input font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                        Base Label
                      </label>
                      <input
                        required
                        value={birthForm.baseName}
                        onChange={(e) => setBirthForm({ ...birthForm, baseName: e.target.value })}
                        className="hb-input"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
                        Sex Assignment
                      </label>
                      <select
                        value={birthForm.sexMode}
                        onChange={(e) => setBirthForm({ ...birthForm, sexMode: e.target.value })}
                        className="hb-input"
                      >
                        <option value="Mixed">Mixed / Alternating</option>
                        {SEX_OPTIONS.filter((s) => s !== 'Mixed' && s !== 'Castrated').map((sx) => (
                          <option key={sx} value={sx}>
                            All {sx}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="text-[11px] font-mono text-primary bg-white border border-secondary/30 rounded-[2px] px-2.5 py-1.5">
                  PREVIEW: {tagPreview}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Nursery / Brooder Paddock
                  </label>
                  <input
                    value={birthForm.paddock}
                    onChange={(e) => setBirthForm({ ...birthForm, paddock: e.target.value })}
                    className="hb-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Delivery / Hatch Notes
                  </label>
                  <input
                    value={birthForm.notes}
                    onChange={(e) => setBirthForm({ ...birthForm, notes: e.target.value })}
                    placeholder="Vigor score, colostrum intake, hatch rate..."
                    className="hb-input"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-secondary/20">
                <button
                  type="button"
                  onClick={() => {
                    setBirthModalRecord(null);
                    setQuickBirthMode(false);
                  }}
                  className="hb-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="hb-btn-primary">
                  Save {activeBirthMeta.eventLabel} &amp; Link Offspring
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
