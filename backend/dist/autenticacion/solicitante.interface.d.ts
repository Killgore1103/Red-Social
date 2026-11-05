export interface SolicitanteAutenticado {
    sub: string;
    email: string;
    iat?: number;
    exp?: number;
}
