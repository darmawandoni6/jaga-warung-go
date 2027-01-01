import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const { buildMockDashboardSummary } = await server.ssrLoadModule(
    '/src/features/dashboard/data/dashboard.mock.ts',
  )
  const { mapDashboardResponse } = await server.ssrLoadModule(
    '/src/features/dashboard/data/dashboard.mapper.ts',
  )
  const { formatCurrency } = await server.ssrLoadModule('/src/lib/format.ts')
  const { getStockStatus } = await server.ssrLoadModule('/src/lib/stock.ts')
  const catalog = await server.ssrLoadModule('/src/lib/catalog-store.ts')
  const inventory = await server.ssrLoadModule('/src/lib/inventory-store.ts')

  const response = buildMockDashboardSummary('2026-12-01', '2026-12-31')
  assert.equal(response.period.from, '2026-12-01')
  assert.equal(response.period.to, '2026-12-31')
  assert.equal(response.sales_chart.length, 31)
  assert.ok(response.summary.total_sales > 0)
  assert.equal(response.best_sellers.length, 5)
  assert.equal(response.low_stock_products.length, 3)
  assert.ok(response.summary.outstanding_debt_count > 0)

  const view = mapDashboardResponse(response)
  assert.equal(view.sales_series.length, 31)
  assert.equal(view.sales_series[0].date, '2026-12-01')

  const withGap = {
    ...response,
    sales_chart: response.sales_chart.filter(
      (point) => point.date !== '2026-12-10',
    ),
  }
  const filledView = mapDashboardResponse(withGap)
  assert.equal(
    filledView.sales_series.find((point) => point.date === '2026-12-10')?.total,
    0,
  )

  assert.equal(formatCurrency(125000).replace(/\s/g, ' '), 'Rp 125.000')
  assert.equal(getStockStatus(0, 10), 'out_of_stock')
  assert.equal(getStockStatus(4, 10), 'low_stock')
  assert.equal(getStockStatus(11, 10), 'in_stock')

  const summary = catalog.getCatalogSummary()
  assert.deepEqual(summary, {
    total_products: 12,
    active_products: 11,
    low_stock: 4,
    out_of_stock: 1,
  })

  const firstPage = catalog.listCatalogProducts({
    page: 1,
    per_page: 5,
    sort_by: 'created_at',
    sort_dir: 'desc',
  })
  assert.equal(firstPage.total, 12)
  assert.equal(firstPage.total_page, 3)
  assert.equal(firstPage.list.length, 5)
  assert.equal(firstPage.list[0].name, 'Beras Premium 5kg')

  const byBarcode = catalog.listCatalogProducts({
    search: '8991234567006',
    page: 1,
    per_page: 10,
    sort_by: 'name',
    sort_dir: 'asc',
  })
  assert.equal(byBarcode.total, 1)
  assert.equal(byBarcode.list[0].name, 'Susu UHT 1L')

  const lowStockPage = catalog.listCatalogProducts({
    low_stock: true,
    page: 1,
    per_page: 20,
    sort_by: 'stok',
    sort_dir: 'asc',
  })
  assert.equal(lowStockPage.total, 5)

  const cheapest = catalog.listCatalogProducts({
    page: 1,
    per_page: 1,
    sort_by: 'harga_jual',
    sort_dir: 'asc',
  })
  assert.equal(cheapest.list[0].harga_jual, 1200)

  const categories = catalog.listCatalogCategoriesWithCount()
  assert.equal(categories.length, 5)
  assert.equal(
    categories.find((category) => category.name === 'Sembako')?.product_count,
    4,
  )
  assert.equal(
    categories.find((category) => category.name === 'Lainnya')?.product_count,
    0,
  )

  assert.equal(
    catalog.createCatalogCategory({ name: 'sembako' }).field,
    'name',
  )

  const emptyCategory = categories.find(
    (category) => category.name === 'Lainnya',
  )
  assert.equal(
    catalog.deleteCatalogCategory(
      categories.find((category) => category.name === 'Sembako').id,
    ).ok,
    false,
  )
  assert.equal(catalog.deleteCatalogCategory(emptyCategory.id).ok, true)

  assert.equal(catalog.createCatalogCategory({ name: 'Minuman Dingin' }).ok, true)
  const tempCategory = catalog
    .listCatalogCategories()
    .list.find((category) => category.name === 'Minuman Dingin')
  assert.ok(tempCategory)
  assert.equal(
    catalog.updateCatalogCategory(tempCategory.id, { name: 'Sembako' }).field,
    'name',
  )

  const productInput = {
    name: 'Es Teh Botol',
    barcode: '8999999999999',
    image_url: '',
    harga_modal: 3000,
    harga_jual: 5000,
    stok: 10,
    stok_minimum: 2,
    satuan: 'botol',
    aktif: true,
    category_id: tempCategory.id,
  }
  assert.equal(
    catalog.createCatalogProduct({
      ...productInput,
      barcode: '8991234567001',
    }).field,
    'barcode',
  )
  assert.equal(
    catalog.createCatalogProduct({ ...productInput, harga_jual: 3000 }).field,
    'harga_jual',
  )
  assert.equal(catalog.createCatalogProduct(productInput).ok, true)

  const created = catalog.listCatalogProducts({
    search: '8999999999999',
    page: 1,
    per_page: 10,
    sort_by: 'name',
    sort_dir: 'asc',
  }).list[0]
  assert.equal(created.category?.name, 'Minuman Dingin')
  assert.equal(catalog.getCatalogSummary().total_products, 13)

  assert.equal(
    catalog.updateCatalogProduct(created.id, {
      ...productInput,
      name: 'Es Teh Botol Besar',
      harga_modal: 4000,
      harga_jual: 3500,
    }).field,
    'harga_jual',
  )
  assert.equal(
    catalog.updateCatalogProduct(created.id, {
      ...productInput,
      name: 'Es Teh Botol Besar',
      stok: 0,
    }).ok,
    true,
  )
  assert.equal(catalog.deactivateCatalogProduct(created.id).ok, true)

  const inactive = catalog.listCatalogProducts({
    search: '8999999999999',
    aktif: false,
    page: 1,
    per_page: 10,
    sort_by: 'name',
    sort_dir: 'asc',
  }).list[0]
  assert.equal(inactive.name, 'Es Teh Botol Besar')
  assert.equal(inactive.stok, 0)
  assert.equal(inactive.aktif, false)

  assert.equal(catalog.deleteCatalogProductPermanent(created.id).ok, true)
  assert.equal(catalog.deleteCatalogCategory(tempCategory.id).ok, true)
  assert.equal(catalog.getCatalogSummary().total_products, 12)

  assert.deepEqual(inventory.getInventorySummary(), {
    total_products: 12,
    total_stock_items: 221,
    low_stock: 4,
    out_of_stock: 1,
  })

  const inventoryPage = inventory.listInventoryProducts({
    page: 1,
    per_page: 10,
  })
  assert.equal(inventoryPage.total, 12)
  assert.equal(inventoryPage.total_page, 2)
  assert.equal(inventoryPage.list.length, 10)

  const inventoryByBarcode = inventory.listInventoryProducts({
    search: '8991234567006',
    page: 1,
    per_page: 10,
  })
  assert.equal(inventoryByBarcode.total, 1)
  assert.equal(inventoryByBarcode.list[0].name, 'Susu UHT 1L')

  assert.equal(
    inventory.listInventoryProducts({
      status: 'low_stock',
      page: 1,
      per_page: 10,
    }).total,
    4,
  )
  assert.equal(
    inventory.listInventoryProducts({
      status: 'out_of_stock',
      page: 1,
      per_page: 10,
    }).total,
    1,
  )

  const historyPage = inventory.listAdjustmentStocks({
    page: 1,
    per_page: 5,
  })
  assert.equal(historyPage.total, 12)
  assert.equal(historyPage.total_page, 3)
  assert.equal(historyPage.list[0].product_id, 'a1b2c3d4-0001-4000-8000-000000000001')

  assert.equal(
    inventory.createAdjustmentStock({
      product_id: '00000000-0000-0000-0000-000000000000',
      jumlah: 1,
      jenis: 'masuk',
      alasan: 'Test',
    }).field,
    'product_id',
  )
  assert.equal(
    inventory.createAdjustmentStock({
      product_id: 'a1b2c3d4-0011-4000-8000-000000000011',
      jumlah: 1,
      jenis: 'masuk',
      alasan: 'Test',
    }).message,
    'product tidak aktif',
  )
  assert.equal(
    inventory.createAdjustmentStock({
      product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
      jumlah: 0,
      jenis: 'masuk',
      alasan: 'Test',
    }).field,
    'jumlah',
  )
  assert.equal(
    inventory.createAdjustmentStock({
      product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
      jumlah: 1,
      jenis: 'masuk',
      alasan: '   ',
    }).field,
    'alasan',
  )
  assert.equal(
    inventory.createAdjustmentStock({
      product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
      jumlah: 999,
      jenis: 'keluar',
      alasan: 'Test',
    }).message,
    'stok tidak mencukupi',
  )
  assert.equal(
    catalog.getCatalogProductById('a1b2c3d4-0003-4000-8000-000000000003')
      ?.stok,
    5,
  )

  const adjustment = inventory.createAdjustmentStock({
    product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
    jumlah: 5,
    jenis: 'masuk',
    alasan: 'Restock supplier',
  })
  assert.equal(adjustment.ok, true)
  assert.equal(adjustment.adjustment.stok_awal, 5)
  assert.equal(adjustment.adjustment.stok_akhir, 10)
  assert.equal(
    catalog.getCatalogProductById('a1b2c3d4-0003-4000-8000-000000000003')
      ?.stok,
    10,
  )
  assert.equal(inventory.getInventorySummary().total_stock_items, 226)
  assert.equal(inventory.getInventorySummary().low_stock, 3)

  const filteredHistory = inventory.listAdjustmentStocks({
    product_id: 'a1b2c3d4-0003-4000-8000-000000000003',
    page: 1,
    per_page: 10,
  })
  assert.equal(filteredHistory.total, 2)
  assert.equal(filteredHistory.list[0].alasan, 'Restock supplier')
  assert.equal(filteredHistory.list[0].stok_akhir, 10)
  assert.equal(filteredHistory.list[1].stok_awal, 2)

  console.log('self-check OK')
} finally {
  await server.close()
}
