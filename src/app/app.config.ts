import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

import { provideToastr } from 'ngx-toastr';

import { routes } from './app.routes';
import { authInterceptor } from './_interceptors/auth/auth.interceptor';


export const appConfig: ApplicationConfig =
{
   providers: [
                 provideBrowserGlobalErrorListeners(),
                 provideRouter(routes),
                 provideHttpClient(withFetch(),
                                   withInterceptors([authInterceptor])),
                 provideZoneChangeDetection(),
                 provideToastr({ progressBar: true, newestOnTop: true })
              ]
};
