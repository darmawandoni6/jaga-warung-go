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
  const orders = await server.ssrLoadModule('/src/lib/order-store.ts')
  const debts = await server.ssrLoadModule('/src/lib/debt-store.ts')
  const users = await server.ssrLoadModule('/src/lib/user-store.ts')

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

  const orderPage = orders.listOrders({ page: 1, per_page: 2 })
  assert.equal(orderPage.total, 6)
  assert.equal(orderPage.total_page, 3)
  assert.equal(orderPage.list.length, 2)
  assert.equal(orderPage.list[0].id, 'f1b2c3d4-0005-4000-8000-000000000005')

  const ordersByCustomer = orders.listOrders({
    search: 'siti',
    page: 1,
    per_page: 10,
  })
  assert.equal(ordersByCustomer.total, 1)
  assert.equal(ordersByCustomer.list[0].customer_name, 'Siti Aminah')
  assert.equal(
    orders.listOrders({ status: 'draft', page: 1, per_page: 10 }).total,
    2,
  )
  assert.equal(orders.getOrder('missing-order'), null)

  const seedQrisPayments = orders.getOrderPayments(
    'f1b2c3d4-0004-4000-8000-000000000004',
  )
  assert.equal(seedQrisPayments.total, 1)
  assert.equal(
    seedQrisPayments.list[0].id,
    'c1b2c3d4-0001-4000-8000-000000000001',
  )
  assert.equal(seedQrisPayments.list[0].status, 'pending')
  assert.ok(seedQrisPayments.list[0].qr_image_url?.startsWith('data:image/svg+xml'))
  assert.ok(seedQrisPayments.list[0].expires_at)
  assert.equal(
    orders.getOrderPayments('f1b2c3d4-0003-4000-8000-000000000003').list[0].id,
    'c1b2c3d4-0002-4000-8000-000000000002',
  )
  const seedPaidPayment = orders.getOrderPayments(
    'f1b2c3d4-0001-4000-8000-000000000001',
  ).list[0]
  assert.equal(seedPaidPayment.status, 'paid')
  assert.equal(seedPaidPayment.paid_at, '2026-12-28T05:12:00.000Z')

  const paymentPage = orders.listPayments({ page: 1, per_page: 2 })
  assert.equal(paymentPage.total, 6)
  assert.equal(paymentPage.total_page, 3)
  assert.equal(paymentPage.list.length, 2)
  assert.equal(
    paymentPage.list[0].id,
    'c1b2c3d4-0004-4000-8000-000000000004',
  )
  assert.equal(
    orders.listPayments({ status: 'pending', page: 1, per_page: 10 }).total,
    2,
  )
  assert.equal(
    orders.listPayments({ status: 'expired', page: 1, per_page: 10 }).total,
    0,
  )
  assert.equal(
    orders.listPayments({ metode: 'cash', page: 1, per_page: 10 }).total,
    3,
  )
  assert.equal(
    orders.listPayments({ metode: 'qris', page: 1, per_page: 10 }).total,
    3,
  )
  const paymentsByOrder = orders.listPayments({
    order_id: 'f1b2c3d4-0004-4000-8000-000000000004',
    page: 1,
    per_page: 10,
  })
  assert.equal(paymentsByOrder.total, 1)
  assert.equal(
    paymentsByOrder.list[0].id,
    'c1b2c3d4-0001-4000-8000-000000000001',
  )
  assert.equal(
    orders.getPayment('c1b2c3d4-0001-4000-8000-000000000001')?.status,
    'pending',
  )
  assert.equal(orders.getPayment('missing-payment'), null)

  const productA = 'a1b2c3d4-0001-4000-8000-000000000001'
  const productB = 'a1b2c3d4-0002-4000-8000-000000000002'
  const stockBeforeOrders = catalog.getCatalogProductById(productA).stok

  assert.equal(
    orders.createOrder({ items: [] }).field,
    'items',
  )
  assert.equal(
    orders.createOrder({
      items: [{ product_id: 'a1b2c3d4-0011-4000-8000-000000000011', jumlah: 1 }],
    }).message,
    'product tidak aktif',
  )
  assert.equal(
    orders.createOrder({ items: [{ product_id: productA, jumlah: 999 }] })
      .message,
    'stok produk tidak mencukupi',
  )
  assert.equal(
    orders.createOrder({
      discount_type: 'nominal',
      discount_value: 999999,
      items: [{ product_id: productB, jumlah: 1 }],
    }).field,
    'discount_value',
  )
  assert.equal(
    orders.createOrder({
      discount_type: 'percent',
      discount_value: 100,
      items: [{ product_id: productB, jumlah: 1 }],
    }).message,
    'total order harus lebih besar dari 0',
  )
  assert.equal(
    orders.createOrder({
      items: [
        { product_id: productB, jumlah: 1 },
        { product_id: productB, jumlah: 2 },
      ],
    }).message,
    'produk duplikat dalam order',
  )

  const draftResult = orders.createOrder({
    customer_name: 'Tester POS',
    customer_phone: '081234500001',
    discount_type: 'nominal',
    discount_value: 2500.5,
    items: [
      { product_id: productA, jumlah: 2 },
      { product_id: productB, jumlah: 1 },
    ],
  })
  assert.equal(draftResult.ok, true)
  const draftOrder = draftResult.order
  assert.equal(draftOrder.status, 'draft')
  assert.equal(draftOrder.total, 144999.5)
  assert.equal(draftOrder.discount_amount, 2500.5)

  assert.equal(
    orders.createPayment(draftOrder.id, { metode: 'qris' }).message,
    'total QRIS harus bilangan bulat',
  )

  const updatedDraft = orders.updateOrder(draftOrder.id, {
    customer_name: 'Tester POS Updated',
    customer_phone: '081234500002',
    discount_type: 'nominal',
    discount_value: 2500,
    items: [
      { product_id: productA, jumlah: 2 },
      { product_id: productB, jumlah: 1 },
    ],
  })
  assert.equal(updatedDraft.ok, true)
  assert.equal(updatedDraft.order.id, draftOrder.id)
  assert.equal(updatedDraft.order.total, 145000)
  assert.equal(updatedDraft.order.customer_name, 'Tester POS Updated')
  assert.equal(
    orders.updateOrder('missing-order', {
      items: [{ product_id: productB, jumlah: 1 }],
    }).message,
    'order tidak ditemukan',
  )

  const qrisPayment = orders.createPayment(draftOrder.id, { metode: 'qris' })
  assert.equal(qrisPayment.ok, true)
  assert.equal(qrisPayment.payment.status, 'pending')
  assert.equal(qrisPayment.order.status, 'pending_payment')
  assert.equal(qrisPayment.payment.jumlah, 145000)
  assert.equal(qrisPayment.payment.gateway_provider, 'midtrans')
  assert.ok(qrisPayment.payment.qr_string)
  assert.ok(qrisPayment.payment.qr_image_url?.startsWith('data:image/svg+xml'))
  assert.ok(qrisPayment.payment.expires_at)

  assert.equal(
    orders.createPayment(draftOrder.id, { metode: 'cash' }).message,
    'order tidak dalam status draft',
  )
  assert.equal(
    orders.updateOrder(draftOrder.id, {
      items: [{ product_id: productB, jumlah: 1 }],
    }).message,
    'order tidak dalam status draft',
  )

  const cancelledQris = orders.cancelPayment(qrisPayment.payment.id)
  assert.equal(cancelledQris.ok, true)
  assert.equal(cancelledQris.payment.status, 'cancelled')
  assert.equal(cancelledQris.payment.reason, 'user_cancelled')
  assert.equal(cancelledQris.payment.gateway_status, 'cancel')
  assert.equal(cancelledQris.order.status, 'draft')
  assert.equal(
    orders.cancelPayment(qrisPayment.payment.id).ok,
    true,
  )
  assert.equal(
    orders.cancelPayment('missing-payment').message,
    'payment tidak ditemukan',
  )

  const cashPayment = orders.createPayment(draftOrder.id, { metode: 'cash' })
  assert.equal(cashPayment.ok, true)
  assert.equal(cashPayment.payment.status, 'pending')
  assert.equal(cashPayment.payment.qr_string, null)
  assert.equal(cashPayment.order.status, 'pending_payment')

  const completedCash = orders.completePayment(cashPayment.payment.id)
  assert.equal(completedCash.ok, true)
  assert.equal(completedCash.payment.status, 'paid')
  assert.ok(completedCash.payment.paid_at)
  assert.equal(completedCash.order.status, 'paid')
  assert.equal(completedCash.order.paid_at, completedCash.payment.paid_at)
  assert.equal(orders.completePayment(cashPayment.payment.id).ok, true)
  assert.equal(
    orders.syncPayment(cashPayment.payment.id).message,
    'payment bukan QRIS',
  )
  assert.equal(
    orders.cancelPayment(cashPayment.payment.id).message,
    'payment tidak dalam status pending',
  )
  assert.equal(
    orders.updateOrder(draftOrder.id, {
      items: [{ product_id: productB, jumlah: 1 }],
    }).message,
    'order tidak dalam status draft',
  )
  assert.equal(
    orders.createPayment(draftOrder.id, { metode: 'cash' }).message,
    'order tidak dalam status draft',
  )

  const secondDraft = orders.createOrder({
    items: [{ product_id: productB, jumlah: 2 }],
  })
  assert.equal(secondDraft.ok, true)
  assert.equal(secondDraft.order.total, 7000)
  const secondQris = orders.createPayment(secondDraft.order.id, {
    metode: 'qris',
  })
  assert.equal(secondQris.ok, true)
  assert.equal(
    orders.completePayment(secondQris.payment.id).message,
    'payment QRIS tidak dapat diselesaikan manual',
  )
  const syncedQris = orders.syncPayment(secondQris.payment.id)
  assert.equal(syncedQris.ok, true)
  assert.equal(syncedQris.payment.status, 'paid')
  assert.equal(syncedQris.payment.gateway_status, 'settlement')
  assert.equal(syncedQris.order.status, 'paid')
  assert.ok(syncedQris.order.paid_at)
  assert.equal(orders.syncPayment(secondQris.payment.id).ok, true)
  assert.equal(
    orders.cancelPayment(secondQris.payment.id).message,
    'payment tidak dalam status pending',
  )

  const createdOrderPayments = orders.listPayments({
    order_id: draftOrder.id,
    page: 1,
    per_page: 10,
  })
  assert.equal(createdOrderPayments.total, 2)
  assert.equal(createdOrderPayments.list[0].id, cashPayment.payment.id)
  assert.equal(createdOrderPayments.list[0].status, 'paid')
  assert.equal(createdOrderPayments.list[1].id, qrisPayment.payment.id)
  assert.equal(createdOrderPayments.list[1].status, 'cancelled')
  const syncedQrisPage = orders.listPayments({
    metode: 'qris',
    status: 'paid',
    order_id: secondDraft.order.id,
    page: 1,
    per_page: 10,
  })
  assert.equal(syncedQrisPage.total, 1)
  assert.equal(syncedQrisPage.list[0].id, secondQris.payment.id)
  assert.equal(
    orders.getPayment(secondQris.payment.id)?.gateway_status,
    'settlement',
  )

  assert.equal(
    catalog.getCatalogProductById(productA).stok,
    stockBeforeOrders,
  )
  assert.equal(catalog.getCatalogProductById(productB).stok, 12)

  const debtSeed = debts.getDebt('d1b2c3d4-0001-4000-8000-000000000001')
  assert.ok(debtSeed)
  assert.equal(debtSeed.customer_name, 'Ibu Sari')
  assert.equal(debtSeed.remaining_amount, 150000)
  assert.equal(debtSeed.due_date, '2026-12-28')
  assert.equal(debtSeed.is_overdue, true)
  assert.equal(debtSeed.payments.length, 2)
  assert.equal(debtSeed.payments[0].status, 'pending')
  assert.equal(debtSeed.payments[0].metode, 'qris')
  assert.ok(debtSeed.payments[0].qr_string)
  assert.ok(debtSeed.payments[0].qr_image_url?.startsWith('data:image/svg+xml'))

  const debtSummary = debts.getDebtSummary()
  assert.equal(debtSummary.total_outstanding, 385000)
  assert.equal(
    debts.listDebts({ status: 'active', page: 1, per_page: 10 }).total,
    3,
  )
  assert.equal(
    debts.listDebts({ search: 'sari', page: 1, per_page: 10 }).total,
    1,
  )
  assert.equal(
    debts.listDebts({ search: '081234567812', page: 1, per_page: 10 }).total,
    1,
  )
  assert.equal(
    debts.listDebts({ status: 'paid', page: 1, per_page: 10 }).total,
    2,
  )
  assert.equal(
    debts.listDebts({ page: 1, per_page: 2 }).total_page,
    3,
  )

  assert.equal(
    debts.createDebt({
      customer_name: '   ',
      customer_phone: '0812',
      amount: 10000,
      due_date: '2027-01-10',
    }).field,
    'customer_name',
  )
  assert.equal(
    debts.createDebt({
      customer_name: 'Tester',
      customer_phone: '',
      amount: 10000,
      due_date: '2027-01-10',
    }).field,
    'customer_phone',
  )
  assert.equal(
    debts.createDebt({
      customer_name: 'Tester',
      customer_phone: '0812',
      amount: 0,
      due_date: '2027-01-10',
    }).message,
    'jumlah utang harus lebih besar dari 0',
  )
  assert.equal(
    debts.createDebt({
      customer_name: 'Tester',
      customer_phone: '0812',
      amount: 10000,
      due_date: '2027-02-30',
    }).field,
    'due_date',
  )

  const createdDebt = debts.createDebt({
    customer_name: 'Tester Kasbon',
    customer_phone: '081277778888',
    amount: 100000,
    due_date: '2027-01-15',
    reason: 'Belanja',
  })
  assert.equal(createdDebt.ok, true)
  assert.equal(createdDebt.debt.status, 'active')
  assert.equal(createdDebt.debt.remaining_amount, 100000)
  assert.equal(createdDebt.debt.is_overdue, false)
  const createdDebtId = createdDebt.debt.id

  assert.equal(
    debts.createDebtPayment(createdDebtId, { amount: 100001, metode: 'cash' })
      .message,
    'jumlah cicilan tidak valid',
  )
  assert.equal(
    debts.createDebtPayment(createdDebtId, { amount: 1000.5, metode: 'qris' })
      .message,
    'jumlah cicilan QRIS harus bilangan bulat',
  )

  const partialCash = debts.createDebtPayment(createdDebtId, {
    amount: 40000,
    metode: 'cash',
  })
  assert.equal(partialCash.ok, true)
  assert.equal(partialCash.payment.status, 'paid')
  assert.equal(partialCash.debt.remaining_amount, 60000)
  assert.equal(partialCash.debt.status, 'active')
  assert.equal(partialCash.debt.paid_at, null)

  const pendingQris = debts.createDebtPayment(createdDebtId, {
    amount: 60000,
    metode: 'qris',
  })
  assert.equal(pendingQris.ok, true)
  assert.equal(pendingQris.payment.status, 'pending')
  assert.equal(pendingQris.debt.remaining_amount, 60000)
  assert.equal(pendingQris.debt.status, 'active')
  assert.ok(pendingQris.payment.qr_string)
  assert.ok(pendingQris.payment.qr_image_url?.startsWith('data:image/svg+xml'))
  assert.ok(pendingQris.payment.expires_at)
  assert.equal(
    debts.createDebtPayment(createdDebtId, {
      amount: 10000,
      metode: 'qris',
    }).message,
    'pembayaran pending untuk utang ini sudah ada',
  )

  const syncedDebtQris = debts.syncDebtPayment(
    createdDebtId,
    pendingQris.payment.id,
  )
  assert.equal(syncedDebtQris.ok, true)
  assert.equal(syncedDebtQris.payment.status, 'paid')
  assert.equal(syncedDebtQris.payment.gateway_status, 'settlement')
  assert.equal(syncedDebtQris.debt.remaining_amount, 0)
  assert.equal(syncedDebtQris.debt.status, 'paid')
  assert.equal(syncedDebtQris.debt.is_overdue, false)
  assert.ok(syncedDebtQris.debt.paid_at)
  assert.equal(
    debts.syncDebtPayment(createdDebtId, pendingQris.payment.id).ok,
    true,
  )
  assert.equal(
    debts.cancelDebtPayment(createdDebtId, pendingQris.payment.id).message,
    'pembayaran utang tidak dalam status pending',
  )
  assert.equal(
    debts.createDebtPayment(createdDebtId, { amount: 1000, metode: 'cash' })
      .message,
    'utang sudah lunas',
  )

  const anotherDebt = debts.createDebt({
    customer_name: 'Cancel Tester',
    customer_phone: '081299998888',
    amount: 50000,
    due_date: '2027-01-20',
  })
  assert.equal(anotherDebt.ok, true)
  const cancelPending = debts.createDebtPayment(anotherDebt.debt.id, {
    amount: 50000,
    metode: 'qris',
  })
  assert.equal(cancelPending.ok, true)
  const cancelledDebtPayment = debts.cancelDebtPayment(
    anotherDebt.debt.id,
    cancelPending.payment.id,
  )
  assert.equal(cancelledDebtPayment.ok, true)
  assert.equal(cancelledDebtPayment.payment.status, 'cancelled')
  assert.equal(cancelledDebtPayment.payment.gateway_status, 'cancel')
  assert.equal(cancelledDebtPayment.payment.reason, 'user_cancelled')
  assert.equal(cancelledDebtPayment.debt.remaining_amount, 50000)
  assert.equal(cancelledDebtPayment.debt.status, 'active')
  assert.equal(
    debts.cancelDebtPayment(anotherDebt.debt.id, cancelPending.payment.id).ok,
    true,
  )
  assert.equal(
    debts.syncDebtPayment('missing-debt', cancelPending.payment.id).message,
    'utang tidak ditemukan',
  )
  assert.equal(
    debts.syncDebtPayment(anotherDebt.debt.id, 'missing-payment').message,
    'pembayaran utang tidak ditemukan',
  )
  assert.equal(
    debts.createDebtPayment('missing-debt', { amount: 1000, metode: 'cash' })
      .message,
    'utang tidak ditemukan',
  )

  assert.equal(
    users.loginMockUser({ phone: '081234567890', password: 'salah' }).message,
    'nomor telepon atau password salah',
  )
  const userLogin = users.loginMockUser({
    phone: '081234567890',
    password: 'password123',
  })
  assert.equal(userLogin.success, true)
  assert.equal(userLogin.user.name, 'Andi Pratama')
  assert.equal(userLogin.user.store_name, 'Toko Nusantara')
  assert.equal(users.getProfileMock().phone, '081234567890')

  assert.equal(
    users.updateProfileMock({ name: '   ' }).field,
    'name',
  )
  assert.equal(
    users.updateProfileMock({ name: 'A'.repeat(101) }).field,
    'name',
  )
  let userNotifications = 0
  const unsubscribeUser = users.subscribeUser(() => {
    userNotifications += 1
  })
  const profileUpdated = users.updateProfileMock({
    name: '  Pemilik Warung  ',
  })
  assert.equal(profileUpdated.ok, true)
  assert.equal(profileUpdated.user.name, 'Pemilik Warung')
  assert.equal(profileUpdated.user.store_name, 'Toko Nusantara')
  assert.notEqual(profileUpdated.user.updated_at, '2026-12-20T09:30:00Z')
  assert.equal(users.getProfileMock().name, 'Pemilik Warung')

  assert.equal(
    users.updateStoreSettingsMock({
      store_name: ' ',
      store_address: '',
      store_phone: '',
      store_logo: '',
    }).field,
    'store_name',
  )
  assert.equal(
    users.updateStoreSettingsMock({
      store_name: 'S'.repeat(101),
      store_address: '',
      store_phone: '',
      store_logo: '',
    }).message,
    'nama toko maksimal 100 karakter',
  )
  assert.equal(
    users.updateStoreSettingsMock({
      store_name: 'Warung Jaga',
      store_address: '',
      store_phone: '0812345678901234',
      store_logo: '',
    }).field,
    'store_phone',
  )
  const storeUpdated = users.updateStoreSettingsMock({
    store_name: '  Warung Jaga  ',
    store_address: ' Jl. Contoh No. 1 ',
    store_phone: ' 081234567890 ',
    store_logo: ' https://example.com/logo.png ',
  })
  assert.equal(storeUpdated.ok, true)
  assert.equal(storeUpdated.user.store_name, 'Warung Jaga')
  assert.equal(storeUpdated.user.store_address, 'Jl. Contoh No. 1')
  assert.equal(storeUpdated.user.store_phone, '081234567890')
  assert.equal(storeUpdated.user.store_logo, 'https://example.com/logo.png')
  assert.equal(storeUpdated.user.name, 'Pemilik Warung')
  assert.equal(users.getProfileMock().store_name, 'Warung Jaga')
  assert.equal(userNotifications, 2)
  unsubscribeUser()

  users.logoutMockUser()
  assert.equal(users.getProfileMock(), null)

  console.log('self-check OK')
} finally {
  await server.close()
}
