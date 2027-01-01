import {
  cancelPayment,
  completePayment,
  createOrder,
  createPayment,
  getOrder,
  getOrderPayments,
  listOrders,
  syncPayment,
  updateOrder,
} from '@/lib/order-store'
import { listCatalogCategories, listCatalogProducts } from '@/lib/catalog-store'
import type { CategoryRecord, ProductRecord } from '@/types/catalog.types'
import type {
  OrderInput,
  OrderListQuery,
  OrderListResponse,
  OrderMutationResult,
  OrderRecord,
  PaymentInput,
  PaymentListResponse,
  PaymentMutationResult,
} from '@/types/order.types'

export interface PosPageData {
  products: ProductRecord[]
  categories: CategoryRecord[]
  editingOrder: OrderRecord | null
}

export interface OrderDetailPageData {
  order: OrderRecord | null
  payments: PaymentListResponse
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

// Future integration point: replace these mock functions with API data sources.
export async function getPosPageMock(
  editOrderId?: string,
): Promise<PosPageData> {
  await delay(240)
  return {
    products: listCatalogProducts({
      page: 1,
      per_page: 100,
      sort_by: 'name',
      sort_dir: 'asc',
    }).list,
    categories: listCatalogCategories().list,
    editingOrder: editOrderId ? getOrder(editOrderId) : null,
  }
}

export async function getOrdersPageMock(
  query: OrderListQuery,
): Promise<OrderListResponse> {
  await delay(240)
  return listOrders(query)
}

export async function getOrderDetailMock(
  orderId: string,
): Promise<OrderDetailPageData> {
  await delay(220)
  const order = getOrder(orderId)
  return {
    order,
    payments: order ? getOrderPayments(order.id) : { list: [], total: 0 },
  }
}

export async function createOrderMock(
  input: OrderInput,
): Promise<OrderMutationResult> {
  await delay(360)
  return createOrder(input)
}

export async function updateOrderMock(
  orderId: string,
  input: OrderInput,
): Promise<OrderMutationResult> {
  await delay(360)
  return updateOrder(orderId, input)
}

export async function createPaymentMock(
  orderId: string,
  input: PaymentInput,
): Promise<PaymentMutationResult> {
  await delay(380)
  return createPayment(orderId, input)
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
