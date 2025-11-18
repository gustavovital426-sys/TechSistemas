import { create } from 'zustand';
import { AppState, Record, Page } from '../types';
import { persist, PersistStorage } from 'zustand/middleware';
import { DRIVERS } from '../constants';

const getBrasiliaTimestamp = () => {
    return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })).toISOString();
};

const isValidRecord = (r: any): r is Record => {
    // Basic structure check
    if (!r || typeof r.id !== 'string' || typeof r.type !== 'string' || typeof r.driverName !== 'string' || typeof r.vehicle !== 'string') {
        return false;
    }

    // Type-specific checks for core data needed for rendering/calculations
    if (r.type === 'VIAGEM') {
        return typeof r.startOdometer === 'number' && typeof r.startTime === 'string';
    }
    
    if (r.type === 'ABASTECIMENTO') {
        return typeof r.fuelAmountValue === 'number' && 
               typeof r.fuelAmountLiters === 'number' && 
               typeof r.timestamp === 'string';
    }

    // Unrecognized type
    return false;
};

// Custom storage object that safely handles JSON parsing/stringifying
// to prevent app crashes from corrupted localStorage data.
const safeJsonStorage: PersistStorage<Partial<AppState>> = {
  getItem: (name) => {
    const str = localStorage.getItem(name);
    if (!str) {
      return null;
    }
    try {
      // This will throw if the data is not valid JSON,
      // preventing the app from crashing.
      return JSON.parse(str);
    } catch (e) {
      console.error(
        "Failed to parse persisted state from localStorage. Clearing corrupted data.",
        e
      );
      localStorage.removeItem(name);
      return null; // Ensures the app loads with a clean state.
    }
  },
  setItem: (name, value) => {
    try {
      // Use a try-catch for stringifying, just in case of complex states
      localStorage.setItem(name, JSON.stringify(value));
    } catch (e) {
      console.error("Failed to save state to localStorage.", e);
    }
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
  },
};


