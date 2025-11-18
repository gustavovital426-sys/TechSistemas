import React, { useState, useMemo } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { Record, TripRecord } from '../types';
import RecordCard from '../components/RecordCard';
import { Search, PlusCircle } from 'lucide-react';

const getRecordDate = (record: Record): Date => {
    const isoString = record.type === 'VIAGEM' ? record.startTime : record.timestamp;
    if (!isoString) return new Date(0);
    const date = new Date(isoString);
    return isNaN(date.getTime()) ? new Date(0) : date;
};

const MyRecordsPage: React.FC = () => {
    const { records: rawRecords, currentUser, setPage } = useAppStore();
    const [searchTerm, setSearchTerm] = useState('');

    const myRecords = useMemo(() => {
        const records = Array.isArray(rawRecords) ? rawRecords : [];
        return records
            .filter(r => {
                // Robust validation to prevent crashes from malformed data
                if (!r || !r.id || !r.type || !r.driverName) return false;
                if (r.type === 'VIAGEM') {
                    return typeof r.startOdometer === 'number' && r.startTime;
                }
                if (r.type === 'ABASTECIMENTO') {
                    return typeof r.fuelAmountValue === 'number' && typeof r.fuelAmountLiters === 'number' && r.timestamp;
                }
                return false;
            })
            .filter(r => r.driverName === currentUser)
            .filter(r => r.id.toLowerCase().includes(searchTerm.toLowerCase()))
            .sort((a, b) => getRecordDate(b).getTime() - getRecordDate(a).getTime());
    }, [rawRecords, currentUser, searchTerm]);

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h2 className="text-3xl font-bold text-teltex-blue-dark">Meus Registros</h2>
                <div className="relative w-full md:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Pesquisar por código (RDV/RA)..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-teltex-blue focus:border-teltex-blue"
                    />
                </div>
            </div>

            {myRecords.length > 0 ? (
                <div className="flex flex-col gap-4">
                    {myRecords.map(record => (
                        <RecordCard key={record.id} record={record} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-white rounded-lg shadow">
                    <h3 className="text-xl font-semibold text-gray-700">Nenhum registro encontrado.</h3>
                    <p className="text-gray-500 mt-2">Crie um novo registro de viagem ou abastecimento.</p>
                     <div className="mt-6 flex justify-center gap-4">
                        <button onClick={() => setPage('REGISTRO_VIAGEM')} className="bg-teltex-blue text-white font-bold py-2 px-4 rounded-md hover:bg-teltex-blue-dark transition-colors inline-flex items-center gap-2">
                            <PlusCircle size={18} />
                            Nova Viagem
                        </button>
                         <button onClick={() => setPage('REGISTRO_ABASTECIMENTO')} className="bg-teltex-green text-white font-bold py-2 px-4 rounded-md hover:bg-teltex-green-dark transition-colors inline-flex items-center gap-2">
                            <PlusCircle size={18} />
                            Novo Abastecimento
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyRecordsPage;