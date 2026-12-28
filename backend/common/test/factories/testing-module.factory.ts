import { Test } from '@nestjs/testing';

export const createTestingModule = async (options: {
  controllers?: any[];
  providers?: any[];
  imports?: any[];
  overrides?: any[];
}) => {
  const moduleRef = await Test.createTestingModule({
    controllers: options.controllers || [],
    providers: options.providers || [],
    imports: options.imports || [],
  }).compile();

  return moduleRef;
};
