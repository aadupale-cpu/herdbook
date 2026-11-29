import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Boxes,
  ClipboardList,
  Database,
  Download,
  HeartPulse,
  LayoutDashboard,
  RotateCcw,
  Sprout,
  Stethoscope,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  STORAGE_KEY,
  getAnimalAlerts,
  todayISO,
  triggerDownload,
} from './data/herdModel.js';
import { createSeedState } from './data/seedData.js';
import { DashboardView } from './components/DashboardView.jsx';
import { HerdDirectoryView } from './components/HerdDirectoryView.jsx';
import { AnimalDossierModal } from './components/AnimalDossierModal.jsx';
import { HealthVetView } from './components/HealthVetView.jsx';
import { BreedingView } from './components/BreedingView.jsx';
import { HarvestView } from './components/HarvestView.jsx';
import { CropsView } from './components/CropsView.jsx';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.animals)) {
        const seed = createSeedState();
        return {
          ...seed,
          ...parsed,
          harvestLogs: Array.isArray(parsed.harvestLogs) ? parsed.harvestLogs : seed.harvestLogs,
          customHarvestProducts:
            parsed.customHarvestProducts && typeof parsed.customHarvestProducts === 'object'
              ? parsed.customHarvestProducts
              : {},
        };
      }
    }
  } catch {
    // Fallback cleanly to seed dataset
  }
  return createSeedState();
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedAnimalId, setSelectedAnimalId] = useState(null);
  const [registerSignal, setRegisterSignal] = useState(false);
  const [healthSignal, setHealthSignal] = useState(false);
  const [harvestSignal, setHarvestSignal] = useState(false);
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [notice, setNotice] = useState('');
  const importInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }, [state]);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3400);
  };

  const today = todayISO();
  const totalAlerts = useMemo(() => {
    let count = 0;
    for (const a of state.animals) {
      count += getAnimalAlerts(a, state.healthLogs, state.breedingLogs, today).length;
    }
    return count;
  }, [state.animals, state.healthLogs, state.breedingLogs, today]);

  const selectedAnimal = useMemo(
    () => state.animals.find((a) => a.id === selectedAnimalId) || null,
    [state.animals, selectedAnimalId]
  );

  // CRUD Handlers
  const handleAddAnimal = (animal) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      animals: [animal, ...prev.animals],
    }));
    flashNotice(`Registered ${animal.earTag} (${animal.name})`);
  };

  const handleUpdateAnimal = (id, patch) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      animals: prev.animals.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const handleDeleteAnimal = (id) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      animals: prev.animals.filter((a) => a.id !== id),
    }));
    flashNotice('Animal record deleted');
  };

  const handleAddWeight = (animalId, entry) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      animals: prev.animals.map((a) =>
        a.id === animalId
          ? { ...a, weightHistory: [...(a.weightHistory || []), entry] }
          : a
      ),
    }));
    flashNotice(`Logged weigh-in: ${entry.kg} kg`);
  };

  const handleAddHealthLog = (log) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      healthLogs: [log, ...prev.healthLogs],
    }));
    flashNotice(`Recorded ${log.type}: ${log.title}`);
  };

  const handleUpdateHealthLog = (id, patch) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      healthLogs: prev.healthLogs.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    }));
  };

  const handleAddBreedingLog = (log) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      breedingLogs: [log, ...prev.breedingLogs],
    }));
    flashNotice('Breeding / incubation record logged');
  };

  const handleUpdateBreedingLog = (id, patch) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      breedingLogs: prev.breedingLogs.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const handleRegisterBirthEvent = ({
    existingBreedingId,
    newBreedingRecord,
    createdAnimals,
    birthMeta,
  }) => {
    const newIds = createdAnimals.map((a) => a.id);
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      animals: [...createdAnimals, ...prev.animals],
      breedingLogs: existingBreedingId
        ? prev.breedingLogs.map((b) =>
            b.id === existingBreedingId
              ? {
                  ...b,
                  outcome: 'Delivered',
                  actualBirthDate: birthMeta.actualBirthDate,
                  liveBorn: birthMeta.liveBorn,
                  stillbornOrUnhatched: birthMeta.stillbornOrUnhatched,
                  avgBirthWeightKg: birthMeta.avgBirthWeightKg,
                  registrationMode: birthMeta.registrationMode,
                  notes: birthMeta.notes,
                  offspringIds: [...(b.offspringIds || []), ...newIds],
                }
              : b
          )
        : [newBreedingRecord, ...prev.breedingLogs],
    }));

    if (createdAnimals.length > 1) {
      flashNotice(
        `Delivery logged: ${birthMeta.liveBorn} alive, ${createdAnimals.length} individual records generated`
      );
    } else if (createdAnimals.length === 1) {
      const only = createdAnimals[0];
      flashNotice(
        only.recordType === 'Batch'
          ? `Logged batch ${only.earTag} (${only.headcount} head) linked to parents`
          : `Delivery logged & offspring ${only.earTag} linked`
      );
    } else {
      flashNotice(`Delivery counts logged (${birthMeta.liveBorn} alive)`);
    }
  };

  const handleAddHarvestLog = (log) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      harvestLogs: [log, ...(prev.harvestLogs || [])],
    }));
    flashNotice(`Logged harvest: ${log.quantity} ${log.unit} ${log.productType}`);
  };

  const handleDeleteHarvestLog = (id) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      harvestLogs: (prev.harvestLogs || []).filter((h) => h.id !== id),
    }));
    flashNotice('Harvest log removed');
  };

  const handleAddCustomProduct = (species, product) => {
    setState((prev) => {
      const existing = prev.customHarvestProducts?.[species] || [];
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        customHarvestProducts: {
          ...(prev.customHarvestProducts || {}),
          [species]: [...existing, product],
        },
      };
    });
    flashNotice(`Added custom ${species} product: ${product.name}`);
  };

  const handleAddCrop = (crop) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      crops: [crop, ...prev.crops],
    }));
    flashNotice(`Added crop plot: ${crop.cropName}`);
  };

  const handleUpdateCrop = (id, patch) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      crops: prev.crops.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const handleDeleteCrop = (id) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      crops: prev.crops.filter((c) => c.id !== id),
    }));
  };

  const handleExportJSON = () => {
    triggerDownload(
      `herdbook-backup-${today}.json`,
      JSON.stringify(state, null, 2),
      'application/json;charset=utf-8'
    );
    flashNotice('Exported JSON backup');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (parsed && Array.isArray(parsed.animals)) {
          setState({ ...createSeedState(), ...parsed });
          flashNotice(`Imported ${parsed.animals.length} animal records`);
        }
      } catch {
        flashNotice('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDemo = () => {
    const fresh = createSeedState();
    setState(fresh);
    setSelectedAnimalId(null);
    flashNotice('Reset to sample livestock dataset');
  };

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'herd', label: 'Herd Directory', icon: ClipboardList, count: state.animals.length },
    { id: 'health', label: 'Health & Vet', icon: Stethoscope, badge: totalAlerts > 0 ? totalAlerts : null },
    { id: 'breeding', label: 'Breeding', icon: HeartPulse },
    { id: 'harvest', label: 'Harvest', icon: Boxes, count: (state.harvestLogs || []).length },
    { id: 'crops', label: 'Crops', icon: Sprout, count: state.crops.length },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-primary">
      {/* Corporate Y2K Top Application Bar */}
      <header className="hb-navy-bar text-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-[2px] bg-white/10 border border-white/25 flex items-center justify-center font-mono text-xs font-bold tracking-tighter">
              HB
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm tracking-wide uppercase">
                  HERDBOOK
                </span>
                <span className="hidden sm:inline text-[10px] font-mono bg-white/10 border border-white/20 px-1.5 py-0.5 rounded-[2px] text-white/85">
                  LIVESTOCK OPS v2.1
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono text-white/80 bg-white/10 border border-white/20 px-2 py-1 rounded-[2px]">
              {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3 text-accent" />}
              {online ? 'LOCAL SYNC READY' : 'OFFLINE MODE'}
            </span>
            <button
              type="button"
              onClick={handleExportJSON}
              className="text-[11px] font-mono font-semibold text-white/90 hover:text-white bg-white/10 hover:bg-white/15 border border-white/25 px-2.5 py-1 rounded-[2px] inline-flex items-center gap-1"
              title="Export JSON backup"
            >
              <Download className="w-3 h-3" />
              <span className="hidden sm:inline">Backup</span>
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="text-[11px] font-mono font-semibold text-white/90 hover:text-white bg-white/10 hover:bg-white/15 border border-white/25 px-2.5 py-1 rounded-[2px] inline-flex items-center gap-1"
              title="Import JSON backup"
            >
              <Upload className="w-3 h-3" />
              <span className="hidden sm:inline">Restore</span>
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJSON}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleResetDemo}
              className="text-[11px] font-mono font-semibold text-white/80 hover:text-white bg-white/10 hover:bg-white/15 border border-white/25 px-2 py-1 rounded-[2px] inline-flex items-center gap-1"
              title="Reset sample dataset"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Sub-Chrome Module Navigation Bar */}
        <nav className="hb-chrome-bar text-primary" aria-label="Primary modules">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
                    active
                      ? 'border-primary text-primary bg-white/80'
                      : 'border-transparent text-secondary hover:text-primary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="ml-0.5 px-1.5 py-0.2 bg-accent text-white font-mono text-[10px] font-bold rounded-[2px]">
                      {item.badge}
                    </span>
                  ) : item.count !== undefined ? (
                    <span className="ml-0.5 font-mono text-[10px] text-secondary">
                      ({item.count})
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5">
        {activeTab === 'dashboard' && (
          <DashboardView
            state={state}
            onNavigate={setActiveTab}
            onSelectAnimal={setSelectedAnimalId}
            onQuickAddAnimal={() => {
              setActiveTab('herd');
              setRegisterSignal(true);
            }}
            onQuickLogHealth={() => {
              setActiveTab('health');
              setHealthSignal(true);
            }}
            onQuickLogHarvest={() => {
              setActiveTab('harvest');
              setHarvestSignal(true);
            }}
          />
        )}

        {activeTab === 'herd' && (
          <HerdDirectoryView
            animals={state.animals}
            healthLogs={state.healthLogs}
            breedingLogs={state.breedingLogs}
            onSelectAnimal={setSelectedAnimalId}
            onAddAnimal={handleAddAnimal}
            openRegisterModalSignal={registerSignal}
            onResetRegisterSignal={() => setRegisterSignal(false)}
          />
        )}

        {activeTab === 'health' && (
          <HealthVetView
            animals={state.animals}
            healthLogs={state.healthLogs}
            onAddHealthLog={handleAddHealthLog}
            onUpdateHealthLog={handleUpdateHealthLog}
            onSelectAnimal={setSelectedAnimalId}
            openHealthModalSignal={healthSignal}
            onResetHealthSignal={() => setHealthSignal(false)}
          />
        )}

        {activeTab === 'breeding' && (
          <BreedingView
            animals={state.animals}
            breedingLogs={state.breedingLogs}
            onAddBreedingLog={handleAddBreedingLog}
            onUpdateBreedingLog={handleUpdateBreedingLog}
            onRegisterBirthEvent={handleRegisterBirthEvent}
            onSelectAnimal={setSelectedAnimalId}
          />
        )}

        {activeTab === 'harvest' && (
          <HarvestView
            animals={state.animals}
            healthLogs={state.healthLogs}
            harvestLogs={state.harvestLogs || []}
            customHarvestProducts={state.customHarvestProducts || {}}
            onAddHarvestLog={handleAddHarvestLog}
            onDeleteHarvestLog={handleDeleteHarvestLog}
            onAddCustomProduct={handleAddCustomProduct}
            onSelectAnimal={setSelectedAnimalId}
            openHarvestModalSignal={harvestSignal}
            onResetHarvestSignal={() => setHarvestSignal(false)}
          />
        )}

        {activeTab === 'crops' && (
          <CropsView
            crops={state.crops}
            onAddCrop={handleAddCrop}
            onUpdateCrop={handleUpdateCrop}
            onDeleteCrop={handleDeleteCrop}
          />
        )}
      </main>

      {/* Subtle Utilitarian Status Footer */}
      <footer className="border-t border-secondary/30 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-secondary">
          <div className="inline-flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-primary" />
            <span>HERDBOOK // LOCAL-FIRST LIVESTOCK REGISTRY ({state.farmName})</span>
          </div>
          <span>
            {state.animals.length} PROFILES · {state.healthLogs.length} VET ·{' '}
            {state.breedingLogs.length} BREEDING · {(state.harvestLogs || []).length} HARVEST ·{' '}
            {state.crops.length} CROPS
          </span>
        </div>
      </footer>

      {/* Animal Profile Dossier Modal */}
      {selectedAnimal && (
        <AnimalDossierModal
          animal={selectedAnimal}
          allAnimals={state.animals}
          healthLogs={state.healthLogs}
          breedingLogs={state.breedingLogs}
          harvestLogs={state.harvestLogs || []}
          customHarvestProducts={state.customHarvestProducts || {}}
          onClose={() => setSelectedAnimalId(null)}
          onSelectAnimal={setSelectedAnimalId}
          onUpdateAnimal={handleUpdateAnimal}
          onDeleteAnimal={handleDeleteAnimal}
          onAddWeight={handleAddWeight}
          onAddHealthLog={handleAddHealthLog}
          onAddHarvestLog={handleAddHarvestLog}
        />
      )}

      {/* Non-intrusive Status Toast */}
      {notice && (
        <div className="fixed bottom-4 right-4 z-50 bg-primary text-white border border-secondary/50 px-3.5 py-2 rounded-[3px] shadow-md text-xs font-mono">
          {notice}
        </div>
      )}
    </div>
  );
}
