import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeUserRoleDialogComponent } from './change-user-role-dialog.component';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../testing/test-setup';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

describe('ChangeUserRoleDialogComponent', () => {
  let component: ChangeUserRoleDialogComponent;
  let fixture: ComponentFixture<ChangeUserRoleDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChangeUserRoleDialogComponent ],
      imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS, { provide: MatDialogRef, useValue: { close: () => { } } }, { provide: MAT_DIALOG_DATA, useValue: { user: { id: 'u@example.invalid', name: 'U' }, role: 'admin' } }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChangeUserRoleDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
