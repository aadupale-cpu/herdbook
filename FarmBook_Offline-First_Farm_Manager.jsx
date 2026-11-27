import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sprout,
  BookOpen,
  Palette,
  Users,
  RefreshCw,
  Trash2,
  Undo2,
  Redo2,
  History,
  Wifi,
  WifiOff,
  Plus,
  X,
  Check,
  Download,
  Upload,
  Copy,
  RotateCcw,
  Lock,
  Unlock,
  Shuffle,
  Save,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  AlertTriangle,
  FileText,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from 'lucide-react';

/* ============================================================================
 * 1. CONSTANTS, STRICT 2.5D NEOBRUTALIST PALETTE & VERSIONED STORAGE KEYS
 * ============================================================================ */

const STATE_KEY = 'farmbook_v4_state';
const HISTORY_KEY = 'farmbook_v4_history';
const MAX_HISTORY = 30;

const PALETTE = {
  cream: '#F3E8CC',
  card: '#FFFBF0',
  green: '#19532B',
  brown: '#88381C',
  orange: '#F76116',
  yellow: '#FFCA26',
  red: '#DB2E17',
  kiwi: '#BCB223',
  sprout: '#E4D977',
  ink: '#1A1412',
};

const CHIBI_COLORS = [
  { label: 'Tomato', hex: '#DB2E17' },
  { label: 'Carrot', hex: '#F76116' },
  { label: 'Sunshine', hex: '#FFCA26' },
  { label: 'Sprout', hex: '#E4D977' },
  { label: 'Kiwi', hex: '#BCB223' },
  { label: 'Forest', hex: '#19532B' },
  { label: 'Soil', hex: '#88381C' },
  { label: 'Warm Tan', hex: '#D9A77A' },
  { label: 'Peach', hex: '#F2C6A0' },
  { label: 'Cream', hex: '#F3E8CC' },
  { label: 'Ivory', hex: '#FFFBF0' },
];

const CHIBI_SPECIES = {
  plant: [
    { id: 'tomato', label: 'Tomato' },
    { id: 'leafy', label: 'Leafy' },
    { id: 'chili', label: 'Chili' },
    { id: 'squash', label: 'Squash' },
    { id: 'carrot', label: 'Carrot' },
    { id: 'sprout', label: 'Sprout' },
  ],
  animal: [
    { id: 'pig', label: 'Pig' },
    { id: 'chicken', label: 'Chicken' },
    { id: 'duck', label: 'Duck' },
    { id: 'goat', label: 'Goat' },
    { id: 'cow', label: 'Cow' },
    { id: 'fish', label: 'Fish' },
  ],
  crew: [
    { id: 'short', label: 'Short' },
    { id: 'bob', label: 'Bob' },
    { id: 'bun', label: 'Bun' },
    { id: 'spiky', label: 'Spiky' },
    { id: 'curly', label: 'Curly' },
    { id: 'ponytail', label: 'Ponytail' },
  ],
};

const CHIBI_EYES = [
  { id: 'normal', label: 'Normal' },
  { id: 'happy', label: 'Happy' },
  { id: 'sparkle', label: 'Sparkle' },
  { id: 'wink', label: 'Wink' },
  { id: 'sleepy', label: 'Sleepy' },
];

const CHIBI_MOUTHS = [
  { id: 'smile', label: 'Smile' },
  { id: 'open', label: 'Open' },
  { id: 'cat', label: 'Cat :3' },
  { id: 'flat', label: 'Flat' },
];

const CHIBI_HATS = [
  { id: 'none', label: 'None' },
  { id: 'nonla', label: 'Nón Lá' },
  { id: 'strawhat', label: 'Straw Hat' },
  { id: 'cap', label: 'Cap' },
  { id: 'sprout', label: 'Sprout' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'bandana', label: 'Bandana' },
];

const CHIBI_PROPS = [
  { id: 'none', label: 'None' },
  { id: 'wateringCan', label: 'Water Can' },
  { id: 'shovel', label: 'Shovel' },
  { id: 'basket', label: 'Basket' },
  { id: 'clipboard', label: 'Board' },
  { id: 'heart', label: 'Heart' },
];

const ZERO_DECIMALS = new Set(['VND', 'IDR', 'KHR', 'LAK', 'MMK']);

const DEFAULT_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$', marketRate: 1.0, customRate: 1.0, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', marketRate: 25852.5, customRate: 25852.5, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', marketRate: 33.942, customRate: 33.942, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', marketRate: 18380.0, customRate: 18380.0, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', marketRate: 4.1189, customRate: 4.1189, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', marketRate: 63.7545, customRate: 63.7545, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', marketRate: 1.2887, customRate: 1.2887, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'KHR', name: 'Cambodian Riel', symbol: '៛', marketRate: 4066.25, customRate: 4066.25, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'LAK', name: 'Lao Kip', symbol: '₭', marketRate: 22545.54, customRate: 22545.54, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'BND', name: 'Brunei Dollar', symbol: 'B$', marketRate: 1.2903, customRate: 1.2903, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
  { code: 'MMK', name: 'Myanmar Kyat', symbol: 'K', marketRate: 2099.66, customRate: 2099.66, isLocked: false, updatedAt: '2026-11-20T08:00:00.000Z' },
];

/* ============================================================================
 * 2. UTILITIES: UUIDv7-STYLE IDs, CLONING, CURRENCY MATH, RFC 4180 CSV
 * ============================================================================ */

function uuidv7(prefix = 'id') {
  const tsHex = Date.now().toString(16).padStart(12, '0');
  const randA = Math.floor(Math.random() * 0xfff)
    .toString(16)
    .padStart(3, '0');
  const randB = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .padStart(4, '0');
  const randC = Math.floor(Math.random() * 0xffffffff)
    .toString(16)
    .padStart(8, '0');
  return `${prefix}_${tsHex.slice(0, 8)}-${tsHex.slice(8)}-7${randA}-${randB}-${randC}`;
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getEffectiveRate(cur) {
  if (!cur) return 1;
  const r = cur.isLocked ? Number(cur.customRate) : Number(cur.marketRate);
  return Number.isFinite(r) && r > 0 ? r : 1;
}

function toUsdCents(amount, fxRate) {
  const a = Number(amount);
  const r = Number(fxRate);
  if (!Number.isFinite(a) || !Number.isFinite(r) || r <= 0) return 0;
  return Math.round((a / r) * 100);
}

function formatUsd(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents) / 100;
  return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatCurrency(amount, code, symbol) {
  const num = Number(amount) || 0;
  const zeroDec = ZERO_DECIMALS.has(code);
  const formatted = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: zeroDec ? 0 : 2,
    maximumFractionDigits: zeroDec ? 0 : 2,
  });
  const sign = num < 0 ? '-' : '';
  if (code === 'VND' || code === 'KHR') return `${sign}${formatted}${symbol}`;
  return `${sign}${symbol}${formatted}`;
}

function formatConvertedFromUsd(cents, cur) {
  if (!cur) return formatUsd(cents);
  const rate = getEffectiveRate(cur);
  return formatCurrency((cents / 100) * rate, cur.code, cur.symbol);
}

