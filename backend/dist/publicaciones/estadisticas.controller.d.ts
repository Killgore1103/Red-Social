import { PeriodoEstadisticasDto } from './dto/periodo-estadisticas.dto.js';
import { EstadisticasService } from './estadisticas.service.js';
export declare class EstadisticasController {
    private readonly estadisticas;
    constructor(estadisticas: EstadisticasService);
    publicacionesPorUsuario(periodo: PeriodoEstadisticasDto): Promise<{
        usuarioId: any;
        nombreUsuario: any;
        cantidad: number;
    }[]>;
}
