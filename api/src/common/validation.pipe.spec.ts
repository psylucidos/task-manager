import { ValidationPipe } from './validation.pipe';
import { ArgumentMetadata, BadRequestException } from '@nestjs/common';

describe('ValidationPipe', () => {
  let pipe: ValidationPipe;

  beforeEach(() => {
    pipe = new ValidationPipe();
  });

  it('should be defined', () => {
    expect(pipe).toBeDefined();
  });

  it('should return value if valid', () => {
    const value = { test: 'value' };
    const metadata: ArgumentMetadata = { type: 'body', metatype: null, data: '' };
    expect(pipe.transform(value, metadata)).toEqual(value);
  });

  it('should throw an error if invalid', () => {
    const metadata: ArgumentMetadata = { type: 'body', metatype: null, data: '' };
    expect(() => pipe.transform(null, metadata)).toThrow(BadRequestException);
  });
});