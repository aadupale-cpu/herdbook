export const STORAGE_KEY = 'herdbook_pro_v2_state';

export const SPECIES_LIST = [
  'Cattle',
  'Buffalo',
  'Swine',
  'Goat',
  'Sheep',
  'Poultry',
  'Rabbit',
];

export const SPECIES_META = {
  Cattle: {
    gestationDays: 283,
    eventLabel: 'Calving',
    offspringTerm: 'Calves',
    typicalRange: '1-3 calves',
    tagPrefix: 'BOV',
    defaultBirthWeightKg: 35,
    defaultRegMode: 'individual',
  },
  Buffalo: {
    gestationDays: 310,
    eventLabel: 'Calving',
    offspringTerm: 'Calves',
    typicalRange: '1-2 calves',
    tagPrefix: 'BUF',
    defaultBirthWeightKg: 36,
    defaultRegMode: 'individual',
  },
  Swine: {
    gestationDays: 114,
    eventLabel: 'Farrowing',
    offspringTerm: 'Piglets',
    typicalRange: '6-14 piglets',
    tagPrefix: 'POR',
    defaultBirthWeightKg: 1.4,
    defaultRegMode: 'individual',
  },
  Goat: {
    gestationDays: 150,
    eventLabel: 'Kidding',
    offspringTerm: 'Kids',
    typicalRange: '1-3 kids',
    tagPrefix: 'CAP',
    defaultBirthWeightKg: 3.4,
    defaultRegMode: 'individual',
  },
  Sheep: {
    gestationDays: 147,
    eventLabel: 'Lambing',
    offspringTerm: 'Lambs',
    typicalRange: '1-3 lambs',
    tagPrefix: 'OVI',
    defaultBirthWeightKg: 4.0,
    defaultRegMode: 'individual',
  },
  Poultry: {
    gestationDays: 21,
    eventLabel: 'Hatching',
    offspringTerm: 'Chicks / Hatchlings',
    typicalRange: '8-30+ chicks',
    tagPrefix: 'PLT',
    defaultBirthWeightKg: 0.04,
    defaultRegMode: 'batch',
  },
  Rabbit: {
    gestationDays: 31,
    eventLabel: 'Kindling',
    offspringTerm: 'Kits',
    typicalRange: '4-10 kits',
    tagPrefix: 'RAB',
    defaultBirthWeightKg: 0.06,
    defaultRegMode: 'batch',
  },
};

export const GESTATION_DAYS = Object.fromEntries(
  Object.entries(SPECIES_META).map(([k, v]) => [k, v.gestationDays])
);

export const ANIMAL_STATUSES = ['Active', 'Quarantined', 'Sold', 'Deceased'];
export const SEX_OPTIONS = ['Female', 'Male', 'Castrated', 'Mixed'];
export const RECORD_TYPES = ['Individual', 'Batch'];

export const HEALTH_TYPES = [
  'Vaccination',
  'Treatment',
  'Medication',
  'Checkup',
  'Deworming',
];

export const BREEDING_METHODS = [
  'Natural Service',
  'Artificial Insemination',
  'Clutch Incubation',
];
export const BREEDING_OUTCOMES = ['Pregnant', 'Incubating', 'Delivered', 'Scheduled', 'Open'];

export const CROP_STATUSES = ['Seeded', 'Growing', 'Ready', 'Harvested'];

export const HARVEST_CATEGORIES = [
  'Renewable / Live',
  'Terminal / Processing',
];

export const HARVEST_UNITS = [
  'kg',
  'lbs',
  'liters',
  'count',
  'trays',
  'bales',
  'grams',
];

export const HARVEST_GRADES = [
  'Grade A / Prime',
  'Grade B / Standard',
  'Utility / Feed',
  'Raw / Unprocessed',
];

