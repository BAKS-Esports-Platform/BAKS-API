import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import * as moment from 'moment';

export function IsDateAfter(
  property?: string | undefined,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isDateAfter',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const comparedPropertyName =
            property || (args.constraints ? args.constraints[0] : undefined);
          const comparedDate = comparedPropertyName
            ? (args.object as any)[comparedPropertyName]
            : undefined;

          if (!value) {
            return true; // If value is not provided, validation passes
          }

          const dateToValidate = moment(value);
          const comparedDateMoment = moment(comparedDate || undefined);

          if (!comparedDate) {
            return dateToValidate.isAfter(moment()); // Сравниваем с текущей датой, если comparedDate не указано
          }

          return dateToValidate.isAfter(comparedDateMoment);
        },
        defaultMessage(validationArguments?: ValidationArguments): string {
          const comparedPropertyName =
            property ?? validationArguments?.constraints?.[0];
          return `${propertyName} must be a date after ${
            comparedPropertyName || 'current date'
          }`;
        },
      },
    });
  };
}
