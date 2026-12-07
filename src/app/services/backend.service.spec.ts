import { TestBed } from '@angular/core/testing';

import { BackendService } from './backend.service';
import { TEST_IMPORTS, TEST_PROVIDERS } from '../testing/test-setup';

describe('BackendService', () => {
  let service: BackendService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: TEST_IMPORTS, providers: [...TEST_PROVIDERS] });
    service = TestBed.inject(BackendService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
