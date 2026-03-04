import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

interface IsJsonArrayStringOptions extends ValidationOptions {
  enum?: object;
  regex?: RegExp;
}

export function IsJsonArrayString(
  validationOptions?: IsJsonArrayStringOptions,
) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: 'IsJsonArrayString',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [validationOptions],
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (typeof value !== 'string') {
            return false;
          }

          const trimmedValue = value.trim();
          try {
            const parsedArray = JSON.parse(trimmedValue);
            if (!Array.isArray(parsedArray)) {
              return false;
            }

            if (validationOptions?.enum) {
              const enumValues = Object.values(validationOptions.enum);
              for (const item of parsedArray) {
                if (!enumValues.includes(item)) {
                  return false;
                }
              }
            }

            if (validationOptions?.regex) {
              for (const item of parsedArray) {
                const checkItem = item.toString();
                if (!validationOptions.regex.test(checkItem)) {
                  return false;
                }
              }
            }

            return true;
          } catch (error) {
            return false;
          }
        },
        defaultMessage(validationArguments?: ValidationArguments): string {
          const options = validationArguments
            ?.constraints?.[0] as IsJsonArrayStringOptions;
          const enumMessage = options?.enum
            ? ` and contain only valid enum values`
            : '';
          const regexMessage = options?.regex
            ? ` and match the pattern ${options.regex}`
            : '';

          return `${validationArguments?.property} must be a string in the format ["VALUE1","VALUE2",...]${enumMessage}${regexMessage}`;
        },
      },
    });
  };
}
