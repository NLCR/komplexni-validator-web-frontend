import { TestBed } from '@angular/core/testing';

import { UserService } from './user.service';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../testing/test-setup';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS] });
    service = TestBed.inject(UserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
