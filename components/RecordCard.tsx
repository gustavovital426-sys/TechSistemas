import React, { useState } from 'react';
import { Record, TripRecord } from '../types';
import { useAppStore } from '../hooks/useAppStore';
import { Car, Fuel, Calendar, GaugeCircle, MapPin, Info } from 'lucide-react';

interface RecordCardProps {
    record: Record;
    isHistoryView?: boolean;
}

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <p className="text-sm">
        <strong className="text-gray-600">{label}:</strong> <span className="text-gray-800">{value}</span>
    </p>
);

const RecordCard: React.FC<RecordCardProps> = ({ record, isHistoryView = false }) => {
    const { updateRecord } = useAppStore();
    const [isFinishing, setIsFinishing] = useState(false);
    const [endOdometer, setEndOdometer] = useState<number | null>(null);
    const [error, setError] = useState('');
    const [showDetails, setShowDetails] = useState(false);

    // Guard against totally malformed record to prevent crashes
    if (!record || !record.type) {
        return (
            <div className="p-5 rounded-lg shadow-md bg-red-100 border-l-4 border-red-500">
                <p className="font-bold text-red-800">Erro: Registro Inválido</p>
                <p className="text-sm text-red-700">Este registro está corrompido e não pode ser exibido.</p>
            </div>
        );
    }

    const handleFinishTrip = () => {
        if (record.type !== 'VIAGEM' || typeof record.startOdometer !== 'number') return;

        if (!endOdometer) {
            setError('Hodômetro final é obrigatório.');
            return;
        }
        if (endOdometer < record.startOdometer) {
            setError('Hodômetro final não pode ser menor que o inicial.');
            return;
        }

        const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })).toISOString();
        const updatedRecord: TripRecord = {
            ...(record as TripRecord),
            endOdometer: Number(endOdometer),
            endTime: now,
            status: 'COMPLETED',
        };
        updateRecord(updatedRecord);
        setIsFinishing(false);
        setError('');
        alert(`Viagem finalizada! Código do registro: ${record.id}`);
    };

    const isTrip = record.type === 'VIAGEM';
    const cardBgColor = 'bg-white';

    let avgSpeed = 0;
    if (isTrip && record.status === 'COMPLETED' && typeof record.endOdometer === 'number' && typeof record.startOdometer === 'number' && record.endTime && record.startTime) {
        const distance = record.endOdometer - record.startOdometer;
        const endTime = new Date(record.endTime).getTime();
        const startTime = new Date(record.startTime).getTime();
        if (!isNaN(endTime) && !isNaN(startTime)) {
            const timeDiff = endTime - startTime;
            const hours = timeDiff / (1000 * 60 * 60);
            if (hours > 0) {
                avgSpeed = distance / hours;
            }
        }
    }

    const formatNumber = (value: any, locale = 'pt-BR') => {
        if (typeof value !== 'number' || isNaN(value)) {
            return 'N/A';
        }
        return value.toLocaleString(locale);
    };

    const formatCurrency = (value: any) => {
        if (typeof value !== 'number' || isNaN(value)) {
            return 'N/A';
        }
        return `R$ ${value.toFixed(2).replace('.', ',')}`;
    };
    
    const formatLiters = (value: any) => {
        if (typeof value !== 'number' || isNaN(value)) {
            return 'N/A';
        }
        return `${value.toFixed(2).replace('.', ',')} L`;
    };

    const formatDateTime = (iso: string | null, hideTime: boolean = false) => {
        if (!iso) return 'N/A';
        const date = new Date(iso);
        if (isNaN(date.getTime())) {
            return 'Data Inválida';
        }
        return hideTime ? date.toLocaleDateString('pt-BR') : date.toLocaleString('pt-BR');
    };
    
    const formatDate = (iso?: string | null) => {
        if (!iso) return 'N/A';
        const date = new Date(iso);
        if (isNaN(date.getTime())) {
            return 'Data Inválida';
        }
        return date.toLocaleDateString('pt-BR');
    };

    return (
        <div className={`p-5 rounded-lg shadow-md ${cardBgColor} border-l-4 ${isTrip ? 'border-teltex-blue' : 'border-teltex-green'}`}>
            <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                    {isTrip ? <Car className="h-6 w-6 text-teltex-blue" /> : <Fuel className="h-6 w-6 text-teltex-green" />}
                    <div>
                        <h3 className="font-bold text-lg text-gray-800">{isTrip ? 'Registro de Viagem' : 'Abastecimento'}</h3>
                        <p className="text-sm font-mono text-gray-600 bg-gray-200 px-2 py-0.5 rounded">{record.id || 'ID Inválido'}</p>
                    </div>
                </div>
                {isTrip && record.status === 'IN_PROGRESS' && (
                    <span className="text-xs font-semibold bg-red-200 text-red-800 px-2 py-1 rounded-full">Em Andamento</span>
                )}
                 {isTrip && record.status === 'COMPLETED' && (
                    <span className="text-xs font-semibold bg-green-200 text-green-800 px-2 py-1 rounded-full">Concluído</span>
                )}
            </div>

            <div className="mt-4 space-y-2 text-sm text-gray-700">
                <div className="flex items-center"><Calendar size={14} className="mr-2" /> <strong>Data:</strong> {formatDate(isTrip ? record.startTime : record.timestamp)}</div>
                <div className="flex items-center"><Car size={14} className="mr-2" /> <strong>Viatura:</strong> {record.vehicle || 'N/A'}</div>
                
                {isTrip ? (
                    <>
                        <div className="flex items-center"><GaugeCircle size={14} className="mr-2" /> <strong>KM Inicial:</strong> {formatNumber(record.startOdometer)}</div>
                        <div className="flex items-center"><GaugeCircle size={14} className="mr-2" /> <strong>KM Final:</strong> {formatNumber(record.endOdometer)}</div>
                        <div className="flex items-center"><MapPin size={14} className="mr-2" /> <strong>Trajeto:</strong> {record.originDestination || 'N/A'}</div>
                    </>
                ) : (
                    <>
                         <div className="flex items-center"><GaugeCircle size={14} className="mr-2" /> <strong>Hodômetro:</strong> {formatNumber(record.odometerBefore)}</div>
                        <div className="flex items-center"><Fuel size={14} className="mr-2" /> <strong>Valor:</strong> {formatCurrency(record.fuelAmountValue)}</div>
                        <div className="flex items-center"><Fuel size={14} className="mr-2" /> <strong>Litros:</strong> {formatLiters(record.fuelAmountLiters)}</div>
                    </>
                )}
                {isHistoryView && isTrip && record.status === 'COMPLETED' && (
                    <div className="flex items-center">
                        <GaugeCircle size={14} className="mr-2" />
                        <strong>Vel. Média:</strong>&nbsp;
                        <span className={avgSpeed > 100 ? 'text-red-600 font-bold' : ''}>
                            {avgSpeed.toFixed(2)} km/h
                        </span>
                    </div>
                )}
            </div>

            {isTrip && record.status === 'IN_PROGRESS' && (
                isHistoryView ? (
                    <div className="mt-4 w-full bg-teltex-red-dark text-white font-bold py-2 px-4 rounded-md text-center">
                        Viagem em Andamento
                    </div>
                ) : !isFinishing && (
                     <button onClick={() => setIsFinishing(true)} className="mt-4 w-full bg-teltex-red-dark text-white font-bold py-2 px-4 rounded-md hover:bg-red-800 transition-colors">
                        Finalizar Viagem
                    </button>
                )
            )}

            {isFinishing && (
                <div className="mt-4 p-4 bg-white rounded-lg border">
                    <h4 className="font-semibold mb-2">Finalizar Viagem {record.id}</h4>
                    <label className="block text-sm font-medium text-gray-700">Hodômetro Final (KM)</label>
                    <input
                        type="number"
                        onChange={(e) => setEndOdometer(Number(e.target.value))}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teltex-blue focus:border-teltex-blue"
                    />
                    {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
                     <div className="flex gap-2 mt-3">
                         <button onClick={handleFinishTrip} className="w-full bg-teltex-green text-white font-bold py-2 px-4 rounded-md hover:bg-teltex-green-dark transition-colors">
                            Salvar
                        </button>
                         <button onClick={() => {setIsFinishing(false); setError('');}} className="w-full bg-gray-500 text-white font-bold py-2 px-4 rounded-md hover:bg-gray-600 transition-colors">
                            Cancelar
                        </button>
                    </div>
                </div>
            )}
            
            <button onClick={() => setShowDetails(!showDetails)} className="mt-4 w-full bg-gray-200 text-gray-700 font-bold py-2 px-4 rounded-md hover:bg-gray-300 transition-colors flex items-center justify-center gap-2">
                <Info size={16} /> {showDetails ? 'Ocultar Detalhes' : 'Detalhes'}
            </button>
            
            {showDetails && (
                <div className="mt-4 pt-4 border-t border-gray-300 space-y-2">
                    <h4 className="font-bold text-md text-gray-800">Detalhes do Registro</h4>
                    <DetailItem label="Condutor" value={record.driverName || 'N/A'} />
                    {isTrip ? (
                        <>
                            <DetailItem label="Data/Hora Início" value={formatDateTime(record.startTime, isHistoryView)} />
                            <DetailItem label="Data/Hora Fim" value={formatDateTime(record.endTime, isHistoryView)} />
                            {record.externalActivityDetail && <DetailItem label="Atividade Externa" value={record.externalActivityDetail} />}
                            <DetailItem label="Status" value={record.status === 'COMPLETED' ? 'Concluído' : 'Em Andamento'} />
                        </>
                    ) : (
                        <>
                            <DetailItem label="Data/Hora" value={formatDateTime(record.timestamp, isHistoryView)} />
                            <DetailItem label="Combustível" value={record.fuelType || 'N/A'} />
                            <DetailItem label="KM Antes" value={formatNumber(record.odometerBefore)} />
                            <DetailItem label="KM Depois" value={formatNumber(record.odometerAfter)} />
                            <div className="grid grid-cols-2 gap-4 mt-2">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Hodômetro Antes</p>
                                    {record.odometerBeforePhoto && <img src={record.odometerBeforePhoto} alt="Hodômetro Antes" className="rounded-md w-full h-auto object-cover mt-1" />}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Hodômetro Depois</p>
                                    {record.odometerAfterPhoto && <img src={record.odometerAfterPhoto} alt="Hodômetro Depois" className="rounded-md w-full h-auto object-cover mt-1" />}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Bomba de Combustível</p>
                                    {record.fuelPumpPhoto && <img src={record.fuelPumpPhoto} alt="Bomba de Combustível" className="rounded-md w-full h-auto object-cover mt-1" />}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Recibo</p>
                                    {record.receiptPhoto && <img src={record.receiptPhoto} alt="Recibo" className="rounded-md w-full h-auto object-cover mt-1" />}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default RecordCard;