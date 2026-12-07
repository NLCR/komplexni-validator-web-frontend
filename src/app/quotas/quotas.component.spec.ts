import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotasComponent } from './quotas.component';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../testing/test-setup';

describe('QuotasComponent', () => {
  let component: QuotasComponent;
  let fixture: ComponentFixture<QuotasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QuotasComponent ],
      imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuotasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
