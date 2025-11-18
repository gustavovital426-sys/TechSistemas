import { Record } from '../types';

declare const XLSX: any; // Using XLSX from CDN

const getBrasiliaTime = (isoString: string | null) => {
    if(!isoString) return 'N/A';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return 'Data Inválida';
    return date.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

export const exportToExcel = (data: Record[], fileName: string) => {
    const formattedData = data.map(record => {
        if (record.type === 'VIAGEM') {
            return {
                'Código': record.id,
                'Tipo': 'Viagem',
                'Condutor': record.driverName,
                'Viatura': record.vehicle,
                'Data/Hora Início': getBrasiliaTime(record.startTime),
                'Data/Hora Final': getBrasiliaTime(record.endTime),
                'KM Inicial': record.startOdometer,
                'KM Final': record.endOdometer,
                'Distância (KM)': record.endOdometer ? record.endOdometer - record.startOdometer : 0,
                'Origem - Destino': record.originDestination,
                'Atividade Externa': record.externalActivityDetail,
                'Status': record.status === 'COMPLETED' ? 'Concluído' : 'Em Andamento',
            };
        } else { // ABASTECIMENTO
            return {
                'Código': record.id,
                'Tipo': 'Abastecimento',
                'Condutor': record.driverName,
                'Viatura': record.vehicle,
                'Data': getBrasiliaTime(record.timestamp),
                'Combustível': record.fuelType,
                'KM Antes': record.odometerBefore,
                'KM Depois': record.odometerAfter,
                'Valor (R$)': record.fuelAmountValue,
                'Litros': record.fuelAmountLiters,
            };
        }
    });

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Registros');
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
};