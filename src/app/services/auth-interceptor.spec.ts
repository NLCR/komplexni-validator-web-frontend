import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthInterceptor } from './auth-interceptor';
import { UserService } from './user.service';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../testing/test-setup';

// Očekávané chování podle zadání (balík 2, N1): 401 = přihlášení chybí, je neplatné nebo vypršelo -> odhlásit,
// ukázat hlášku o vypršení a přejít na O aplikaci; 403 = přihlášen bez oprávnění -> přihlášení NEmazat.
describe('AuthInterceptor', () => {
  const EXPIRED = 'Přihlášení vypršelo. Přihlaste se prosím znovu.';
  const FORBIDDEN = 'K této akci nemáte oprávnění.';
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let userService: UserService;
  let snackBar: MatSnackBar;
  let router: Router;
  let loggedIn: boolean;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: [...TEST_PROVIDERS, { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    userService = TestBed.inject(UserService);
    snackBar = TestBed.inject(MatSnackBar);
    router = TestBed.inject(Router);
    // přihlášený uživatel bez localStorage: getSocialUser vrací token, dokud se nezavolá clear()
    loggedIn = true;
    spyOn(userService, 'getSocialUser').and.callFake(() => loggedIn ? { idToken: 'TOKEN' } : null);
    spyOn(userService, 'clear').and.callFake(() => { loggedIn = false; });
    spyOn(snackBar, 'open');
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
  });

  afterEach(() => httpMock.verify());

  function request(method: string, url: string, status: number) {
    let failedWith: number | undefined;
    http.request(method, url).subscribe({ error: e => failedWith = e.status });
    const req = httpMock.expectOne(url);
    expect(req.request.headers.get('Authorization')).toBe('Bearer TOKEN');
    req.flush({ errorMessage: 'x' }, { status, statusText: 'x' });
    return failedWith;
  }

  it('401: odhlásí, ukáže hlášku o vypršení a přejde na O aplikaci; chyba jde dál ke komponentě', () => {
    expect(request('GET', '/api/validations', 401)).toBe(401);
    expect(userService.clear).toHaveBeenCalledTimes(1);
    expect(snackBar.open).toHaveBeenCalledOnceWith(EXPIRED, 'Zavřít', jasmine.anything());
    expect(router.navigate).toHaveBeenCalledOnceWith(['/about']);
  });

  it('více souběžných 401: odhlásí a hlásí jen jednou', () => {
    let pending = ['/a', '/b', '/c'].map(url => { http.get(url).subscribe({ error: () => { } }); return url; });
    pending.forEach(url => httpMock.expectOne(url).flush(null, { status: 401, statusText: 'x' }));
    expect(userService.clear).toHaveBeenCalledTimes(1);
    expect(snackBar.open).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledTimes(1);
  });

  it('401 u nepřihlášeného (bez tokenu): nic nemaže ani nehlásí', () => {
    loggedIn = false;
    let failedWith: number | undefined;
    http.get('/api/quotas').subscribe({ error: e => failedWith = e.status });
    const req = httpMock.expectOne('/api/quotas');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush(null, { status: 401, statusText: 'x' });
    expect(failedWith).toBe(401);
    expect(userService.clear).not.toHaveBeenCalled();
    expect(snackBar.open).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('403 u GET (cizí validace): přihlášení zůstane, žádná hláška z interceptoru, chyba jde ke komponentě', () => {
    expect(request('GET', '/api/validations/cizi', 403)).toBe(403);
    expect(userService.clear).not.toHaveBeenCalled();
    expect(snackBar.open).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('403 u HEAD (dostupnost logu) a POST (kvóta při nahrání): přihlášení zůstane, bez hlášky z interceptoru', () => {
    expect(request('HEAD', '/api/results/x/execution-log', 403)).toBe(403);
    expect(request('POST', '/api/upload-package', 403)).toBe(403);
    expect(userService.clear).not.toHaveBeenCalled();
    expect(snackBar.open).not.toHaveBeenCalled();
  });

  it('403 u PUT (např. zrušení cizí validace): přihlášení zůstane, obecná hláška o oprávnění', () => {
    expect(request('PUT', '/api/validations/x/state', 403)).toBe(403);
    expect(userService.clear).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(snackBar.open).toHaveBeenCalledOnceWith(FORBIDDEN, 'Zavřít', jasmine.anything());
  });

  it('jiné chyby (404, 500): nic', () => {
    expect(request('GET', '/api/validations/neni', 404)).toBe(404);
    expect(request('PUT', '/api/quotas/x', 500)).toBe(500);
    expect(userService.clear).not.toHaveBeenCalled();
    expect(snackBar.open).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