export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      isInitialized: false,
      isOnline: true,
      page: 'ESCOLHER_CONDUTOR',
      currentUser: null,
      logo: null,
      records: [],
      initStore: () => {
        if (get().isInitialized) return;

        // Set online status listener
        const updateOnlineStatus = () => {
            const isOnline = navigator.onLine;
            set({ isOnline });
            if (isOnline) {
                // Sync offline data
                const records = get().records;
                if (!Array.isArray(records)) return; // Guard against corrupted data

                const unsyncedRecords = records.filter(r => r && !r.isSynced);
                if (unsyncedRecords.length > 0) {
                    // In a real app, you would send these to a server.
                    // Here, we just mark them as synced.
                    const syncedRecords = records.map(r => r ? { ...r, isSynced: true } : r);
                    set({ records: syncedRecords });
                    alert(`${unsyncedRecords.length} registro(s) foram sincronizados com sucesso!`);
                }
            }
        };
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        updateOnlineStatus();
        set({ isInitialized: true });
      },
      setPage: (page: Page) => set({ page }),
      login: (driver: string) => set({ currentUser: driver, page: 'MEUS_REGISTROS' }),
      logout: () => set({ currentUser: null, page: 'ESCOLHER_CONDUTOR' }),
      setLogo: (logo: string) => set({ logo }),
      addRecord: (record: Record) => {
        const isOnline = get().isOnline;
        const recordWithSyncStatus = { ...record, isSynced: isOnline };
        set((state) => ({ records: [recordWithSyncStatus, ...(Array.isArray(state.records) ? state.records : [])] }));
        if (!isOnline) {
            alert('Você está offline. O registro foi salvo localmente e será sincronizado quando houver conexão com a internet.');
        }
      },
      updateRecord: (updatedRecord: Record) => {
        const isOnline = get().isOnline;
        const recordWithSyncStatus = { ...updatedRecord, isSynced: isOnline };
        set((state) => ({
          records: (Array.isArray(state.records) ? state.records : []).map((r) => (r && r.id === updatedRecord.id ? recordWithSyncStatus : r)),
        }));
         if (!isOnline) {
            alert('Você está offline. A atualização foi salva localmente e será sincronizada quando houver conexão com a internet.');
        }
      },
      getLastOdometerForVehicle: (vehicle: string): number => {
        const records = get().records;
        if (!Array.isArray(records)) return 0;

        const getDateValue = (record: Record): number => {
            const isoString = record.type === 'VIAGEM' ? (record.endTime || record.startTime) : record.timestamp;
            if (!isoString) return 0;
            const date = new Date(isoString);
            return isNaN(date.getTime()) ? 0 : date.getTime();
        }
        
        const isValidRecordForOdometer = (r: any): r is Record => {
            if (!r || typeof r.id !== 'string' || typeof r.type !== 'string' || typeof r.vehicle !== 'string') return false;
            if (r.type === 'VIAGEM') {
                return (typeof r.startOdometer === 'number' || typeof r.endOdometer === 'number') && (typeof r.startTime === 'string' || typeof r.endTime === 'string');
            }
            if (r.type === 'ABASTECIMENTO') {
                return typeof r.odometerAfter === 'number' && typeof r.timestamp === 'string';
            }
            return false;
        }

        const vehicleRecords = records
            .filter(isValidRecordForOdometer)
            .filter(r => r.vehicle === vehicle)
            .sort((a, b) => getDateValue(b) - getDateValue(a));

        if (vehicleRecords.length === 0) return 0;

        const lastRecord = vehicleRecords[0];
        if (lastRecord.type === 'VIAGEM') {
            if (typeof lastRecord.endOdometer === 'number') return lastRecord.endOdometer;
            if (typeof lastRecord.startOdometer === 'number') return lastRecord.startOdometer;
            return 0;
        } else if (lastRecord.type === 'ABASTECIMENTO') {
            return typeof lastRecord.odometerAfter === 'number' ? lastRecord.odometerAfter : 0;
        }
        return 0;
      },
      generateNewId: (type: 'VIAGEM' | 'ABASTECIMENTO'): string => {
        const records = get().records;
        const prefix = type === 'VIAGEM' ? 'RDV' : 'RA';
        const relevantRecords = Array.isArray(records) 
            ? records.filter(r => r && r.id && r.id.startsWith(`${prefix}-`))
            : [];
        
        let nextNumber = 1;
        if (relevantRecords.length > 0) {
            const maxId = relevantRecords.reduce((max, r) => {
                const currentNum = parseInt(r.id.split('-')[1], 10);
                return !isNaN(currentNum) && currentNum > max ? currentNum : max;
            }, 0);
            nextNumber = maxId + 1;
        }
        
        return `${prefix}-${String(nextNumber).padStart(7, '0')}`;
      }
    }),
    {
      name: 'teltex-drive-control-storage',
      storage: safeJsonStorage,
      merge: (persistedState: unknown, currentState) => {
        try {
          if (typeof persistedState !== 'object' || persistedState === null) {
            return currentState;
          }

          const state = { ...currentState, ...(persistedState as object) };

          // Validate and sanitize `records`
          if (!Array.isArray(state.records)) {
            state.records = [];
          } else {
            state.records = state.records.filter(isValidRecord);
          }

          // Validate `currentUser` to ensure they are a valid driver
          if (typeof state.currentUser !== 'string' || !DRIVERS.includes(state.currentUser)) {
            state.currentUser = null;
          }

          // Validate `page`
          const validPages: Page[] = ['ESCOLHER_CONDUTOR', 'MEUS_REGISTROS', 'REGISTRO_VIAGEM', 'REGISTRO_ABASTECIMENTO', 'DASHBOARD', 'HISTORICO'];
          if (typeof state.page !== 'string' || !validPages.includes(state.page as Page)) {
              state.page = 'ESCOLHER_CONDUTOR';
          }

          // if user is not logged in, force to login page
          if (!state.currentUser) {
            state.page = 'ESCOLHER_CONDUTOR';
          }
          
          // Validate `logo`
          if (typeof state.logo !== 'string' && state.logo !== null) {
            state.logo = null;
          }

          return state;
        } catch (error) {
          console.error("Error during state hydration from localStorage. Resetting state to prevent crash.", error);
          return currentState; // Return the initial, clean state on any error.
        }
      },
    }
  )
);