export type DebtPaymentAction = 'sync' | 'cancel'

export interface DebtPaymentActionState {
  paymentId: string
  action: DebtPaymentAction
}
