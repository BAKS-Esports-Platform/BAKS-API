import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

/**
 * Decorator factory that enforces a property to be a Record
 * whose values are restricted to a set of JavaScript 'typeof' categories.
 *
 * Example of allowed types: ['string', 'number', 'boolean', 'object', 'undefined', 'function']
 */
export function IsRecordOfTypes(
  allowedTypes: Array<
    'string' | 'number' | 'boolean' | 'object' | 'undefined' | 'function'
  >,
  validationOptions?: ValidationOptions,
) {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'IsRecordOfTypes',
      target: target.constructor,
      propertyName,
      constraints: [allowedTypes],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          // 1) If the property is null or undefined, we'll treat it as valid
          //    (this typically goes hand-in-hand with using @IsOptional).
          if (value == null) {
            return true;
          }

          // 2) Ensure value is an object but not an array
          if (typeof value !== 'object' || Array.isArray(value)) {
            return false;
          }

          // 3) Check each key to ensure the value's type is one of the allowedTypes
          const [types] = args.constraints; // e.g., ['string', 'number']
          for (const key of Object.keys(value)) {
            const item = value[key];
            if (!types.includes(typeof item)) {
              return false;
            }
          }

          return true;
        },

        defaultMessage(args: ValidationArguments) {
          const [types] = args.constraints;
          return `$property must be a record whose values are restricted to: ${types.join(', ')}`;
        },
      },
    });
  };
}
