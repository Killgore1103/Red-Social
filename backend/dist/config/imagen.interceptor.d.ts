import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import { ImagenesService } from '../imagenes/imagenes.module.js';
export declare class ImagenInterceptor implements NestInterceptor {
    private readonly imagenes;
    constructor(imagenes: ImagenesService);
    intercept(contexto: ExecutionContext, siguiente: CallHandler): Promise<import("rxjs").Observable<any>>;
}
