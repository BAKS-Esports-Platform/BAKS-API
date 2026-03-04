import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
  validate,
} from 'class-validator';

export function IsJsonObjectString(
  classType: any,
  validationOptions?: ValidationOptions,
) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: 'IsJsonObjectString',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        async validate(value: any, args: ValidationArguments) {
          if (typeof value !== 'string') {
            return false;
          }

          const trimmedValue = value.trim();
          try {
            // Attempt to parse the trimmed value as a JSON object
            const parsedObject = JSON.parse(trimmedValue);

            // Validate the parsed object against the provided class
            const validatedObject = new classType();
            Object.assign(validatedObject, parsedObject);
            const validationErrors = await validate(validatedObject);

            // If there are no validation errors, return true
            return validationErrors.length === 0;
          } catch (error) {
            // If parsing fails, return false
            return false;
          }
        },
        defaultMessage(validationArguments?: ValidationArguments): string {
          return `${validationArguments?.property} must be a valid JSON object string and conform to ${classType.name} structure`;
        },
      },
    });
  };
}
