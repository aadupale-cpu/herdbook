import React, { useState } from 'react';
import { Plus, Sprout, Trash2 } from 'lucide-react';
import { CROP_STATUSES, formatDate, todayISO, uid } from '../data/herdModel.js';
import { StatusBadge, cropStatusTone } from './StatusBadge.jsx';

/**
 * Intentionally lightweight Plant / Crop Tracking module.
 * Unified with the 4-color Y2K corporate palette while keeping workflows minimal.
 */
export function CropsView({ crops, onAddCrop, onUpdateCrop, onDeleteCrop }) {
  const today = todayISO();
  const [form, setForm] = useState({
    cropName: '',
    location: '',
    plantingDate: today,
    growthStatus: 'Seeded',
    harvestDate: '',
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.cropName.trim() || !form.location.trim()) return;
    onAddCrop({
      id: uid('crop'),
      cropName: form.cropName.trim(),
      location: form.location.trim(),
      plantingDate: form.plantingDate || today,
      growthStatus: form.growthStatus,
      harvestDate: form.harvestDate || '',
      notes: form.notes.trim(),
    });
    setForm({
      cropName: '',
      location: '',
      plantingDate: today,
      growthStatus: 'Seeded',
      harvestDate: '',
      notes: '',
    });
  };

  return (
    <div className="space-y-4">
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="hb-chrome-bar px-4 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-secondary">
              FORAGE &amp; PLOT REGISTER // {crops.length} PLOTS
            </div>
            <h1 className="text-base font-bold text-primary inline-flex items-center gap-2">
              <Sprout className="w-4 h-4 text-primary" />
              Simple Crop &amp; Forage Tracker
            </h1>
          </div>
          <span className="text-[11px] font-mono text-secondary hidden sm:inline">
            LIGHTWEIGHT PLOT LOG
          </span>
        </div>

        {/* Inline Quick-Add Form */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 bg-surface/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
              Crop Name *
            </label>
            <input
              required
              value={form.cropName}
              onChange={(e) => setForm({ ...form, cropName: e.target.value })}
              placeholder="e.g. Napier Grass"
              className="hb-input"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
              Plot / Bed *
            </label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Bed A2"
              className="hb-input"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
              Planted
            </label>
            <input
              type="date"
              value={form.plantingDate}
              onChange={(e) => setForm({ ...form, plantingDate: e.target.value })}
              className="hb-input font-mono"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
              Est. Harvest
            </label>
            <input
              type="date"
              value={form.harvestDate}
              onChange={(e) => setForm({ ...form, harvestDate: e.target.value })}
              className="hb-input font-mono"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase font-semibold text-secondary mb-1">
              Notes
            </label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional note"
              className="hb-input"
            />
          </div>
          <button type="submit" className="hb-btn-primary justify-center">
            <Plus className="w-3.5 h-3.5" />
            Add Plot
          </button>
        </form>
      </div>

      {/* Simple Crop Table */}
      <div className="hb-panel rounded-[3px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="hb-table w-full border-collapse">
            <thead>
              <tr>
                <th>Crop</th>
                <th>Plot / Bed</th>
                <th>Planting Date</th>
                <th>Status</th>
                <th>Harvest Date</th>
                <th>Notes</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {crops.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-xs font-mono text-secondary">
                    NO CROPS LOGGED
                  </td>
                </tr>
              ) : (
                crops.map((c) => (
                  <tr key={c.id}>
                    <td className="font-semibold text-primary whitespace-nowrap">{c.cropName}</td>
                    <td className="font-mono text-xs text-secondary whitespace-nowrap">
                      {c.location}
                    </td>
                    <td className="font-mono text-xs whitespace-nowrap">
                      {formatDate(c.plantingDate)}
                    </td>
                    <td className="whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          label={c.growthStatus}
                          tone={cropStatusTone(c.growthStatus)}
                        />
                        <select
                          aria-label={`Change status for ${c.cropName}`}
                          value={c.growthStatus}
                          onChange={(e) =>
                            onUpdateCrop(c.id, { growthStatus: e.target.value })
                          }
                          className="text-[11px] font-mono bg-white border border-secondary/35 rounded-[2px] px-1.5 py-0.5 text-primary"
                        >
                          {CROP_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-secondary whitespace-nowrap">
                      {formatDate(c.harvestDate)}
                    </td>
                    <td className="text-secondary max-w-xs truncate">{c.notes || '—'}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => onDeleteCrop(c.id)}
                        className="text-secondary hover:text-accent p-1"
                        title="Remove crop row"
                        aria-label={`Delete ${c.cropName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
