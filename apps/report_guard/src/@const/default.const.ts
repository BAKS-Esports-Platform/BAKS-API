import * as moment from 'moment';
const limit_send_max_tickets_one_suspect: number = 1;
const limit_send_max_tickets_all: number = 50;

const period_one_suspect = moment().subtract(2, 'days').toDate();
const period_send_all = moment().subtract(30, 'days').toDate();

const ticket_limits = {
  one_user: {
    tickets: limit_send_max_tickets_one_suspect,
    period: period_one_suspect,
  },
  all_users: {
    tickets: limit_send_max_tickets_all,
    period: period_send_all,
  },
};
export default ticket_limits;
