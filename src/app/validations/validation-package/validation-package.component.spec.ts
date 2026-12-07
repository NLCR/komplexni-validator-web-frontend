import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidationPackageComponent } from './validation-package.component';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../testing/test-setup';

describe('ValidationComponent', () => {
  let component: ValidationPackageComponent;
  let fixture: ComponentFixture<ValidationPackageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ValidationPackageComponent ],
      imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ValidationPackageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
