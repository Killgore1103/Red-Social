import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { API_BASE_URL } from './config/api';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([
      (solicitud, siguiente) => siguiente(
        solicitud.url.startsWith(`${API_BASE_URL}/`)
          ? solicitud.clone({ withCredentials: true })
          : solicitud
      )
    ]))
  ]
};
