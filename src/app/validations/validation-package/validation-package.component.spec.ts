import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, Observable, Subject, of, throwError } from 'rxjs';

import { ValidationPackageComponent } from './validation-package.component';
import { BackendService } from 'src/app/services/backend.service';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../testing/test-setup';

// Očekávané chování podle zadání (balík 2, úkol 6 a N1): při změně :id se data předchozí validace neukazují,
// 403 = nemáte přístup (vidí ji jen vlastník a správce), 401 = přihlášení vypršelo, 404 = neexistuje.
describe('ValidationPackageComponent', () => {
  let component: ValidationPackageComponent;
  let fixture: ComponentFixture<ValidationPackageComponent>;
  let params: BehaviorSubject<any>;
  // odpověď backendu pro GET validace podle id; logy: HEAD vrací 200 jen u validace A
  let validations: { [id: string]: () => Observable<any> };

  const A = { id: 'aaaa', ownerId: 'u@x', state: 'FINISHED', packageName: 'balik-a', priority: 2 };
  const httpError = (status: number) => () => throwError(() => ({ status }));

  beforeEach(async () => {
    params = new BehaviorSubject<any>({ id: 'aaaa' });
    validations = { aaaa: () => of(A) };
    const logCheck = (id: string) => id === 'aaaa' ? of({}) : throwError(() => ({ status: 404 }));
    const backend = {
      getValidation: (id: string) => (validations[id] || httpError(404))(),
      checkExtractionLogExists: logCheck,
      checkClamavLogExists: logCheck,
      checkExecutionLogExists: logCheck,
      checkValidationLogTxtExists: logCheck,
      checkValidationLogXmlExists: logCheck,
    };
    await TestBed.configureTestingModule({
      declarations: [ValidationPackageComponent],
      imports: TEST_IMPORTS,
      providers: [...TEST_PROVIDERS,
        { provide: BackendService, useValue: backend },
        { provide: ActivatedRoute, useValue: { params } }],
    }).compileComponents();
    fixture = TestBed.createComponent(ValidationPackageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const pageText = () => (fixture.nativeElement as HTMLElement).innerText.replace(/\s+/g, ' ');

  it('ukáže načtenou validaci a nabídne logy', () => {
    expect(component.validation).toEqual(A as any);
    expect(pageText()).toContain('balik-a');
    expect(component.executionLogAvailable()).toBeTrue();
  });

  it('změna :id na neexistující validaci: data předchozí zmizí, ukáže se jen chyba', () => {
    params.next({ id: 'bbbb' });
    fixture.detectChanges();
    expect(component.validation).toBeUndefined();
    expect(component.loadError).toBe('not-found');
    expect(component.extractionLogExists).toBeFalse();
    expect(component.executionLogExists).toBeFalse();
    expect(component.validationLogXmlExists).toBeFalse();
    expect(pageText()).not.toContain('balik-a');
    expect(pageText()).toContain('Validace s id bbbb neexistuje.');
  });

  it('změna :id na validaci, která se ještě načítá: data předchozí se neukazují', () => {
    validations['cccc'] = () => new Observable(); // odpověď zatím nepřišla
    params.next({ id: 'cccc' });
    fixture.detectChanges();
    expect(component.validation).toBeUndefined();
    expect(component.loadError).toBeUndefined();
    expect(pageText()).not.toContain('balik-a');
  });

  it('pozdní odpověď pro validaci, ze které se už přešlo jinam, se zahodí', () => {
    const late = new Subject<any>();
    validations['gggg'] = () => late;
    params.next({ id: 'gggg' });
    validations['hhhh'] = httpError(404);
    params.next({ id: 'hhhh' });
    late.next({ id: 'gggg', state: 'FINISHED', packageName: 'balik-g' });
    fixture.detectChanges();
    expect(component.validation).toBeUndefined();
    expect(component.loadError).toBe('not-found');
    expect(pageText()).not.toContain('balik-g');
  });

  it('403: nemáte přístup, vidí ji jen vlastník a správce (bez zmínky o vypršelém přihlášení)', () => {
    validations['dddd'] = httpError(403);
    params.next({ id: 'dddd' });
    fixture.detectChanges();
    expect(component.loadError).toBe('no-access');
    expect(pageText()).toContain('K validaci s id dddd nemáte přístup. Vidí ji jen její vlastník a správce.');
    expect(pageText()).not.toContain('vypršelo');
  });

  it('401: přihlášení vypršelo', () => {
    validations['eeee'] = httpError(401);
    params.next({ id: 'eeee' });
    fixture.detectChanges();
    expect(component.loadError).toBe('session-expired');
    expect(pageText()).toContain('Přihlášení vypršelo. Přihlaste se prosím znovu.');
  });

  it('500: obecná chyba načtení', () => {
    validations['ffff'] = httpError(500);
    params.next({ id: 'ffff' });
    fixture.detectChanges();
    expect(component.loadError).toBe('other');
    expect(pageText()).toContain('Validaci s id ffff se nepodařilo načíst ze serveru.');
  });
});
