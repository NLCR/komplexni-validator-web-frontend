import { Injectable } from '@angular/core';
import { HttpEvent, HttpRequest, HttpInterceptor, HttpHandler } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UserService } from './user.service';
import { Router } from '@angular/router';

// Hlášky při odmítnutí požadavku backendem. Backend vrací 401, když přihlášení chybí, je neplatné nebo vypršelo,
// a 403, když je uživatel přihlášen, ale na akci nemá oprávnění (cizí validace, akce jen pro správce).
export const SESSION_EXPIRED_MESSAGE = 'Přihlášení vypršelo. Přihlaste se prosím znovu.';
export const FORBIDDEN_ACTION_MESSAGE = 'K této akci nemáte oprávnění.';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    constructor(
        private userService: UserService,
        private router: Router,
        private snackBar: MatSnackBar,
    ) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const token = this.userService.getSocialUser()?.idToken;
        if (token) {
            request = request.clone({
                setHeaders: {
                    'Authorization': 'Bearer ' + token
                }
            });
        }
        return next.handle(request).pipe(
            catchError(error => {
                if (error.status === 401) {
                    // odhlásit jen jednou: souběžné požadavky (detail + kontroly logů) vrátí 401 všechny,
                    // po prvním už uživatel přihlášený není
                    if (token && this.userService.getSocialUser()) {
                        this.userService.clear();
                        this.snackBar.open(SESSION_EXPIRED_MESSAGE, 'Zavřít', { duration: 10000 });
                        this.router.navigate(['/about']);
                    }
                } else if (error.status === 403) {
                    // přihlášení zůstává; GET a HEAD (detail validace, dostupnost logů) a POST nahrání
                    // (vyčerpaná kvóta) hlásí důvod samy, změny bez vlastní obsluhy chyb dostanou obecnou hlášku
                    if (['PUT', 'DELETE', 'PATCH'].includes(request.method)) {
                        this.snackBar.open(FORBIDDEN_ACTION_MESSAGE, 'Zavřít', { duration: 10000 });
                    }
                }
                return throwError(() => error);
            })
        )
    }
}
