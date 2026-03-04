import { SelectQueryBuilder } from 'typeorm';

// Function to handle the `ticket` JSONB field
export function applyTicketFilter(
  query: SelectQueryBuilder<any>,
  ticketValues: any,
  alias = 'report',
): void {
  ticketValues.forEach((ticketItem: any, ticketIndex: number) => {
    const ticketEntries = Object.entries(ticketItem);

    ticketEntries.forEach(([ticketKey, ticketValue], entryIndex: number) => {
      if (Array.isArray(ticketValue)) {
        // Combine all OR conditions for this array of values
        const orConditions = ticketValue
          .map((val: any, arrayIndex: number) => {
            return `${alias}.ticket @> :ticket_${ticketKey}_${ticketIndex}_${arrayIndex}`;
          })
          .join(' OR ');

        // Apply OR conditions for this ticket field
        query.andWhere(
          `(${orConditions})`,
          ticketValue.reduce((params, val, arrayIndex) => {
            params[`ticket_${ticketKey}_${ticketIndex}_${arrayIndex}`] =
              JSON.stringify({ [ticketKey]: val });
            return params;
          }, {}),
        );
      } else {
        // Handle single value for ticket
        query.andWhere(
          `${alias}.ticket @> :ticket_${ticketKey}_${ticketIndex}`,
          {
            [`ticket_${ticketKey}_${ticketIndex}`]: JSON.stringify({
              [ticketKey]: ticketValue,
            }),
          },
        );
      }
    });
  });
}
