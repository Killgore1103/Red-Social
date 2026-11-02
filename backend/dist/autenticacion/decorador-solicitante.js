import { createParamDecorator } from '@nestjs/common';
export const Solicitante = createParamDecorator((_data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return request.usuario;
});
//# sourceMappingURL=decorador-solicitante.js.map