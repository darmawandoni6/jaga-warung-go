import {
  cancelDebtPayment,
  createDebt,
  createDebtPayment,
  getDebt,
  getDebtSummary,
  listDebts,
  syncDebtPayment,
} from '@/lib/debt-store'
import type {
  DebtInput,
  DebtListQuery,
  DebtListResponse,
  DebtMutationResult,
  DebtPaymentInput,
  DebtPaymentMutationResult,
  DebtRecord,
  DebtSummary,
} from '@/types/debt.types'

export interface DebtsPageData {
  response: DebtListResponse
  summary: DebtSummary
}

export interface DebtDetailPageData {
  debt: DebtRecord | null
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

// Future integration point: replace these mock functions with API data sources.
export async function getDebtsPageMock(
  query: DebtListQuery,
): Promise<DebtsPageData> {
  await delay(240)
  return {
    response: listDebts(query),
    summary: getDebtSummary(),
  }
}

export async function getDebtDetailMock(
  debtId: string,
): Promise<DebtDetailPageData> {
  await delay(220)
  return { debt: getDebt(debtId) }
}

export async function createDebtMock(
  input: DebtInput,
): Promise<DebtMutationResult> {
  await delay(360)
  return createDebt(input)
}

export async function createDebtPaymentMock(
  debtId: string,
  input: DebtPaymentInput,
): Promise<DebtPaymentMutationResult> {
  await delay(340)
  return createDebtPayment(debtId, input)
}

export async function syncDebtPaymentMock(
  debtId: string,
  paymentId: string,
): Promise<DebtPaymentMutationResult> {
  await delay(360)
  return syncDebtPayment(debtId, paymentId)
}

export async function cancelDebtPaymentMock(
  debtId: string,
  paymentId: string,
): Promise<DebtPaymentMutationResult> {
  await delay(320)
  return cancelDebtPayment(debtId, paymentId)
}
