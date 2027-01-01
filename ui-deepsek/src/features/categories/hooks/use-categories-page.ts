import { useEffect, useState } from 'react'
import {
  createCategoryMock,
  deleteCategoryMock,
  getCategoriesPageMock,
  updateCategoryMock,
  type CategoriesPageData,
} from '@/features/categories/data/categories.source'
import type {
  CategoryInput,
  MutationResult,
} from '@/types/catalog.types'

interface CategoriesState {
  data: CategoriesPageData | null
  isLoading: boolean
  error: string | null
}

export function useCategoriesPage() {
  const [state, setState] = useState<CategoriesState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setState((current) => ({
      data: current.data,
      isLoading: true,
      error: null,
    }))

    getCategoriesPageMock()
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat data kategori',
        })
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const saveCategory = async (input: CategoryInput, categoryId?: string) => {
    const result = categoryId
      ? await updateCategoryMock(categoryId, input)
      : await createCategoryMock(input)
    if (result.ok) setReloadKey((key) => key + 1)
    return result
  }

  const deleteCategory = async (categoryId: string) => {
    const result = await deleteCategoryMock(categoryId)
    if (result.ok) setReloadKey((key) => key + 1)
    return result
  }

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    saveCategory: (
      input: CategoryInput,
      categoryId?: string,
    ): Promise<MutationResult> => saveCategory(input, categoryId),
    deleteCategory,
  }
}
