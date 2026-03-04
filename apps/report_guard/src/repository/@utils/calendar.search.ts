import * as moment from 'moment';

export function applyDateFilter(query: any, dateRange: DateRangeFilter) {
  const { dateField, dateFrom, dateTo } = dateRange;
  const _dateFrom = dateFrom ? moment(dateFrom).toDate() : null;
  const _dateTo = dateTo ? moment(dateTo).toDate() : null;
  if (_dateFrom && _dateTo) {
    query.andWhere(`${dateField} between :dateFrom and :dateTo`, {
      dateFrom: _dateFrom,
      dateTo: _dateTo,
    });
  } else if (_dateFrom) {
    query.andWhere(`${dateField} >= :dateFrom`, { dateFrom: _dateFrom });
  } else if (_dateTo) {
    query.andWhere(`${dateField} <= :dateTo`, { dateTo: _dateTo });
  }
}
