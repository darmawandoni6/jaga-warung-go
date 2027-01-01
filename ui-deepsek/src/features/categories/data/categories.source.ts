import {
  createCatalogCategory,
  deleteCatalogCategory,
  listCatalogCategoriesWithCount,
  updateCatalogCategory,
} from '@/lib/catalog-store'
import type {
  CategoryInput,
  CategoryWithCount,
  MutationResult,
} from '@/types/catalog.types'

export interface CategoriesPageData {
  categories: CategoryWithCount[]
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

// Future integration point: replace these mock functions with API data sources.
export async function getCategoriesPageMock(): Promise<CategoriesPageData> {
  await delay(240)
  return { categories: listCatalogCategoriesWithCount() }
}

export async function createCategoryMock(
  input: CategoryInput,
): Promise<MutationResult> {
  await delay(360)
  return createCatalogCategory(input)
}

export async function updateCategoryMock(
  id: string,
  input: CategoryInput,
): Promise<MutationResult> {
  await delay(360)
  return updateCatalogCategory(id, input)
}

export async function deleteCategoryMock(id: string): Promise<MutationResult> {
  await delay(320)
  return deleteCatalogCategory(id)
}
