import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { API_BASE_URL } from '../config/api';
import { RegistroComponent } from '../registro/registro.component';
import { NombreCompletoPipe } from '../pipes/nombre-completo.pipe';
import { RolUsuarioPipe } from '../pipes/rol-usuario.pipe';
import { ImagenAlternativaDirective } from '../directivas/imagen-alternativa.directive';

interface UsuarioListado {
  id: string;
  nombre: string;
  apellido: string;
  nombreUsuario: string;
  email: string;
  perfil: string;
  habilitado?: boolean;
  imagenPerfil?: string | null;
}

@Component({
  selector: 'app-usuarios', standalone: true, imports: [CommonModule, RegistroComponent, NombreCompletoPipe, RolUsuarioPipe, ImagenAlternativaDirective],
  templateUrl: './usuarios.component.html', styleUrl: './usuarios.component.scss',
})
export class UsuariosComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);
  usuarios: UsuarioListado[] = [];
  cargando = false;
  error = '';
  creando = false;
  mensaje = '';
  usuarioSeleccionado: UsuarioListado | null = null;
  cambiandoEstado = false;
  errorEstado = '';

  confirmarEstado(): void {
    if (!this.usuarioSeleccionado || this.cambiandoEstado) return;
    const usuario = this.usuarioSeleccionado;
    this.cambiandoEstado = true;
    this.errorEstado = '';
    const peticion = usuario.habilitado === false
      ? this.http.post(`${API_BASE_URL}/usuarios/${usuario.id}/habilitar`, {})
      : this.http.delete(`${API_BASE_URL}/usuarios/${usuario.id}`);
    peticion.subscribe({
      next: () => {
        this.cambiandoEstado = false;
        this.usuarioSeleccionado = null;
        this.mensaje = usuario.habilitado === false ? 'Usuario habilitado.' : 'Usuario deshabilitado.';
        this.cargar();
        this.cdr.markForCheck();
      },
      error: error => {
        this.cambiandoEstado = false;
        this.errorEstado = error.error?.message || 'No se pudo cambiar el estado. Intentá nuevamente.';
        this.cdr.markForCheck();
      },
    });
  }

  usuarioCreado(): void {
    this.creando = false;
    this.mensaje = 'Usuario creado correctamente.';
    this.cargar();
  }

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    if (this.cargando) return;
    this.cargando = true;
    this.error = '';
    this.http.get<UsuarioListado[]>(`${API_BASE_URL}/usuarios`).subscribe({
      next: usuarios => {
        this.usuarios = usuarios;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.cargando = false;
        this.error = error.status === 403 ? 'Solo los administradores pueden consultar los usuarios.' : 'No se pudo cargar el listado. Intentá nuevamente.';
        this.cdr.markForCheck();
      },
    });
  }

  imagen(url?: string | null): string {
    if (!url) return '/fantasma.ico';
    return url.startsWith('/uploads/') ? `${API_BASE_URL}${url}` : url;
  }
}
