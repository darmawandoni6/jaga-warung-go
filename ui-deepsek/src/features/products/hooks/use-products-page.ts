import { useEffect, useState } from 'react'
import {
  createProductMock,
  deactivateProductMock,
  deleteProductMock,
  getProductsPageMock,
  updateProductMock,
  type ProductsPageData,
} from '@/features/products/data/products.source'
import type {
  MutationResult,
  ProductInput,
  ProductListQuery,
} from '@/types/catalog.types'

interface ProductsState {
  data: ProductsPageData | null
  isLoading: boolean
  error: string | null
}

export function useProductsPage(query: ProductListQuery) {
  const [state, setState] = useState<ProductsState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)

  const {
    search,
    category_id,
    aktif,
    low_stock,
    sort_by,
    sort_dir,
    page,
    per_page,
  } = query

  useEffect(() => {
    let active = true
    setState((current) => ({
      data: current.data,
      isLoading: true,
      error: null,
    }))

    getProductsPageMock({
      search,
      category_id,
      aktif,
      low_stock,
      sort_by,
      sort_dir,
      page,
      per_page,
    })
      .then((data) => {
        if (!active) return
        setState({ data, isLoading: false, error: null })
      })
      .catch(() => {
        if (!active) return
        setState({
          data: null,
          isLoading: false,
          error: 'Gagal memuat data produk',
        })
      })

    return () => {
      active = false
    }
  }, [
    search,
    category_id,
    aktif,
    low_stock,
    sort_by,
    sort_dir,
    page,
    per_page,
    reloadKey,
  ])

  const saveProduct = async (input: ProductInput, productId?: string) => {
    const result = productId
      ? await updateProductMock(productId, input)
      : await createProductMock(input)
    if (result.ok) setReloadKey((key) => key + 1)
    return result
  }

  const deactivateProduct = async (productId: string) => {
    const result = await deactivateProductMock(productId)
    if (result.ok) setReloadKey((key) => key + 1)
    return result
  }

  const deleteProduct = async (productId: string) => {
    const result = await deleteProductMock(productId)
    if (result.ok) setReloadKey((key) => key + 1)
    return result
  }

  return {
    ...state,
    retry: () => setReloadKey((key) => key + 1),
    saveProduct: (input: ProductInput, productId?: string): Promise<MutationResult> =>
      saveProduct(input, productId),
    deactivateProduct,
    deleteProduct,
  }
}
