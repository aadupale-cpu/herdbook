import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Boxes,
  CalendarClock,
  ClipboardList,
  HeartPulse,
  Plus,
  ShieldAlert,
  Sprout,
  Stethoscope,
} from 'lucide-react';
import {
  SPECIES_LIST,
  computeADG,
  daysBetween,
  formatDate,
  formatQty,
  getAnimalAlerts,
  getAnimalHeadcount,
  getLatestWeight,
  isWithdrawalActive,
  summarizeHarvests,
  todayISO,
} from '../data/herdModel.js';
import { StatusBadge } from './StatusBadge.jsx';

export function DashboardView({
  state,
  onNavigate,
  onSelectAnimal,
  onQuickAddAnimal,
  onQuickLogHealth,
  onQuickLogHarvest,
}) {
  const today = todayISO();

  const metrics = useMemo(() => {
    const activeAnimals = state.animals.filter(
      (a) => a.status === 'Active' || a.status === 'Quarantined'
    );
    const activeHeadcount = activeAnimals.reduce(
      (sum, a) => sum + getAnimalHeadcount(a),
      0
    );
    const quarantinedCount = state.animals.filter((a) => a.status === 'Quarantined').length;
    const activeWithdrawals = state.healthLogs.filter((h) => isWithdrawalActive(h, today));
    const activePregnancies = state.breedingLogs.filter(
      (b) => b.outcome === 'Pregnant' || b.outcome === 'Incubating'
    );

    const upcomingBirths = activePregnancies
      .filter((b) => b.expectedDueDate && daysBetween(today, b.expectedDueDate) <= 30)
      .sort((a, b) => String(a.expectedDueDate).localeCompare(String(b.expectedDueDate)));

    const alertRows = [];
    for (const animal of state.animals) {
      const aAlerts = getAnimalAlerts(animal, state.healthLogs, state.breedingLogs, today);
      for (const al of aAlerts) {
        alertRows.push({ animal, ...al });
      }
    }

    const speciesCounts = SPECIES_LIST.map((sp) => {
      const spActive = activeAnimals.filter((a) => a.species === sp);
      const spAll = state.animals.filter((a) => a.species === sp);
      return {
        species: sp,
        activeHeads: spActive.reduce((sum, a) => sum + getAnimalHeadcount(a), 0),
        totalRecords: spAll.length,
      };
    }).filter((s) => s.totalRecords > 0);

    const harvest30d = summarizeHarvests(state.harvestLogs || [], 30, today);
    const readyCrops = state.crops.filter((c) => c.growthStatus === 'Ready').length;

    return {
      activeHeadcount,
      activeRecords: activeAnimals.length,
      totalRegistry: state.animals.length,
      quarantinedCount,
      activeWithdrawalsCount: activeWithdrawals.length,
      activePregnanciesCount: activePregnancies.length,
      upcomingBirths,
      alertRows,
      speciesCounts,
      harvest30d,
      readyCrops,
    };
  }, [state, today]);

  const animalById = useMemo(
    () => Object.fromEntries(state.animals.map((a) => [a.id, a])),
    [state.animals]
  );

  const maxSpeciesHeads = Math.max(1, ...metrics.speciesCounts.map((s) => s.activeHeads));

  return (
    <div className="space-y-4">
      {/* Executive Header Strip */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="hb-chrome-bar px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-secondary">
              OPERATIONS SUMMARY // {formatDate(today)}
            </div>
            <h1 className="text-base font-bold text-primary tracking-tight">
              Herd Control, Compliance &amp; Production Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onQuickAddAnimal} className="hb-btn-primary">
              <Plus className="w-3.5 h-3.5" />
              Register Animal
            </button>
            <button type="button" onClick={onQuickLogHarvest} className="hb-btn-secondary">
              <Boxes className="w-3.5 h-3.5" />
              Log Harvest
            </button>
            <button type="button" onClick={onQuickLogHealth} className="hb-btn-secondary">
              <Stethoscope className="w-3.5 h-3.5" />
              Log Vet Event
            </button>
          </div>
        </div>

        {/* 4-Column KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-secondary/25">
          <div className="p-4">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-secondary">
              <span>Active Headcount</span>
              <ClipboardList className="w-4 h-4 text-primary" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold tabular-nums text-primary">
                {metrics.activeHeadcount}
              </span>
              <span className="text-xs font-mono text-secondary">
                ({metrics.totalRegistry} profiles/flocks)
              </span>
            </div>
            <div className="mt-1 text-[11px] text-secondary">
              {metrics.quarantinedCount > 0
                ? `${metrics.quarantinedCount} in isolation pen`
                : 'All active pens clear'}
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-secondary">
              <span>Health &amp; Withdrawal Alerts</span>
              <ShieldAlert
                className={`w-4 h-4 ${
                  metrics.alertRows.length > 0 ? 'text-accent' : 'text-secondary'
                }`}
              />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                className={`text-2xl font-mono font-bold tabular-nums ${
                  metrics.alertRows.length > 0 ? 'text-accent' : 'text-primary'
                }`}
              >
                {metrics.alertRows.length}
              </span>
              <span className="text-xs font-mono text-secondary">
                ({metrics.activeWithdrawalsCount} withdrawal)
              </span>
            </div>
            <div className="mt-1 text-[11px] text-secondary">
              Active holds &amp; due checkups
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-secondary">
              <span>Gestation &amp; Clutches</span>
              <HeartPulse className="w-4 h-4 text-primary" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold tabular-nums text-primary">
                {metrics.activePregnanciesCount}
              </span>
              <span className="text-xs font-mono text-secondary">
                {metrics.upcomingBirths.length} due ≤ 30d
              </span>
            </div>
            <div className="mt-1 text-[11px] text-secondary">
              Multi-offspring births &amp; hatches
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-secondary">
              <span>30-Day Harvest Yields</span>
              <Boxes className="w-4 h-4 text-primary" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold tabular-nums text-primary">
                {metrics.harvest30d.count}
              </span>
              <span className="text-xs font-mono text-secondary">
                ({metrics.harvest30d.totals.length} products)
              </span>
            </div>
            <div className="mt-1 text-[11px] text-secondary">
              {metrics.harvest30d.renewableCount} live · {metrics.harvest30d.terminalCount} terminal
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left 7 cols: Alerts Queue + Recent Harvest Summary */}
        <div className="lg:col-span-7 space-y-4">
          <div className="hb-panel rounded-[3px] overflow-hidden flex flex-col">
            <div className="hb-chrome-bar px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-primary">
                <AlertTriangle className="w-3.5 h-3.5 text-accent" />
                Active Alerts &amp; Compliance Queue
              </div>
              <button
                type="button"
                onClick={() => onNavigate('health')}
                className="text-[11px] font-mono font-semibold text-primary hover:underline inline-flex items-center gap-1"
              >
                Vet Logs <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="divide-y divide-secondary/20">
              {metrics.alertRows.length === 0 ? (
                <div className="p-6 text-center text-xs font-mono text-secondary">
                  NO ACTIVE COMPLIANCE OR HEALTH ALERTS
                </div>
              ) : (
                metrics.alertRows.slice(0, 6).map((item, idx) => (
                  <button
                    key={`${item.animal.id}_${item.kind}_${idx}`}
                    type="button"
                    onClick={() => onSelectAnimal(item.animal.id)}
                    className="w-full text-left px-4 py-2.5 hover:bg-surface/80 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {item.animal.earTag}
                        </span>
                        <span className="text-xs font-semibold text-primary truncate">
                          {item.animal.name}
                        </span>
                        <span className="text-[11px] text-secondary">
                          ({item.animal.species})
                        </span>
                      </div>
                      <div className="text-xs text-secondary mt-0.5 truncate">
                        {item.detail}
                      </div>
                    </div>
                    <StatusBadge
                      label={item.label}
                      tone={item.severity === 'high' ? 'accentSolid' : 'accent'}
                    />
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Recent Animal Harvest & Production Yields */}
          <div className="hb-panel rounded-[3px] overflow-hidden">
            <div className="hb-chrome-bar px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-primary">
                <Boxes className="w-3.5 h-3.5 text-primary" />
                Recent Harvest &amp; Production Yields (30d)
              </div>
              <button
                type="button"
                onClick={() => onNavigate('harvest')}
                className="text-[11px] font-mono font-semibold text-primary hover:underline inline-flex items-center gap-1"
              >
                Harvest Ledger <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {metrics.harvest30d.totals.length === 0 ? (
                <div className="col-span-full text-center py-4 text-xs font-mono text-secondary">
                  NO HARVEST YIELDS LOGGED IN PAST 30 DAYS
                </div>
              ) : (
                metrics.harvest30d.totals.slice(0, 6).map((t) => (
                  <div
                    key={`${t.productType}_${t.unit}`}
                    className="hb-panel-inset rounded-[3px] p-2.5"
                  >
                    <div className="text-[11px] font-semibold text-primary truncate">
                      {t.productType}
                    </div>
                    <div className="font-mono text-base font-bold tabular-nums text-primary mt-0.5">
                      {formatQty(t.totalQty)}{' '}
                      <span className="text-[11px] font-normal text-secondary">{t.unit}</span>
                    </div>
                    <div className="text-[10px] font-mono text-secondary truncate mt-0.5">
                      {t.speciesList.join(', ')}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Species Breakdown + Upcoming Deliveries + Crops */}
        <div className="lg:col-span-5 space-y-4">
          {/* Species Distribution Panel */}
          <div className="hb-panel rounded-[3px] overflow-hidden">
            <div className="hb-chrome-bar px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-primary">
                <Activity className="w-3.5 h-3.5 text-primary" />
                Active Headcount by Species
              </div>
              <button
                type="button"
                onClick={() => onNavigate('herd')}
                className="text-[11px] font-mono font-semibold text-primary hover:underline inline-flex items-center gap-1"
              >
                Directory <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="p-4 space-y-2.5">
              {metrics.speciesCounts.map((s) => (
                <div key={s.species} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">{s.species}</span>
                    <span className="font-mono tabular-nums text-secondary">
                      {s.activeHeads} head · {s.totalRecords} record{s.totalRecords > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="h-2 bg-surface border border-secondary/30 rounded-[2px] overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{
                        width: `${Math.max(4, Math.round((s.activeHeads / maxSpeciesHeads) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Deliveries & Hatches Panel */}
          <div className="hb-panel rounded-[3px] overflow-hidden">
            <div className="hb-chrome-bar px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-primary">
                <CalendarClock className="w-3.5 h-3.5 text-primary" />
                Upcoming Births &amp; Hatches (≤ 30d)
              </div>
              <button
                type="button"
                onClick={() => onNavigate('breeding')}
                className="text-[11px] font-mono font-semibold text-primary hover:underline inline-flex items-center gap-1"
              >
                Breeding <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="divide-y divide-secondary/20">
              {metrics.upcomingBirths.length === 0 ? (
                <div className="p-4 text-xs font-mono text-secondary text-center">
                  NO DELIVERIES OR HATCHES DUE WITHIN 30 DAYS
                </div>
              ) : (
                metrics.upcomingBirths.map((br) => {
                  const dam = animalById[br.damId];
                  const daysLeft = daysBetween(today, br.expectedDueDate);
                  return (
                    <div
                      key={br.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => dam && onSelectAnimal(dam.id)}
                          className="font-mono font-bold text-primary hover:underline truncate block"
                        >
                          {dam ? `${dam.earTag} · ${dam.name}` : br.damId}
                        </button>
                        <div className="text-[11px] text-secondary truncate">
                          {br.species} · {br.method} · Due {formatDate(br.expectedDueDate)}
                        </div>
                      </div>
                      <StatusBadge
                        label={daysLeft <= 0 ? 'DUE NOW' : `${daysLeft}D LEFT`}
                        tone={daysLeft <= 10 ? 'accentSolid' : 'accent'}
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Lightweight Crop Status Strip */}
          <div className="hb-panel rounded-[3px] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sprout className="w-4 h-4 text-primary" />
              <div>
                <div className="text-xs font-bold text-primary">
                  Forage &amp; Crop Plots ({state.crops.length} tracked)
                </div>
                <div className="text-[11px] text-secondary">
                  {metrics.readyCrops} plot(s) ready for harvest
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('crops')}
              className="hb-btn-secondary"
            >
              View Crops
            </button>
          </div>
        </div>
      </div>

      {/* Recent Weight Performance Table */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="hb-chrome-bar px-4 py-2 flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
            Active Herd Weight &amp; ADG Snapshot
          </span>
          <span className="text-[11px] font-mono text-secondary">
            CLICK ANY ROW TO OPEN ANIMAL DOSSIER
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="hb-table w-full border-collapse">
            <thead>
              <tr>
                <th>Ear Tag</th>
                <th>Name / Breed</th>
                <th>Species</th>
                <th>Location</th>
                <th>Latest Weight</th>
                <th>ADG</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {state.animals
                .filter((a) => a.status === 'Active' || a.status === 'Quarantined')
                .slice(0, 6)
                .map((animal) => {
                  const latest = getLatestWeight(animal);
                  const adg = computeADG(animal);
                  return (
                    <tr
                      key={animal.id}
                      onClick={() => onSelectAnimal(animal.id)}
                      className="cursor-pointer"
                    >
                      <td className="font-mono font-bold text-primary">{animal.earTag}</td>
                      <td>
                        <div className="font-semibold text-primary">{animal.name}</div>
                        <div className="text-[11px] text-secondary">{animal.breed}</div>
                      </td>
                      <td>{animal.species}</td>
                      <td className="text-secondary">{animal.paddock}</td>
                      <td className="font-mono tabular-nums">
                        {latest ? `${latest.kg} kg` : '-'}
                      </td>
                      <td className="font-mono tabular-nums text-secondary">
                        {adg !== null ? `${adg >= 0 ? '+' : ''}${adg.toFixed(2)} kg/d` : '-'}
                      </td>
                      <td>
                        <StatusBadge
                          label={animal.status}
                          tone={animal.status === 'Quarantined' ? 'accentSolid' : 'primary'}
                        />
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
