import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeQuotaDialogComponent } from './change-quota-dialog.component';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../testing/test-setup';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

describe('ChangeQuotaDialogComponent', () => {
  let component: ChangeQuotaDialogComponent;
  let fixture: ComponentFixture<ChangeQuotaDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChangeQuotaDialogComponent ],
      imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS, { provide: MatDialogRef, useValue: { close: () => { } } }, { provide: MAT_DIALOG_DATA, useValue: { quotaId: 'maxUploadSizeMB', quotaValue: 100 } }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChangeQuotaDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
