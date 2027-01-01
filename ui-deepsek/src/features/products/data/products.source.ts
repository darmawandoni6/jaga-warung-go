import {
  createCatalogProduct,
  deactivateCatalogProduct,
  deleteCatalogProductPermanent,
  getCatalogSummary,
  listCatalogCategories,
  listCatalogProducts,
  updateCatalogProduct,
} from '@/lib/catalog-store'
import type {
  CategoryRecord,
  MutationResult,
  ProductInput,
  ProductListQuery,
  ProductListResponse,
  ProductSummary,
} from '@/types/catalog.types'

export interface ProductsPageData {
  response: ProductListResponse
  summary: ProductSummary
  categories: CategoryRecord[]
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

// Future integration point: replace these mock functions with API data sources.
export async function getProductsPageMock(
  query: ProductListQuery,
): Promise<ProductsPageData> {
  await delay(260)
  return {
    response: listCatalogProducts(query),
    summary: getCatalogSummary(),
    categories: listCatalogCategories().list,
  }
}

export async function createProductMock(
  input: ProductInput,
): Promise<MutationResult> {
  await delay(380)
  return createCatalogProduct(input)
}

export async function updateProductMock(
  id: string,
  input: ProductInput,
): Promise<MutationResult> {
  await delay(380)
  return updateCatalogProduct(id, input)
}

export async function deactivateProductMock(id: string): Promise<MutationResult> {
  await delay(320)
  return deactivateCatalogProduct(id)
}

export async function deleteProductMock(id: string): Promise<MutationResult> {
  await delay(320)
  return deleteCatalogProductPermanent(id)
}
