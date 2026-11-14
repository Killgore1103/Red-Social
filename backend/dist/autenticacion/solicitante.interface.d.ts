export interface SolicitanteAutenticado {
    sub: string;
    email: string;
    perfil?: string;
    exp?: number;
}
