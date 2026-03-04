import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function IsPowerOf(
  validationValue: number,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isPowerOf',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (value === 0) {
            return validationValue === 0; // 0 is considered a power of itself
          }
          let result = 1;
          while (result < value) {
            result *= validationValue;
          }
          return result === value;
        },
        defaultMessage(validationArguments?: ValidationArguments): string {
          return `$property must be a power of ${validationValue}`;
        },
      },
    });
  };
}
