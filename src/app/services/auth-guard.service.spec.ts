import { TestBed } from '@angular/core/testing';

import { AuthGuardService } from './auth-guard.service';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../testing/test-setup';

describe('AuthGuardService', () => {
  let service: AuthGuardService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS] });
    service = TestBed.inject(AuthGuardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
