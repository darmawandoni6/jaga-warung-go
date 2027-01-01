import {
  createAdjustmentStock,
  getInventorySummary,
  listAdjustmentStocks,
  listInventoryProducts,
} from '@/lib/inventory-store'
import { listCatalogCategories, listCatalogProducts } from '@/lib/catalog-store'
import type {
  AdjustmentMutationResult,
  AdjustmentStockInput,
  AdjustmentStockListQuery,
  AdjustmentStockListResponse,
  InventoryProductListResponse,
  InventoryProductQuery,
  InventorySummary,
} from '@/types/inventory.types'
import type { CategoryRecord, ProductRecord } from '@/types/catalog.types'

export interface InventoryPageData {
  response: InventoryProductListResponse
  summary: InventorySummary
  categories: CategoryRecord[]
}

export interface InventoryAdjustmentsPageData {
  response: AdjustmentStockListResponse
  products: ProductRecord[]
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

// Future integration point: replace these mock functions with API data sources.
export async function getInventoryPageMock(
  query: InventoryProductQuery,
): Promise<InventoryPageData> {
  await delay(240)
  return {
    response: listInventoryProducts(query),
    summary: getInventorySummary(),
    categories: listCatalogCategories().list,
  }
}

export async function getInventoryAdjustmentsPageMock(
  query: AdjustmentStockListQuery,
): Promise<InventoryAdjustmentsPageData> {
  await delay(240)
  return {
    response: listAdjustmentStocks(query),
    products: listCatalogProducts({
      page: 1,
      per_page: 100,
      sort_by: 'name',
      sort_dir: 'asc',
    }).list,
  }
}

export async function createAdjustmentMock(
  input: AdjustmentStockInput,
): Promise<AdjustmentMutationResult> {
  await delay(360)
  return createAdjustmentStock(input)
}
