import { getRepositoryToken } from '@nestjs/typeorm';
import { createMockRepository } from './repository.mock';

export const getMockRepositoryProvider = (entity: any) => ({
  provide: getRepositoryToken(entity),
  useValue: createMockRepository(),
});
