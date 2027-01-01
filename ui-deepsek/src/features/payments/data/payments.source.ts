import {
  cancelPayment,
  completePayment,
  getOrder,
  getPayment,
  listPayments,
  syncPayment,
} from '@/lib/order-store'
import type {
  OrderRecord,
  PaymentListQuery,
  PaymentMutationResult,
  PaymentPagedListResponse,
  PaymentRecord,
} from '@/types/order.types'

export interface PaymentDetailPageData {
  payment: PaymentRecord | null
  order: OrderRecord | null
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

// Future integration point: replace these mock functions with API data sources.
export async function getPaymentsPageMock(
  query: PaymentListQuery,
): Promise<PaymentPagedListResponse> {
  await delay(240)
  return listPayments(query)
}

export async function getPaymentDetailMock(
  paymentId: string,
): Promise<PaymentDetailPageData> {
  await delay(220)
  const payment = getPayment(paymentId)
  return {
    payment,
    order: payment ? getOrder(payment.order_id) : null,
  }
}

export async function completePaymentMock(
  paymentId: string,
): Promise<PaymentMutationResult> {
  await delay(320)
  return completePayment(paymentId)
}

export async function syncPaymentMock(
  paymentId: string,
): Promise<PaymentMutationResult> {
  await delay(360)
  return syncPayment(paymentId)
}

export async function cancelPaymentMock(
  paymentId: string,
): Promise<PaymentMutationResult> {
  await delay(320)
  return cancelPayment(paymentId)
}
