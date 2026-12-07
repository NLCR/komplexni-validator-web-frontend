import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidationsComponent } from './validations.component';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../testing/test-setup';

describe('ValidationsComponent', () => {
  let component: ValidationsComponent;
  let fixture: ComponentFixture<ValidationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ValidationsComponent ],
      imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ValidationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