export const SPECIES_HARVEST_PRODUCTS = {
  Cattle: [
    { name: 'Milk', category: 'Renewable / Live', defaultUnit: 'liters' },
    { name: 'Manure', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Meat (Beef)', category: 'Terminal / Processing', defaultUnit: 'kg' },
    { name: 'Hides / Leather', category: 'Terminal / Processing', defaultUnit: 'count' },
    { name: 'Tallow / Fat', category: 'Terminal / Processing', defaultUnit: 'kg' },
  ],
  Buffalo: [
    { name: 'Milk', category: 'Renewable / Live', defaultUnit: 'liters' },
    { name: 'Manure', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Meat (Carabeef)', category: 'Terminal / Processing', defaultUnit: 'kg' },
    { name: 'Hides / Leather', category: 'Terminal / Processing', defaultUnit: 'count' },
    { name: 'Tallow / Fat', category: 'Terminal / Processing', defaultUnit: 'kg' },
  ],
  Sheep: [
    { name: 'Wool / Fleece', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Milk', category: 'Renewable / Live', defaultUnit: 'liters' },
    { name: 'Lanolin', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Manure', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Meat (Lamb / Mutton)', category: 'Terminal / Processing', defaultUnit: 'kg' },
    { name: 'Pelts / Sheepskin', category: 'Terminal / Processing', defaultUnit: 'count' },
  ],
  Goat: [
    { name: 'Milk', category: 'Renewable / Live', defaultUnit: 'liters' },
    { name: 'Fiber (Mohair / Cashmere)', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Manure', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Meat (Chevon)', category: 'Terminal / Processing', defaultUnit: 'kg' },
    { name: 'Hides', category: 'Terminal / Processing', defaultUnit: 'count' },
  ],
  Poultry: [
    { name: 'Eggs', category: 'Renewable / Live', defaultUnit: 'count' },
    { name: 'Feathers / Down', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Manure (Litter)', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Meat', category: 'Terminal / Processing', defaultUnit: 'kg' },
  ],
  Swine: [
    { name: 'Manure', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Meat (Pork)', category: 'Terminal / Processing', defaultUnit: 'kg' },
    { name: 'Lard / Fat', category: 'Terminal / Processing', defaultUnit: 'kg' },
    { name: 'Hides / Pigskin', category: 'Terminal / Processing', defaultUnit: 'count' },
    { name: 'Bristles', category: 'Terminal / Processing', defaultUnit: 'kg' },
  ],
  Rabbit: [
    { name: 'Fiber (Angora Wool)', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Manure', category: 'Renewable / Live', defaultUnit: 'kg' },
    { name: 'Meat', category: 'Terminal / Processing', defaultUnit: 'kg' },
    { name: 'Fur / Pelt', category: 'Terminal / Processing', defaultUnit: 'count' },
  ],
};

export function getProductsForSpecies(species, customHarvestProducts = {}) {
  const base = SPECIES_HARVEST_PRODUCTS[species] || SPECIES_HARVEST_PRODUCTS.Cattle;
  const custom = Array.isArray(customHarvestProducts?.[species])
    ? customHarvestProducts[species]
    : [];
  const seen = new Set(base.map((p) => p.name.toLowerCase()));
  const merged = [...base];
  for (const c of custom) {
    if (c?.name && !seen.has(c.name.toLowerCase())) {
      merged.push({ ...c, isCustom: true });
      seen.add(c.name.toLowerCase());
    }
  }
  return merged;
}

export function getAnimalHeadcount(animal) {
  if (!animal) return 0;
  if (animal.recordType === 'Batch') {
    const n = parseInt(animal.headcount, 10);
    return Number.isFinite(n) && n > 0 ? n : 1;
  }
  return 1;
}

export function generateNextTagSeed(animals = [], species = 'Cattle') {
  const prefix = SPECIES_META[species]?.tagPrefix || 'ANI';
  let maxNum = 0;
  const rx = new RegExp(`^${prefix}-(\\d+)$`, 'i');
  for (const a of animals) {
    const m = String(a.earTag || '').trim().match(rx);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const next = maxNum > 0 ? maxNum + 1 : 101;
  return { prefix, startNumber: next };
}

export function formatIncrementedTag(prefix, num) {
  return `${String(prefix || 'ANI').toUpperCase()}-${String(num).padStart(4, '0')}`;
}

export function uid(prefix = 'rec') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysISO(isoDate, days) {
  if (!isoDate || !Number.isFinite(Number(days))) return '';
  const [y, m, d] = String(isoDate).split('-').map(Number);
  if (!y || !m || !d) return '';
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + Number(days));
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function daysBetween(fromISO, toISO) {
  if (!fromISO || !toISO) return null;
  const [y1, m1, d1] = String(fromISO).split('-').map(Number);
  const [y2, m2, d2] = String(toISO).split('-').map(Number);
  if (!y1 || !y2) return null;
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

export function formatDate(iso) {
  if (!iso) return '-';
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(d).padStart(2, '0')} ${months[m - 1]} ${y}`;
}

export function formatAge(dobISO, refISO = todayISO()) {
  const days = daysBetween(dobISO, refISO);
  if (days === null || days < 0) return 'N/A';
  if (days < 60) return `${days}d`;
  const months = Math.floor(days / 30.44);
  if (months < 24) return `${months}m`;
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  return remMonths > 0 ? `${years}y ${remMonths}m` : `${years}y`;
}

export function getSortedWeights(animal) {
  return [...(animal?.weightHistory || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

export function getLatestWeight(animal) {
  const sorted = getSortedWeights(animal);
  return sorted.length ? sorted[sorted.length - 1] : null;
}

/**
 * Average Daily Gain (kg/day) between the last two recorded weigh-ins.
 */
export function computeADG(animal) {
  const sorted = getSortedWeights(animal);
  if (sorted.length < 2) return null;
  const prev = sorted[sorted.length - 2];
  const curr = sorted[sorted.length - 1];
  const days = daysBetween(prev.date, curr.date);
  if (!days || days <= 0) return null;
  return (Number(curr.kg) - Number(prev.kg)) / days;
}

export function getWithdrawalEndDate(log) {
  if (!log) return '';
  if (log.withdrawalEndDate) return log.withdrawalEndDate;
  if (Number(log.withdrawalDays) > 0 && log.date) {
    return addDaysISO(log.date, Number(log.withdrawalDays));
  }
  return '';
}

export function isWithdrawalActive(log, refISO = todayISO()) {
  const end = getWithdrawalEndDate(log);
  if (!end) return false;
  const rem = daysBetween(refISO, end);
  return rem !== null && rem >= 0;
}

export function getAnimalAlerts(animal, healthLogs = [], breedingLogs = [], refISO = todayISO()) {
  const alerts = [];
  if (!animal) return alerts;

  if (animal.status === 'Quarantined') {
    alerts.push({
      kind: 'quarantine',
      severity: 'high',
      label: 'Quarantined',
      detail: `${animal.earTag} isolated in ${animal.paddock || 'quarantine pen'}`,
    });
  }

  for (const log of healthLogs) {
    if (log.animalId !== animal.id) continue;
    const wEnd = getWithdrawalEndDate(log);
    if (wEnd) {
      const rem = daysBetween(refISO, wEnd);
      if (rem !== null && rem >= 0) {
        alerts.push({
          kind: 'withdrawal',
          severity: 'high',
          label: `Withdrawal (${rem}d left)`,
          detail: `${log.medication || log.title}: clears ${formatDate(wEnd)}`,
          dueDate: wEnd,
        });
      }
    }
    if (log.nextDueDate && log.status !== 'Archived') {
      const dueIn = daysBetween(refISO, log.nextDueDate);
      if (dueIn !== null && dueIn <= 14) {
        alerts.push({
          kind: 'checkup',
          severity: dueIn < 0 ? 'high' : 'medium',
          label: dueIn < 0 ? `Overdue ${Math.abs(dueIn)}d` : `Due in ${dueIn}d`,
          detail: `${log.type}: ${log.title}`,
          dueDate: log.nextDueDate,
        });
      }
    }
  }

  for (const br of breedingLogs) {
    if (
      br.damId !== animal.id ||
      (br.outcome !== 'Pregnant' && br.outcome !== 'Incubating') ||
      !br.expectedDueDate
    ) {
      continue;
    }
    const dueIn = daysBetween(refISO, br.expectedDueDate);
    if (dueIn !== null && dueIn <= 21) {
      const verb = br.outcome === 'Incubating' ? 'Expected hatch' : 'Expected delivery';
      alerts.push({
        kind: 'breeding',
        severity: dueIn <= 7 ? 'high' : 'medium',
        label: dueIn < 0 ? `Due ${Math.abs(dueIn)}d ago` : `Due in ${dueIn}d`,
        detail: `${verb} ${formatDate(br.expectedDueDate)}`,
        dueDate: br.expectedDueDate,
      });
    }
  }

  return alerts;
}

export function summarizeHarvests(harvestLogs = [], windowDays = null, refISO = todayISO()) {
  const filtered = windowDays
    ? harvestLogs.filter((h) => {
        const age = daysBetween(h.date, refISO);
        return age !== null && age >= 0 && age <= windowDays;
      })
    : harvestLogs;

  const byProductUnit = new Map();
  let renewableCount = 0;
  let terminalCount = 0;

  for (const h of filtered) {
    if (h.category === 'Terminal / Processing') terminalCount += 1;
    else renewableCount += 1;

    const key = `${h.productType}__${h.unit}`;
    const existing = byProductUnit.get(key) || {
      productType: h.productType,
      unit: h.unit,
      category: h.category,
      totalQty: 0,
      entries: 0,
      speciesSet: new Set(),
    };
    existing.totalQty += Number(h.quantity) || 0;
    existing.entries += 1;
    if (h.species) existing.speciesSet.add(h.species);
    byProductUnit.set(key, existing);
  }

  const totals = Array.from(byProductUnit.values())
    .map((item) => ({
      ...item,
      speciesList: Array.from(item.speciesSet),
    }))
    .sort((a, b) => b.entries - a.entries || b.totalQty - a.totalQty);

  return {
    count: filtered.length,
    renewableCount,
    terminalCount,
    totals,
  };
}

export function formatQty(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

export function buildHerdCSV(animals, healthLogs, refISO = todayISO()) {
  const headers = [
    'EarTag',
    'Name',
    'RecordType',
    'Headcount',
    'Species',
    'Breed',
    'Sex',
    'DOB',
    'Age',
    'Status',
    'Paddock',
    'LatestWeightKg',
    'LatestWeighDate',
    'ADG_KgPerDay',
    'ActiveAlerts',
    'Notes',
  ];
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = animals.map((a) => {
    const w = getLatestWeight(a);
    const adg = computeADG(a);
    const alerts = getAnimalAlerts(a, healthLogs, [], refISO).map((x) => x.label).join('; ');
    return [
      a.earTag,
      a.name,
      a.recordType || 'Individual',
      getAnimalHeadcount(a),
      a.species,
      a.breed,
      a.sex,
      a.dob,
      formatAge(a.dob, refISO),
      a.status,
      a.paddock,
      w ? w.kg : '',
      w ? w.date : '',
      adg !== null ? adg.toFixed(3) : '',
      alerts,
      a.notes,
    ]
      .map(esc)
      .join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}

export function buildHarvestCSV(harvestLogs, animals = []) {
  const animalById = Object.fromEntries(animals.map((a) => [a.id, a]));
  const headers = [
    'Date',
    'AnimalOrGroupTag',
    'AnimalOrGroupName',
    'Species',
    'ProductType',
    'Category',
    'Quantity',
    'Unit',
    'QualityGrade',
    'Notes',
  ];
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = harvestLogs.map((h) => {
    const ani = animalById[h.animalId];
    return [
      h.date,
      ani?.earTag || h.animalTag || '',
      ani?.name || h.animalName || '',
      h.species || ani?.species || '',
      h.productType,
      h.category,
      h.quantity,
      h.unit,
      h.grade || '',
      h.notes || '',
    ]
      .map(esc)
      .join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}

export function triggerDownload(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
