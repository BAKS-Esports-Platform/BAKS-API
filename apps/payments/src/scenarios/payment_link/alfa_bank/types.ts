export type AlfaRegistType = {
  orderId: string;
  formUrl: string;
};

export type AlfaStatusType = {
  expiration: string;
  cardholderName: string;
  depositAmount: number;
  currency: string;
  approvalCode: string;
  authCode: number;
  ErrorCode: string;
  ErrorMessage: string;
  OrderStatus: number;
  OrderNumber: string;
  Pan: string;
  Amount: number;
  Ip: string;
};

export type RegisterAlfaLink = {
  userName: string;
  password: string;
  orderNumber: string;
  amount: number;
  returnUrl: string;
};
