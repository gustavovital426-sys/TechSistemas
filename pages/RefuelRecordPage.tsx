
import React, { useState, useEffect } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { RefuelRecord } from '../types';
import CameraInput from '../components/CameraInput';
import { VEHICLE_ASSIGNMENTS, DRIVER_GROUPS, FUEL_TYPES } from '../constants';
import { Save } from 'lucide-react';

const RefuelRecordPage: React.FC = () => {
  const { currentUser, addRecord, setPage, generateNewId } = useAppStore();
  const [formData, setFormData] = useState<Partial<RefuelRecord>>({
    driverName: currentUser || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [availableVehicles, setAvailableVehicles] = useState<string[]>([]);
  const [isFormValid, setIsFormValid] = useState(false);

  useEffect(() => {
    if (currentUser) {
      const group = DRIVER_GROUPS[currentUser];
      if (group) {
        setAvailableVehicles(VEHICLE_ASSIGNMENTS[group]);
      }
    }
  }, [currentUser]);

  useEffect(() => {
    const validateForm = () => {
      const {
        vehicle, fuelType, odometerBefore, odometerBeforePhoto, odometerAfter,
        odometerAfterPhoto, fuelAmountValue, fuelAmountLiters, fuelPumpPhoto, receiptPhoto
      } = formData;
      return !!(vehicle && fuelType && odometerBefore && odometerBeforePhoto && odometerAfter &&
        odometerAfterPhoto && fuelAmountValue && fuelAmountLiters && fuelPumpPhoto && receiptPhoto);
    };
    setIsFormValid(validateForm());
  }, [formData]);

  const handleSave = () => {
    if (!isFormValid) {
        alert("Todos os campos e fotos são obrigatórios para salvar.");
        return;
    }

    const newRecord: RefuelRecord = {
      id: generateNewId('ABASTECIMENTO'),
      type: 'ABASTECIMENTO',
      driverName: currentUser!,
      vehicle: formData.vehicle!,
      fuelType: formData.fuelType!,
      odometerBefore: Number(formData.odometerBefore!),
      odometerBeforePhoto: formData.odometerBeforePhoto!,
      odometerAfter: Number(formData.odometerAfter!),
      odometerAfterPhoto: formData.odometerAfterPhoto!,
      fuelAmountValue: Number(formData.fuelAmountValue!),
      fuelAmountLiters: Number(formData.fuelAmountLiters!),
      fuelPumpPhoto: formData.fuelPumpPhoto!,
      receiptPhoto: formData.receiptPhoto!,
      timestamp: new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })).toISOString(),
      isEditable: true,
      isSynced: false,
    };

    addRecord(newRecord);
    alert(`Registro de abastecimento salvo com sucesso! Código: ${newRecord.id}`);
    setPage('MEUS_REGISTROS');
  };

  const handleCapture = (field: keyof RefuelRecord, value: string | null) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-teltex-blue-dark mb-6">Registrar Abastecimento</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Condutor</label>
          <input type="text" value={currentUser || ''} readOnly className="mt-1 block w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Viatura <span className="text-red-500">*</span></label>
          <select
            value={formData.vehicle || ''}
            onChange={e => setFormData(prev => ({ ...prev, vehicle: e.target.value }))}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue"
          >
            <option value="">Selecione a viatura</option>
            {availableVehicles.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Combustível <span className="text-red-500">*</span></label>
          <select
            value={formData.fuelType || ''}
            onChange={e => setFormData(prev => ({ ...prev, fuelType: e.target.value as any }))}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue"
          >
            <option value="">Selecione o combustível</option>
            {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>

         <div>
          <label className="block text-sm font-medium text-gray-700">Hodômetro antes do abastecimento <span className="text-red-500">*</span></label>
          <input type="number" value={formData.odometerBefore || ''} onChange={e => setFormData(prev => ({ ...prev, odometerBefore: Number(e.target.value) }))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue" />
        </div>

        <CameraInput label="Foto do Hodômetro antes" onCapture={(base64) => handleCapture('odometerBeforePhoto', base64)} required />
       
        <div>
          <label className="block text-sm font-medium text-gray-700">Hodômetro depois do abastecimento <span className="text-red-500">*</span></label>
          <input type="number" value={formData.odometerAfter || ''} onChange={e => setFormData(prev => ({ ...prev, odometerAfter: Number(e.target.value) }))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue" />
        </div>
        
        <CameraInput label="Foto do Hodômetro depois" onCapture={(base64) => handleCapture('odometerAfterPhoto', base64)} required />
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Valor do Abastecimento (R$) <span className="text-red-500">*</span></label>
          <input type="number" value={formData.fuelAmountValue || ''} onChange={e => setFormData(prev => ({ ...prev, fuelAmountValue: Number(e.target.value) }))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Quantidade Abastecida (Litros) <span className="text-red-500">*</span></label>
          <input type="number" value={formData.fuelAmountLiters || ''} onChange={e => setFormData(prev => ({ ...prev, fuelAmountLiters: Number(e.target.value) }))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue" />
        </div>
        
        <CameraInput label="Foto da Bomba de Combustível" onCapture={(base64) => handleCapture('fuelPumpPhoto', base64)} required />
        <CameraInput label="Foto do Recibo Ticketlog" onCapture={(base64) => handleCapture('receiptPhoto', base64)} required />
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={handleSave}
          disabled={!isFormValid}
          className={`font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105 inline-flex items-center gap-2 ${
            isFormValid 
            ? 'bg-teltex-green text-white hover:bg-teltex-green-dark cursor-pointer' 
            : 'bg-gray-400 text-gray-100 cursor-not-allowed'
          }`}
        >
          <Save size={20} />
          Salvar Registro
        </button>
      </div>
    </div>
  );
};

export default RefuelRecordPage;
