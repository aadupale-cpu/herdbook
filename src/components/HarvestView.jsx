import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  Download,
  PackagePlus,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  HARVEST_CATEGORIES,
  HARVEST_GRADES,
  HARVEST_UNITS,
  SPECIES_LIST,
  buildHarvestCSV,
  formatDate,
  formatQty,
  getAnimalHeadcount,
  getProductsForSpecies,
  isWithdrawalActive,
  summarizeHarvests,
  todayISO,
  triggerDownload,
  uid,
} from '../data/herdModel.js';
import { StatusBadge, harvestCategoryTone } from './StatusBadge.jsx';

export function HarvestView({
  animals,
  healthLogs,
  harvestLogs,
  customHarvestProducts,
  onAddHarvestLog,
  onDeleteHarvestLog,
  onAddCustomProduct,
  onSelectAnimal,
  openHarvestModalSignal,
  onResetHarvestSignal,
}) {
  const today = todayISO();
  const [query, setQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [animalFilter, setAnimalFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);

  const isAddOpen = showAdd || openHarvestModalSignal;
  const closeAdd = () => {
    setShowAdd(false);
    if (onResetHarvestSignal) onResetHarvestSignal();
  };

  const animalById = useMemo(
    () => Object.fromEntries(animals.map((a) => [a.id, a])),
    [animals]
  );

  const defaultAnimal = animals[0] || null;
  const defaultSpecies = defaultAnimal?.species || 'Cattle';
  const defaultProduct = getProductsForSpecies(defaultSpecies, customHarvestProducts)[0];

  const [form, setForm] = useState({
    date: today,
    animalId: defaultAnimal?.id || '',
    species: defaultSpecies,
    productType: defaultProduct?.name || 'Milk',
    category: defaultProduct?.category || 'Renewable / Live',
    quantity: '',
    unit: defaultProduct?.defaultUnit || 'liters',
    grade: 'Grade A / Prime',
    notes: '',
  });

  const [customForm, setCustomForm] = useState({
    species: 'Cattle',
    name: '',
    category: 'Renewable / Live',
    defaultUnit: 'kg',
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showCustomModal) setShowCustomModal(false);
        else if (isAddOpen) closeAdd();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAddOpen, showCustomModal]);

  const activeSpecies = useMemo(() => {
    const ani = animalById[form.animalId];
    return ani?.species || form.species || 'Cattle';
  }, [animalById, form.animalId, form.species]);

  const availableProducts = useMemo(
    () => getProductsForSpecies(activeSpecies, customHarvestProducts),
    [activeSpecies, customHarvestProducts]
  );

  const selectedAnimalWithdrawals = useMemo(() => {
    if (!form.animalId) return [];
    return healthLogs.filter(
      (h) => h.animalId === form.animalId && isWithdrawalActive(h, today)
    );
  }, [form.animalId, healthLogs, today]);

  const handleAnimalChange = (newAnimalId) => {
    const ani = animalById[newAnimalId];
    const sp = ani?.species || form.species;
    const prods = getProductsForSpecies(sp, customHarvestProducts);
    const first = prods[0];
    setForm((prev) => ({
      ...prev,
      animalId: newAnimalId,
      species: sp,
      productType: first?.name || prev.productType,
      category: first?.category || prev.category,
      unit: first?.defaultUnit || prev.unit,
    }));
  };

  const handleProductChange = (prodName) => {
    const match = availableProducts.find((p) => p.name === prodName);
    setForm((prev) => ({
      ...prev,
      productType: prodName,
      category: match?.category || prev.category,
      unit: match?.defaultUnit || prev.unit,
    }));
  };

  const summary30d = useMemo(
    () => summarizeHarvests(harvestLogs, 30, today),
    [harvestLogs, today]
  );
  const summaryAll = useMemo(
    () => summarizeHarvests(harvestLogs, null, today),
    [harvestLogs, today]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...harvestLogs]
      .filter((h) => {
        const ani = animalById[h.animalId];
        const sp = h.species || ani?.species || '';
        if (speciesFilter !== 'All' && sp !== speciesFilter) return false;
        if (categoryFilter !== 'All' && h.category !== categoryFilter) return false;
        if (animalFilter !== 'All' && h.animalId !== animalFilter) return false;
        if (!q) return true;
        const hay = `${h.productType} ${h.category} ${sp} ${h.grade} ${h.notes} ${ani?.earTag || ''} ${ani?.name || ''}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [harvestLogs, animalById, speciesFilter, categoryFilter, animalFilter, query]);

  const handleSubmitHarvest = (e) => {
    e.preventDefault();
    const qty = parseFloat(form.quantity);
    if (!form.animalId || !form.productType.trim() || !Number.isFinite(qty) || qty <= 0) return;

    onAddHarvestLog({
      id: uid('hv'),
      date: form.date || today,
      animalId: form.animalId,
      species: activeSpecies,
      productType: form.productType.trim(),
      category: form.category,
      quantity: qty,
      unit: form.unit,
      grade: form.grade,
      notes: form.notes.trim(),
    });
    setForm((prev) => ({
      ...prev,
      quantity: '',
      notes: '',
    }));
    closeAdd();
  };

  const handleSubmitCustomProduct = (e) => {
    e.preventDefault();
    const name = customForm.name.trim();
    if (!name) return;
    onAddCustomProduct(customForm.species, {
      name,
      category: customForm.category,
      defaultUnit: customForm.defaultUnit,
    });
    if (activeSpecies === customForm.species) {
      setForm((prev) => ({
        ...prev,
        productType: name,
        category: customForm.category,
        unit: customForm.defaultUnit,
      }));
    }
    setCustomForm({
      species: customForm.species,
      name: '',
      category: 'Renewable / Live',
      defaultUnit: 'kg',
    });
    setShowCustomModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Header & KPI Strip */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="hb-chrome-bar px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-secondary">
              PRODUCTION LEDGER // {harvestLogs.length} HARVEST RECORDS
            </div>
            <h1 className="text-base font-bold text-primary inline-flex items-center gap-2">
              <Boxes className="w-4 h-4 text-primary" />
              Animal Harvest &amp; Production Tracking
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCustomModal(true)}
              className="hb-btn-secondary"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Custom Product
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  `herdbook-harvests-${today}.csv`,
                  buildHarvestCSV(filtered, animals),
                  'text/csv;charset=utf-8'
                )
              }
              className="hb-btn-secondary"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="hb-btn-primary"
            >
              <Plus className="w-3.5 h-3.5" />
              Log Harvest
            </button>
          </div>
        </div>

        {/* 3-Column Production Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-secondary/25">
          <div className="p-3.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono uppercase text-secondary">
                30-Day Harvest Entries
              </div>
              <div className="text-xs text-secondary mt-0.5">
                {summary30d.renewableCount} renewable · {summary30d.terminalCount} terminal
              </div>
            </div>
            <span className="font-mono text-2xl font-bold tabular-nums text-primary">
              {summary30d.count}
            </span>
          </div>

          <div className="p-3.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono uppercase text-secondary">
                Renewable / Live Output
              </div>
              <div className="text-xs text-secondary mt-0.5">
                Milk, eggs, wool, fiber, manure
              </div>
            </div>
            <span className="font-mono text-2xl font-bold tabular-nums text-primary">
              {summaryAll.renewableCount}
            </span>
          </div>

          <div className="p-3.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono uppercase text-secondary">
                Terminal / Processing
              </div>
              <div className="text-xs text-secondary mt-0.5">
                Carcass, hides, pelts, tallow, lard
              </div>
            </div>
            <span className="font-mono text-2xl font-bold tabular-nums text-accent">
              {summaryAll.terminalCount}
            </span>
          </div>
        </div>

        {/* Aggregated Yield Cards by Product */}
        {summary30d.totals.length > 0 && (
          <div className="p-3.5 bg-surface/60 border-t border-secondary/25">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-secondary mb-2">
              30-DAY AGGREGATED PRODUCTION TOTALS
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {summary30d.totals.slice(0, 6).map((item) => (
                <div
                  key={`${item.productType}_${item.unit}`}
                  className="hb-panel rounded-[3px] p-2.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-primary truncate">
                      {item.productType}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-primary">
                    {formatQty(item.totalQty)}{' '}
                    <span className="text-[11px] font-normal text-secondary">
                      {item.unit}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[10px] font-mono text-secondary truncate">
                    {item.speciesList.join(', ')} · {item.entries} log{item.entries > 1 ? 's' : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search & Filter Row */}
        <div className="p-3.5 border-t border-secondary/25 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <div className="relative lg:col-span-4">
            <Search className="w-3.5 h-3.5 text-secondary absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search product, ear tag, grade, notes..."
              className="hb-input pl-8"
            />
          </div>
          <select
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            className="hb-input lg:col-span-2"
          >
            <option value="All">Species: All</option>
            {SPECIES_LIST.map((sp) => (
              <option key={sp} value={sp}>
                {sp}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="hb-input lg:col-span-3"
          >
            <option value="All">Category: All</option>
            {HARVEST_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={animalFilter}
            onChange={(e) => setAnimalFilter(e.target.value)}
            className="hb-input lg:col-span-3"
          >
            <option value="All">Animal / Flock: All</option>
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.earTag} · {a.name} ({a.species})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Harvest Log Table */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="hb-table w-full border-collapse">
            <thead>
              <tr>
                <th>Date</th>
                <th>Animal / Group</th>
                <th>Species</th>
                <th>Product</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Quality / Grade</th>
                <th>Notes</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 font-mono text-xs text-secondary">
                    NO HARVEST RECORDS MATCH CURRENT FILTERS
                  </td>
                </tr>
              ) : (
                filtered.map((h) => {
                  const ani = animalById[h.animalId];
                  return (
                    <tr key={h.id}>
                      <td className="font-mono whitespace-nowrap">{formatDate(h.date)}</td>
                      <td className="whitespace-nowrap">
                        {ani ? (
                          <button
                            type="button"
                            onClick={() => onSelectAnimal(ani.id)}
                            className="text-left hover:underline"
                          >
                            <div className="font-mono font-bold text-primary">
                              {ani.earTag}
                              {ani.recordType === 'Batch' ? (
                                <span className="ml-1 text-[10px] font-normal text-secondary">
                                  ({getAnimalHeadcount(ani)} head)
                                </span>
                              ) : null}
                            </div>
                            <div className="text-[11px] text-secondary">{ani.name}</div>
                          </button>
                        ) : (
                          <span className="font-mono text-secondary">{h.animalId}</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">{h.species || ani?.species || '-'}</td>
                      <td className="font-semibold text-primary whitespace-nowrap">
                        {h.productType}
                      </td>
                      <td className="whitespace-nowrap">
                        <StatusBadge
                          label={h.category === 'Terminal / Processing' ? 'Terminal' : 'Renewable'}
                          tone={harvestCategoryTone(h.category)}
                        />
                      </td>
                      <td className="font-mono font-bold tabular-nums whitespace-nowrap text-primary">
                        {formatQty(h.quantity)}{' '}
                        <span className="font-normal text-secondary">{h.unit}</span>
                      </td>
                      <td className="text-xs text-secondary whitespace-nowrap">
                        {h.grade || '-'}
                      </td>
                      <td className="text-xs text-secondary max-w-xs truncate">
                        {h.notes || '-'}
                      </td>
                      <td className="whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteHarvestLog(h.id)}
                          className="text-secondary hover:text-primary p-1"
                          title="Delete harvest log"
                          aria-label="Delete harvest log"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Harvest Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/55 flex items-center justify-center p-4"
          onClick={closeAdd}
        >
          <div
            className="hb-panel rounded-[3px] w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hb-navy-bar text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
                <PackagePlus className="w-3.5 h-3.5" />
                LOG ANIMAL HARVEST / PRODUCTION
              </span>
              <button
                type="button"
                onClick={closeAdd}
                className="text-white/80 hover:text-white"
                aria-label="Close harvest modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitHarvest} className="p-4 space-y-3">
              {selectedAnimalWithdrawals.length > 0 && (
                <div className="bg-accent/15 border border-accent/50 rounded-[3px] p-2.5 flex items-start gap-2 text-xs text-primary">
                  <AlertTriangle className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-mono uppercase text-[11px]">
                      Active Withdrawal Hold Warning:
                    </strong>{' '}
                    This animal has {selectedAnimalWithdrawals.length} active veterinary withdrawal
                    restriction(s). Verify meat/milk clearance dates before processing or sale.
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Linked Animal or Flock *
                  </label>
                  <select
                    required
                    value={form.animalId}
                    onChange={(e) => handleAnimalChange(e.target.value)}
                    className="hb-input"
                  >
                    {animals.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.earTag} · {a.name} ({a.species}
                        {a.recordType === 'Batch' ? `, ${getAnimalHeadcount(a)} head` : ''})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Harvest Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="hb-input font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-mono uppercase font-semibold text-secondary">
                      Product Type ({activeSpecies}) *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomForm((prev) => ({ ...prev, species: activeSpecies }));
                        setShowCustomModal(true);
                      }}
                      className="text-[10px] font-mono font-semibold text-primary hover:underline"
                    >
                      + Custom
                    </button>
                  </div>
                  <select
                    required
                    value={form.productType}
                    onChange={(e) => handleProductChange(e.target.value)}
                    className="hb-input"
                  >
                    {availableProducts.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name} {p.isCustom ? '(Custom)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Harvest Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="hb-input"
                  >
                    {HARVEST_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Quantity *
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="e.g. 24.5"
                    className="hb-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Unit
                  </label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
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
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Quality / Grade
                  </label>
                  <select
                    value={form.grade}
                    onChange={(e) => setForm({ ...form, grade: e.target.value })}
                    className="hb-input"
                  >
                    {HARVEST_GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                  Production / Processing Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Collection batch, storage temp, buyer lot, or compost destination..."
                  className="hb-input"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-secondary/20">
                <button type="button" onClick={closeAdd} className="hb-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="hb-btn-primary">
                  Save Harvest Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Custom Harvestable Product Modal */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 bg-primary/55 flex items-center justify-center p-4"
          onClick={() => setShowCustomModal(false)}
        >
          <div
            className="hb-panel rounded-[3px] w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hb-navy-bar text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                ADD CUSTOM HARVEST PRODUCT
              </span>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="text-white/80 hover:text-white"
                aria-label="Close custom product modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitCustomProduct} className="p-4 space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                  Species
                </label>
                <select
                  value={customForm.species}
                  onChange={(e) => setCustomForm({ ...customForm, species: e.target.value })}
                  className="hb-input"
                >
                  {SPECIES_LIST.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                  Product Name *
                </label>
                <input
                  required
                  value={customForm.name}
                  onChange={(e) => setCustomForm({ ...customForm, name: e.target.value })}
                  placeholder="e.g. Colostrum, Quail Eggs, Horn / Antler"
                  className="hb-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Category
                  </label>
                  <select
                    value={customForm.category}
                    onChange={(e) => setCustomForm({ ...customForm, category: e.target.value })}
                    className="hb-input"
                  >
                    {HARVEST_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase font-semibold text-secondary mb-1">
                    Default Unit
                  </label>
                  <select
                    value={customForm.defaultUnit}
                    onChange={(e) => setCustomForm({ ...customForm, defaultUnit: e.target.value })}
                    className="hb-input font-mono"
                  >
                    {HARVEST_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-secondary/20">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="hb-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="hb-btn-primary">
                  Add Product Type
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
