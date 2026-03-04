import * as moment from 'moment';
import { SelectQueryBuilder } from 'typeorm';

export function applyDateConditions<TEntity>(
  query: SelectQueryBuilder<TEntity>,
  paginationParam: string,
  field: string,
): SelectQueryBuilder<TEntity> {
  const dateObj = JSON.parse(paginationParam);
  const _dateFrom = dateObj.dateFrom ? moment(dateObj.dateFrom) : moment(null);
  const _dateTo = dateObj.dateTo ? moment(dateObj.dateTo) : moment(null);

  switch (true) {
    case _dateFrom.isValid() && _dateTo.isValid():
      query.andWhere(`${field} BETWEEN :dateFrom AND :dateTo`, {
        dateFrom: _dateFrom.toDate(),
        dateTo: _dateTo.toDate(),
      });
      break;
    case _dateFrom.isValid() && !_dateTo.isValid():
      query.andWhere(`${field} >= :dateFrom`, {
        dateFrom: _dateFrom.toDate(),
      });
      break;
    case !_dateFrom.isValid() && _dateTo.isValid():
      query.andWhere(`${field} <= :dateTo`, {
        dateTo: _dateTo.toDate(),
      });
      break;
    default:
      return query;
  }
  return query;
}
