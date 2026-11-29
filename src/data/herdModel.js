export const STORAGE_KEY = 'herdbook_pro_v1_state';

export const SPECIES_LIST = ['Cattle', 'Swine', 'Goat', 'Sheep', 'Poultry'];

export const GESTATION_DAYS = {
  Cattle: 283,
  Swine: 114,
  Goat: 150,
  Sheep: 147,
  Poultry: 21,
};

export const ANIMAL_STATUSES = ['Active', 'Quarantined', 'Sold', 'Deceased'];
export const SEX_OPTIONS = ['Female', 'Male', 'Castrated'];

export const HEALTH_TYPES = [
  'Vaccination',
  'Treatment',
  'Medication',
  'Checkup',
  'Deworming',
];

export const BREEDING_METHODS = ['Natural Service', 'Artificial Insemination'];
export const BREEDING_OUTCOMES = ['Pregnant', 'Delivered', 'Scheduled', 'Open'];

export const CROP_STATUSES = ['Seeded', 'Growing', 'Ready', 'Harvested'];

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
  if (!iso) return '—';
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
    if (br.damId !== animal.id || br.outcome !== 'Pregnant' || !br.expectedDueDate) continue;
    const dueIn = daysBetween(refISO, br.expectedDueDate);
    if (dueIn !== null && dueIn <= 21) {
      alerts.push({
        kind: 'breeding',
        severity: dueIn <= 7 ? 'high' : 'medium',
        label: dueIn < 0 ? `Due ${Math.abs(dueIn)}d ago` : `Due in ${dueIn}d`,
        detail: `Expected delivery ${formatDate(br.expectedDueDate)}`,
        dueDate: br.expectedDueDate,
      });
    }
  }

  return alerts;
}

export function buildHerdCSV(animals, healthLogs, refISO = todayISO()) {
  const headers = [
    'EarTag',
    'Name',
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
