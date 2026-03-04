import { Test, TestingModule } from '@nestjs/testing';
import { AcessPermissionService } from './access_permission.service';

describe('AcessPermissionService', () => {
  let service: AcessPermissionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AcessPermissionService],
    }).compile();

    service = module.get<AcessPermissionService>(AcessPermissionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
