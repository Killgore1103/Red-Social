import { Routes } from '@angular/router';
import { IniciarSesionComponent } from './inicio-sesion/iniciar-sesion.component';
import { PerfilComponent } from './perfil/perfil.component';
import { PublicacionesComponent } from './publicaciones/publicaciones.component';
import { RegistroComponent } from './registro/registro.component';
import { CargandoComponent } from './cargando/cargando.component';
import { PublicacionDetalleComponent } from './publicacion-detalle/publicacion-detalle.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { administradorGuard } from './autenticacion/administrador.guard';
import { EstadisticasComponent } from './estadisticas/estadisticas.component';

export const routes: Routes = [
  { path: '', redirectTo: '/cargando', pathMatch: 'full' },
  { path: 'cargando', component: CargandoComponent },
  { path: 'iniciar-sesion', component: IniciarSesionComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'publicaciones', component: PublicacionesComponent },
  { path: 'publicaciones/:id', component: PublicacionDetalleComponent },
  { path: 'mi-perfil', component: PerfilComponent },
  { path: 'dashboard/usuarios', component: UsuariosComponent, canActivate: [administradorGuard] },
  { path: 'dashboard/estadisticas', component: EstadisticasComponent, canActivate: [administradorGuard] },
  { path: '**', redirectTo: '/iniciar-sesion' }
];
