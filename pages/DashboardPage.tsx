import React, { useMemo, useState } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { Record, TripRecord, RefuelRecord } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Car, Fuel, Milestone, Calendar } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const DashboardPage: React.FC = () => {
    const { records: rawRecords } = useAppStore();
    const [dateRange, setDateRange] = useState({ start: '', end: '' });

    const filteredRecords = useMemo(() => {
        // Sanitize records first to prevent crashes from malformed data
        const records = (Array.isArray(rawRecords) ? rawRecords : []).filter(r => {
            if (!r || !r.id || !r.type) return false;
            if (r.type === 'VIAGEM') {
                // Essential fields for stats and charts
                return typeof r.startOdometer === 'number' && r.startTime && r.vehicle && r.originDestination;
            }
            if (r.type === 'ABASTECIMENTO') {
                // Essential fields for stats and charts
                return typeof r.fuelAmountValue === 'number' && r.timestamp;
            }
            return false;
        });
        
        if (!dateRange.start || !dateRange.end) return records;

        const startDate = new Date(dateRange.start).getTime();
        const endDate = new Date(dateRange.end).getTime() + 86400000; // include the whole end day

        // If range is invalid, don't filter
        if (isNaN(startDate) || isNaN(endDate)) return records;

        return records.filter(r => {
            const recordDateIso = r.type === 'VIAGEM' ? r.startTime : r.timestamp;
            if (!recordDateIso) return false;

            const recordDate = new Date(recordDateIso).getTime();
            if (isNaN(recordDate)) return false; // Exclude records with invalid dates

            return recordDate >= startDate && recordDate <= endDate;
        });
    }, [rawRecords, dateRange]);

    const dashboardData = useMemo(() => {
        const trips = filteredRecords.filter(r => r.type === 'VIAGEM') as TripRecord[];
        const refuels = filteredRecords.filter(r => r.type === 'ABASTECIMENTO') as RefuelRecord[];

        const totalKm = trips.reduce((acc, trip) => acc + ((trip.endOdometer || trip.startOdometer) - trip.startOdometer), 0);
        const totalRefuelCost = refuels.reduce((acc, refuel) => acc + refuel.fuelAmountValue, 0);
        const totalLiters = refuels.reduce((acc, refuel) => acc + refuel.fuelAmountLiters, 0);

        const kmByVehicle = trips.reduce((acc, trip) => {
            acc[trip.vehicle] = (acc[trip.vehicle] || 0) + ((trip.endOdometer || trip.startOdometer) - trip.startOdometer);
            return acc;
        }, {} as { [key: string]: number });
        
        const kmByVehicleChartData = Object.entries(kmByVehicle).map(([name, km]) => ({ name, km }));

        const tripsByDestination = trips.reduce((acc, trip) => {
            acc[trip.originDestination] = (acc[trip.originDestination] || 0) + 1;
            return acc;
        }, {} as { [key: string]: number });
        
        const tripsByDestinationChartData = Object.entries(tripsByDestination).map(([name, value]) => ({ name, value }));

        return {
            totalKm,
            totalRefuelCost,
            totalLiters,
            totalTrips: trips.length,
            totalRefuels: refuels.length,
            kmByVehicleChartData,
            tripsByDestinationChartData,
        };
    }, [filteredRecords]);
    
    const recentActivities = filteredRecords.slice(0, 5);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 p-4 bg-white rounded-lg shadow">
                <h2 className="text-3xl font-bold text-teltex-blue-dark">Dashboard</h2>
                <div className="flex items-center gap-2">
                    <input type="date" value={dateRange.start} onChange={e => setDateRange(prev => ({...prev, start: e.target.value}))} className="border p-2 rounded"/>
                    <span>até</span>
                    <input type="date" value={dateRange.end} onChange={e => setDateRange(prev => ({...prev, end: e.target.value}))} className="border p-2 rounded"/>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon={Milestone} title="Distância Total" value={`${dashboardData.totalKm.toLocaleString('pt-BR')} km`} color="blue" />
                <StatCard icon={Fuel} title="Custo com Combustível" value={`R$ ${dashboardData.totalRefuelCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} color="green" />
                <StatCard icon={Car} title="Total de Viagens" value={dashboardData.totalTrips.toString()} color="purple" />
                <StatCard icon={Fuel} title="Total de Abastecimentos" value={dashboardData.totalRefuels.toString()} color="orange" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <ChartContainer title="KM por Viatura">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={dashboardData.kmByVehicleChartData}>
                            <XAxis dataKey="name" angle={-25} textAnchor="end" height={60} interval={0} tick={{fontSize: 12}}/>
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="km" fill="#1e3a8a" name="Quilômetros" />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>
                <ChartContainer title="Viagens por Destino">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={dashboardData.tripsByDestinationChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                               {dashboardData.tripsByDestinationChartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </div>
            
            {/* Recent Activities */}
            <ChartContainer title="Atividades Recentes">
                <div className="space-y-4">
                    {recentActivities.map(record => (
                        <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                                <div className={`p-2 rounded-full ${record.type === 'VIAGEM' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                                    {record.type === 'VIAGEM' ? <Car size={20} /> : <Fuel size={20} />}
                                </div>
                                <div>
                                    <p className="font-semibold">{record.driverName} - <span className="font-mono text-xs">{record.id}</span></p>
                                    <p className="text-sm text-gray-600">{record.type === 'VIAGEM' ? `Viagem para ${record.originDestination}` : `Abastecimento de ${record.fuelType}`}</p>
                                </div>
                            </div>
                            <div className="text-sm text-gray-500">
                                {(() => {
                                    const iso = record.type === 'VIAGEM' ? record.startTime : record.timestamp;
                                    if (!iso) return 'N/A';
                                    const date = new Date(iso);
                                    if (isNaN(date.getTime())) return 'Data Inválida';
                                    return date.toLocaleString('pt-BR');
                                })()}
                            </div>
                        </div>
                    ))}
                </div>
            </ChartContainer>
        </div>
    );
};


const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string, color: string }> = ({ icon: Icon, title, value, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-lg flex items-center space-x-4 border-l-4 border-teltex-blue">
        <div className={`p-3 rounded-full bg-teltex-blue-dark text-white`}>
            <Icon className="h-7 w-7" />
        </div>
        <div>
            <p className="text-gray-500 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

const ChartContainer: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-bold text-teltex-blue-dark mb-4">{title}</h3>
        {children}
    </div>
);


export default DashboardPage;