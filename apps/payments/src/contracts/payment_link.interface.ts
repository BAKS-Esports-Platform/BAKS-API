export interface PaymentLinkInterface<TDataLink, TDataStatus> {
  get_payment_link(data: any): Promise<TDataLink>;
  check_payment_status(data: any): Promise<TDataStatus>;
}
