import type { ValidatorFn } from '@angular/forms';

export function validarTexto(minimo: number, maximo?: number): ValidatorFn {
  return (control) => {
    const longitud = String(control.value ?? '').trim().length;
    if (!longitud) return { required: true };
    if (longitud < minimo) return { minlength: { requiredLength: minimo, actualLength: longitud } };
    if (maximo !== undefined && longitud > maximo) return { maxlength: { requiredLength: maximo, actualLength: longitud } };
    return null;
  };
}
