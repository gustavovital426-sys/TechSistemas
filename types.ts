
export type Page = 'ESCOLHER_CONDUTOR' | 'MEUS_REGISTROS' | 'REGISTRO_VIAGEM' | 'REGISTRO_ABASTECIMENTO' | 'DASHBOARD' | 'HISTORICO';

export interface TripRecord {
  id: string;
  type: 'VIAGEM';
  driverName: string;
  vehicle: string;
  startOdometer: number;
  endOdometer: number | null;
  originDestination: string;
  externalActivityDetail: string | null;
  startTime: string;
  endTime: string | null;
  status: 'IN_PROGRESS' | 'COMPLETED';
  isSynced: boolean;
}

export interface RefuelRecord {
  id: string;
  type: 'ABASTECIMENTO';
  driverName: string;
  vehicle: string;
  fuelType: 'GASOLINA' | 'ETANOL' | 'GNV' | 'DIESEL';
  odometerBefore: number;
  odometerBeforePhoto: string | null;
  odometerAfter: number;
  odometerAfterPhoto: string | null;
  fuelAmountValue: number;
  fuelAmountLiters: number;
  fuelPumpPhoto: string | null;
  receiptPhoto: string | null;
  timestamp: string;
  isEditable: boolean;
  isSynced: boolean;
}

export type Record = TripRecord | RefuelRecord;

export interface AppState {
  isInitialized: boolean;
  isOnline: boolean;
  page: Page;
  currentUser: string | null;
  logo: string | null;
  records: Record[];
  initStore: () => void;
  setPage: (page: Page) => void;
  login: (driver: string) => void;
  logout: () => void;
  setLogo: (logo: string) => void;
  addRecord: (record: Record) => void;
  updateRecord: (record: Record) => void;
  getLastOdometerForVehicle: (vehicle: string) => number;
  generateNewId: (type: 'VIAGEM' | 'ABASTECIMENTO') => string;
}
