export interface Publicacion {
  id: string | number;
  titulo: string;
  autor: string;
  autorId: string;
  fecha: string;
  mensaje: string;
  imagen?: string;
  cantidadLikes: number;
  meGusta: boolean;
  guardandoLike?: boolean;
  errorLike?: string;
}
