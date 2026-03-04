import { Test, TestingModule } from '@nestjs/testing';
import { AcessPermissionController } from './access_permission.controller';
import { AcessPermissionService } from './access_permission.service';

describe('AcessPermissionController', () => {
  let controller: AcessPermissionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AcessPermissionController],
      providers: [AcessPermissionService],
    }).compile();

    controller = module.get<AcessPermissionController>(
      AcessPermissionController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
