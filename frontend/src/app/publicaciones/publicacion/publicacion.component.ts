import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { Publicacion } from '../publicacion.interface';

@Component({
  selector: 'app-publicacion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './publicacion.component.html',
  styleUrl: './publicacion.component.scss'
})
export class PublicacionComponent {
  @Input({ required: true }) publicacion!: Publicacion;
  @Input({ required: true }) usuarioId!: string;
  @Input() esAdministrador = false;

  @Output() readonly alternarMeGusta = new EventEmitter<Publicacion>();
  @Output() readonly eliminar = new EventEmitter<string | number>();
}
