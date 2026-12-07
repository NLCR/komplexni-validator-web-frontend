import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidationXmlComponent } from './validation-xml.component';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../../testing/test-setup';

describe('ValidationXmlComponent', () => {
  let component: ValidationXmlComponent;
  let fixture: ComponentFixture<ValidationXmlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ValidationXmlComponent ],
      imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ValidationXmlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
