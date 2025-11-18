import React, { useState, useMemo } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { Record } from '../types';
import { DRIVERS, VEHICLES } from '../constants';
import { exportToExcel } from '../services/exportService';
import { SlidersHorizontal, Download, Search } from 'lucide-react';
import RecordCard from '../components/RecordCard';

const getRecordDate = (record: Record): Date => {
    const isoString = record.type === 'VIAGEM' ? record.startTime : record.timestamp;
    if (!isoString) return new Date(0);
    const date = new Date(isoString);
    return isNaN(date.getTime()) ? new Date(0) : date;
};

const HistoryPage: React.FC = () => {
    const { records: rawRecords } = useAppStore();
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        vehicle: '',
        driver: '',
        recordType: '',
        generalSearch: ''
    });

    const filteredRecords = useMemo(() => {
        const records = (Array.isArray(rawRecords) ? rawRecords : []).filter(r => {
            if (!r || !r.id || !r.type || !r.driverName) return false;
            if (r.type === 'VIAGEM') {
                return typeof r.startOdometer === 'number' && r.startTime;
            }
            if (r.type === 'ABASTECIMENTO') {
                return typeof r.fuelAmountValue === 'number' && typeof r.fuelAmountLiters === 'number' && r.timestamp;
            }
            return false;
        });
        const sorted = [...records].sort((a, b) => getRecordDate(b).getTime() - getRecordDate(a).getTime());

        return sorted.filter(r => {
            if (filters.recordType && r.type !== filters.recordType) return false;
            if (filters.vehicle && r.vehicle !== filters.vehicle) return false;
            if (filters.driver && r.driverName !== filters.driver) return false;

            const recordDate = getRecordDate(r);
            
            if (filters.startDate) {
                const startDate = new Date(filters.startDate);
                if (!isNaN(startDate.getTime()) && recordDate < startDate) return false;
            }
            if (filters.endDate) {
                const endDate = new Date(filters.endDate);
                if (!isNaN(endDate.getTime())) {
                    const endOfDay = new Date(endDate.getTime() + 86400000);
                    if (recordDate >= endOfDay) return false;
                }
            }
            
            if (filters.generalSearch) {
                const searchTerm = filters.generalSearch.toLowerCase();
                return Object.values(r).some(val => String(val).toLowerCase().includes(searchTerm)) || r.id.toLowerCase().includes(searchTerm);
            }
            return true;
        });
    }, [rawRecords, filters]);

    const handleExport = () => {
        exportToExcel(filteredRecords, 'Historico_Teltex_Drive_Control');
    };
    
    return (
        <div className="space-y-6">
            <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-3xl font-bold text-teltex-blue-dark">Histórico Completo</h2>
                <div className="flex items-center gap-2">
                    <button onClick={() => setIsFilterOpen(!isFilterOpen)} className="flex items-center gap-2 bg-gray-200 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300">
                        <SlidersHorizontal size={18} /> Filtros
                    </button>
                    <button onClick={handleExport} className="flex items-center gap-2 bg-teltex-green text-white px-4 py-2 rounded-lg font-semibold hover:bg-teltex-green-dark">
                        <Download size={18} /> Exportar para Excel
                    </button>
                </div>
            </div>

            {isFilterOpen && (
                <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <input type="date" value={filters.startDate} onChange={e => setFilters({...filters, startDate: e.target.value})} className="border p-2 rounded" placeholder="Data Início"/>
                        <input type="date" value={filters.endDate} onChange={e => setFilters({...filters, endDate: e.target.value})} className="border p-2 rounded" placeholder="Data Final"/>
                        <select value={filters.vehicle} onChange={e => setFilters({...filters, vehicle: e.target.value})} className="border p-2 rounded">
                            <option value="">Todas as Viaturas</option>
                            {VEHICLES.map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                        <select value={filters.driver} onChange={e => setFilters({...filters, driver: e.target.value})} className="border p-2 rounded">
                            <option value="">Todos os Condutores</option>
                            {DRIVERS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <select value={filters.recordType} onChange={e => setFilters({...filters, recordType: e.target.value})} className="border p-2 rounded">
                            <option value="">Todos os Tipos</option>
                            <option value="VIAGEM">Viagem</option>
                            <option value="ABASTECIMENTO">Abastecimento</option>
                        </select>
                         <div className="relative lg:col-span-3">
                             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                             <input type="text" value={filters.generalSearch} onChange={e => setFilters({...filters, generalSearch: e.target.value})} placeholder="Pesquisa geral ou por código..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"/>
                        </div>
                    </div>
                </div>
            )}
            
            <div className="flex flex-col gap-4">
                {filteredRecords.map(record => (
                    <RecordCard key={record.id} record={record} isHistoryView={true} />
                ))}
            </div>

             {filteredRecords.length === 0 && (
                 <div className="text-center py-12 bg-white rounded-lg shadow">
                    <h3 className="text-xl font-semibold text-gray-700">Nenhum registro encontrado.</h3>
                    <p className="text-gray-500 mt-2">Ajuste os filtros ou aguarde novos registros serem criados.</p>
                </div>
            )}
        </div>
    );
};

export default HistoryPage;