import { instanceToPlain } from 'class-transformer';

export type DataRequestType<TData> = {
  status: boolean;
  data: TData;
  message?: string;
};

export class DataRequest<TData> {
  constructor(_data: DataRequestType<TData>) {
    return {
      ..._data,
      data: instanceToPlain(_data.data),
    };
  }
}

export function DataMsRequest<TData>(_data: TData): Record<string, TData> {
  return instanceToPlain<TData>(_data);
}
