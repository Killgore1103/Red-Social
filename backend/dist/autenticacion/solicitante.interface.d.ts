export interface SolicitanteAutenticado {
    sub: string;
    email: string;
    rol: 'usuario' | 'administrador';
    iat?: number;
    exp?: number;
}
