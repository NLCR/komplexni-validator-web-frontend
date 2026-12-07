import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserComponent } from './user.component';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../testing/test-setup';
import { UserService } from '../services/user.service';

// /user je za AuthGuardem: komponenta se zobrazí jen přihlášenému uživateli, proto přihlášený stub
const userServiceStub = {
  getSocialUser: () => ({ name: 'Test', email: 't@example.invalid', photoUrl: '' }),
  getBackendUser: () => ({ admin: false, verified: true }),
  isAdmin: () => false, isVerified: () => true, isLoggedIn: () => true, clear: () => { },
};

describe('UserComponent', () => {
  let component: UserComponent;
  let fixture: ComponentFixture<UserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserComponent ],
      imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS, { provide: UserService, useValue: userServiceStub }]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
