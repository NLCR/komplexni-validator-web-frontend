import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { ValidationsComponent } from './validations.component';
import { BackendService } from '../services/backend.service';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../testing/test-setup';

// Očekávané chování podle zadání (balík 2, C1): v přehledu sloupec Výsledek s verdiktem dokončených validací
// (validní / nevalidní), u ostatních stavů a bez protokolu pomlčka; souhrn se načítá jen pro zobrazené dokončené.
describe('ValidationsComponent', () => {
  let component: ValidationsComponent;
  let fixture: ComponentFixture<ValidationsComponent>;
  let summaryCalls: string[];

  const VALIDATIONS = [
    { id: 'v-invalid', state: 'FINISHED', packageName: 'a' },
    { id: 'v-valid', state: 'ARCHIVED', packageName: 'b' },
    { id: 'v-old', state: 'FINISHED', packageName: 'c' },
    { id: 'v-running', state: 'EXECUTING', packageName: 'd' },
    { id: 'v-error', state: 'ERROR', packageName: 'e' },
    // chyba s protokolem: balíček, u kterého validátor neurčil typ a verzi DMF
    { id: 'v-error-protocol', state: 'ERROR', packageName: 'f' },
  ];
  const SUMMARIES: { [id: string]: any } = {
    'v-invalid': { verdict: 'INVALID', problems: { total: 349, ERROR: 9, WARNING: 47, INFO: 293 } },
    'v-valid': { verdict: 'VALID', problems: { total: 3, ERROR: 0, WARNING: 0, INFO: 3 } },
    'v-error-protocol': { verdict: 'INVALID', problems: { total: 1, ERROR: 1, WARNING: 0, INFO: 0 } },
  };

  beforeEach(async () => {
    summaryCalls = [];
    const backend = {
      getValidations: () => of(VALIDATIONS),
      getValidationSummary: (id: string) => {
        summaryCalls.push(id);
        return SUMMARIES[id] ? of(SUMMARIES[id]) : throwError(() => ({ status: 404 }));
      },
    };
    await TestBed.configureTestingModule({
      declarations: [ValidationsComponent],
      imports: TEST_IMPORTS,
      providers: [...TEST_PROVIDERS, { provide: BackendService, useValue: backend }],
    }).compileComponents();
  });

  function verdictCells(): string[] {
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tr.mat-mdc-row');
    return Array.from(rows).map(r => (r.querySelector('td.mat-column-verdict') as HTMLElement).innerText.trim());
  }

  it('sloupec Výsledek: verdikt u dokončených a chybových s protokolem, jinak pomlčka; souhrn jen pro dokončené a chybové', fakeAsync(() => {
    fixture = TestBed.createComponent(ValidationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(verdictCells()).toEqual(['Nevalidní', 'Validní', '–', '–', '–', 'Nevalidní']);
    const invalid = (fixture.nativeElement as HTMLElement).querySelector('tr.mat-mdc-row td.mat-column-verdict span') as HTMLElement;
    expect(invalid.classList).toContain('app-verdict-invalid');
    expect(summaryCalls.sort()).toEqual(['v-error', 'v-error-protocol', 'v-invalid', 'v-old', 'v-valid']);
    discardPeriodicTasks();
  }));

  it('přechodná chyba načtení souhrnu (503) se při dalším obnovení zkusí znovu, 404 ne', fakeAsync(() => {
    let failOnce = true;
    const backend = TestBed.inject(BackendService) as any;
    backend.getValidationSummary = (id: string) => {
      summaryCalls.push(id);
      if (id === 'v-invalid' && failOnce) {
        failOnce = false;
        return throwError(() => ({ status: 503 }));
      }
      return SUMMARIES[id] ? of(SUMMARIES[id]) : throwError(() => ({ status: 404 }));
    };
    fixture = TestBed.createComponent(ValidationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(verdictCells()[0]).toBe('–');
    tick(ValidationsComponent.REFRESH_INTERVAL_MS);
    fixture.detectChanges();
    expect(verdictCells()[0]).toBe('Nevalidní');
    expect(summaryCalls.filter(id => id === 'v-invalid').length).toBe(2);
    expect(summaryCalls.filter(id => id === 'v-old').length).toBe(1);
    discardPeriodicTasks();
  }));

  it('automatické obnovení přehledu souhrny znovu nenačítá', fakeAsync(() => {
    fixture = TestBed.createComponent(ValidationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    tick(ValidationsComponent.REFRESH_INTERVAL_MS * 2);
    fixture.detectChanges();
    expect(summaryCalls.length).toBe(5);
    expect(verdictCells()[0]).toBe('Nevalidní');
    discardPeriodicTasks();
  }));
});
