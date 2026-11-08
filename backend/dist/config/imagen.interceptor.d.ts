import { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
export declare class ImagenInterceptor implements NestInterceptor {
    intercept(contexto: ExecutionContext, siguiente: CallHandler): Promise<import("rxjs").Observable<any>>;
}