function formatRelTime(iso) {
  if (!iso) return 'just now';
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 45000) return 'just now';
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatClock(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const CSV_COLUMNS = [
  'id',
  'record_type',
  'title_or_name',
  'category_or_role',
  'amount_or_qty',
  'unit_or_currency',
  'usd_cents',
  'fx_rate',
  'status_or_note',
  'actor_name',
  'timestamp',
  'extra_json',
];

function csvEscape(value) {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function parseRFC4180CSV(raw) {
  const text = raw.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function serializeToCSV(state) {
  const lines = [CSV_COLUMNS.map(csvEscape).join(',')];
  const addRow = (cols) => lines.push(cols.map(csvEscape).join(','));

  (state.crew || []).forEach((c) => {
    addRow([
      c.id,
      'crew',
      c.name,
      c.role,
      '',
      '',
      '',
      '',
      '',
      c.name,
      c.updatedAt || c.createdAt || '',
      JSON.stringify({ chibi: c.chibi, createdAt: c.createdAt, updatedAt: c.updatedAt }),
    ]);
  });

  (state.plots || []).forEach((p) => {
    addRow([
      p.id,
      'plot',
      p.name,
      p.category,
      p.sizeLabel,
      '',
      '',
      '',
      p.status,
      p.createdByName || '',
      p.updatedAt || p.createdAt || '',
      JSON.stringify({
        notes: p.notes || '',
        chibi: p.chibi,
        createdById: p.createdById,
        createdByChibiSnapshot: p.createdByChibiSnapshot,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      }),
    ]);
  });

  (state.fieldLogs || []).forEach((f) => {
    addRow([
      f.id,
      'field_log',
      f.plotName,
      f.severity || 'OK',
      '',
      '',
      '',
      '',
      f.note || '',
      f.createdByName || '',
      f.occurredAt || f.updatedAt || '',
      JSON.stringify({
        plotId: f.plotId,
        checkType: f.checkType || 'Inspection',
        createdById: f.createdById,
        createdByChibiSnapshot: f.createdByChibiSnapshot,
        occurredAt: f.occurredAt,
        updatedAt: f.updatedAt,
      }),
    ]);
  });

  (state.harvests || []).forEach((h) => {
    addRow([
      h.id,
      'harvest',
      h.itemName,
      h.destination || 'Local Market',
      h.quantity,
      h.unit,
      '',
      '',
      h.note || '',
      h.createdByName || '',
      h.occurredAt || h.updatedAt || '',
      JSON.stringify({
        plotId: h.plotId,
        plotName: h.plotName,
        createdById: h.createdById,
        createdByChibiSnapshot: h.createdByChibiSnapshot,
        occurredAt: h.occurredAt,
        updatedAt: h.updatedAt,
      }),
    ]);
  });

  (state.ledger || []).forEach((l) => {
    addRow([
      l.id,
      'ledger',
      l.category,
      l.type,
      l.originalAmount,
      l.originalCurrency,
      l.usdCents,
      l.fxRateUsed,
      l.note || '',
      l.createdByName || '',
      l.occurredAt || l.updatedAt || '',
      JSON.stringify({
        isOverrideRate: Boolean(l.isOverrideRate),
        createdById: l.createdById,
        createdByChibiSnapshot: l.createdByChibiSnapshot,
        occurredAt: l.occurredAt,
        updatedAt: l.updatedAt,
      }),
    ]);
  });

  (state.currencies || []).forEach((cur) => {
    addRow([
      `fx_${cur.code}`,
      'fx_rate',
      cur.name,
      cur.isLocked ? 'locked' : 'market',
      cur.customRate,
      cur.code,
      '',
      cur.marketRate,
      cur.symbol,
      '',
      cur.updatedAt || '',
      JSON.stringify({
        code: cur.code,
        symbol: cur.symbol,
        marketRate: cur.marketRate,
        customRate: cur.customRate,
        isLocked: cur.isLocked,
        updatedAt: cur.updatedAt,
      }),
    ]);
  });

  (state.chibiPresets || []).forEach((cp) => {
    addRow([
      cp.id,
      'chibi_preset',
      cp.name,
      cp.chibi?.category || 'plant',
      '',
      '',
      '',
      '',
      cp.chibi?.species || '',
      cp.createdByName || '',
      cp.updatedAt || cp.createdAt || '',
      JSON.stringify({
        chibi: cp.chibi,
        createdById: cp.createdById,
        createdAt: cp.createdAt,
        updatedAt: cp.updatedAt,
      }),
    ]);
  });

  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

function parseImportText(rawInput) {
  const trimmed = (rawInput || '').trim().replace(/^\uFEFF/, '');
  if (!trimmed) {
    throw new Error('Input is empty. Choose a .csv, .txt, or .json file or paste backup text.');
  }

  // JSON / TXT full backup
  if (trimmed.startsWith('{')) {
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new Error('Detected JSON/TXT format, but JSON syntax is malformed.');
    }
    const valid =
      parsed &&
      typeof parsed === 'object' &&
      (Array.isArray(parsed.crew) ||
        Array.isArray(parsed.plots) ||
        Array.isArray(parsed.ledger) ||
        Array.isArray(parsed.currencies));
    if (!valid) {
      throw new Error('JSON object is missing FarmBook collections (crew, plots, ledger, currencies).');
    }
    return {
      format: 'JSON / TXT Backup',
      farmMeta: parsed.farmMeta || null,
      crew: Array.isArray(parsed.crew) ? parsed.crew : [],
      plots: Array.isArray(parsed.plots) ? parsed.plots : [],
      fieldLogs: Array.isArray(parsed.fieldLogs) ? parsed.fieldLogs : [],
      harvests: Array.isArray(parsed.harvests) ? parsed.harvests : [],
      ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [],
      currencies: Array.isArray(parsed.currencies) ? parsed.currencies : [],
      chibiPresets: Array.isArray(parsed.chibiPresets) ? parsed.chibiPresets : [],
      deletedItems: Array.isArray(parsed.deletedItems) ? parsed.deletedItems : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    };
  }

  // Unified RFC 4180 CSV
  const rows = parseRFC4180CSV(trimmed);
  if (rows.length < 2) {
    throw new Error('CSV must include a header row and at least one record row.');
  }

  const headerIdx = {};
  rows[0].forEach((h, i) => {
    headerIdx[h.trim().toLowerCase()] = i;
  });

  if (headerIdx.id === undefined || headerIdx.record_type === undefined) {
    throw new Error('Invalid CSV headers. Expected FarmBook columns including "id" and "record_type".');
  }

  const col = (r, name) => {
    const idx = headerIdx[name];
    return idx !== undefined && r[idx] !== undefined ? r[idx] : '';
  };

  const fallbackChibi = (cat = 'plant') => ({
    category: cat,
    species: cat === 'animal' ? 'pig' : cat === 'crew' ? 'short' : 'sprout',
    bodyColor: cat === 'crew' ? '#F2C6A0' : '#BCB223',
    eyes: 'happy',
    mouth: 'smile',
    hat: 'none',
    prop: 'none',
  });

  const bundle = {
    format: 'Unified CSV',
    farmMeta: null,
    crew: [],
    plots: [],
    fieldLogs: [],
    harvests: [],
    ledger: [],
    currencies: [],
    chibiPresets: [],
    deletedItems: [],
    auditLogs: [],
  };

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const id = col(r, 'id').trim();
    const recType = col(r, 'record_type').trim().toLowerCase();
    if (!id || !recType) continue;

    const title = col(r, 'title_or_name');
    const catRole = col(r, 'category_or_role');
    const amtQty = col(r, 'amount_or_qty');
    const unitCur = col(r, 'unit_or_currency');
    const usdCentsStr = col(r, 'usd_cents');
    const fxRateStr = col(r, 'fx_rate');
    const noteStatus = col(r, 'status_or_note');
    const actorName = col(r, 'actor_name');
    const ts = col(r, 'timestamp') || new Date().toISOString();
    const extraRaw = col(r, 'extra_json');

    let extra = {};
    if (extraRaw && extraRaw.trim().startsWith('{')) {
      try {
        extra = JSON.parse(extraRaw);
      } catch {
        extra = {};
      }
    }

    if (recType === 'crew') {
      bundle.crew.push({
        id,
        name: title || 'Member',
        role: catRole === 'Admin' ? 'Admin' : 'Worker',
        chibi: extra.chibi || fallbackChibi('crew'),
        createdAt: extra.createdAt || ts,
        updatedAt: extra.updatedAt || ts,
      });
    } else if (recType === 'plot') {
      const cat = catRole === 'animal' ? 'animal' : 'plant';
      bundle.plots.push({
        id,
        name: title || 'Plot',
        category: cat,
        sizeLabel: amtQty || '1 unit',
        status: noteStatus || 'OK',
        notes: extra.notes || '',
        chibi: extra.chibi || fallbackChibi(cat),
        createdById: extra.createdById || 'crew_alex',
        createdByName: actorName || 'Alex',
        createdByChibiSnapshot: extra.createdByChibiSnapshot || fallbackChibi('crew'),
        createdAt: extra.createdAt || ts,
        updatedAt: extra.updatedAt || ts,
      });
    } else if (recType === 'field_log') {
      bundle.fieldLogs.push({
        id,
        plotId: extra.plotId || '',
        plotName: title || 'Field',
        severity: ['OK', 'Watch', 'Urgent'].includes(catRole) ? catRole : 'OK',
        checkType: extra.checkType || 'Check',
        note: noteStatus || '',
        createdById: extra.createdById || 'crew_alex',
        createdByName: actorName || 'Alex',
        createdByChibiSnapshot: extra.createdByChibiSnapshot || fallbackChibi('crew'),
        occurredAt: extra.occurredAt || ts,
        updatedAt: extra.updatedAt || ts,
      });
    } else if (recType === 'harvest') {
      bundle.harvests.push({
        id,
        plotId: extra.plotId || '',
        plotName: extra.plotName || 'Farm',
        itemName: title || 'Harvest',
        destination: catRole || 'Local Market',
        quantity: Number(amtQty) || 0,
        unit: unitCur || 'kg',
        note: noteStatus || '',
        createdById: extra.createdById || 'crew_alex',
        createdByName: actorName || 'Alex',
        createdByChibiSnapshot: extra.createdByChibiSnapshot || fallbackChibi('crew'),
        occurredAt: extra.occurredAt || ts,
        updatedAt: extra.updatedAt || ts,
      });
    } else if (recType === 'ledger') {
      const fx = Number(fxRateStr) || 1;
      const origAmt = Number(amtQty) || 0;
      const cents =
        usdCentsStr !== '' && Number.isFinite(Number(usdCentsStr))
          ? Math.round(Number(usdCentsStr))
          : toUsdCents(origAmt, fx);
      bundle.ledger.push({
        id,
        type: catRole === 'income' ? 'income' : 'expense',
        category: title || 'General',
        originalAmount: origAmt,
        originalCurrency: unitCur || 'USD',
        fxRateUsed: fx,
        isOverrideRate: Boolean(extra.isOverrideRate),
        usdCents: cents,
        note: noteStatus || '',
        createdById: extra.createdById || 'crew_alex',
        createdByName: actorName || 'Alex',
        createdByChibiSnapshot: extra.createdByChibiSnapshot || fallbackChibi('crew'),
        occurredAt: extra.occurredAt || ts,
        updatedAt: extra.updatedAt || ts,
      });
    } else if (recType === 'fx_rate') {
      const code = (extra.code || unitCur || id.replace(/^fx_/, '')).toUpperCase();
      const base = DEFAULT_CURRENCIES.find((c) => c.code === code);
      bundle.currencies.push({
        code,
        name: title || base?.name || code,
        symbol: extra.symbol || noteStatus || base?.symbol || code,
        marketRate: Number(extra.marketRate ?? fxRateStr) || base?.marketRate || 1,
        customRate: Number(extra.customRate ?? amtQty) || base?.customRate || 1,
        isLocked: extra.isLocked !== undefined ? Boolean(extra.isLocked) : catRole === 'locked',
        updatedAt: extra.updatedAt || ts,
      });
    } else if (recType === 'chibi_preset') {
      bundle.chibiPresets.push({
        id,
        name: title || 'Preset',
        chibi: extra.chibi || fallbackChibi(catRole || 'plant'),
        createdById: extra.createdById || 'crew_alex',
        createdByName: actorName || 'Alex',
        createdAt: extra.createdAt || ts,
        updatedAt: extra.updatedAt || ts,
      });
    }
  }

  const total =
    bundle.crew.length +
    bundle.plots.length +
    bundle.fieldLogs.length +
    bundle.harvests.length +
    bundle.ledger.length +
    bundle.currencies.length +
    bundle.chibiPresets.length;

  if (total === 0) {
    throw new Error('No recognizable FarmBook records were found in this CSV.');
  }
  return bundle;
}

/* ============================================================================
 * 3. SEED DATA BUILDER (PRE-SEEDED SEA FARM)
 * ============================================================================ */

function createSeedState() {
  const alexChibi = {
    category: 'crew',
    species: 'spiky',
    bodyColor: '#F2C6A0',
    eyes: 'normal',
    mouth: 'smile',
    hat: 'glasses',
    prop: 'clipboard',
  };
  const maiChibi = {
    category: 'crew',
    species: 'ponytail',
    bodyColor: '#F2C6A0',
    eyes: 'sparkle',
    mouth: 'open',
    hat: 'nonla',
    prop: 'wateringCan',
  };
  const samChibi = {
    category: 'crew',
    species: 'curly',
    bodyColor: '#D9A77A',
    eyes: 'happy',
    mouth: 'cat',
    hat: 'strawhat',
    prop: 'basket',
  };

  const now = Date.now();
  const hrsAgo = (h) => new Date(now - h * 3600000).toISOString();

  const crew = [
    { id: 'crew_alex', name: 'Alex', role: 'Admin', chibi: alexChibi, createdAt: hrsAgo(120), updatedAt: hrsAgo(120) },
    { id: 'crew_mai', name: 'Mai', role: 'Worker', chibi: maiChibi, createdAt: hrsAgo(115), updatedAt: hrsAgo(115) },
    { id: 'crew_sam', name: 'Sam', role: 'Worker', chibi: samChibi, createdAt: hrsAgo(108), updatedAt: hrsAgo(108) },
  ];

  const plots = [
    {
      id: 'plot_bed_a1',
      name: 'Bed A1 Morning Glory',
      category: 'plant',
      sizeLabel: '180 m²',
      status: 'OK',
      notes: 'Hydro-mulched beds ready for dawn harvest cut.',
      chibi: { category: 'plant', species: 'leafy', bodyColor: '#BCB223', eyes: 'happy', mouth: 'smile', hat: 'sprout', prop: 'wateringCan' },
      createdById: 'crew_mai',
      createdByName: 'Mai',
      createdByChibiSnapshot: maiChibi,
      createdAt: hrsAgo(90),
      updatedAt: hrsAgo(3),
    },
    {
      id: 'plot_bed_b2',
      name: 'Bed B2 Chili Peppers',
      category: 'plant',
      sizeLabel: '0.4 ha',
      status: 'Watch',
      notes: 'Red bird-eye fruiting heavy; check west row for aphids.',
      chibi: { category: 'plant', species: 'chili', bodyColor: '#DB2E17', eyes: 'sparkle', mouth: 'open', hat: 'nonla', prop: 'none' },
      createdById: 'crew_alex',
      createdByName: 'Alex',
      createdByChibiSnapshot: alexChibi,
      createdAt: hrsAgo(86),
      updatedAt: hrsAgo(5),
    },
    {
      id: 'plot_pig_north',
      name: 'Pig Pen North',
      category: 'animal',
      sizeLabel: '14 head',
      status: 'OK',
      notes: 'Fermented rice bran + banana stem mash fed at 06:30.',
      chibi: { category: 'animal', species: 'pig', bodyColor: '#F2C6A0', eyes: 'happy', mouth: 'smile', hat: 'strawhat', prop: 'none' },
      createdById: 'crew_sam',
      createdByName: 'Sam',
      createdByChibiSnapshot: samChibi,
      createdAt: hrsAgo(80),
      updatedAt: hrsAgo(4),
    },
    {
      id: 'plot_coop_east',
      name: 'Chicken Coop East',
      category: 'animal',
      sizeLabel: '65 birds',
      status: 'Urgent',
      notes: 'Refill drinker line B and collect afternoon eggs.',
      chibi: { category: 'animal', species: 'chicken', bodyColor: '#FFCA26', eyes: 'wink', mouth: 'open', hat: 'bandana', prop: 'basket' },
      createdById: 'crew_sam',
      createdByName: 'Sam',
      createdByChibiSnapshot: samChibi,
      createdAt: hrsAgo(75),
      updatedAt: hrsAgo(1),
    },
  ];

  const fieldLogs = [
    {
      id: 'flog_seed_1',
      plotId: 'plot_bed_a1',
      plotName: 'Bed A1 Morning Glory',
      severity: 'OK',
      checkType: 'Watering',
      note: 'Ran 20-minute misting cycle; foliage crisp and vibrant.',
      createdById: 'crew_mai',
      createdByName: 'Mai',
      createdByChibiSnapshot: maiChibi,
      occurredAt: hrsAgo(2),
      updatedAt: hrsAgo(2),
    },
    {
      id: 'flog_seed_2',
      plotId: 'plot_bed_b2',
      plotName: 'Bed B2 Chili Peppers',
      severity: 'Watch',
      checkType: 'Pest Check',
      note: 'Light leaf curl on 4 plants near fence; neem spray ready.',
      createdById: 'crew_alex',
      createdByName: 'Alex',
      createdByChibiSnapshot: alexChibi,
      occurredAt: hrsAgo(5),
      updatedAt: hrsAgo(5),
    },
    {
      id: 'flog_seed_3',
      plotId: 'plot_coop_east',
      plotName: 'Chicken Coop East',
      severity: 'Urgent',
      checkType: 'Water Line',
      note: 'Float valve sticking on drinker trough #2 — needs washer swap.',
      createdById: 'crew_sam',
      createdByName: 'Sam',
      createdByChibiSnapshot: samChibi,
      occurredAt: hrsAgo(1),
      updatedAt: hrsAgo(1),
    },
  ];

  const harvests = [
    {
      id: 'harv_seed_1',
      plotId: 'plot_bed_a1',
      plotName: 'Bed A1 Morning Glory',
      itemName: 'Morning Glory Bundles',
      quantity: 48,
      unit: 'bunches',
      destination: 'District Morning Market',
      note: 'Tied and misted in shaded crates.',
      createdById: 'crew_mai',
      createdByName: 'Mai',
      createdByChibiSnapshot: maiChibi,
      occurredAt: hrsAgo(3),
      updatedAt: hrsAgo(3),
    },
    {
      id: 'harv_seed_2',
      plotId: 'plot_bed_b2',
      plotName: 'Bed B2 Chili Peppers',
      itemName: 'Bird-Eye Chili',
      quantity: 22.5,
      unit: 'kg',
      destination: 'Wholesale Buyer',
      note: 'Grade A red pods sorted clean.',
      createdById: 'crew_alex',
      createdByName: 'Alex',
      createdByChibiSnapshot: alexChibi,
      occurredAt: hrsAgo(7),
      updatedAt: hrsAgo(7),
    },
  ];

  const ledger = [
    {
      id: 'led_seed_1',
      type: 'income',
      category: 'Produce Sale',
      note: 'Morning glory + chili wholesale crates',
      originalCurrency: 'VND',
      originalAmount: 1950000,
      fxRateUsed: 25852.5,
      isOverrideRate: false,
      usdCents: toUsdCents(1950000, 25852.5),
      createdById: 'crew_alex',
      createdByName: 'Alex',
      createdByChibiSnapshot: alexChibi,
      occurredAt: hrsAgo(2),
      updatedAt: hrsAgo(2),
    },
    {
      id: 'led_seed_2',
      type: 'expense',
      category: 'Fertilizer',
      note: 'Compost & organic neem cake (2 bags)',
      originalCurrency: 'VND',
      originalAmount: 500000,
      fxRateUsed: 25852.5,
      isOverrideRate: false,
      usdCents: toUsdCents(500000, 25852.5),
      createdById: 'crew_mai',
      createdByName: 'Mai',
      createdByChibiSnapshot: maiChibi,
      occurredAt: hrsAgo(6),
      updatedAt: hrsAgo(6),
    },
    {
      id: 'led_seed_3',
      type: 'expense',
      category: 'Animal Feed',
      note: 'Layer mash & pig mineral premix',
      originalCurrency: 'THB',
      originalAmount: 1200,
      fxRateUsed: 33.942,
      isOverrideRate: false,
      usdCents: toUsdCents(1200, 33.942),
      createdById: 'crew_sam',
      createdByName: 'Sam',
      createdByChibiSnapshot: samChibi,
      occurredAt: hrsAgo(11),
      updatedAt: hrsAgo(11),
    },
    {
      id: 'led_seed_4',
      type: 'income',
      category: 'Direct Stall',
      note: 'Weekend farm gate eggs & greens',
      originalCurrency: 'USD',
      originalAmount: 64.0,
      fxRateUsed: 1.0,
      isOverrideRate: false,
      usdCents: 6400,
      createdById: 'crew_mai',
      createdByName: 'Mai',
      createdByChibiSnapshot: maiChibi,
      occurredAt: hrsAgo(18),
      updatedAt: hrsAgo(18),
    },
  ];

  const chibiPresets = [
    {
      id: 'preset_seed_1',
      name: 'Nón Lá Chili',
      chibi: { category: 'plant', species: 'chili', bodyColor: '#DB2E17', eyes: 'sparkle', mouth: 'open', hat: 'nonla', prop: 'wateringCan' },
      createdById: 'crew_mai',
      createdByName: 'Mai',
      createdAt: hrsAgo(24),
      updatedAt: hrsAgo(24),
    },
    {
      id: 'preset_seed_2',
      name: 'Sunny Duck',
      chibi: { category: 'animal', species: 'duck', bodyColor: '#FFCA26', eyes: 'happy', mouth: 'smile', hat: 'strawhat', prop: 'basket' },
      createdById: 'crew_sam',
      createdByName: 'Sam',
      createdAt: hrsAgo(20),
      updatedAt: hrsAgo(20),
    },
  ];

  const auditLogs = [
    {
      id: 'aud_seed_1',
      actionType: 'create',
      summary: 'Sam flagged Urgent check on Chicken Coop East',
      actorId: 'crew_sam',
      actorName: 'Sam',
      actorChibiSnapshot: samChibi,
      timestamp: hrsAgo(1),
    },
    {
      id: 'aud_seed_2',
      actionType: 'create',
      summary: 'Alex logged Sale: $75.43 (Produce Sale)',
      actorId: 'crew_alex',
      actorName: 'Alex',
      actorChibiSnapshot: alexChibi,
      timestamp: hrsAgo(2),
    },
    {
      id: 'aud_seed_3',
      actionType: 'create',
      summary: 'Mai logged Harvest: 48 bunches Morning Glory Bundles',
      actorId: 'crew_mai',
      actorName: 'Mai',
      actorChibiSnapshot: maiChibi,
      timestamp: hrsAgo(3),
    },
  ];

  return {
    farmMeta: {
      name: 'Mekong Sun Farm',
      displayCurrency: 'VND',
    },
    isOnline: true,
    activeCrewId: 'crew_alex',
    crew,
    plots,
    fieldLogs,
    harvests,
    ledger,
    currencies: deepClone(DEFAULT_CURRENCIES),
    chibiPresets,
    deletedItems: [],
    auditLogs,
    outbox: [],
  };
}

function makeSnapshot(state) {
  return deepClone({
    activeCrewId: state.activeCrewId,
    crew: state.crew,
    plots: state.plots,
    fieldLogs: state.fieldLogs,
    harvests: state.harvests,
    ledger: state.ledger,
    currencies: state.currencies,
    chibiPresets: state.chibiPresets,
    deletedItems: state.deletedItems,
    auditLogs: state.auditLogs,
  });
}

/* ============================================================================
 * 4. ERROR BOUNDARY (CRASH RECOVERY SAFEGUARD)
 * ============================================================================ */

class FarmBookErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'Unexpected render error' };
  }

  handleHardReset = () => {
    try {
      localStorage.removeItem(STATE_KEY);
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore storage access failure
    }
    this.setState({ hasError: false, errorMsg: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F3E8CC] text-[#1A1412] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-6 shadow-[4px_4px_0px_#1A1412] space-y-4">
            <div className="flex items-center gap-2 text-[#DB2E17]">
              <AlertTriangle className="w-6 h-6" />
              <h1 className="text-lg font-black">FarmBook Recovery Mode</h1>
            </div>
            <p className="text-xs font-bold text-[#88381C]">{this.state.errorMsg}</p>
            <button
              type="button"
              onClick={this.handleHardReset}
              className="w-full py-2.5 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] text-sm font-black"
            >
              Reset Local Data & Recover
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================================================================
 * 5. LAYERED INLINE SVG CHIBI AVATAR RENDERER
 * ============================================================================ */

function ChibiAvatar({ config, size = 56, className = '' }) {
  const safe = config || {
    category: 'plant',
    species: 'sprout',
    bodyColor: '#BCB223',
    eyes: 'happy',
    mouth: 'smile',
    hat: 'none',
    prop: 'none',
  };

  const { category, species, bodyColor, eyes, mouth, hat, prop } = safe;
  const ink = PALETTE.ink;
  const fill = bodyColor || PALETTE.sprout;
  const faceY = 56;

  const renderBase = () => {
    if (category === 'plant') {
      switch (species) {
        case 'tomato':
          return (
            <g>
              <ellipse cx="50" cy="59" rx="28" ry="23" fill={fill} stroke={ink} strokeWidth="3.4" />
              <path d="M50 36 C43 27, 34 32, 39 39 C32 38, 32 45, 42 43 C46 46, 54 46, 58 43 C68 45, 68 38, 61 39 C66 32, 57 27, 50 36 Z" fill={PALETTE.green} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
              <line x1="50" y1="36" x2="50" y2="27" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
            </g>
          );
        case 'chili':
          return (
            <g>
              <path d="M32 42 C32 32, 68 32, 68 42 C70 64, 59 84, 48 85 C36 85, 30 66, 32 42 Z" fill={fill} stroke={ink} strokeWidth="3.4" />
              <path d="M40 36 Q50 28 60 36 L54 41 L46 41 Z" fill={PALETTE.green} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M50 32 Q55 21 63 23" fill="none" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
            </g>
          );
        case 'carrot':
          return (
            <g>
              <path d="M42 36 Q35 20 45 25 Q50 15 55 25 Q65 20 58 36 Z" fill={PALETTE.green} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M29 43 C29 33, 71 33, 71 43 C70 65, 57 86, 50 87 C43 86, 30 65, 29 43 Z" fill={fill} stroke={ink} strokeWidth="3.4" />
              <line x1="36" y1="53" x2="43" y2="53" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
              <line x1="58" y1="68" x2="64" y2="68" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
            </g>
          );
        case 'leafy':
          return (
            <g>
              <circle cx="33" cy="49" r="15" fill={PALETTE.green} stroke={ink} strokeWidth="3" />
              <circle cx="67" cy="49" r="15" fill={PALETTE.green} stroke={ink} strokeWidth="3" />
              <circle cx="50" cy="39" r="16" fill={PALETTE.kiwi} stroke={ink} strokeWidth="3" />
              <ellipse cx="50" cy="59" rx="25" ry="22" fill={fill} stroke={ink} strokeWidth="3.4" />
            </g>
          );
        case 'squash':
          return (
            <g>
              <ellipse cx="33" cy="60" rx="14" ry="20" fill={fill} stroke={ink} strokeWidth="3" />
              <ellipse cx="67" cy="60" rx="14" ry="20" fill={fill} stroke={ink} strokeWidth="3" />
              <ellipse cx="50" cy="60" rx="19" ry="22" fill={fill} stroke={ink} strokeWidth="3.4" />
              <path d="M46 38 L48 26 L55 27 L54 38 Z" fill={PALETTE.brown} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
            </g>
          );
        case 'sprout':
        default:
          return (
            <g>
              <path d="M50 38 Q34 21 28 31 Q33 42 50 38 Z" fill={PALETTE.green} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M50 38 Q66 21 72 31 Q67 42 50 38 Z" fill={PALETTE.kiwi} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
              <circle cx="50" cy="60" r="24" fill={fill} stroke={ink} strokeWidth="3.4" />
            </g>
          );
      }
    }

    if (category === 'animal') {
      switch (species) {
        case 'pig':
          return (
            <g>
              <path d="M26 42 L22 27 L38 35 Z" fill={fill} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
              <path d="M74 42 L78 27 L62 35 Z" fill={fill} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
              <ellipse cx="50" cy="59" rx="27" ry="23" fill={fill} stroke={ink} strokeWidth="3.4" />
              <ellipse cx="50" cy="64" rx="10" ry="6.5" fill={PALETTE.orange} stroke={ink} strokeWidth="2.6" />
              <circle cx="46.5" cy="64" r="1.8" fill={ink} />
              <circle cx="53.5" cy="64" r="1.8" fill={ink} />
            </g>
          );
        case 'chicken':
          return (
            <g>
              <path d="M41 37 Q44 23 50 31 Q55 21 60 32 Q65 28 62 38 Z" fill={PALETTE.red} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
              <ellipse cx="50" cy="60" rx="26" ry="22" fill={fill} stroke={ink} strokeWidth="3.4" />
              <polygon points="45,62 55,62 50,69" fill={PALETTE.orange} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
            </g>
          );
        case 'duck':
          return (
            <g>
              <path d="M46 35 Q50 26 55 34" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="50" cy="59" rx="27" ry="23" fill={fill} stroke={ink} strokeWidth="3.4" />
              <ellipse cx="50" cy="65" rx="11" ry="5" fill={PALETTE.orange} stroke={ink} strokeWidth="2.6" />
            </g>
          );
        case 'goat':
          return (
            <g>
              <path d="M35 37 Q30 22 38 22" fill="none" stroke={PALETTE.brown} strokeWidth="4.2" strokeLinecap="round" />
              <path d="M65 37 Q70 22 62 22" fill="none" stroke={PALETTE.brown} strokeWidth="4.2" strokeLinecap="round" />
              <ellipse cx="22" cy="51" rx="7" ry="4" fill={fill} stroke={ink} strokeWidth="2.8" />
              <ellipse cx="78" cy="51" rx="7" ry="4" fill={fill} stroke={ink} strokeWidth="2.8" />
              <ellipse cx="50" cy="59" rx="25" ry="23" fill={fill} stroke={ink} strokeWidth="3.4" />
              <path d="M46 82 L50 89 L54 82 Z" fill={PALETTE.cream} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
            </g>
          );
        case 'cow':
          return (
            <g>
              <path d="M33 38 Q28 27 36 27" fill="none" stroke={PALETTE.yellow} strokeWidth="4" strokeLinecap="round" />
              <path d="M67 38 Q72 27 64 27" fill="none" stroke={PALETTE.yellow} strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="50" cy="59" rx="27" ry="23" fill={fill} stroke={ink} strokeWidth="3.4" />
              <path d="M31 44 Q41 44 39 54 Q30 55 27 49 Z" fill={ink} />
              <ellipse cx="50" cy="69" rx="15" ry="8.5" fill={PALETTE.cream} stroke={ink} strokeWidth="2.6" />
            </g>
          );
        case 'fish':
        default:
          return (
            <g>
              <polygon points="73,59 88,45 88,73" fill={PALETTE.orange} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
              <path d="M42 36 Q52 24 62 38 Z" fill={PALETTE.orange} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
              <ellipse cx="47" cy="59" rx="27" ry="20" fill={fill} stroke={ink} strokeWidth="3.4" />
            </g>
          );
      }
    }

    // Crew human chibi
    return (
      <g>
        <path d="M27 88 C27 74, 73 74, 73 88 Z" fill={PALETTE.green} stroke={ink} strokeWidth="3.4" strokeLinejoin="round" />
        {species === 'ponytail' && (
          <ellipse cx="77" cy="54" rx="9" ry="14" transform="rotate(-18 77 54)" fill={PALETTE.brown} stroke={ink} strokeWidth="3" />
        )}
        {species === 'bun' && <circle cx="50" cy="24" r="10.5" fill={PALETTE.brown} stroke={ink} strokeWidth="3" />}
        {species === 'bob' && (
          <path d="M22 57 C20 30, 80 30, 78 57 C78 72, 70 74, 68 68 L32 68 C30 74, 22 72, 22 57 Z" fill={PALETTE.brown} stroke={ink} strokeWidth="3" />
        )}
        <circle cx="50" cy="55" r="24" fill={fill} stroke={ink} strokeWidth="3.4" />
        {species === 'spiky' && (
          <path d="M26 51 L29 33 L40 39 L48 25 L57 38 L68 31 L74 51 Q62 41 50 43 Q38 41 26 51 Z" fill={ink} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        )}
        {species === 'curly' && (
          <g fill={PALETTE.brown} stroke={ink} strokeWidth="2.6">
            <circle cx="31" cy="40" r="8" />
            <circle cx="42" cy="33" r="8" />
            <circle cx="55" cy="32" r="8.5" />
            <circle cx="67" cy="39" r="8" />
          </g>
        )}
        {(species === 'ponytail' || species === 'bun' || species === 'bob') && (
          <path d="M26 50 C28 31, 72 31, 74 50 Q62 41 50 45 Q38 41 26 50 Z" fill={PALETTE.brown} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
        )}
        {species === 'short' && (
          <path d="M27 49 C29 30, 71 30, 73 49 Q58 39 27 49 Z" fill={ink} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
        )}
      </g>
    );
  };

  const renderEyes = () => {
    switch (eyes) {
      case 'normal':
        return (
          <g>
            <circle cx="39" cy={faceY} r="3.6" fill={ink} />
            <circle cx="61" cy={faceY} r="3.6" fill={ink} />
          </g>
        );
      case 'sparkle':
        return (
          <g>
            <circle cx="39" cy={faceY} r="4.4" fill={ink} />
            <circle cx="61" cy={faceY} r="4.4" fill={ink} />
            <circle cx="37.5" cy={faceY - 1.5} r="1.6" fill={PALETTE.card} />
            <circle cx="59.5" cy={faceY - 1.5} r="1.6" fill={PALETTE.card} />
            <circle cx="40.5" cy={faceY + 1.5} r="1" fill={PALETTE.yellow} />
            <circle cx="62.5" cy={faceY + 1.5} r="1" fill={PALETTE.yellow} />
          </g>
        );
      case 'sleepy':
        return (
          <g stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d={`M34 ${faceY} Q39 ${faceY + 4} 44 ${faceY}`} />
            <path d={`M56 ${faceY} Q61 ${faceY + 4} 66 ${faceY}`} />
          </g>
        );
      case 'wink':
        return (
          <g>
            <circle cx="39" cy={faceY} r="3.8" fill={ink} />
            <circle cx="37.8" cy={faceY - 1.2} r="1.2" fill={PALETTE.card} />
            <path d={`M56 ${faceY + 1} Q61 ${faceY - 4} 66 ${faceY + 1}`} fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'happy':
      default:
        return (
          <g stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none">
            <path d={`M34 ${faceY + 1} Q39 ${faceY - 5} 44 ${faceY + 1}`} />
            <path d={`M56 ${faceY + 1} Q61 ${faceY - 5} 66 ${faceY + 1}`} />
          </g>
        );
    }
  };

  const renderMouth = () => {
    if (category === 'animal' && (species === 'pig' || species === 'duck' || species === 'chicken')) {
      return null;
    }
    const my = faceY + 10;
    switch (mouth) {
      case 'open':
        return <path d={`M42 ${my - 2} Q50 ${my + 8} 58 ${my - 2} Z`} fill={PALETTE.card} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />;
      case 'cat':
        return <path d={`M42 ${my} Q46 ${my + 4} 50 ${my} Q54 ${my + 4} 58 ${my}`} fill="none" stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />;
      case 'flat':
        return <line x1="44" y1={my + 1} x2="56" y2={my + 1} stroke={ink} strokeWidth="2.8" strokeLinecap="round" />;
      case 'smile':
      default:
        return <path d={`M44 ${my - 1} Q50 ${my + 5} 56 ${my - 1}`} fill="none" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />;
    }
  };

  const renderHat = () => {
    switch (hat) {
      case 'nonla':
        return (
          <g>
            <polygon points="50,8 14,39 86,39" fill={PALETTE.sprout} stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
            <line x1="25" y1="30" x2="75" y2="30" stroke={PALETTE.brown} strokeWidth="2" />
            <line x1="36" y1="21" x2="64" y2="21" stroke={PALETTE.brown} strokeWidth="2" />
            <path d="M30 39 Q50 45 70 39" fill="none" stroke={PALETTE.red} strokeWidth="2.2" />
          </g>
        );
      case 'strawhat':
        return (
          <g>
            <ellipse cx="50" cy="36" rx="34" ry="8" fill={PALETTE.yellow} stroke={ink} strokeWidth="3.2" />
            <path d="M31 35 C31 19, 69 19, 69 35 Z" fill={PALETTE.yellow} stroke={ink} strokeWidth="3.2" />
            <path d="M31 32 Q50 36 69 32" fill="none" stroke={PALETTE.red} strokeWidth="3.8" />
          </g>
        );
      case 'cap':
        return (
          <g>
            <path d="M27 38 C28 19, 72 19, 73 38 Z" fill={PALETTE.orange} stroke={ink} strokeWidth="3.2" />
            <path d="M24 38 L82 38 Q85 33 73 33 L27 33 Z" fill={PALETTE.green} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
          </g>
        );
      case 'sprout':
        return (
          <g>
            <path d="M50 32 L50 18" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M50 20 Q36 10 34 21 Q40 28 50 20 Z" fill={PALETTE.kiwi} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M50 20 Q64 10 66 21 Q60 28 50 20 Z" fill={PALETTE.green} stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
          </g>
        );
      case 'glasses':
        return (
          <g>
            <rect x="29" y={faceY - 7} width="18" height="13" rx="4" fill={PALETTE.card} fillOpacity="0.45" stroke={ink} strokeWidth="2.8" />
            <rect x="53" y={faceY - 7} width="18" height="13" rx="4" fill={PALETTE.card} fillOpacity="0.45" stroke={ink} strokeWidth="2.8" />
            <line x1="47" y1={faceY - 1} x2="53" y2={faceY - 1} stroke={ink} strokeWidth="2.8" />
          </g>
        );
      case 'bandana':
        return (
          <g>
            <path d="M26 39 Q50 31 74 39 L72 46 Q50 38 28 46 Z" fill={PALETTE.red} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
            <circle cx="74" cy="42" r="4" fill={PALETTE.red} stroke={ink} strokeWidth="2.4" />
          </g>
        );
      case 'none':
      default:
        return null;
    }
  };

  const renderProp = () => {
    switch (prop) {
      case 'wateringCan':
        return (
          <g transform="translate(68, 63)">
            <rect x="4" y="8" width="16" height="14" rx="3" fill={PALETTE.green} stroke={ink} strokeWidth="2.5" />
            <path d="M4 13 L-4 7 L-2 4 L5 10" fill={PALETTE.kiwi} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M20 10 Q25 14 20 19" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'shovel':
        return (
          <g transform="translate(72, 48)">
            <line x1="12" y1="4" x2="4" y2="38" stroke={PALETTE.brown} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M0 32 L11 32 L9 43 Q5.5 46 2 43 Z" fill={PALETTE.cream} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
          </g>
        );
      case 'basket':
        return (
          <g transform="translate(67, 65)">
            <path d="M4 10 Q13 -1 22 10" fill="none" stroke={PALETTE.brown} strokeWidth="2.8" />
            <path d="M2 10 L24 10 L20 22 L6 22 Z" fill={PALETTE.yellow} stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="5" y1="16" x2="21" y2="16" stroke={PALETTE.brown} strokeWidth="2" />
          </g>
        );
      case 'clipboard':
        return (
          <g transform="translate(70, 62)">
            <rect x="2" y="4" width="17" height="22" rx="3" fill={PALETTE.brown} stroke={ink} strokeWidth="2.5" />
            <rect x="5" y="8" width="11" height="15" rx="1" fill={PALETTE.card} stroke={ink} strokeWidth="1.8" />
            <rect x="7" y="1" width="7" height="5" rx="1.5" fill={PALETTE.yellow} stroke={ink} strokeWidth="2" />
          </g>
        );
      case 'heart':
        return (
          <g transform="translate(69, 64)">
            <path
              d="M12 21 C12 21 2 14 2 8 C2 4.5 5 2 8 2 C10 2 11.4 3.2 12 4.5 C12.6 3.2 14 2 16 2 C19 2 22 4.5 22 8 C22 14 12 21 12 21 Z"
              fill={PALETTE.red}
              stroke={ink}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'none':
      default:
        return null;
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`shrink-0 select-none ${className}`} aria-hidden="true">
      <circle cx="52" cy="54" r="42" fill={PALETTE.cream} stroke={ink} strokeWidth="3" />
      {renderBase()}
      <ellipse cx="31" cy={faceY + 6} rx="4" ry="2.4" fill={PALETTE.orange} opacity="0.5" />
      <ellipse cx="69" cy={faceY + 6} rx="4" ry="2.4" fill={PALETTE.orange} opacity="0.5" />
      {renderEyes()}
      {renderMouth()}
      {renderHat()}
      {renderProp()}
    </svg>
  );
}

/* ============================================================================
 * 6. SHARED UI PRIMITIVES (ACTOR BADGE, TRASH BUTTON, MODAL SHELL)
 * ============================================================================ */

function ActorBadge({ actorId, actorName, chibiSnapshot, activeCrewList }) {
  const live = activeCrewList.find((c) => c.id === actorId);
  const isDeleted = Boolean(actorId) && !live;
  return (
    <span className="inline-flex items-center gap-1.5 bg-[#F3E8CC] border-2 border-[#1A1412] rounded-full pl-0.5 pr-2 py-0.5 text-[11px] font-extrabold text-[#1A1412]">
      <ChibiAvatar config={live ? live.chibi : chibiSnapshot} size={18} />
      <span className="truncate max-w-[96px]">{live ? live.name : actorName || 'Unknown'}</span>
      {isDeleted && (
        <span className="bg-[#DB2E17] text-[#FFFBF0] px-1.5 py-[1px] rounded-full text-[9px] font-black uppercase">
          Deleted
        </span>
      )}
    </span>
  );
}

function TrashButton({ onClick, title = 'Move to Recycle Bin' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl border-2 border-[#1A1412] bg-[#FFFBF0] text-[#DB2E17] hover:bg-[#DB2E17] hover:text-[#FFFBF0] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

function ModalShell({ title, subtitle, onClose, headerClass = 'bg-[#FFCA26] text-[#1A1412]', children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1A1412]/65 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[88dvh] flex flex-col bg-[#F3E8CC] border-t-2 sm:border-2 border-[#1A1412] rounded-t-3xl sm:rounded-2xl shadow-[0px_-4px_0px_#1A1412] sm:shadow-[4px_4px_0px_#1A1412] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${headerClass} border-b-2 border-[#1A1412] px-4 py-3 flex items-center justify-between gap-2 shrink-0`}>
          <div className="min-w-0">
            <h2 className="text-base font-black tracking-tight truncate">{title}</h2>
            {subtitle && <p className="text-[11px] font-bold opacity-85 truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-[#FFFBF0] text-[#1A1412] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 space-y-3">{children}</div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. MAIN FARMBOOK WORKSPACE COMPONENT
 * ============================================================================ */

function FarmBookApp() {
  // Persisted State (guarded with try/catch + versioned key)
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.crew) && parsed.crew.length > 0) {
          return {
            ...createSeedState(),
            ...parsed,
            deletedItems: Array.isArray(parsed.deletedItems) ? parsed.deletedItems : [],
            auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
            outbox: Array.isArray(parsed.outbox) ? parsed.outbox : [],
            currencies:
              Array.isArray(parsed.currencies) && parsed.currencies.length > 0
                ? parsed.currencies
                : deepClone(DEFAULT_CURRENCIES),
          };
        }
      }
    } catch {
      // Fallback cleanly to demo seed
    }
    return createSeedState();
  });

  // Persisted Time-Travel History (up to 30 snapshots)
  const [history, setHistory] = useState(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.stack) && parsed.stack.length > 0) {
          const stack = parsed.stack.slice(-MAX_HISTORY);
          const idx = Math.min(Math.max(0, Number(parsed.index) || 0), stack.length - 1);
          return { stack, index: idx };
        }
      }
    } catch {
      // Fallback cleanly
    }
    const seed = createSeedState();
    return {
      stack: [
        {
          snapId: uuidv7('snap'),
          timestamp: new Date().toISOString(),
          actorName: seed.crew[0].name,
          actionLabel: 'Initial FarmBook State',
          stateSnapshot: makeSnapshot(seed),
        },
      ],
      index: 0,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore quota errors
    }
  }, [history]);

  // Navigation & Modal states
  const [activeTab, setActiveTab] = useState('field'); // field | cashbook | studio | crew | sync
  const [fieldSubTab, setFieldSubTab] = useState('plots'); // plots | checks | harvests
  const [showCrewSwitcher, setShowCrewSwitcher] = useState(false);
  const [showBin, setShowBin] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showAddPlot, setShowAddPlot] = useState(false);
  const [quickLogTarget, setQuickLogTarget] = useState(null); // { plot, mode: 'check' | 'harvest' }
  const [cashModalType, setCashModalType] = useState(null); // 'income' | 'expense' | null
  const [isSyncing, setIsSyncing] = useState(false);

  // Bottom Action Toast (5 seconds, inline UNDO)
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = (message, opts = {}) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({
      id: uuidv7('toast'),
      message,
      tone: opts.tone || 'ink',
      canUndo: Boolean(opts.canUndo),
    });
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const activeCrew = useMemo(
    () => state.crew.find((c) => c.id === state.activeCrewId) || state.crew[0],
    [state.crew, state.activeCrewId]
  );

  const displayCurrency = useMemo(
    () =>
      state.currencies.find((c) => c.code === state.farmMeta.displayCurrency) ||
      state.currencies.find((c) => c.code === 'VND') ||
      state.currencies[0],
    [state.currencies, state.farmMeta.displayCurrency]
  );

  const canUndo = history.index > 0;
  const canRedo = history.index < history.stack.length - 1;

  /* ---------------- CORE MUTATION + TIME-TRAVEL ENGINE ---------------- */

  const commitMutation = (actionLabel, mutator, opts = {}) => {
    const nowIso = new Date().toISOString();
    const actor = activeCrew || { id: 'system', name: 'Admin', chibi: null };
    const draft = deepClone(state);

    mutator(draft, actor, nowIso);

    // Queue into offline outbox when offline (or if forced)
    if (opts.outbox && (!draft.isOnline || opts.alwaysQueue)) {
      draft.outbox.unshift({
        id: uuidv7('out'),
        timestamp: nowIso,
        ...opts.outbox,
      });
    }

    if (opts.audit) {
      draft.auditLogs.unshift({
        id: uuidv7('aud'),
        actionType: opts.audit.actionType || 'update',
        summary: opts.audit.summary,
        actorId: actor.id,
        actorName: actor.name,
        actorChibiSnapshot: deepClone(actor.chibi),
        timestamp: nowIso,
      });
    }

    // Invariant: activeCrewId must always exist
    if (!draft.crew.some((c) => c.id === draft.activeCrewId) && draft.crew.length > 0) {
      const fallback = draft.crew.find((c) => c.role === 'Admin') || draft.crew[0];
      draft.activeCrewId = fallback.id;
    }

    setState(draft);

    const newSnap = {
      snapId: uuidv7('snap'),
      timestamp: nowIso,
      actorName: actor.name,
      actionLabel,
      stateSnapshot: makeSnapshot(draft),
    };

    setHistory((prev) => {
      const nextStack = [...prev.stack.slice(0, prev.index + 1), newSnap].slice(-MAX_HISTORY);
      return { stack: nextStack, index: nextStack.length - 1 };
    });

    if (opts.showToast !== false) {
      notify(opts.toastMessage || actionLabel, {
        tone: opts.toastTone || 'ink',
        canUndo: true,
      });
    }
  };

  const handleUndo = () => {
    if (!canUndo) return;
    const prevIdx = history.index - 1;
    const undone = history.stack[history.index]?.actionLabel || 'last change';
    const target = history.stack[prevIdx];
    if (!target) return;
    setHistory((prev) => ({ ...prev, index: prevIdx }));
    setState((prev) => ({ ...prev, ...deepClone(target.stateSnapshot) }));
    notify(`Undid: ${undone}`, { tone: 'ink', canUndo: false });
  };

  const handleRedo = () => {
    if (!canRedo) return;
    const nextIdx = history.index + 1;
    const target = history.stack[nextIdx];
    if (!target) return;
    setHistory((prev) => ({ ...prev, index: nextIdx }));
    setState((prev) => ({ ...prev, ...deepClone(target.stateSnapshot) }));
    notify(`Redid: ${target.actionLabel}`, { tone: 'green', canUndo: false });
  };

  const handleRewind = (snap) => {
    const timeText = formatClock(snap.timestamp);
    commitMutation(
      `Rewound to ${timeText}`,
      (draft) => {
        Object.assign(draft, deepClone(snap.stateSnapshot));
      },
      {
        audit: {
          actionType: 'rewind',
          summary: `${activeCrew.name} rewound FarmBook to ${timeText} ("${snap.actionLabel}")`,
        },
        toastMessage: `Rewound to ${timeText}`,
        toastTone: 'green',
      }
    );
    setShowHistory(false);
  };

  /* ---------------- SOFT DELETE & RECYCLE BIN ENGINE ---------------- */

  const handleSoftDelete = (entityType, item, label) => {
    if (entityType === 'crew') {
      const admins = state.crew.filter((c) => c.role === 'Admin');
      if (item.role === 'Admin' && admins.length <= 1) {
        notify('Cannot delete the only Admin', { tone: 'danger', canUndo: false });
        return;
      }
    }

    const keyMap = {
      crew: 'crew',
      plot: 'plots',
      fieldLog: 'fieldLogs',
      harvest: 'harvests',
      ledger: 'ledger',
      chibiPreset: 'chibiPresets',
    };
    const collection = keyMap[entityType];
    if (!collection) return;

    commitMutation(
      `Deleted ${label}`,
      (draft, actor, nowIso) => {
        draft[collection] = draft[collection].filter((x) => x.id !== item.id);
        if (entityType === 'crew' && draft.activeCrewId === item.id) {
          const nextAdmin = draft.crew.find((c) => c.role === 'Admin') || draft.crew[0];
          if (nextAdmin) draft.activeCrewId = nextAdmin.id;
        }
        draft.deletedItems.unshift({
          trashId: uuidv7('trash'),
          entityType,
          label,
          deletedAt: nowIso,
          deletedBy: { id: actor.id, name: actor.name },
          payload: deepClone(item),
        });
      },
      {
        outbox: { op: 'delete', entityType, entityId: item.id, label },
        audit: {
          actionType: 'delete',
          summary: `${activeCrew.name} moved ${label} to Recycle Bin`,
        },
        toastMessage: 'Moved to Recycle Bin',
      }
    );
  };

  const handleRestoreTrash = (trash) => {
    const keyMap = {
      crew: 'crew',
      plot: 'plots',
      fieldLog: 'fieldLogs',
      harvest: 'harvests',
      ledger: 'ledger',
      chibiPreset: 'chibiPresets',
    };
    const collection = keyMap[trash.entityType];
    if (!collection) return;

    commitMutation(
      `Restored ${trash.label}`,
      (draft, _actor, nowIso) => {
        draft.deletedItems = draft.deletedItems.filter((t) => t.trashId !== trash.trashId);
        if (!draft[collection].some((x) => x.id === trash.payload.id)) {
          draft[collection].unshift({ ...deepClone(trash.payload), updatedAt: nowIso });
        }
      },
      {
        outbox: { op: 'restore', entityType: trash.entityType, entityId: trash.payload.id, label: trash.label },
        audit: {
          actionType: 'restore',
          summary: `${activeCrew.name} restored ${trash.label} from Recycle Bin`,
        },
        toastMessage: `Restored: ${trash.label}`,
        toastTone: 'green',
      }
    );
  };

  const handlePurgeTrash = (trash) => {
    commitMutation(
      `Deleted Forever: ${trash.label}`,
      (draft) => {
        draft.deletedItems = draft.deletedItems.filter((t) => t.trashId !== trash.trashId);
      },
      {
        audit: {
          actionType: 'delete',
          summary: `${activeCrew.name} permanently purged ${trash.label}`,
        },
        toastMessage: 'Deleted forever',
        toastTone: 'danger',
      }
    );
  };

  const handleEmptyBin = () => {
    const count = state.deletedItems.length;
    if (count === 0) return;
    commitMutation(
      `Emptied Recycle Bin (${count})`,
      (draft) => {
        draft.deletedItems = [];
      },
      {
        audit: {
          actionType: 'delete',
          summary: `${activeCrew.name} emptied Recycle Bin (${count} items)`,
        },
        toastMessage: `Purged ${count} items`,
        toastTone: 'danger',
      }
    );
  };

  /* ---------------- ONLINE / OFFLINE & OUTBOX SYNC ---------------- */

  const flushOutbox = (customCount) => {
    const count = customCount ?? state.outbox.length;
    if (count === 0) {
      notify('Everything is already synced', { tone: 'green', canUndo: false });
      return;
    }
    setIsSyncing(true);
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        outbox: [],
        auditLogs: [
          {
            id: uuidv7('aud'),
            actionType: 'sync',
            summary: `${activeCrew.name} synced ${count} queued offline change(s)`,
            actorId: activeCrew.id,
            actorName: activeCrew.name,
            actorChibiSnapshot: deepClone(activeCrew.chibi),
            timestamp: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));
      setIsSyncing(false);
      notify(`Synced ${count} queued offline change(s)`, { tone: 'green', canUndo: false });
    }, 450);
  };

  const handleToggleOnline = () => {
    const goingOnline = !state.isOnline;
    const queued = state.outbox.length;
    setState((prev) => ({ ...prev, isOnline: goingOnline }));
    if (goingOnline && queued > 0) {
      flushOutbox(queued);
    } else {
      notify(goingOnline ? 'Back Online' : 'Offline Mode — mutations queue to Outbox', {
        tone: goingOnline ? 'green' : 'ink',
        canUndo: false,
      });
    }
  };

  const handleSyncButton = () => {
    if (!state.isOnline) {
      notify('Offline — switch Online or use CSV/Text File Sync below', {
        tone: 'danger',
        canUndo: false,
      });
      return;
    }
    flushOutbox();
  };

  const handleResetDemoData = () => {
    const fresh = createSeedState();
    try {
      localStorage.removeItem(STATE_KEY);
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore
    }
    setState(fresh);
    setHistory({
      stack: [
        {
          snapId: uuidv7('snap'),
          timestamp: new Date().toISOString(),
          actorName: fresh.crew[0].name,
          actionLabel: 'Reset Demo Data',
          stateSnapshot: makeSnapshot(fresh),
        },
      ],
      index: 0,
    });
    notify('Demo data reset cleanly', { tone: 'green', canUndo: false });
  };

  const NAV_ITEMS = [
    { id: 'field', label: 'Field', icon: Sprout },
    { id: 'cashbook', label: 'Cashbook', icon: BookOpen },
    { id: 'studio', label: 'Studio', icon: Palette },
    { id: 'crew', label: 'Crew', icon: Users },
    { id: 'sync', label: 'FX & Sync', icon: RefreshCw },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-[#F3E8CC] text-[#1A1412] font-sans antialiased selection:bg-[#FFCA26]">
      {/* Compact Landscape Navigation Rail for Phone Landscape (<1024px & height <= 540px) */}
      <style>{`
        @media (max-width: 1023px) and (orientation: landscape) and (max-height: 540px) {
          .fb-bottom-dock { display: none !important; }
          .fb-top-subbar { display: none !important; }
          .fb-landscape-utils { display: flex !important; }
          .fb-landscape-rail { display: flex !important; }
          .fb-landscape-main { padding-left: 5.5rem !important; padding-bottom: 1.25rem !important; }
          .fb-landscape-grid2 { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .fb-landscape-grid4 { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
          .fb-landscape-toast { padding-left: 5.5rem !important; bottom: 0.75rem !important; }
        }
      `}</style>

      <div className="min-h-[100dvh] w-full flex flex-col lg:flex-row relative overflow-x-hidden">
        {/* ================= DESKTOP / IPAD LANDSCAPE LEFT SIDEBAR (>=1024px) ================= */}
        <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col justify-between bg-[#FFFBF0] border-r-2 border-[#1A1412] p-4 sticky top-0 h-[100dvh] overflow-y-auto z-30">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b-2 border-[#1A1412]">
              <div className="w-10 h-10 rounded-xl bg-[#19532B] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] flex items-center justify-center shrink-0">
                <Sprout className="w-5 h-5 text-[#FFCA26]" />
              </div>
              <div className="min-w-0">
                <div className="text-lg font-black leading-none">FarmBook</div>
                <div className="text-xs font-bold text-[#88381C] truncate mt-0.5">{state.farmMeta.name}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowCrewSwitcher(true)}
              className="w-full p-2.5 rounded-2xl bg-[#FFCA26] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-2.5 text-left"
            >
              <ChibiAvatar config={activeCrew?.chibi} size={42} />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-black uppercase text-[#88381C]">Active Crew</div>
                <div className="text-sm font-black truncate">{activeCrew?.name}</div>
                <span className="inline-block px-1.5 py-[1px] rounded bg-[#19532B] text-[#FFFBF0] text-[9px] font-black uppercase">
                  {activeCrew?.role}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleToggleOnline}
              className={`w-full px-3 py-2 rounded-xl border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-between text-xs font-black ${
                state.isOnline ? 'bg-[#E4D977] text-[#1A1412]' : 'bg-[#F76116] text-[#FFFBF0]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {state.isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                {state.isOnline ? 'Online' : 'Offline'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#1A1412] text-[#FFCA26] text-[10px] font-black">
                {state.outbox.length} queued
              </span>
            </button>

            <nav className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl border-2 flex items-center gap-3 text-sm font-black transition-all ${
                      active
                        ? 'bg-[#19532B] text-[#FFFBF0] border-[#1A1412] shadow-[3px_3px_0px_#1A1412]'
                        : 'bg-[#FFFBF0] text-[#1A1412] border-transparent hover:bg-[#F3E8CC] hover:border-[#1A1412]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-3 border-t-2 border-[#1A1412] space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                className={`min-h-[40px] px-2 py-1.5 rounded-xl border-2 border-[#1A1412] text-xs font-black flex items-center justify-center gap-1 ${
                  canUndo
                    ? 'bg-[#FFFBF0] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
                    : 'bg-[#F3E8CC] opacity-40 cursor-not-allowed'
                }`}
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={!canRedo}
                className={`min-h-[40px] px-2 py-1.5 rounded-xl border-2 border-[#1A1412] text-xs font-black flex items-center justify-center gap-1 ${
                  canRedo
                    ? 'bg-[#FFFBF0] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
                    : 'bg-[#F3E8CC] opacity-40 cursor-not-allowed'
                }`}
              >
                <Redo2 className="w-3.5 h-3.5" /> Redo
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setShowHistory(true)}
                className="min-h-[40px] px-2 py-1.5 rounded-xl bg-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center justify-center gap-1"
              >
                <History className="w-3.5 h-3.5 text-[#88381C]" />
                <span>History</span>
                <span className="px-1 rounded bg-[#FFCA26] text-[10px] border border-[#1A1412]">
                  {history.stack.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowBin(true)}
                className="min-h-[40px] px-2 py-1.5 rounded-xl bg-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#DB2E17]" />
                <span>Bin</span>
                <span
                  className={`px-1 rounded text-[10px] border border-[#1A1412] ${
                    state.deletedItems.length > 0 ? 'bg-[#DB2E17] text-[#FFFBF0]' : 'bg-[#F3E8CC]'
                  }`}
                >
                  {state.deletedItems.length}
                </span>
              </button>
            </div>
          </div>
        </aside>

        {/* ================= PHONE LANDSCAPE LEFT ICON RAIL (<1024px & short height) ================= */}
        <nav
          aria-label="Landscape Navigation Rail"
          className="fb-landscape-rail hidden lg:hidden fixed left-0 top-[50px] bottom-0 w-20 bg-[#FFFBF0] border-r-2 border-[#1A1412] z-30 flex-col justify-between py-1.5 px-1.5 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[44px] py-1 px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 ${
                  active
                    ? 'bg-[#FFCA26] border-[#1A1412] shadow-[2px_2px_0px_#1A1412]'
                    : 'bg-transparent border-transparent text-[#1A1412]/75'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={2.5} />
                <span className="text-[10px] font-black leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ================= MAIN WORKSPACE COLUMN ================= */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile / iPad Portrait Top Header (<1024px) */}
          <header className="lg:hidden sticky top-0 z-30 bg-[#FFFBF0] border-b-2 border-[#1A1412]">
            <div className="px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#19532B] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] flex items-center justify-center shrink-0">
                  <Sprout className="w-4 h-4 text-[#FFCA26]" />
                </div>
                <div className="leading-tight min-w-0">
                  <div className="text-sm font-black">FarmBook</div>
                  <div className="text-[10px] font-bold text-[#88381C] truncate">{state.farmMeta.name}</div>
                </div>
              </div>

              {/* Inline Landscape Utility Controls */}
              <div className="fb-landscape-utils hidden items-center gap-1">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!canUndo}
                  className={`px-2 py-1 rounded-lg border-2 border-[#1A1412] text-[10px] font-black ${
                    canUndo ? 'bg-[#FFFBF0]' : 'opacity-40'
                  }`}
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={!canRedo}
                  className={`px-2 py-1 rounded-lg border-2 border-[#1A1412] text-[10px] font-black ${
                    canRedo ? 'bg-[#FFFBF0]' : 'opacity-40'
                  }`}
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowHistory(true)}
                  className="px-2 py-1 rounded-lg bg-[#FFFBF0] border-2 border-[#1A1412] text-[10px] font-black flex items-center gap-1"
                >
                  <History className="w-3 h-3 text-[#88381C]" /> {history.stack.length}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBin(true)}
                  className="px-2 py-1 rounded-lg bg-[#FFFBF0] border-2 border-[#1A1412] text-[10px] font-black flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3 text-[#DB2E17]" /> {state.deletedItems.length}
                </button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleOnline}
                  className={`min-h-[36px] px-2.5 py-1 rounded-xl border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black flex items-center gap-1 ${
                    state.isOnline ? 'bg-[#E4D977] text-[#1A1412]' : 'bg-[#F76116] text-[#FFFBF0]'
                  }`}
                >
                  {state.isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                  <span>{state.isOnline ? 'Online' : 'Offline'}</span>
                  {state.outbox.length > 0 && (
                    <span className="px-1.5 rounded-full bg-[#1A1412] text-[#FFCA26] text-[10px]">
                      {state.outbox.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowCrewSwitcher(true)}
                  className="min-h-[36px] pl-1 pr-2.5 py-0.5 rounded-xl bg-[#FFCA26] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center gap-1.5"
                >
                  <ChibiAvatar config={activeCrew?.chibi} size={24} />
                  <div className="text-left leading-none">
                    <div className="text-[11px] font-black max-w-[64px] truncate">{activeCrew?.name}</div>
                    <div className="text-[9px] font-extrabold text-[#88381C] uppercase">{activeCrew?.role}</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Portrait Action Sub-Bar: Undo / Redo / History / Bin */}
            <div className="fb-top-subbar px-3 sm:px-5 py-1.5 bg-[#F3E8CC] border-t-2 border-[#1A1412] flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!canUndo}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg border-2 border-[#1A1412] text-[11px] font-black flex items-center gap-1 ${
                    canUndo
                      ? 'bg-[#FFFBF0] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
                      : 'bg-[#F3E8CC] opacity-40 cursor-not-allowed'
                  }`}
                >
                  <Undo2 className="w-3.5 h-3.5" /> Undo
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={!canRedo}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg border-2 border-[#1A1412] text-[11px] font-black flex items-center gap-1 ${
                    canRedo
                      ? 'bg-[#FFFBF0] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
                      : 'bg-[#F3E8CC] opacity-40 cursor-not-allowed'
                  }`}
                >
                  <Redo2 className="w-3.5 h-3.5" /> Redo
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowHistory(true)}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black flex items-center gap-1"
                >
                  <History className="w-3.5 h-3.5 text-[#88381C]" />
                  <span>History</span>
                  <span className="px-1 rounded bg-[#FFCA26] text-[10px] border border-[#1A1412]">
                    {history.stack.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowBin(true)}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5 text-[#DB2E17]" />
                  <span>Bin</span>
                  <span
                    className={`px-1 rounded text-[10px] border border-[#1A1412] ${
                      state.deletedItems.length > 0 ? 'bg-[#DB2E17] text-[#FFFBF0]' : 'bg-[#F3E8CC]'
                    }`}
                  >
                    {state.deletedItems.length}
                  </span>
                </button>
              </div>
            </div>
          </header>

          {/* Fluid Multi-Column Workspace */}
          <main className="fb-landscape-main flex-1 w-full max-w-[1380px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 sm:pt-5 pb-28 lg:pb-8 space-y-4">
            {activeTab === 'field' && (
              <FieldTab
                state={state}
                subTab={fieldSubTab}
                setSubTab={setFieldSubTab}
                onAddPlot={() => setShowAddPlot(true)}
                onQuickLog={(plot, mode) => setQuickLogTarget({ plot, mode })}
                onSoftDelete={handleSoftDelete}
              />
            )}

            {activeTab === 'cashbook' && (
              <CashbookTab
                state={state}
                displayCurrency={displayCurrency}
                onChangeDisplayCurrency={(code) =>
                  setState((prev) => ({
                    ...prev,
                    farmMeta: { ...prev.farmMeta, displayCurrency: code },
                  }))
                }
                onAddCash={(type) => setCashModalType(type)}
                onSoftDelete={handleSoftDelete}
              />
            )}

            {activeTab === 'studio' && (
              <StudioTab
                state={state}
                commitMutation={commitMutation}
                onSoftDelete={handleSoftDelete}
                notify={notify}
              />
            )}

            {activeTab === 'crew' && (
              <CrewTab
                state={state}
                activeCrew={activeCrew}
                onSwitchCrew={(id) => {
                  const chosen = state.crew.find((c) => c.id === id);
                  if (!chosen) return;
                  setState((prev) => ({ ...prev, activeCrewId: id }));
                  notify(`Switched active user to ${chosen.name}`, { tone: 'green', canUndo: false });
                }}
                commitMutation={commitMutation}
                onSoftDelete={handleSoftDelete}
                onOpenBin={() => setShowBin(true)}
              />
            )}

            {activeTab === 'sync' && (
              <FxSyncTab
                state={state}
                activeCrew={activeCrew}
                isSyncing={isSyncing}
                onSyncOutbox={handleSyncButton}
                onOpenBin={() => setShowBin(true)}
                onResetDemoData={handleResetDemoData}
                commitMutation={commitMutation}
                notify={notify}
              />
            )}
          </main>
        </div>

        {/* ================= 5-SECOND BOTTOM ACTION TOAST ================= */}
        {toast && (
          <div className="fb-landscape-toast fixed bottom-20 lg:bottom-5 left-0 lg:left-64 right-0 z-40 flex justify-center px-3 pointer-events-none">
            <div
              className={`w-full max-w-md pointer-events-auto rounded-2xl border-2 border-[#1A1412] shadow-[4px_4px_0px_#1A1412] px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                toast.tone === 'danger'
                  ? 'bg-[#DB2E17] text-[#FFFBF0]'
                  : toast.tone === 'green'
                  ? 'bg-[#19532B] text-[#FFFBF0]'
                  : 'bg-[#1A1412] text-[#FFFBF0]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {toast.tone === 'danger' ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#FFCA26]" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#FFCA26]" />
                )}
                <span className="text-xs font-extrabold truncate">{toast.message}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {toast.canUndo && canUndo && (
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="px-2.5 py-1 rounded-lg bg-[#FFCA26] text-[#1A1412] border-2 border-[#1A1412] text-[11px] font-black uppercase"
                  >
                    Undo
                  </button>
                )}
                <button type="button" onClick={() => setToast(null)} className="p-1 opacity-80 hover:opacity-100">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= PORTRAIT & IPAD PORTRAIT BOTTOM DOCK (<1024px) ================= */}
        <nav className="fb-bottom-dock lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFBF0] border-t-2 border-[#1A1412]">
          <div className="max-w-2xl mx-auto px-2 py-1.5 grid grid-cols-5 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[46px] py-1.5 px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all ${
                    active
                      ? 'bg-[#FFCA26] border-[#1A1412] shadow-[2px_2px_0px_#1A1412] -translate-y-0.5 text-[#1A1412]'
                      : 'bg-transparent border-transparent text-[#1A1412]/70 hover:bg-[#F3E8CC]'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={2.5} />
                  <span className="text-[11px] font-black leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* ================= MODALS & DRAWERS ================= */}

        {showCrewSwitcher && (
          <ModalShell
            title="Switch Active Crew Member"
            subtitle="All logs, harvests, edits & receipts are attributed to this profile"
            onClose={() => setShowCrewSwitcher(false)}
          >
            <div className="space-y-2">
              {state.crew.map((member) => {
                const selected = member.id === activeCrew?.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      setState((prev) => ({ ...prev, activeCrewId: member.id }));
                      setShowCrewSwitcher(false);
                      notify(`Now acting as ${member.name}`, { tone: 'green', canUndo: false });
                    }}
                    className={`w-full p-3 rounded-2xl border-2 border-[#1A1412] flex items-center justify-between gap-3 ${
                      selected
                        ? 'bg-[#E4D977] shadow-[3px_3px_0px_#1A1412]'
                        : 'bg-[#FFFBF0] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ChibiAvatar config={member.chibi} size={44} />
                      <div className="text-left">
                        <div className="text-sm font-black">{member.name}</div>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-black border border-[#1A1412] ${
                            member.role === 'Admin' ? 'bg-[#19532B] text-[#FFFBF0]' : 'bg-[#F3E8CC]'
                          }`}
                        >
                          {member.role}
                        </span>
                      </div>
                    </div>
                    {selected && (
                      <span className="px-2.5 py-1 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] text-[11px] font-black flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </ModalShell>
        )}

        {showBin && (
          <RecycleBinModal
            deletedItems={state.deletedItems}
            onClose={() => setShowBin(false)}
            onRestore={handleRestoreTrash}
            onPurge={handlePurgeTrash}
            onEmpty={handleEmptyBin}
          />
        )}

        {showHistory && (
          <HistoryTimelineModal history={history} onClose={() => setShowHistory(false)} onRewind={handleRewind} />
        )}

        {showAddPlot && (
          <AddPlotModal
            onClose={() => setShowAddPlot(false)}
            onSave={(plotData) => {
              const newId = uuidv7('plot');
              commitMutation(
                `Added ${plotData.category === 'animal' ? 'Pen' : 'Plot'}: ${plotData.name}`,
                (draft, actor, nowIso) => {
                  draft.plots.unshift({
                    id: newId,
                    ...plotData,
                    createdById: actor.id,
                    createdByName: actor.name,
                    createdByChibiSnapshot: deepClone(actor.chibi),
                    createdAt: nowIso,
                    updatedAt: nowIso,
                  });
                },
                {
                  outbox: { op: 'create', entityType: 'plot', entityId: newId, label: plotData.name },
                  audit: {
                    actionType: 'create',
                    summary: `${activeCrew.name} added ${plotData.category === 'animal' ? 'pen' : 'plot'} "${plotData.name}"`,
                  },
                }
              );
              setShowAddPlot(false);
            }}
          />
        )}

        {quickLogTarget && (
          <QuickLogModal
            plot={quickLogTarget.plot}
            initialMode={quickLogTarget.mode}
            onClose={() => setQuickLogTarget(null)}
            onSaveCheck={(entry) => {
              const newId = uuidv7('flog');
              commitMutation(
                `Field Check (${entry.severity}): ${quickLogTarget.plot.name}`,
                (draft, actor, nowIso) => {
                  draft.fieldLogs.unshift({
                    id: newId,
                    plotId: quickLogTarget.plot.id,
                    plotName: quickLogTarget.plot.name,
                    ...entry,
                    createdById: actor.id,
                    createdByName: actor.name,
                    createdByChibiSnapshot: deepClone(actor.chibi),
                    occurredAt: nowIso,
                    updatedAt: nowIso,
                  });
                  const p = draft.plots.find((x) => x.id === quickLogTarget.plot.id);
                  if (p) {
                    p.status = entry.severity;
                    p.updatedAt = nowIso;
                  }
                },
                {
                  outbox: { op: 'create', entityType: 'fieldLog', entityId: newId, label: `${entry.severity} on ${quickLogTarget.plot.name}` },
                  audit: {
                    actionType: 'create',
                    summary: `${activeCrew.name} logged ${entry.severity} check on ${quickLogTarget.plot.name}`,
                  },
                }
              );
              setQuickLogTarget(null);
            }}
            onSaveHarvest={(entry) => {
              const newId = uuidv7('harv');
              commitMutation(
                `Harvest: ${entry.quantity} ${entry.unit} ${entry.itemName}`,
                (draft, actor, nowIso) => {
                  draft.harvests.unshift({
                    id: newId,
                    plotId: quickLogTarget.plot.id,
                    plotName: quickLogTarget.plot.name,
                    ...entry,
                    createdById: actor.id,
                    createdByName: actor.name,
                    createdByChibiSnapshot: deepClone(actor.chibi),
                    occurredAt: nowIso,
                    updatedAt: nowIso,
                  });
                },
                {
                  outbox: { op: 'create', entityType: 'harvest', entityId: newId, label: `${entry.quantity} ${entry.unit} ${entry.itemName}` },
                  audit: {
                    actionType: 'create',
                    summary: `${activeCrew.name} harvested ${entry.quantity} ${entry.unit} of ${entry.itemName} (${entry.destination})`,
                  },
                }
              );
              setQuickLogTarget(null);
            }}
          />
        )}

        {cashModalType && (
          <AddCashModal
            type={cashModalType}
            currencies={state.currencies}
            defaultCurrency={state.farmMeta.displayCurrency}
            onClose={() => setCashModalType(null)}
            onSave={(tx) => {
              const newId = uuidv7('led');
              const label = `${tx.type === 'income' ? 'Sale' : 'Expense'}: ${formatUsd(tx.usdCents)} (${tx.category})`;
              commitMutation(
                `Added ${label}`,
                (draft, actor, nowIso) => {
                  draft.ledger.unshift({
                    id: newId,
                    ...tx,
                    createdById: actor.id,
                    createdByName: actor.name,
                    createdByChibiSnapshot: deepClone(actor.chibi),
                    occurredAt: nowIso,
                    updatedAt: nowIso,
                  });
                },
                {
                  outbox: { op: 'create', entityType: 'ledger', entityId: newId, label },
                  audit: {
                    actionType: 'create',
                    summary: `${activeCrew.name} logged ${label}`,
                  },
                }
              );
              setCashModalType(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. TAB 1: FIELD (PLOTS & PENS, FIELD CHECKS, HARVESTS)
 * ============================================================================ */

function FieldTab({ state, subTab, setSubTab, onAddPlot, onQuickLog, onSoftDelete }) {
  const [rightPane, setRightPane] = useState('checks');

  const statusBadge = (s) => {
    if (s === 'Urgent') return 'bg-[#DB2E17] text-[#FFFBF0]';
    if (s === 'Watch') return 'bg-[#FFCA26] text-[#1A1412]';
    return 'bg-[#19532B] text-[#FFFBF0]';
  };

  const renderPlots = () => (
    <div className="fb-landscape-grid2 grid grid-cols-1 md:grid-cols-2 gap-3">
      {state.plots.length === 0 && (
        <div className="col-span-full bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-6 text-center shadow-[3px_3px_0px_#1A1412]">
          <p className="text-sm font-black">No active plots or animal pens.</p>
          <p className="text-xs font-bold text-[#88381C] mt-1">Tap "+ Plot / Pen" or restore one from the Recycle Bin.</p>
        </div>
      )}
      {state.plots.map((plot) => (
        <div
          key={plot.id}
          className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[4px_4px_0px_#1A1412] flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <ChibiAvatar config={plot.chibi} size={56} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border border-[#1A1412] ${statusBadge(plot.status)}`}>
                    {plot.status}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#F3E8CC] border border-[#1A1412] text-[#88381C]">
                    {plot.category === 'animal' ? 'Pen' : 'Plot'} · {plot.sizeLabel}
                  </span>
                </div>
                <h3 className="text-base font-black leading-tight mt-1 truncate">{plot.name}</h3>
                {plot.notes && <p className="text-xs font-semibold text-[#1A1412]/75 mt-0.5 line-clamp-2">{plot.notes}</p>}
              </div>
            </div>
            <TrashButton onClick={() => onSoftDelete('plot', plot, `Plot: ${plot.name}`)} />
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-dashed border-[#1A1412]/25">
            <ActorBadge
              actorId={plot.createdById}
              actorName={plot.createdByName}
              chibiSnapshot={plot.createdByChibiSnapshot}
              activeCrewList={state.crew}
            />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onQuickLog(plot, 'check')}
                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#E4D977] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black"
              >
                + Check
              </button>
              <button
                type="button"
                onClick={() => onQuickLog(plot, 'harvest')}
                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black"
              >
                + Harvest
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderChecks = () => (
    <div className="fb-landscape-grid2 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-2.5">
      {state.fieldLogs.length === 0 && (
        <div className="col-span-full bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-5 text-center text-xs font-bold">
          No field checks yet. Tap "+ Check" on any plot or pen.
        </div>
      )}
      {state.fieldLogs.map((log) => (
        <div
          key={log.id}
          className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412] flex items-start justify-between gap-2"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-lg border border-[#1A1412] text-[10px] font-black ${statusBadge(log.severity)}`}>
                {log.severity}
              </span>
              <span className="text-xs font-black text-[#19532B] truncate">{log.plotName}</span>
              <span className="text-[10px] font-bold text-[#88381C]">· {formatRelTime(log.occurredAt)}</span>
            </div>
            {log.note && <p className="text-xs font-bold">{log.note}</p>}
            <ActorBadge
              actorId={log.createdById}
              actorName={log.createdByName}
              chibiSnapshot={log.createdByChibiSnapshot}
              activeCrewList={state.crew}
            />
          </div>
          <TrashButton onClick={() => onSoftDelete('fieldLog', log, `${log.severity} Check: ${log.plotName}`)} />
        </div>
      ))}
    </div>
  );

  const renderHarvests = () => (
    <div className="fb-landscape-grid2 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-2.5">
      {state.harvests.length === 0 && (
        <div className="col-span-full bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-5 text-center text-xs font-bold">
          No harvests logged yet. Tap "+ Harvest" on any plot or pen.
        </div>
      )}
      {state.harvests.map((h) => (
        <div
          key={h.id}
          className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412] flex items-start justify-between gap-2"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-lg bg-[#19532B] text-[#FFFBF0] border border-[#1A1412] text-xs font-black">
                {h.quantity} {h.unit}
              </span>
              <span className="text-sm font-black">{h.itemName}</span>
              <span className="px-1.5 py-0.5 rounded bg-[#E4D977] border border-[#1A1412] text-[10px] font-black">
                {h.destination}
              </span>
            </div>
            <div className="text-[11px] font-bold text-[#88381C]">
              From {h.plotName} · {formatRelTime(h.occurredAt)}
            </div>
            {h.note && <p className="text-xs font-semibold text-[#1A1412]/80">{h.note}</p>}
            <ActorBadge
              actorId={h.createdById}
              actorName={h.createdByName}
              chibiSnapshot={h.createdByChibiSnapshot}
              activeCrewList={state.crew}
            />
          </div>
          <TrashButton onClick={() => onSoftDelete('harvest', h, `Harvest: ${h.quantity} ${h.unit} ${h.itemName}`)} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex xl:hidden bg-[#FFFBF0] p-1 rounded-xl border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] gap-1 flex-1 max-w-md">
          {[
            { id: 'plots', label: `Plots (${state.plots.length})` },
            { id: 'checks', label: `Checks (${state.fieldLogs.length})` },
            { id: 'harvests', label: `Harvests (${state.harvests.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex-1 min-h-[34px] py-1 rounded-lg text-[11px] font-black ${
                subTab === t.id ? 'bg-[#19532B] text-[#FFFBF0] border border-[#1A1412]' : 'text-[#1A1412]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="hidden xl:block">
          <h1 className="text-lg font-black leading-none">Field Plots, Pens & Daily Logs</h1>
          <p className="text-xs font-bold text-[#88381C] mt-0.5">
            {state.plots.length} Active Plots/Pens · {state.fieldLogs.length} Field Checks · {state.harvests.length} Harvests
          </p>
        </div>

        <button
          type="button"
          onClick={onAddPlot}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F76116] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" /> Plot / Pen
        </button>
      </div>

      {/* Narrow / Medium View */}
      <div className="xl:hidden">
        {subTab === 'plots' && renderPlots()}
        {subTab === 'checks' && renderChecks()}
        {subTab === 'harvests' && renderHarvests()}
      </div>

      {/* Wide Desktop / Large Tablet Split View */}
      <div className="hidden xl:grid xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-7">{renderPlots()}</div>
        <div className="xl:col-span-5 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[4px_4px_0px_#1A1412] space-y-3 sticky top-5">
          <div className="flex bg-[#F3E8CC] p-1 rounded-xl border-2 border-[#1A1412] gap-1">
            <button
              type="button"
              onClick={() => setRightPane('checks')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-black ${
                rightPane === 'checks' ? 'bg-[#19532B] text-[#FFFBF0] border border-[#1A1412]' : ''
              }`}
            >
              Field Checks ({state.fieldLogs.length})
            </button>
            <button
              type="button"
              onClick={() => setRightPane('harvests')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-black ${
                rightPane === 'harvests' ? 'bg-[#19532B] text-[#FFFBF0] border border-[#1A1412]' : ''
              }`}
            >
              Harvests ({state.harvests.length})
            </button>
          </div>
          <div className="max-h-[68dvh] overflow-y-auto pr-0.5">
            {rightPane === 'checks' ? renderChecks() : renderHarvests()}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. TAB 2: USD-STANDARD CASHBOOK & 11 SEA CURRENCIES
 * ============================================================================ */

function CashbookTab({ state, displayCurrency, onChangeDisplayCurrency, onAddCash, onSoftDelete }) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [query, setQuery] = useState('');

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    state.ledger.forEach((tx) => {
      if (tx.type === 'income') income += tx.usdCents;
      else expense += tx.usdCents;
    });
    return { income, expense, net: income - expense };
  }, [state.ledger]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.ledger.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (q) {
        const hay = `${tx.category} ${tx.note || ''} ${tx.originalCurrency} ${tx.createdByName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.ledger, typeFilter, query]);

  return (
    <div className="space-y-3">
      {/* 4-Card Summary KPI Strip */}
      <div className="fb-landscape-grid4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412]">
          <div className="text-[10px] font-black uppercase text-[#E4D977]">Net Balance (USD)</div>
          <div className="text-xl sm:text-2xl font-black mt-1">{formatUsd(totals.net)}</div>
          <div className="text-[10px] font-bold opacity-80">Immutable USD cents</div>
        </div>

        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412]">
          <div className="text-[10px] font-black uppercase text-[#19532B] flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> Income
          </div>
          <div className="text-lg sm:text-xl font-black text-[#19532B] mt-1">{formatUsd(totals.income)}</div>
          <div className="text-[10px] font-bold text-[#88381C]">
            ≈ {formatConvertedFromUsd(totals.income, displayCurrency)}
          </div>
        </div>

        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412]">
          <div className="text-[10px] font-black uppercase text-[#DB2E17] flex items-center gap-1">
            <ArrowDownLeft className="w-3.5 h-3.5" /> Expenses
          </div>
          <div className="text-lg sm:text-xl font-black text-[#DB2E17] mt-1">{formatUsd(totals.expense)}</div>
          <div className="text-[10px] font-bold text-[#88381C]">
            ≈ {formatConvertedFromUsd(totals.expense, displayCurrency)}
          </div>
        </div>

        <div className="bg-[#FFCA26] border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412]">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-black uppercase text-[#88381C]">Live {displayCurrency.code}</span>
            <select
              value={displayCurrency.code}
              onChange={(e) => onChangeDisplayCurrency(e.target.value)}
              className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-lg px-1.5 py-0.5 text-[10px] font-black outline-none"
            >
              {state.currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          <div className="text-lg sm:text-xl font-black mt-1 truncate">
            {formatConvertedFromUsd(totals.net, displayCurrency)}
          </div>
          <div className="text-[10px] font-extrabold text-[#1A1412]/80">
            @ {getEffectiveRate(displayCurrency)} / USD
          </div>
        </div>
      </div>

      {/* Action & Filter Bar */}
      <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-2.5 shadow-[3px_3px_0px_#1A1412] flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAddCash('expense')}
            className="flex-1 md:flex-none min-h-[42px] px-3.5 py-2 rounded-xl bg-[#DB2E17] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Expense
          </button>
          <button
            type="button"
            onClick={() => onAddCash('income')}
            className="flex-1 md:flex-none min-h-[42px] px-3.5 py-2 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Sale
          </button>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 md:justify-end">
          <div className="flex items-center gap-1 shrink-0">
            {[
              { id: 'all', label: `All (${state.ledger.length})` },
              { id: 'income', label: 'Sales' },
              { id: 'expense', label: 'Expenses' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTypeFilter(f.id)}
                className={`min-h-[36px] px-2.5 py-1 rounded-xl border-2 border-[#1A1412] text-[11px] font-black ${
                  typeFilter === f.id ? 'bg-[#FFCA26] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#F3E8CC]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search category, note, crew..."
            className="w-full sm:w-56 bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl px-3 py-1.5 text-xs font-bold outline-none"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-6 text-center shadow-[3px_3px_0px_#1A1412] text-xs font-bold">
          No ledger transactions match this filter.
        </div>
      ) : (
        <>
          {/* Tablet / Desktop Table */}
          <div className="hidden md:block bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl shadow-[4px_4px_0px_#1A1412] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#E4D977] border-b-2 border-[#1A1412] text-[11px] font-black uppercase">
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Category & Note</th>
                    <th className="py-2.5 px-3">Logged By</th>
                    <th className="py-2.5 px-3">FX Snapshot</th>
                    <th className="py-2.5 px-3 text-right">Original</th>
                    <th className="py-2.5 px-3 text-right">USD Value</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#1A1412]/15 text-xs">
                  {rows.map((tx) => {
                    const cur = state.currencies.find((c) => c.code === tx.originalCurrency);
                    const sym = cur ? cur.symbol : tx.originalCurrency;
                    const isInc = tx.type === 'income';
                    return (
                      <tr key={tx.id} className="hover:bg-[#F3E8CC]/60">
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-lg border border-[#1A1412] text-[10px] font-black uppercase ${
                              isInc ? 'bg-[#19532B] text-[#FFFBF0]' : 'bg-[#DB2E17] text-[#FFFBF0]'
                            }`}
                          >
                            {isInc ? 'Sale' : 'Expense'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 max-w-[260px]">
                          <div className="font-black">{tx.category}</div>
                          {tx.note && <div className="text-[11px] font-semibold opacity-75 truncate">{tx.note}</div>}
                        </td>
                        <td className="py-2.5 px-3">
                          <ActorBadge
                            actorId={tx.createdById}
                            actorName={tx.createdByName}
                            chibiSnapshot={tx.createdByChibiSnapshot}
                            activeCrewList={state.crew}
                          />
                        </td>
                        <td className="py-2.5 px-3 text-[11px] font-bold text-[#88381C]">
                          <div>
                            @ {tx.fxRateUsed} {tx.originalCurrency}
                            {tx.isOverrideRate && (
                              <span className="ml-1 px-1 rounded bg-[#FFCA26] text-[#1A1412] border border-[#1A1412] text-[9px] font-black">
                                Custom
                              </span>
                            )}
                          </div>
                          <div className="text-[10px]">{formatRelTime(tx.occurredAt)}</div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-[#88381C] whitespace-nowrap">
                          {formatCurrency(tx.originalAmount, tx.originalCurrency, sym)} {tx.originalCurrency}
                        </td>
                        <td className={`py-2.5 px-3 text-right text-sm font-black whitespace-nowrap ${isInc ? 'text-[#19532B]' : 'text-[#DB2E17]'}`}>
                          {isInc ? '+' : '-'}
                          {formatUsd(tx.usdCents)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex">
                            <TrashButton
                              onClick={() =>
                                onSoftDelete('ledger', tx, `${isInc ? 'Sale' : 'Expense'}: ${formatUsd(tx.usdCents)} ${tx.category}`)
                              }
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-2.5">
            {rows.map((tx) => {
              const cur = state.currencies.find((c) => c.code === tx.originalCurrency);
              const sym = cur ? cur.symbol : tx.originalCurrency;
              const isInc = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-lg border border-[#1A1412] text-[10px] font-black uppercase ${
                            isInc ? 'bg-[#19532B] text-[#FFFBF0]' : 'bg-[#DB2E17] text-[#FFFBF0]'
                          }`}
                        >
                          {isInc ? 'Sale' : 'Expense'}
                        </span>
                        <span className="text-sm font-black truncate">{tx.category}</span>
                      </div>
                      {tx.note && <p className="text-xs font-semibold opacity-80 mt-1">{tx.note}</p>}
                    </div>
                    <div className="flex items-start gap-2 shrink-0">
                      <div className="text-right">
                        <div className={`text-sm font-black ${isInc ? 'text-[#19532B]' : 'text-[#DB2E17]'}`}>
                          {isInc ? '+' : '-'}
                          {formatUsd(tx.usdCents)}
                        </div>
                        <div className="text-[11px] font-extrabold text-[#88381C]">
                          {formatCurrency(tx.originalAmount, tx.originalCurrency, sym)} {tx.originalCurrency}
                        </div>
                      </div>
                      <TrashButton
                        onClick={() =>
                          onSoftDelete('ledger', tx, `${isInc ? 'Sale' : 'Expense'}: ${formatUsd(tx.usdCents)} ${tx.category}`)
                        }
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-dashed border-[#1A1412]/25 flex-wrap">
                    <ActorBadge
                      actorId={tx.createdById}
                      actorName={tx.createdByName}
                      chibiSnapshot={tx.createdByChibiSnapshot}
                      activeCrewList={state.crew}
                    />
                    <span className="text-[10px] font-bold text-[#88381C]">
                      @ {tx.fxRateUsed} {tx.originalCurrency}/USD · {formatRelTime(tx.occurredAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ============================================================================
 * 10. TAB 3: LAYERED INLINE SVG CHIBI STUDIO
 * ============================================================================ */

function StudioTab({ state, commitMutation, onSoftDelete, notify }) {
  const [config, setConfig] = useState({
    category: 'plant',
    species: 'chili',
    bodyColor: '#DB2E17',
    eyes: 'sparkle',
    mouth: 'open',
    hat: 'nonla',
    prop: 'wateringCan',
  });
  const [presetName, setPresetName] = useState('');
  const [target, setTarget] = useState(state.crew[0] ? `crew:${state.crew[0].id}` : '');

  const switchCategory = (cat) => {
    setConfig((prev) => ({
      ...prev,
      category: cat,
      species: CHIBI_SPECIES[cat][0].id,
      bodyColor: cat === 'crew' ? '#F2C6A0' : cat === 'animal' ? '#FFCA26' : '#BCB223',
    }));
  };

  const randomize = () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const cat = pick(['plant', 'animal', 'crew']);
    setConfig({
      category: cat,
      species: pick(CHIBI_SPECIES[cat]).id,
      bodyColor: pick(CHIBI_COLORS).hex,
      eyes: pick(CHIBI_EYES).id,
      mouth: pick(CHIBI_MOUTHS).id,
      hat: pick(CHIBI_HATS).id,
      prop: pick(CHIBI_PROPS).id,
    });
  };

  const savePreset = () => {
    const name = presetName.trim() || `Chibi ${state.chibiPresets.length + 1}`;
    const id = uuidv7('preset');
    commitMutation(
      `Saved Chibi Preset: ${name}`,
      (draft, actor, nowIso) => {
        draft.chibiPresets.unshift({
          id,
          name,
          chibi: deepClone(config),
          createdById: actor.id,
          createdByName: actor.name,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
      },
      {
        outbox: { op: 'create', entityType: 'chibiPreset', entityId: id, label: name },
        audit: { actionType: 'chibi', summary: `Saved Chibi preset "${name}"` },
      }
    );
    setPresetName('');
  };

  const applyToTarget = () => {
    if (!target) {
      notify('Choose a Plot, Pen, or Crew member first', { tone: 'danger', canUndo: false });
      return;
    }
    const [kind, id] = target.split(':');
    if (kind === 'crew') {
      const m = state.crew.find((c) => c.id === id);
      if (!m) return;
      commitMutation(
        `Updated Avatar: ${m.name}`,
        (draft, _actor, nowIso) => {
          const item = draft.crew.find((c) => c.id === id);
          if (item) {
            item.chibi = deepClone(config);
            item.updatedAt = nowIso;
          }
        },
        {
          outbox: { op: 'update', entityType: 'crew', entityId: id, label: `Avatar for ${m.name}` },
          audit: { actionType: 'chibi', summary: `Updated Chibi avatar for ${m.name}` },
        }
      );
    } else if (kind === 'plot') {
      const p = state.plots.find((x) => x.id === id);
      if (!p) return;
      commitMutation(
        `Updated Avatar: ${p.name}`,
        (draft, _actor, nowIso) => {
          const item = draft.plots.find((x) => x.id === id);
          if (item) {
            item.chibi = deepClone(config);
            item.updatedAt = nowIso;
          }
        },
        {
          outbox: { op: 'update', entityType: 'plot', entityId: id, label: `Avatar for ${p.name}` },
          audit: { actionType: 'chibi', summary: `Assigned new Chibi mascot to ${p.name}` },
        }
      );
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
      {/* Left Preview & Assignment Stage */}
      <div className="md:col-span-5 lg:col-span-4 space-y-3 md:sticky md:top-5">
        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-4 shadow-[4px_4px_0px_#1A1412]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-base font-black leading-none">Chibi Studio</h2>
              <p className="text-[11px] font-bold text-[#88381C] mt-0.5">Layered offline vector avatars</p>
            </div>
            <button
              type="button"
              onClick={randomize}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FFCA26] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center gap-1"
            >
              <Shuffle className="w-3.5 h-3.5" /> Random
            </button>
          </div>

          <div className="bg-[#E4D977] border-2 border-[#1A1412] rounded-2xl py-4 flex flex-col items-center">
            <ChibiAvatar config={config} size={136} />
            <span className="mt-2 px-3 py-0.5 rounded-full bg-[#FFFBF0] border-2 border-[#1A1412] text-[11px] font-black uppercase">
              {config.category} · {config.species}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 mt-3">
            {['plant', 'animal', 'crew'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => switchCategory(cat)}
                className={`min-h-[38px] py-1.5 rounded-xl border-2 border-[#1A1412] text-xs font-black capitalize ${
                  config.category === cat ? 'bg-[#19532B] text-[#FFFBF0] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#F3E8CC]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[3px_3px_0px_#1A1412] space-y-2.5">
          <div className="text-xs font-black uppercase text-[#19532B]">Apply to Plot, Pen or Crew</div>
          <div className="flex gap-2">
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="flex-1 min-w-0 bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl px-2.5 py-2 text-xs font-black outline-none"
            >
              <optgroup label="Crew">
                {state.crew.map((c) => (
                  <option key={c.id} value={`crew:${c.id}`}>
                    Crew: {c.name} ({c.role})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Plots & Pens">
                {state.plots.map((p) => (
                  <option key={p.id} value={`plot:${p.id}`}>
                    {p.category === 'animal' ? 'Pen' : 'Plot'}: {p.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <button
              type="button"
              onClick={applyToTarget}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black shrink-0"
            >
              Apply
            </button>
          </div>

          <div className="flex gap-2 pt-2 border-t-2 border-dashed border-[#1A1412]/20">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Preset name..."
              className="flex-1 min-w-0 bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
            />
            <button
              type="button"
              onClick={savePreset}
              className="min-h-[38px] px-3 py-2 rounded-xl bg-[#FFCA26] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center gap-1 shrink-0"
            >
              <Save className="w-3.5 h-3.5" /> Save
            </button>
          </div>
        </div>
      </div>

      {/* Right Trait Customizer & Presets */}
      <div className="md:col-span-7 lg:col-span-8 space-y-3">
        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-4 shadow-[4px_4px_0px_#1A1412] space-y-3.5">
          <div>
            <div className="text-[11px] font-black uppercase text-[#88381C] mb-1.5">
              {config.category === 'crew' ? 'Hairstyle' : 'Species'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CHIBI_SPECIES[config.category].map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, species: sp.id }))}
                  className={`min-h-[34px] px-3 py-1 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
                    config.species === sp.id ? 'bg-[#FFCA26] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#F3E8CC]'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black uppercase text-[#88381C] mb-1.5">
              {config.category === 'crew' ? 'Skin Tone' : 'Body / Coat Color'}
            </div>
            <div className="flex flex-wrap gap-2">
              {CHIBI_COLORS.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  onClick={() => setConfig((prev) => ({ ...prev, bodyColor: sw.hex }))}
                  className={`w-8 h-8 rounded-full border-2 border-[#1A1412] ${
                    config.bodyColor === sw.hex ? 'scale-110 ring-2 ring-[#1A1412] ring-offset-2 ring-offset-[#FFFBF0]' : ''
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] font-black uppercase text-[#88381C] mb-1.5">Eyes</div>
              <div className="flex flex-wrap gap-1.5">
                {CHIBI_EYES.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, eyes: e.id }))}
                    className={`min-h-[34px] px-2.5 py-1 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
                      config.eyes === e.id ? 'bg-[#F76116] text-[#FFFBF0] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#F3E8CC]'
                    }`}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-black uppercase text-[#88381C] mb-1.5">Mouth</div>
              <div className="flex flex-wrap gap-1.5">
                {CHIBI_MOUTHS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, mouth: m.id }))}
                    className={`min-h-[34px] px-2.5 py-1 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
                      config.mouth === m.id ? 'bg-[#F76116] text-[#FFFBF0] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#F3E8CC]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black uppercase text-[#88381C] mb-1.5">Hat & Accessory</div>
            <div className="flex flex-wrap gap-1.5">
              {CHIBI_HATS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, hat: h.id }))}
                  className={`min-h-[34px] px-2.5 py-1 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
                    config.hat === h.id ? 'bg-[#E4D977] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#F3E8CC]'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-black uppercase text-[#88381C] mb-1.5">Held Prop</div>
            <div className="flex flex-wrap gap-1.5">
              {CHIBI_PROPS.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, prop: pr.id }))}
                  className={`min-h-[34px] px-2.5 py-1 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
                    config.prop === pr.id ? 'bg-[#E4D977] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#F3E8CC]'
                  }`}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Saved Presets */}
        <div className="space-y-2">
          <div className="text-xs font-black uppercase text-[#88381C]">
            Saved Presets ({state.chibiPresets.length})
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {state.chibiPresets.map((preset) => (
              <div
                key={preset.id}
                className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-2.5 shadow-[3px_3px_0px_#1A1412] flex flex-col justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => setConfig(deepClone(preset.chibi))}
                  className="flex flex-col items-center text-center"
                >
                  <ChibiAvatar config={preset.chibi} size={62} />
                  <span className="text-xs font-black mt-1">{preset.name}</span>
                  <span className="text-[10px] font-bold text-[#88381C]">Tap to load</span>
                </button>
                <div className="flex justify-end pt-1 border-t border-dashed border-[#1A1412]/20">
                  <TrashButton onClick={() => onSoftDelete('chibiPreset', preset, `Chibi: ${preset.name}`)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 11. TAB 4: CREW PROFILES & "WHO DID WHAT" ACTIVITY FEED
 * ============================================================================ */

function CrewTab({ state, activeCrew, onSwitchCrew, commitMutation, onSoftDelete, onOpenBin }) {
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Worker');
  const [actorFilter, setActorFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const countRecords = (crewId) =>
    state.plots.filter((x) => x.createdById === crewId).length +
    state.fieldLogs.filter((x) => x.createdById === crewId).length +
    state.harvests.filter((x) => x.createdById === crewId).length +
    state.ledger.filter((x) => x.createdById === crewId).length;

  const handleAddCrew = (e) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    const id = uuidv7('crew');
    const chibi = {
      category: 'crew',
      species: ['short', 'bob', 'bun', 'curly'][state.crew.length % 4],
      bodyColor: '#F2C6A0',
      eyes: 'happy',
      mouth: 'smile',
      hat: newRole === 'Admin' ? 'glasses' : 'strawhat',
      prop: 'none',
    };
    commitMutation(
      `Added Crew: ${clean} (${newRole})`,
      (draft, _actor, nowIso) => {
        draft.crew.push({ id, name: clean, role: newRole, chibi, createdAt: nowIso, updatedAt: nowIso });
      },
      {
        outbox: { op: 'create', entityType: 'crew', entityId: id, label: `${clean} (${newRole})` },
        audit: { actionType: 'create', summary: `${activeCrew.name} added team member ${clean} (${newRole})` },
      }
    );
    setNewName('');
  };

  const actorsInFeed = useMemo(() => {
    const map = new Map();
    state.crew.forEach((c) => map.set(c.id, { id: c.id, name: c.name, deleted: false }));
    state.auditLogs.forEach((a) => {
      if (a.actorId && !map.has(a.actorId)) {
        map.set(a.actorId, { id: a.actorId, name: a.actorName, deleted: true });
      }
    });
    return Array.from(map.values());
  }, [state.crew, state.auditLogs]);

  const filteredAudits = useMemo(() => {
    return state.auditLogs.filter((a) => {
      if (actorFilter !== 'all' && a.actorId !== actorFilter) return false;
      if (typeFilter !== 'all' && a.actionType !== typeFilter) return false;
      return true;
    });
  }, [state.auditLogs, actorFilter, typeFilter]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left Crew Roster */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black leading-none">Farm Crew ({state.crew.length})</h2>
            <p className="text-[11px] font-bold text-[#88381C] mt-0.5">
              Safe delete keeps past logs & moves profiles to Bin
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBin}
            className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#DB2E17]" /> Bin ({state.deletedItems.length})
          </button>
        </div>

        <div className="fb-landscape-grid2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
          {state.crew.map((member) => {
            const isActive = member.id === activeCrew?.id;
            return (
              <div
                key={member.id}
                className={`border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412] flex items-center justify-between gap-2 ${
                  isActive ? 'bg-[#E4D977]' : 'bg-[#FFFBF0]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ChibiAvatar config={member.chibi} size={48} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-black truncate">{member.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black border border-[#1A1412] ${
                          member.role === 'Admin' ? 'bg-[#19532B] text-[#FFFBF0]' : 'bg-[#F3E8CC]'
                        }`}
                      >
                        {member.role}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-[#88381C] mt-0.5">
                      {countRecords(member.id)} records attributed
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isActive ? (
                    <span className="px-2.5 py-1.5 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] text-[11px] font-black">
                      Active
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSwitchCrew(member.id)}
                      className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[#FFCA26] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black"
                    >
                      Switch
                    </button>
                  )}
                  <TrashButton onClick={() => onSoftDelete('crew', member, `${member.name} — ${member.role}`)} />
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleAddCrew}
          className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[3px_3px_0px_#1A1412] space-y-2"
        >
          <div className="text-xs font-black uppercase text-[#19532B]">+ Add Crew Member</div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name (e.g., Linh)"
              className="flex-1 min-w-0 bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl px-2.5 py-2 text-xs font-bold outline-none"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl px-2 py-2 text-xs font-black outline-none"
            >
              <option value="Worker">Worker</option>
              <option value="Admin">Admin</option>
            </select>
            <button
              type="submit"
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black shrink-0"
            >
              Add
            </button>
          </div>
        </form>
      </div>

      {/* Right Activity Feed */}
      <div className="lg:col-span-7 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[4px_4px_0px_#1A1412] space-y-3">
        <h3 className="text-base font-black">Who Did What ({filteredAudits.length})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl px-2.5 py-2 text-xs font-black outline-none"
          >
            <option value="all">All Crew (incl. Deleted)</option>
            {actorsInFeed.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} {a.deleted ? '(Deleted)' : ''}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl px-2.5 py-2 text-xs font-black outline-none"
          >
            <option value="all">All Action Types</option>
            <option value="create">Created</option>
            <option value="delete">Deleted</option>
            <option value="restore">Restored</option>
            <option value="fx">FX Changes</option>
            <option value="chibi">Chibi Edits</option>
            <option value="sync">Sync / Import</option>
            <option value="rewind">Time-Travel</option>
          </select>
        </div>

        <div className="space-y-2 max-h-[60dvh] overflow-y-auto pr-0.5">
          {filteredAudits.length === 0 && (
            <p className="text-xs font-bold text-[#88381C] text-center py-5">No matching activity records.</p>
          )}
          {filteredAudits.map((log) => (
            <div key={log.id} className="p-2.5 rounded-xl bg-[#F3E8CC] border-2 border-[#1A1412] space-y-1.5">
              <p className="text-xs font-extrabold leading-snug">{log.summary}</p>
              <div className="flex items-center justify-between gap-2">
                <ActorBadge
                  actorId={log.actorId}
                  actorName={log.actorName}
                  chibiSnapshot={log.actorChibiSnapshot}
                  activeCrewList={state.crew}
                />
                <span className="text-[10px] font-bold text-[#88381C]">{formatRelTime(log.timestamp)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 12. TAB 5: FX & SYNC (OUTBOX, CSV + TEXT/JSON SYNC, 11 SEA FX, RESET)
 * ============================================================================ */

function FxSyncTab({ state, activeCrew, isSyncing, onSyncOutbox, onOpenBin, onResetDemoData, commitMutation, notify }) {
  const [rateDrafts, setRateDrafts] = useState({});
  const [copied, setCopied] = useState(false);
  const [rawImport, setRawImport] = useState('');
  const [preview, setPreview] = useState(null);
  const [importErr, setImportErr] = useState('');
  const [importMode, setImportMode] = useState('merge'); // merge | replace
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef(null);

  const applyFx = (cur, nextLocked) => {
    const raw = rateDrafts[cur.code] !== undefined ? rateDrafts[cur.code] : String(cur.customRate);
    const num = Number(raw);
    if (!Number.isFinite(num) || num <= 0) {
      notify('Enter a positive FX rate', { tone: 'danger', canUndo: false });
      return;
    }
    commitMutation(
      `FX ${cur.code}: ${num} (${nextLocked ? 'Locked' : 'Unlocked'})`,
      (draft, _actor, nowIso) => {
        const t = draft.currencies.find((c) => c.code === cur.code);
        if (t) {
          t.customRate = num;
          t.isLocked = nextLocked;
          t.updatedAt = nowIso;
        }
      },
      {
        outbox: { op: 'update', entityType: 'fx', entityId: cur.code, label: `FX ${cur.code} = ${num}` },
        audit: { actionType: 'fx', summary: `${activeCrew.name} updated ${cur.code} FX to ${num}` },
      }
    );
  };

  const resetFx = (cur) => {
    setRateDrafts((prev) => {
      const next = { ...prev };
      delete next[cur.code];
      return next;
    });
    commitMutation(
      `Reset ${cur.code} to Market Rate`,
      (draft, _actor, nowIso) => {
        const t = draft.currencies.find((c) => c.code === cur.code);
        if (t) {
          t.customRate = t.marketRate;
          t.isLocked = false;
          t.updatedAt = nowIso;
        }
      },
      {
        audit: { actionType: 'fx', summary: `${activeCrew.name} reset ${cur.code} rate to ${cur.marketRate}` },
      }
    );
  };

  const buildJsonBackup = () =>
    JSON.stringify(
      {
        schemaVersion: 1,
        app: 'FarmBook',
        exportedAt: new Date().toISOString(),
        exportedBy: { id: activeCrew.id, name: activeCrew.name },
        farmMeta: state.farmMeta,
        crew: state.crew,
        plots: state.plots,
        fieldLogs: state.fieldLogs,
        harvests: state.harvests,
        ledger: state.ledger,
        currencies: state.currencies,
        chibiPresets: state.chibiPresets,
        deletedItems: state.deletedItems,
        auditLogs: state.auditLogs,
      },
      null,
      2
    );

  const downloadFile = (content, filename, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportTxt = () => {
    const day = new Date().toISOString().slice(0, 10);
    downloadFile(buildJsonBackup(), `farmbook-backup-${day}.txt`, 'text/plain;charset=utf-8');
    notify(`Downloaded farmbook-backup-${day}.txt`, { tone: 'green', canUndo: false });
  };

  const exportCsv = () => {
    const day = new Date().toISOString().slice(0, 10);
    downloadFile(serializeToCSV(state), `farmbook-unified-${day}.csv`, 'text/csv;charset=utf-8');
    notify(`Downloaded farmbook-unified-${day}.csv`, { tone: 'green', canUndo: false });
  };

  const copyBackup = async () => {
    const txt = buildJsonBackup();
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    notify('Backup text copied to clipboard', { tone: 'green', canUndo: false });
    setTimeout(() => setCopied(false), 2500);
  };

  const runPreview = (text) => {
    setImportErr('');
    try {
      setPreview(parseImportText(text));
    } catch (err) {
      setPreview(null);
      setImportErr(err.message || 'Could not parse import file.');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setRawImport(content);
      runPreview(content);
    };
    reader.onerror = () => setImportErr('Failed to read selected file.');
    reader.readAsText(file);
    e.target.value = '';
  };

  const applyImport = () => {
    if (!preview) return;
    const stampOf = (x) => x?.updatedAt || x?.occurredAt || x?.createdAt || x?.timestamp || '';

    const smartMerge = (localArr, incArr, tombMap) => {
      const map = new Map();
      localArr.forEach((item) => map.set(item.id, deepClone(item)));
      incArr.forEach((inc) => {
        const tombTs = tombMap.get(inc.id);
        const incTs = stampOf(inc);
        if (tombTs && tombTs >= incTs) return;
        const ex = map.get(inc.id);
        if (!ex || incTs > stampOf(ex)) {
          map.set(inc.id, deepClone(inc));
        }
      });
      const out = [];
      map.forEach((item, id) => {
        const tombTs = tombMap.get(id);
        if (tombTs && tombTs >= stampOf(item)) return;
        out.push(item);
      });
      return out;
    };

    const modeName = importMode === 'merge' ? 'Smart Merge' : 'Full Replace';
    commitMutation(
      `${modeName} Import (${preview.format})`,
      (draft) => {
        if (importMode === 'replace') {
          if (preview.farmMeta) draft.farmMeta = { ...draft.farmMeta, ...preview.farmMeta };
          if (preview.crew.length > 0) draft.crew = deepClone(preview.crew);
          draft.plots = deepClone(preview.plots);
          draft.fieldLogs = deepClone(preview.fieldLogs);
          draft.harvests = deepClone(preview.harvests);
          draft.ledger = deepClone(preview.ledger);
          if (preview.currencies.length > 0) {
            const byCode = new Map(DEFAULT_CURRENCIES.map((c) => [c.code, deepClone(c)]));
            preview.currencies.forEach((c) => byCode.set(c.code, deepClone(c)));
            draft.currencies = Array.from(byCode.values());
          }
          draft.chibiPresets = deepClone(preview.chibiPresets);
          if (preview.format === 'JSON / TXT Backup') {
            draft.deletedItems = deepClone(preview.deletedItems);
            draft.auditLogs = deepClone(preview.auditLogs);
          }
        } else {
          const trashMap = new Map();
          [...draft.deletedItems, ...preview.deletedItems].forEach((t) => {
            if (!trashMap.has(t.trashId)) trashMap.set(t.trashId, deepClone(t));
          });
          draft.deletedItems = Array.from(trashMap.values());

          const tombByEntity = new Map();
          draft.deletedItems.forEach((t) => {
            const eid = t.payload?.id;
            if (!eid) return;
            const prev = tombByEntity.get(eid);
            if (!prev || t.deletedAt > prev) tombByEntity.set(eid, t.deletedAt);
          });

          draft.crew = smartMerge(draft.crew, preview.crew, tombByEntity);
          draft.plots = smartMerge(draft.plots, preview.plots, tombByEntity);
          draft.fieldLogs = smartMerge(draft.fieldLogs, preview.fieldLogs, tombByEntity);
          draft.harvests = smartMerge(draft.harvests, preview.harvests, tombByEntity);
          draft.ledger = smartMerge(draft.ledger, preview.ledger, tombByEntity);
          draft.chibiPresets = smartMerge(draft.chibiPresets, preview.chibiPresets, tombByEntity);

          const audMap = new Map();
          [...draft.auditLogs, ...preview.auditLogs].forEach((a) => {
            if (!audMap.has(a.id)) audMap.set(a.id, deepClone(a));
          });
          draft.auditLogs = Array.from(audMap.values()).sort((a, b) =>
            (b.timestamp || '').localeCompare(a.timestamp || '')
          );

          preview.currencies.forEach((inc) => {
            const target = draft.currencies.find((c) => c.code === inc.code);
            if (target && (inc.updatedAt || '') > (target.updatedAt || '')) {
              target.customRate = inc.customRate;
              target.isLocked = inc.isLocked;
              target.updatedAt = inc.updatedAt;
            }
          });
        }

        if (draft.crew.length === 0) draft.crew = deepClone(state.crew.slice(0, 1));
        if (!draft.crew.some((c) => c.role === 'Admin')) draft.crew[0].role = 'Admin';
      },
      {
        audit: { actionType: 'sync', summary: `${activeCrew.name} applied ${modeName} (${preview.format})` },
        toastMessage: `${modeName} complete!`,
        toastTone: 'green',
      }
    );

    setPreview(null);
    setRawImport('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left: Outbox + Offline File Sync + Reset */}
      <div className="lg:col-span-5 space-y-3">
        {/* Outbox Queue */}
        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[4px_4px_0px_#1A1412] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black">Offline Sync Outbox</h2>
              <p className="text-[11px] font-bold text-[#88381C]">
                {state.outbox.length === 0 ? 'All mutations synced' : `${state.outbox.length} queued change(s)`}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenBin}
                className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#F3E8CC] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] text-[11px] font-black flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#DB2E17]" /> {state.deletedItems.length}
              </button>
              <button
                type="button"
                onClick={onSyncOutbox}
                disabled={isSyncing}
                className={`min-h-[36px] px-3 py-1 rounded-xl border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center gap-1 ${
                  state.isOnline ? 'bg-[#19532B] text-[#FFFBF0]' : 'bg-[#F76116] text-[#FFFBF0]'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Syncing...' : 'Sync Now'}
              </button>
            </div>
          </div>
          {state.outbox.length > 0 && (
            <div className="bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl p-2 max-h-28 overflow-y-auto space-y-1">
              {state.outbox.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-[11px] font-bold gap-2">
                  <span className="truncate">
                    <span className="uppercase font-black text-[#88381C] mr-1">[{item.op}]</span>
                    {item.label}
                  </span>
                  <span className="text-[10px] text-[#88381C] shrink-0">{formatRelTime(item.timestamp)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Offline File Sync (CSV + TXT/JSON) */}
        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[4px_4px_0px_#1A1412] space-y-3">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-lg bg-[#FFCA26] border border-[#1A1412] text-[10px] font-black uppercase">
                Offline P2P
              </span>
              <h2 className="text-sm font-black">Export & Import (CSV / Text)</h2>
            </div>
            <p className="text-[11px] font-bold text-[#88381C] mt-1">
              Sync offline between phones via AirDrop, Nearby Share, Zalo, WhatsApp, or USB/SD.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={exportTxt}
              className="min-h-[42px] p-2 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center justify-center gap-1.5"
            >
              <FileText className="w-4 h-4" /> Export .TXT
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="min-h-[42px] p-2 rounded-xl bg-[#FFCA26] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Export .CSV
            </button>
          </div>

          <button
            type="button"
            onClick={copyBackup}
            className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#E4D977] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center justify-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-[#19532B]" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Full Backup!' : 'Copy Backup Text for Chat'}
          </button>

          <div className="pt-2.5 border-t-2 border-dashed border-[#1A1412]/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase text-[#19532B]">Import (.csv / .txt / .json)</span>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.txt,.json,text/csv,text/plain,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#F76116] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black flex items-center gap-1"
              >
                <Upload className="w-3.5 h-3.5" /> Choose File
              </button>
            </div>

            <textarea
              rows={3}
              value={rawImport}
              onChange={(e) => setRawImport(e.target.value)}
              placeholder="Or paste raw CSV or JSON/TXT backup text here..."
              className="w-full bg-[#F3E8CC] border-2 border-[#1A1412] rounded-xl p-2 text-[11px] font-mono font-bold outline-none"
            />

            <button
              type="button"
              onClick={() => runPreview(rawImport)}
              className="w-full min-h-[38px] py-2 rounded-xl bg-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black"
            >
              Parse & Preview Import
            </button>

            {importErr && (
              <div className="p-2.5 rounded-xl bg-[#DB2E17] text-[#FFFBF0] border-2 border-[#1A1412] text-xs font-extrabold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#FFCA26]" />
                <span>{importErr}</span>
              </div>
            )}

            {preview && (
              <div className="p-3 rounded-2xl bg-[#E4D977] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black">Detected: {preview.format}</span>
                  <button type="button" onClick={() => setPreview(null)} className="text-[11px] font-black underline">
                    Clear
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px] font-black">
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFFBF0] border border-[#1A1412]">{preview.crew.length} Crew</span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFFBF0] border border-[#1A1412]">{preview.plots.length} Plots</span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFFBF0] border border-[#1A1412]">{preview.fieldLogs.length} Checks</span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFFBF0] border border-[#1A1412]">{preview.harvests.length} Harvests</span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFFBF0] border border-[#1A1412]">{preview.ledger.length} Ledger</span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFFBF0] border border-[#1A1412]">{preview.currencies.length} FX</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setImportMode('merge')}
                    className={`p-2 rounded-xl border-2 border-[#1A1412] text-left ${
                      importMode === 'merge' ? 'bg-[#19532B] text-[#FFFBF0]' : 'bg-[#FFFBF0]'
                    }`}
                  >
                    <div className="text-[11px] font-black">Smart Merge</div>
                    <div className="text-[9px] font-bold opacity-85">Upserts & respects tombstones</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`p-2 rounded-xl border-2 border-[#1A1412] text-left ${
                      importMode === 'replace' ? 'bg-[#DB2E17] text-[#FFFBF0]' : 'bg-[#FFFBF0]'
                    }`}
                  >
                    <div className="text-[11px] font-black">Full Replace</div>
                    <div className="text-[9px] font-bold opacity-85">Undoable backup restore</div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={applyImport}
                  className="w-full min-h-[42px] py-2 rounded-xl bg-[#1A1412] text-[#FFCA26] border-2 border-[#1A1412] text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Apply {importMode === 'merge' ? 'Smart Merge' : 'Full Replace'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recovery: Reset Demo Data */}
        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[3px_3px_0px_#1A1412] flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-black">Local Storage Recovery</div>
            <div className="text-[10px] font-bold text-[#88381C]">Restore clean SEA demo farm</div>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F3E8CC] text-[#DB2E17] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] text-xs font-black"
            >
              Reset Demo Data
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#FFFBF0] border-2 border-[#1A1412] text-xs font-black"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="min-h-[36px] px-3 py-1 rounded-xl bg-[#DB2E17] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] text-xs font-black"
              >
                Confirm?
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right: 11 SEA FX Rates */}
      <div className="lg:col-span-7 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3.5 shadow-[4px_4px_0px_#1A1412] space-y-3">
        <div>
          <h2 className="text-base font-black">SEA Currency Engine (11 Currencies)</h2>
          <p className="text-xs font-bold text-[#88381C]">
            Lock custom rates for live previews. Historical Cashbook USD values stay immutable.
          </p>
        </div>

        <div className="fb-landscape-grid2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
          {state.currencies.map((cur) => {
            const val = rateDrafts[cur.code] !== undefined ? rateDrafts[cur.code] : String(cur.customRate);
            const isUsd = cur.code === 'USD';
            return (
              <div
                key={cur.code}
                className={`p-2.5 rounded-xl border-2 border-[#1A1412] space-y-2 ${
                  cur.isLocked ? 'bg-[#FFCA26]/40' : 'bg-[#F3E8CC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-lg bg-[#19532B] text-[#FFFBF0] border border-[#1A1412] text-xs font-black">
                      {cur.code}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">{cur.name}</div>
                      <div className="text-[10px] font-bold text-[#88381C]">Market: {cur.marketRate} / USD</div>
                    </div>
                  </div>
                  <span className="text-xs font-black">{cur.symbol}</span>
                </div>

                {!isUsd && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="any"
                      value={val}
                      onChange={(e) => setRateDrafts((p) => ({ ...p, [cur.code]: e.target.value }))}
                      className="flex-1 min-w-0 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-lg px-2 py-1.5 text-xs font-black outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => applyFx(cur, !cur.isLocked)}
                      className={`min-h-[34px] px-2 py-1 rounded-lg border-2 border-[#1A1412] text-[10px] font-black flex items-center gap-1 shrink-0 ${
                        cur.isLocked ? 'bg-[#F76116] text-[#FFFBF0]' : 'bg-[#FFFBF0]'
                      }`}
                    >
                      {cur.isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      {cur.isLocked ? 'Locked' : 'Lock'}
                    </button>
                    <button
                      type="button"
                      onClick={() => resetFx(cur)}
                      className="min-h-[34px] px-2 py-1 rounded-lg bg-[#FFFBF0] border-2 border-[#1A1412] text-[10px] font-black shrink-0"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 13. RECYCLE BIN & TIME-TRAVEL DRAWER MODALS
 * ============================================================================ */

function RecycleBinModal({ deletedItems, onClose, onRestore, onPurge, onEmpty }) {
  const [filter, setFilter] = useState('all'); // all | crew | cashbook | field | chibis
  const [confirmId, setConfirmId] = useState(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  const items = useMemo(() => {
    return deletedItems.filter((item) => {
      if (filter === 'all') return true;
      if (filter === 'crew') return item.entityType === 'crew';
      if (filter === 'cashbook') return item.entityType === 'ledger';
      if (filter === 'field') return ['plot', 'fieldLog', 'harvest'].includes(item.entityType);
      if (filter === 'chibis') return item.entityType === 'chibiPreset';
      return true;
    });
  }, [deletedItems, filter]);

  const badgeText = (t) =>
    ({ crew: 'Crew', plot: 'Plot/Pen', fieldLog: 'Field Check', harvest: 'Harvest', ledger: 'Cashbook', chibiPreset: 'Chibi' }[t] || t);

  return (
    <ModalShell
      title={`Recycle Bin (${deletedItems.length})`}
      subtitle="Restore deleted crew profiles, plots, logs, harvests & receipts anytime"
      headerClass="bg-[#F76116] text-[#FFFBF0]"
      onClose={onClose}
    >
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: 'All' },
          { id: 'crew', label: 'Crew' },
          { id: 'cashbook', label: 'Cashbook' },
          { id: 'field', label: 'Field' },
          { id: 'chibis', label: 'Chibis' },
        ].map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setFilter(p.id)}
            className={`px-2.5 py-1 rounded-xl border-2 border-[#1A1412] text-[11px] font-black ${
              filter === p.id ? 'bg-[#FFCA26] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#FFFBF0]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {deletedItems.length > 0 && (
        <div className="flex justify-end">
          {!confirmEmpty ? (
            <button
              type="button"
              onClick={() => setConfirmEmpty(true)}
              className="px-3 py-1.5 rounded-xl bg-[#FFFBF0] text-[#DB2E17] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] text-[11px] font-black"
            >
              Empty Bin
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setConfirmEmpty(false)}
                className="px-2.5 py-1 rounded-xl bg-[#FFFBF0] border-2 border-[#1A1412] text-[11px] font-black"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onEmpty();
                  setConfirmEmpty(false);
                }}
                className="px-3 py-1 rounded-xl bg-[#DB2E17] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] text-[11px] font-black"
              >
                Confirm Empty?
              </button>
            </div>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-6 text-center shadow-[3px_3px_0px_#1A1412]">
          <Trash2 className="w-7 h-7 mx-auto text-[#88381C] mb-1" />
          <p className="text-sm font-black">Recycle Bin is empty</p>
          <p className="text-xs font-bold text-[#88381C] mt-0.5">Deleted items land here for safe recovery.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const confirming = confirmId === item.trashId;
            return (
              <div
                key={item.trashId}
                className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-2xl p-3 shadow-[3px_3px_0px_#1A1412] space-y-2"
              >
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-lg bg-[#E4D977] border border-[#1A1412] text-[10px] font-black uppercase">
                    {badgeText(item.entityType)}
                  </span>
                  <div className="text-sm font-black mt-1 break-words">{item.label}</div>
                  <div className="text-[11px] font-bold text-[#88381C]">
                    Deleted by {item.deletedBy?.name || 'Admin'} · {formatRelTime(item.deletedAt)}
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-[#1A1412]/25">
                  <button
                    type="button"
                    onClick={() => onRestore(item)}
                    className="px-3 py-1.5 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-xs font-black flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restore
                  </button>
                  {!confirming ? (
                    <button
                      type="button"
                      onClick={() => setConfirmId(item.trashId)}
                      className="px-3 py-1.5 rounded-xl bg-[#FFFBF0] text-[#DB2E17] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] text-xs font-black"
                    >
                      Delete Forever
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onPurge(item);
                        setConfirmId(null);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#DB2E17] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] text-xs font-black"
                    >
                      Confirm?
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ModalShell>
  );
}

function HistoryTimelineModal({ history, onClose, onRewind }) {
  const ordered = useMemo(() => history.stack.map((snap, idx) => ({ snap, idx })).reverse(), [history.stack]);

  return (
    <ModalShell
      title="Time-Travel History"
      subtitle={`${history.stack.length} / ${MAX_HISTORY} persisted snapshots · Rewinding is undoable`}
      onClose={onClose}
    >
      <div className="relative pl-4 space-y-3 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[3px] before:bg-[#1A1412]">
        {ordered.map(({ snap, idx }) => {
          const isCurrent = idx === history.index;
          const isRedo = idx > history.index;
          return (
            <div key={snap.snapId} className="relative">
              <div
                className={`absolute -left-[22px] top-3.5 w-4 h-4 rounded-full border-2 border-[#1A1412] ${
                  isCurrent ? 'bg-[#19532B]' : isRedo ? 'bg-[#E4D977]' : 'bg-[#FFCA26]'
                }`}
              />
              <div
                className={`rounded-2xl border-2 border-[#1A1412] p-3 shadow-[3px_3px_0px_#1A1412] space-y-2 ${
                  isCurrent ? 'bg-[#E4D977]' : isRedo ? 'bg-[#F3E8CC] opacity-80' : 'bg-[#FFFBF0]'
                }`}
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full bg-[#1A1412] text-[#FFCA26] text-[10px] font-black">
                    {snap.actorName}
                  </span>
                  <span className="text-[10px] font-extrabold text-[#88381C] flex items-center gap-0.5">
                    <Clock className="w-3 h-3" /> {formatClock(snap.timestamp)} ({formatRelTime(snap.timestamp)})
                  </span>
                  {isCurrent && (
                    <span className="px-1.5 py-0.5 rounded bg-[#19532B] text-[#FFFBF0] text-[9px] font-black uppercase">
                      Current
                    </span>
                  )}
                </div>
                <div className="text-xs font-black">{snap.actionLabel}</div>
                {!isCurrent && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onRewind(snap)}
                      className="px-3 py-1.5 rounded-xl bg-[#FFCA26] border-2 border-[#1A1412] shadow-[2px_2px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-[11px] font-black flex items-center gap-1"
                    >
                      <History className="w-3.5 h-3.5" /> Rewind to Here
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
}

/* ============================================================================
 * 14. DATA ENTRY MODALS (ADD PLOT, QUICK CHECK/HARVEST, ADD CASH)
 * ============================================================================ */

function AddPlotModal({ onClose, onSave }) {
  const [category, setCategory] = useState('plant');
  const [species, setSpecies] = useState('tomato');
  const [name, setName] = useState('');
  const [sizeLabel, setSizeLabel] = useState('');
  const [status, setStatus] = useState('OK');
  const [notes, setNotes] = useState('');

  const chibiPreview = {
    category,
    species,
    bodyColor: category === 'plant' ? '#BCB223' : '#FFCA26',
    eyes: 'happy',
    mouth: 'smile',
    hat: category === 'plant' ? 'sprout' : 'strawhat',
    prop: 'none',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      category,
      sizeLabel: sizeLabel.trim() || (category === 'animal' ? '12 head' : '120 m²'),
      status,
      notes: notes.trim(),
      chibi: chibiPreview,
    });
  };

  return (
    <ModalShell title="Add Plot or Animal Pen" subtitle="Includes a customizable Chibi mascot" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {['plant', 'animal'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setSpecies(CHIBI_SPECIES[cat][0].id);
              }}
              className={`py-2 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
                category === cat ? 'bg-[#19532B] text-[#FFFBF0] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#FFFBF0]'
              }`}
            >
              {cat === 'plant' ? 'Crop Plot' : 'Animal Pen'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 bg-[#FFFBF0] p-2.5 rounded-2xl border-2 border-[#1A1412]">
          <ChibiAvatar config={chibiPreview} size={54} />
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-black uppercase text-[#88381C] mb-1">Species</div>
            <div className="flex flex-wrap gap-1">
              {CHIBI_SPECIES[category].map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSpecies(sp.id)}
                  className={`px-2 py-0.5 rounded-lg border border-[#1A1412] text-[10px] font-black ${
                    species === sp.id ? 'bg-[#FFCA26]' : 'bg-[#F3E8CC]'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-black uppercase text-[#88381C]">Name *</label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={category === 'plant' ? 'e.g., Bed C1 Lemongrass' : 'e.g., Tilapia Pond South'}
            className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-bold outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-black uppercase text-[#88381C]">Area / Headcount</label>
            <input
              type="text"
              value={sizeLabel}
              onChange={(e) => setSizeLabel(e.target.value)}
              placeholder={category === 'plant' ? '0.3 ha' : '24 head'}
              className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-bold outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-black uppercase text-[#88381C]">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-2.5 py-2 text-xs font-black outline-none"
            >
              <option value="OK">OK</option>
              <option value="Watch">Watch</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-black uppercase text-[#88381C]">Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Irrigation, soil, or feed details..."
            className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-bold outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-sm font-black"
        >
          Save Plot / Pen
        </button>
      </form>
    </ModalShell>
  );
}

function QuickLogModal({ plot, initialMode, onClose, onSaveCheck, onSaveHarvest }) {
  const [mode, setMode] = useState(initialMode || 'check');
  const [severity, setSeverity] = useState('OK');
  const [checkNote, setCheckNote] = useState('');
  const [itemName, setItemName] = useState(plot.name);
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState('kg');
  const [destination, setDestination] = useState('Local Market');
  const [harvestNote, setHarvestNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'check') {
      onSaveCheck({
        severity,
        checkType: 'Field Check',
        note: checkNote.trim() || `Marked ${severity}`,
      });
    } else {
      const num = Number(qty);
      if (!Number.isFinite(num) || num <= 0) return;
      onSaveHarvest({
        itemName: itemName.trim() || plot.name,
        quantity: num,
        unit,
        destination: destination.trim() || 'Local Market',
        note: harvestNote.trim(),
      });
    }
  };

  return (
    <ModalShell title={plot.name} subtitle="Offline field check or harvest logger" onClose={onClose}>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMode('check')}
          className={`py-2 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
            mode === 'check' ? 'bg-[#E4D977] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#FFFBF0]'
          }`}
        >
          Field Check
        </button>
        <button
          type="button"
          onClick={() => setMode('harvest')}
          className={`py-2 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
            mode === 'harvest' ? 'bg-[#19532B] text-[#FFFBF0] shadow-[2px_2px_0px_#1A1412]' : 'bg-[#FFFBF0]'
          }`}
        >
          Harvest
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'check' ? (
          <>
            <div>
              <label className="text-[11px] font-black uppercase text-[#88381C]">Condition Status</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {['OK', 'Watch', 'Urgent'].map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverity(sev)}
                    className={`py-2 rounded-xl border-2 border-[#1A1412] text-xs font-black ${
                      severity === sev
                        ? sev === 'Urgent'
                          ? 'bg-[#DB2E17] text-[#FFFBF0]'
                          : sev === 'Watch'
                          ? 'bg-[#FFCA26]'
                          : 'bg-[#19532B] text-[#FFFBF0]'
                        : 'bg-[#FFFBF0]'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[11px] font-black uppercase text-[#88381C]">Observation Note</label>
              <textarea
                rows={3}
                value={checkNote}
                onChange={(e) => setCheckNote(e.target.value)}
                placeholder="Watering, pest inspection, or feed notes..."
                className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-bold outline-none"
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="text-[11px] font-black uppercase text-[#88381C]">Harvested Item</label>
              <input
                required
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-bold outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-black uppercase text-[#88381C]">Quantity *</label>
                <input
                  required
                  type="number"
                  step="any"
                  min="0.01"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  placeholder="15"
                  className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-black outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-black uppercase text-[#88381C]">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-2.5 py-2 text-xs font-black outline-none"
                >
                  <option value="kg">kg</option>
                  <option value="bunches">bunches</option>
                  <option value="crates">crates</option>
                  <option value="trays">trays</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-black uppercase text-[#88381C]">Destination</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Wholesale Buyer, Local Market, Farm Store..."
                className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-bold outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-black uppercase text-[#88381C]">Note</label>
              <input
                type="text"
                value={harvestNote}
                onChange={(e) => setHarvestNote(e.target.value)}
                placeholder="Grade or crate note..."
                className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-bold outline-none"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#19532B] text-[#FFFBF0] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-sm font-black"
        >
          Save Entry
        </button>
      </form>
    </ModalShell>
  );
}

function AddCashModal({ type, currencies, defaultCurrency, onClose, onSave }) {
  const isIncome = type === 'income';
  const [currencyCode, setCurrencyCode] = useState(defaultCurrency || 'VND');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(isIncome ? 'Produce Sale' : 'Fertilizer');
  const [note, setNote] = useState('');
  const [showOverride, setShowOverride] = useState(false);
  const [overrideRate, setOverrideRate] = useState('');

  const cur = currencies.find((c) => c.code === currencyCode) || currencies[0];
  const baseRate = getEffectiveRate(cur);
  const activeRate = showOverride && Number(overrideRate) > 0 ? Number(overrideRate) : baseRate;
  const usdCents = toUsdCents(amount, activeRate);

  const presets = isIncome
    ? ['Produce Sale', 'Direct Stall', 'Livestock Sale', 'Eggs & Poultry', 'Other Sale']
    : ['Fertilizer', 'Animal Feed', 'Seeds', 'Equipment', 'Labor', 'Fuel & Water'];

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return;
    onSave({
      type,
      category: category.trim() || (isIncome ? 'Sale' : 'Expense'),
      note: note.trim(),
      originalCurrency: currencyCode,
      originalAmount: num,
      fxRateUsed: activeRate,
      isOverrideRate: showOverride && Number(overrideRate) > 0,
      usdCents,
    });
  };

  return (
    <ModalShell
      title={isIncome ? 'Log Farm Sale' : 'Log Farm Expense'}
      subtitle="Snapshotted permanently into integer USD cents"
      headerClass={isIncome ? 'bg-[#19532B] text-[#FFFBF0]' : 'bg-[#DB2E17] text-[#FFFBF0]'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="text-[11px] font-black uppercase text-[#88381C]">Amount *</label>
            <input
              required
              type="number"
              step="any"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={currencyCode === 'VND' ? '500000' : '25.00'}
              className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-base font-black outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-black uppercase text-[#88381C]">Currency</label>
            <select
              value={currencyCode}
              onChange={(e) => {
                setCurrencyCode(e.target.value);
                setOverrideRate('');
              }}
              className="w-full mt-1 bg-[#FFCA26] border-2 border-[#1A1412] rounded-xl px-2 py-2.5 text-xs font-black outline-none"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-[#E4D977] border-2 border-[#1A1412] rounded-xl p-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase text-[#88381C]">Snapshotted USD</div>
            <div className="text-lg font-black">{formatUsd(usdCents)}</div>
          </div>
          <div className="text-right text-[10px] font-extrabold">
            <div>Rate: {activeRate}</div>
            <div>{currencyCode} / USD</div>
          </div>
        </div>

        {currencyCode !== 'USD' && (
          <div className="bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl p-2.5">
            <button
              type="button"
              onClick={() => setShowOverride((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-black text-[#88381C]"
            >
              <span>Override FX rate for this receipt only</span>
              {showOverride ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showOverride && (
              <input
                type="number"
                step="any"
                value={overrideRate}
                onChange={(e) => setOverrideRate(e.target.value)}
                placeholder={`Current default: ${baseRate}`}
                className="w-full mt-2 bg-[#F3E8CC] border-2 border-[#1A1412] rounded-lg px-2.5 py-1.5 text-xs font-black outline-none"
              />
            )}
          </div>
        )}

        <div>
          <label className="text-[11px] font-black uppercase text-[#88381C]">Category</label>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {presets.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-lg border-2 border-[#1A1412] text-[11px] font-black ${
                  category === cat ? 'bg-[#FFCA26]' : 'bg-[#FFFBF0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[11px] font-black uppercase text-[#88381C]">Receipt Note</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Vendor, buyer, or quantity..."
            className="w-full mt-1 bg-[#FFFBF0] border-2 border-[#1A1412] rounded-xl px-3 py-2 text-xs font-bold outline-none"
          />
        </div>

        <button
          type="submit"
          className={`w-full py-2.5 rounded-xl text-[#FFFBF0] border-2 border-[#1A1412] shadow-[3px_3px_0px_#1A1412] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none text-sm font-black ${
            isIncome ? 'bg-[#19532B]' : 'bg-[#DB2E17]'
          }`}
        >
          Save {isIncome ? 'Sale' : 'Expense'} ({formatUsd(usdCents)})
        </button>
      </form>
    </ModalShell>
  );
}

/* ============================================================================
 * 15. DEFAULT EXPORT WRAPPED IN ERROR BOUNDARY
 * ============================================================================ */

export default function App() {
  return (
    <FarmBookErrorBoundary>
      <FarmBookApp />
    </FarmBookErrorBoundary>
  );
}