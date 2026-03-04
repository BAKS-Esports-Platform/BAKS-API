import { ClassConstructor } from 'class-transformer';

export const WS_DTO_METADATA_KEY = 'ws_dto';
export const WsDto = (dtoClass: ClassConstructor<unknown>) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata(WS_DTO_METADATA_KEY, dtoClass, target, propertyKey);
  };
};
