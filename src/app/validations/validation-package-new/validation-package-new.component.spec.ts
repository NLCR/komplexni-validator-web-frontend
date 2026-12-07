import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidationPackageNewComponent } from './validation-package-new.component';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../testing/test-setup';

describe('NewValidationComponent', () => {
  let component: ValidationPackageNewComponent;
  let fixture: ComponentFixture<ValidationPackageNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ValidationPackageNewComponent ],
      imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ValidationPackageNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
