import { computed, effect, Injectable, signal, WritableSignal } from '@angular/core';

import { jwtDecode } from 'jwt-decode';

import { AuthState } from './auth-state.type';


@Injectable({
               providedIn: 'root'
            })
export class AuthService
{
   // MAIN STATE: A reactive Signal holding the entire authentication context, encapsulated to prevent external components from calling .set()
   // It initializes directly from localStorage to survive browser reloads.
   private authState: WritableSignal<AuthState> = signal<AuthState>({
                                                                       user: this.getUser(),
                                                                       token: this.getToken(),
                                                                       isAuthenticated: this.isUserAuthenticated()
                                                                    });

   // DERIVED READ-ONLY STATE: These 'computed' signals automatically update whenever 'authState' changes.
   // Components' templates bind to these to read data safely.
   // They use memoization (caching): if the main object updates but the primitive remains identical, they block unnecessary DOM re-renders.
   user = computed(() => this.authState().user);
   token = computed(() => this.authState().token);
   isAuthenticated = computed(() => this.authState().isAuthenticated);


   constructor()
   {
      // REACTIVE SIDE-EFFECT: Automatically runs whenever 'authState' values change.
      // It acts as a centralized mirror, syncing the app's memory with the browser storage
      // without needing manual localStorage calls inside login/logout methods.
      effect(() =>
             {
                const user = this.authState().user;
                const token = this.authState().token;

                if (token !== null)
                   localStorage.setItem("token", token);
                else
                   localStorage.removeItem("token");

                if (user !== null)
                   localStorage.setItem("user", user);
                else
                   localStorage.removeItem("user");
             });
   }


   getToken()
   {
      return localStorage.getItem("token");
   }


   getUser()
   {
      return localStorage.getItem("user");
   }


   verifyToken(token: string | null): boolean
   {
      if (token !== null)
      {
         try
         {
            const decodedToken = jwtDecode(token);
            const expiration = decodedToken.exp;

            if (expiration === undefined || expiration * 1000 <= Date.now())
               return false;
            else
               return true;
         }
         catch (error)
         {
            return false;
         }
      }

      return false;
   }


   isUserAuthenticated(): boolean
   {
      return this.verifyToken(this.getToken());
   }


   updateToken(token: string)
   {
      const decodedToken: any = jwtDecode(token);
      const user = decodedToken.username;

      this.authState.set({
                            user: user,
                            token: token,
                            isAuthenticated: this.verifyToken(token)
                         });
   }


   logout()
   {
      this.authState.set({
                           user: null,
                           token: null,
                           isAuthenticated: false
                         });
    }
}
