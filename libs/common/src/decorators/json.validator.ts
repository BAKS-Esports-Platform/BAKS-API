import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
  isEnum,
  isNumber,
} from 'class-validator';

export interface ValidateJsonValues {
  key: string;
  type: 'enum' | 'number';
  enum?: (string | number)[] | object;
}

class JsonValidator {
  private parseAndFilterJson(value: any, allowedKeys?: string[]): any {
    const json = JSON.parse(value.trim());
    if (allowedKeys?.length) {
      Object.keys(json).forEach((key) => {
        if (!allowedKeys.includes(key)) {
          delete json[key];
        }
      });
    }
    return json;
  }

  private validateRules(json: any, rules?: ValidateJsonValues[]): boolean {
    if (!rules?.length) return true;
    return rules.every((rule) => {
      if (!json[rule.key]) return true;
      return this.validateManually(rule.type, json[rule.key], rule.enum);
    });
  }

  private validateManually(
    type: 'enum' | 'number',
    value: any,
    enumObject?: (string | number)[] | object,
  ): boolean {
    switch (type) {
      case 'enum':
        return !!enumObject && isEnum(value, enumObject);
      case 'number':
        return isNumber(value);
      default:
        return true;
    }
  }

  public validate(value: any, args: ValidationArguments): boolean {
    try {
      console.log(args.constraints);
      const json = this.parseAndFilterJson(
        value,
        args.constraints[0] as string[] | undefined,
      );
      if (args.object[args.property] !== undefined) {
        args.object[args.property] = json;
      }
      return this.validateRules(
        json,
        args.constraints[1] as ValidateJsonValues[] | undefined,
      );
    } catch (e) {
      return false;
    }
  }
}

export function Json(
  values?: string[],
  validation?: ValidateJsonValues[],
  validationOptions?: ValidationOptions,
) {
  const validatorInstance = new JsonValidator();
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'Json',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [values, validation],
      validator: {
        validate(value: any, args: ValidationArguments): boolean {
          return validatorInstance.validate(value, args);
        },
        defaultMessage(): string {
          return `$property must be a valid JSON string with allowed keys and validated values`;
        },
      },
    });
  };
}
