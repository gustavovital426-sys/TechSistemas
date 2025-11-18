
import React, { useState, useEffect } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { TripRecord } from '../types';
import { VEHICLE_ASSIGNMENTS, DRIVER_GROUPS, DESTINATIONS, EXTERNAL_ACTIVITY_DESTINATIONS } from '../constants';
import { Save, Car, MapPin, Clock } from 'lucide-react';

const TripRecordPage: React.FC = () => {
  const { 
    currentUser, 
    addRecord, 
    setPage, 
    getLastOdometerForVehicle, 
    generateNewId 
  } = useAppStore();

  const [formData, setFormData] = useState<Partial<TripRecord>>({
    driverName: currentUser || '',
    status: 'IN_PROGRESS',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [availableVehicles, setAvailableVehicles] = useState<string[]>([]);
  
  useEffect(() => {
    if (currentUser) {
      const group = DRIVER_GROUPS[currentUser];
      if (group) {
        setAvailableVehicles(VEHICLE_ASSIGNMENTS[group]);
      }
    }
  }, [currentUser]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.vehicle) newErrors.vehicle = 'Viatura é obrigatória.';
    if (!formData.startOdometer) newErrors.startOdometer = 'Hodômetro inicial é obrigatório.';
    if (formData.startOdometer) {
        const lastOdometer = getLastOdometerForVehicle(formData.vehicle!);
        if (formData.startOdometer < lastOdometer) {
            newErrors.startOdometer = `Hodômetro inicial não pode ser menor que o último hodômetro final registrado para esta viatura (${lastOdometer} KM).`;
        }
    }
    if (!formData.originDestination) newErrors.originDestination = 'Origem - Destino é obrigatório.';
    if (!formData.startTime) newErrors.startTime = 'Hora inicial é obrigatória.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveInitial = () => {
    if (validate()) {
      const newRecord: TripRecord = {
        id: generateNewId('VIAGEM'),
        type: 'VIAGEM',
        driverName: currentUser!,
        vehicle: formData.vehicle!,
        startOdometer: Number(formData.startOdometer!),
        endOdometer: null,
        originDestination: formData.originDestination!,
        externalActivityDetail: formData.externalActivityDetail || null,
        startTime: formData.startTime!,
        endTime: null,
        status: 'IN_PROGRESS',
        isSynced: false, // will be updated by store
      };
      addRecord(newRecord);
      alert(`Viagem iniciada! Código do registro: ${newRecord.id}`);
      setPage('MEUS_REGISTROS');
    }
  };

  const setTime = (field: 'startTime' | 'endTime') => {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
    setFormData(prev => ({ ...prev, [field]: now.toISOString() }));
  };

  const isInitialDataFilled = formData.vehicle && formData.startOdometer && formData.originDestination && formData.startTime;

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-teltex-blue-dark mb-6">Registrar Nova Viagem</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Driver Name */}
        <div>
            <label className="block text-sm font-medium text-gray-700">Condutor</label>
            <input type="text" value={currentUser || ''} readOnly className="mt-1 block w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none" />
        </div>

        {/* Vehicle */}
        <div>
            <label className="block text-sm font-medium text-gray-700">Viatura</label>
            <select
                value={formData.vehicle || ''}
                onChange={e => setFormData(prev => ({ ...prev, vehicle: e.target.value }))}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue"
            >
                <option value="">Selecione a viatura</option>
                {availableVehicles.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            {errors.vehicle && <p className="text-sm text-red-500 mt-1">{errors.vehicle}</p>}
        </div>

        {/* Start Odometer */}
        <div>
            <label className="block text-sm font-medium text-gray-700">Hodômetro Inicial (KM)</label>
            <input
                type="number"
                value={formData.startOdometer || ''}
                onChange={e => setFormData(prev => ({ ...prev, startOdometer: Number(e.target.value) }))}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue"
            />
            {errors.startOdometer && <p className="text-sm text-red-500 mt-1">{errors.startOdometer}</p>}
        </div>

        {/* Origin/Destination */}
        <div>
            <label className="block text-sm font-medium text-gray-700">Origem - Destino</label>
            <select
                value={formData.originDestination || ''}
                onChange={e => setFormData(prev => ({ ...prev, originDestination: e.target.value }))}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue"
            >
                <option value="">Selecione o trajeto</option>
                {DESTINATIONS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            {errors.originDestination && <p className="text-sm text-red-500 mt-1">{errors.originDestination}</p>}
        </div>

        {/* External Activity */}
        {formData.originDestination && EXTERNAL_ACTIVITY_DESTINATIONS.includes(formData.originDestination) && (
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Qual a atividade externa?</label>
                <input
                    type="text"
                    value={formData.externalActivityDetail || ''}
                    onChange={e => setFormData(prev => ({ ...prev, externalActivityDetail: e.target.value }))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue"
                />
            </div>
        )}
        
        {/* Start Time */}
        <div className="flex flex-col">
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicial</label>
            <input 
                type="text" 
                readOnly 
                value={formData.startTime ? new Date(formData.startTime).toLocaleString('pt-BR') : 'Aguardando...'} 
                className="mb-2 block w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none"
            />
            <button onClick={() => setTime('startTime')} className="flex items-center justify-center gap-2 w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-600 transition-colors">
                <Clock size={18}/>
                Salvar Hora Inicial
            </button>
             {errors.startTime && <p className="text-sm text-red-500 mt-1">{errors.startTime}</p>}
        </div>

        {/* Final Odometer and End Time are handled in MyRecordsPage */}
        <div className="flex flex-col justify-center items-center bg-gray-50 p-4 rounded-md text-center">
            <p className="text-gray-600">Os campos de <strong>Hora Final</strong> e <strong>Hodômetro Final</strong> serão preenchidos ao finalizar a viagem em "Meus Registros".</p>
        </div>

      </div>

      {isInitialDataFilled && (
          <div className="mt-8 text-center">
              <button
                  onClick={handleSaveInitial}
                  className="bg-teltex-green hover:bg-teltex-green-dark text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105 inline-flex items-center gap-2"
              >
                  <Save size={20} />
                  Salvar Dados Iniciais
              </button>
          </div>
      )}
    </div>
  );
};

export default TripRecordPage;
