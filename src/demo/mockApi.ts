/**
 * Client-side localStorage Mock API Engine for Vercel Live Demo mode.
 * Mirrors the exact REST response envelopes, pagination, tokenized search,
 * stock deduction, invoice item ordering, and debt delta accounting of the
 * Express + Prisma backend without making any network requests.
 */

import {
  createInitialDemoState,
  DEMO_SCHEMA_VERSION,
  type DemoCategory,
  type DemoCreditTransaction,
  type DemoCustomer,
  type DemoDbState,
  type DemoInvoice,
  type DemoInvoiceItem,
  type DemoProduct,
  type DemoUser,
} from './seedData';

export const DEMO_STORAGE_KEY = 'nebula_demo_bathware_pos_v1';

interface MockRequestOptions {
  body?: unknown;
  params?: Record<string, string | number | undefined>;
  fullResponse?: boolean;
}

interface Envelope {
  success: boolean;
  data?: unknown;
  meta?: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  syncCategories?: DemoCategory[];
  softDeleted?: boolean;
  fixed?: number;
  message?: string;
  error?: string;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function loadState(): DemoDbState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDbState;
      if (parsed && parsed.schemaVersion === DEMO_SCHEMA_VERSION) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh seed on parse error
  }
  const fresh = createInitialDemoState();
  saveState(fresh);
  return fresh;
}

function saveState(state: DemoDbState): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

/**
 * Resets the persisted demo database back to its initial seed state.
 */
export function resetDemoState(): DemoDbState {
  const fresh = createInitialDemoState();
  saveState(fresh);
  return fresh;
}

function deriveProductStatus(storeQty: number, currentStatus?: string): DemoProduct['status'] {
  if (currentStatus === 'Discontinued') return 'Discontinued';
  if (storeQty <= 0) return 'Out of Stock';
  if (storeQty <= 10) return 'Low Stock';
  return 'Available';
}

function computeCategoriesWithCounts(state: DemoDbState): DemoCategory[] {
  const counts = new Map<string, number>();
  for (const p of state.products) {
    if (p.isDeleted) continue;
    if (p.categoryId) {
      counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + 1);
    }
  }

  return [...state.categories]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
    .map((c) => ({
      ...c,
      usageCount: counts.get(c.id) || 0,
    }));
}

function paginate<T>(items: T[], page = 1, perPage = 50) {
  const safePage = Math.max(1, Number(page) || 1);
  const safePerPage = Math.max(1, Number(perPage) || 50);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safePerPage));
  const skip = (safePage - 1) * safePerPage;
  return {
    data: items.slice(skip, skip + safePerPage),
    meta: {
      total,
      page: safePage,
      perPage: safePerPage,
      totalPages,
      hasNext: safePage < totalPages,
      hasPrev: safePage > 1,
    },
  };
}

function nextSequentialCode(existingIds: string[], prefix: string, pad: number): string {
  let max = 0;
  for (const id of existingIds) {
    if (id.startsWith(prefix)) {
      const n = parseInt(id.slice(prefix.length), 10);
      if (!isNaN(n) && n > max) max = n;
    }
  }
  return `${prefix}${String(max + 1).padStart(pad, '0')}`;
}

function nextProductNumber(products: DemoProduct[]): string {
  let max = 1000;
  for (const p of products) {
    if (p.isDeleted) continue;
    const n = parseInt(p.no, 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return String(max + 1);
}

function nextInvoiceNumber(invoices: DemoInvoice[]): string {
  return nextSequentialCode(
    invoices.map((i) => i.invoiceNumber),
    'inva-',
    6
  );
}

function makeItemId(index: number): string {
  const ts = Date.now().toString(36).padStart(12, '0');
  const seq = String(index).padStart(3, '0');
  const rand = Math.random().toString(36).slice(2, 10);
  return `${ts}-${seq}-${rand}`;
}

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function resolveInvoice(state: DemoDbState, identifier: string): DemoInvoice | undefined {
  const cleaned = decodeURIComponent(identifier).trim();
  return (
    state.invoices.find((inv) => inv.id === cleaned) ||
    state.invoices.find((inv) => inv.invoiceNumber === cleaned) ||
    state.invoices.find((inv) => inv.invoiceNumber.endsWith(cleaned))
  );
}

function sanitizeUser(u: DemoUser) {
  const { password: _pw, ...safe } = u;
  return safe;
}

function throwHttpError(message: string): never {
  throw new Error(message);
}

/**
 * Routes a mock API request and returns either the unwrapped `data` or full
 * response envelope depending on `options.fullResponse`.
 */
export async function handleDemoRequest<T>(
  method: string,
  endpoint: string,
  options: MockRequestOptions = {}
): Promise<T> {
  const state = loadState();
  const cleanEndpoint = endpoint.split('?')[0].replace(/\/+$/, '') || '/';
  const upperMethod = method.toUpperCase();
  const params = options.params || {};
  const body = (options.body || {}) as Record<string, any>;

  const respond = (envelope: Envelope): T => {
    if (options.fullResponse) return clone(envelope) as unknown as T;
    return clone(envelope.data !== undefined ? envelope.data : envelope) as unknown as T;
  };

  // ── Health ──
  if (upperMethod === 'GET' && (cleanEndpoint === '/health' || cleanEndpoint === '/api/health')) {
    return respond({
      success: true,
      data: { status: 'ok', mode: 'demo', timestamp: new Date().toISOString() },
      message: 'Demo API is running',
    });
  }

  // ── Auth ──
  if (cleanEndpoint === '/auth/login' && upperMethod === 'POST') {
    const username = String(body.username || '').trim().toLowerCase();
    const user =
      state.users.find(
        (u) =>
          u.active &&
          (u.username.toLowerCase() === username ||
            u.email.toLowerCase() === username ||
            u.name.toLowerCase() === username)
      ) || state.users[0];

    const token = `demo-jwt-${user.username}-${Date.now()}`;
    return respond({
      success: true,
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  }

  if (cleanEndpoint === '/auth/logout' && upperMethod === 'POST') {
    return respond({ success: true, message: 'Logged out successfully' });
  }

  if (cleanEndpoint === '/auth/me' && upperMethod === 'GET') {
    const storedUserRaw = sessionStorage.getItem('auth_user');
    let user = state.users[0];
    if (storedUserRaw) {
      try {
        const parsed = JSON.parse(storedUserRaw);
        const found = state.users.find((u) => u.id === parsed.id || u.username === parsed.username);
        if (found) user = found;
      } catch {
        // default to admin
      }
    }
    return respond({ success: true, data: sanitizeUser(user) });
  }

  // ── Products ──
  if (cleanEndpoint === '/products/next-no' && upperMethod === 'GET') {
    return respond({ success: true, data: { nextNo: nextProductNumber(state.products) } });
  }

  if (cleanEndpoint === '/products/status-summary' && upperMethod === 'GET') {
    const active = state.products.filter((p) => !p.isDeleted);
    return respond({
      success: true,
      data: {
        total: active.length,
        available: active.filter((p) => p.status === 'Available').length,
        lowStock: active.filter((p) => p.status === 'Low Stock').length,
        outOfStock: active.filter((p) => p.status === 'Out of Stock').length,
        discontinued: active.filter((p) => p.status === 'Discontinued').length,
      },
    });
  }

  if (cleanEndpoint === '/products/reconcile-categories' && upperMethod === 'POST') {
    let fixed = 0;
    for (const p of state.products) {
      if (!p.categoryId && p.productCategory) {
        const cat = state.categories.find(
          (c) => c.name.toLowerCase() === p.productCategory.toLowerCase()
        );
        if (cat) {
          p.categoryId = cat.id;
          fixed++;
        }
      }
    }
    saveState(state);
    return respond({
      success: true,
      fixed,
      syncCategories: computeCategoriesWithCounts(state),
      message: fixed > 0 ? `${fixed} product(s) reconciled.` : 'All products already linked.',
    });
  }

  if (cleanEndpoint.startsWith('/products/barcode/') && upperMethod === 'GET') {
    const barcode = decodeURIComponent(cleanEndpoint.replace('/products/barcode/', ''));
    const found = state.products.find((p) => !p.isDeleted && p.barcode === barcode);
    if (!found) throwHttpError('Product not found for barcode');
    return respond({ success: true, data: found });
  }

  if (cleanEndpoint === '/products' && upperMethod === 'GET') {
    let list = state.products.filter((p) => !p.isDeleted);

    if (params.search) {
      const tokens = String(params.search).trim().toLowerCase().split(/\s+/).filter(Boolean);
      list = list.filter((p) => {
        const haystack = [
          p.searchKey,
          p.name,
          p.nameSinhala,
          p.nameSi,
          p.productCategory,
          p.categorySi,
          p.barcode,
          p.no,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return tokens.every((tok) => haystack.includes(tok));
      });
    }

    if (params.categoryId) list = list.filter((p) => p.categoryId === params.categoryId);
    if (params.category) {
      const c = String(params.category).toLowerCase();
      list = list.filter((p) => p.productCategory.toLowerCase().includes(c));
    }
    if (params.status) list = list.filter((p) => p.status === params.status);
    if (params.salesType) list = list.filter((p) => p.salesType === params.salesType);
    if (params.barcode) list = list.filter((p) => p.barcode === params.barcode);
    if (params.minStock !== undefined) list = list.filter((p) => p.storeQty >= Number(params.minStock));
    if (params.maxStock !== undefined) list = list.filter((p) => p.storeQty <= Number(params.maxStock));

    const sortBy = String(params.sortBy || 'createdAt');
    const sortOrder = params.sortOrder === 'asc' ? 1 : -1;
    list.sort((a: any, b: any) => {
      const av = a[sortBy] ?? '';
      const bv = b[sortBy] ?? '';
      if (av < bv) return -1 * sortOrder;
      if (av > bv) return 1 * sortOrder;
      return 0;
    });

    const paged = paginate(list, Number(params.page) || 1, Number(params.perPage) || 50);
    return respond({
      success: true,
      data: paged.data,
      meta: paged.meta,
      message: `Found ${paged.meta.total} products`,
    });
  }

  if (cleanEndpoint === '/products' && upperMethod === 'POST') {
    const nowIso = new Date().toISOString();
    const catName = String(body.productCategory || body.category || 'Bathroom Accessories').trim();
    let cat = state.categories.find(
      (c) => c.id === body.categoryId || c.name.toLowerCase() === catName.toLowerCase()
    );
    if (!cat && catName) {
      cat = {
        id: nextSequentialCode(state.categories.map((c) => c.id), 'cata-', 6),
        name: catName,
        nameSinhala: body.categorySi || catName,
        usageCount: 0,
        sortOrder: state.categories.length + 1,
        showInQuickInvoice: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      state.categories.push(cat);
    }

    const storeQty = Number(body.storeQty ?? 0);
    const newProduct: DemoProduct = {
      id: nextSequentialCode(state.products.map((p) => p.id), 'pda-', 4),
      no: body.no || nextProductNumber(state.products),
      searchKey: String(body.searchKey || body.sku || body.name || 'ITEM').trim(),
      name: String(body.name || body.productName || 'New Product').trim(),
      nameSinhala: String(body.nameSinhala || body.nameSi || '').trim(),
      nameSi: String(body.nameSi || body.nameSinhala || '').trim(),
      productCategory: cat?.name || catName,
      categoryId: cat?.id || '',
      categorySi: cat?.nameSinhala || body.categorySi || '',
      barcode: body.barcode || `8901001${String(Date.now()).slice(-6)}`,
      cost: Number(body.cost ?? 0),
      lastPrice: Number(body.lastPrice ?? 0),
      salesPrice: Number(body.salesPrice ?? 0),
      displayPrice: Number(body.displayPrice ?? body.salesPrice ?? 0),
      storeQty,
      salesType: String(body.salesType || 'Piece'),
      status: body.status || deriveProductStatus(storeQty),
      isPackage: Boolean(body.isPackage),
      packageItems: Array.isArray(body.packageItems) ? body.packageItems : undefined,
      isDeleted: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    state.products.unshift(newProduct);
    saveState(state);
    return respond({
      success: true,
      data: newProduct,
      syncCategories: computeCategoriesWithCounts(state),
      message: 'Product created successfully',
    });
  }

  if (cleanEndpoint.startsWith('/products/') && cleanEndpoint.endsWith('/barcode') && upperMethod === 'PATCH') {
    const id = cleanEndpoint.replace('/products/', '').replace('/barcode', '');
    const product = state.products.find((p) => p.id === id && !p.isDeleted);
    if (!product) throwHttpError('Product not found');
    product.barcode = body.barcode ?? '';
    product.updatedAt = new Date().toISOString();
    saveState(state);
    return respond({
      success: true,
      data: product,
      syncCategories: computeCategoriesWithCounts(state),
      message: 'Barcode updated successfully',
    });
  }

  if (cleanEndpoint.startsWith('/products/') && cleanEndpoint.endsWith('/stock') && upperMethod === 'PATCH') {
    const id = cleanEndpoint.replace('/products/', '').replace('/stock', '');
    const product = state.products.find((p) => p.id === id && !p.isDeleted);
    if (!product) throwHttpError('Product not found');
    const qty = Number(body.storeQty ?? product.storeQty);
    product.storeQty = Math.max(0, qty);
    product.status = deriveProductStatus(product.storeQty, product.status);
    product.updatedAt = new Date().toISOString();
    saveState(state);
    return respond({
      success: true,
      data: product,
      syncCategories: computeCategoriesWithCounts(state),
      message: `Stock adjusted to ${product.storeQty}`,
    });
  }

  if (cleanEndpoint.startsWith('/products/')) {
    const id = decodeURIComponent(cleanEndpoint.replace('/products/', ''));
    const idx = state.products.findIndex((p) => p.id === id && !p.isDeleted);
    if (idx === -1) throwHttpError('Product not found');

    if (upperMethod === 'GET') {
      return respond({ success: true, data: state.products[idx] });
    }

    if (upperMethod === 'PUT' || upperMethod === 'PATCH') {
      const existing = state.products[idx];
      const nextQty = body.storeQty !== undefined ? Number(body.storeQty) : existing.storeQty;
      let nextCategoryId = body.categoryId !== undefined ? body.categoryId : existing.categoryId;
      let nextCategoryName = body.productCategory ?? body.category ?? existing.productCategory;
      const cat = state.categories.find(
        (c) => c.id === nextCategoryId || c.name.toLowerCase() === String(nextCategoryName).toLowerCase()
      );
      if (cat) {
        nextCategoryId = cat.id;
        nextCategoryName = cat.name;
      }

      const updated: DemoProduct = {
        ...existing,
        ...body,
        id: existing.id,
        productCategory: nextCategoryName,
        categoryId: nextCategoryId,
        storeQty: nextQty,
        status: body.status || deriveProductStatus(nextQty, existing.status),
        updatedAt: new Date().toISOString(),
      };
      state.products[idx] = updated;
      saveState(state);
      return respond({
        success: true,
        data: updated,
        syncCategories: computeCategoriesWithCounts(state),
        message: 'Product updated successfully',
      });
    }

    if (upperMethod === 'DELETE') {
      const linked = state.invoices.some((inv) => inv.items.some((it) => it.productId === id));
      if (linked) {
        state.products[idx].isDeleted = true;
      } else {
        state.products.splice(idx, 1);
      }
      saveState(state);
      return respond({
        success: true,
        softDeleted: linked,
        syncCategories: computeCategoriesWithCounts(state),
        message: linked ? 'Product soft-deleted.' : 'Product permanently deleted.',
      });
    }
  }

  // ── Categories ──
  if (cleanEndpoint === '/categories/display-settings' && upperMethod === 'PATCH') {
    const updates = Array.isArray(body) ? body : body.settings || [];
    let updated = 0;
    for (const item of updates) {
      const cat = state.categories.find((c) => c.id === item.id);
      if (cat) {
        if (item.sortOrder !== undefined) cat.sortOrder = Number(item.sortOrder);
        if (item.showInQuickInvoice !== undefined) cat.showInQuickInvoice = Boolean(item.showInQuickInvoice);
        cat.updatedAt = new Date().toISOString();
        updated++;
      }
    }
    saveState(state);
    return respond({
      success: true,
      data: { updated },
      message: `${updated} category display settings updated`,
    });
  }

  if (cleanEndpoint === '/categories' && upperMethod === 'GET') {
    let cats = computeCategoriesWithCounts(state);
    if (params.showInQuickInvoice !== undefined) {
      const flag = String(params.showInQuickInvoice) === 'true';
      cats = cats.filter((c) => c.showInQuickInvoice === flag);
    }
    return respond({ success: true, data: cats, message: `Found ${cats.length} categories` });
  }

  if (cleanEndpoint === '/categories' && upperMethod === 'POST') {
    const name = String(body.name || '').trim();
    if (!name) throwHttpError('Category name is required');
    if (state.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      throwHttpError(`Category "${name}" already exists`);
    }
    const nowIso = new Date().toISOString();
    const newCat: DemoCategory = {
      id: nextSequentialCode(state.categories.map((c) => c.id), 'cata-', 6),
      name,
      nameSinhala: String(body.nameSinhala || ''),
      icon: body.icon,
      description: body.description,
      usageCount: 0,
      sortOrder: body.sortOrder ?? state.categories.length + 1,
      showInQuickInvoice: body.showInQuickInvoice ?? true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    state.categories.push(newCat);
    saveState(state);
    return respond({ success: true, data: newCat, message: 'Category created successfully' });
  }

  if (cleanEndpoint.startsWith('/categories/')) {
    const id = decodeURIComponent(cleanEndpoint.replace('/categories/', ''));
    const idx = state.categories.findIndex((c) => c.id === id);
    if (idx === -1) throwHttpError('Category not found');

    if (upperMethod === 'GET') {
      const withCounts = computeCategoriesWithCounts(state).find((c) => c.id === id);
      return respond({ success: true, data: withCounts });
    }

    if (upperMethod === 'PUT' || upperMethod === 'PATCH') {
      const updated: DemoCategory = {
        ...state.categories[idx],
        ...body,
        id,
        updatedAt: new Date().toISOString(),
      };
      state.categories[idx] = updated;
      saveState(state);
      return respond({ success: true, data: updated, message: 'Category updated successfully' });
    }

    if (upperMethod === 'DELETE') {
      const assigned = state.products.some((p) => !p.isDeleted && p.categoryId === id);
      if (assigned) throwHttpError('Cannot delete category with assigned products');
      state.categories.splice(idx, 1);
      saveState(state);
      return respond({ success: true, message: 'Category deleted successfully' });
    }
  }

  // ── Customers ──
  if (cleanEndpoint === '/customers' && upperMethod === 'GET') {
    let list = [...state.customers];

    if (params.search) {
      const q = String(params.search).trim().toLowerCase();
      list = list.filter((c) =>
        [c.name, c.nameSi, c.phone, c.email, c.nic].filter(Boolean).join(' ').toLowerCase().includes(q)
      );
    }

    if (params.customerType && params.customerType !== 'all') {
      list = list.filter((c) => c.customerType === params.customerType);
    }

    if (params.hasLoan && params.hasLoan !== 'all') {
      if (params.hasLoan === 'yes' || params.hasLoan === 'overdue') {
        list = list.filter((c) => c.loanBalance > 0);
      } else if (params.hasLoan === 'no') {
        list = list.filter((c) => c.loanBalance === 0);
      }
    }

    const sortBy = String(params.sortBy || 'name');
    const sortOrder = params.sortOrder === 'desc' ? -1 : 1;
    list.sort((a: any, b: any) => {
      const av = a[sortBy] ?? '';
      const bv = b[sortBy] ?? '';
      if (av < bv) return -1 * sortOrder;
      if (av > bv) return 1 * sortOrder;
      return 0;
    });

    const paged = paginate(list, Number(params.page) || 1, Number(params.perPage) || 50);
    return respond({
      success: true,
      data: paged.data,
      meta: paged.meta,
      message: `Found ${paged.meta.total} customers`,
    });
  }

  if (cleanEndpoint === '/customers' && upperMethod === 'POST') {
    if (!body.name || !body.phone) throwHttpError('name and phone are required');
    const nowIso = new Date().toISOString();
    const newCust: DemoCustomer = {
      id: nextSequentialCode(state.customers.map((c) => c.id), 'cusa-', 6),
      name: String(body.name).trim(),
      nameSi: body.nameSi ? String(body.nameSi).trim() : undefined,
      nic: body.nic ? String(body.nic).trim() : undefined,
      phone: String(body.phone).trim(),
      email: String(body.email || '').trim(),
      address: String(body.address || '').trim(),
      customerType: body.customerType || 'regular',
      loanBalance: Number(body.loanBalance ?? 0),
      creditLimit: Number(body.creditLimit ?? 50000),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    state.customers.push(newCust);
    saveState(state);
    return respond({ success: true, data: newCust, message: 'Customer created successfully' });
  }

  if (cleanEndpoint.startsWith('/customers/')) {
    const id = decodeURIComponent(cleanEndpoint.replace('/customers/', ''));
    const idx = state.customers.findIndex((c) => c.id === id);
    if (idx === -1) throwHttpError('Customer not found');

    if (upperMethod === 'GET') {
      return respond({ success: true, data: state.customers[idx] });
    }

    if (upperMethod === 'PUT' || upperMethod === 'PATCH') {
      state.customers[idx] = {
        ...state.customers[idx],
        ...body,
        id,
        updatedAt: new Date().toISOString(),
      };
      saveState(state);
      return respond({ success: true, data: state.customers[idx], message: 'Customer updated successfully' });
    }

    if (upperMethod === 'DELETE') {
      if (id === 'default-customer') throwHttpError('Cannot delete Walk-in Customer');
      state.customers.splice(idx, 1);
      saveState(state);
      return respond({ success: true, message: 'Customer deleted successfully' });
    }
  }

  // ── Invoices ──
  if (cleanEndpoint === '/invoices/next-number' && upperMethod === 'GET') {
    const num = nextInvoiceNumber(state.invoices);
    return respond({
      success: true,
      data: { invoiceNumber: num, prefix: 'inva-', seq: parseInt(num.replace('inva-', ''), 10) },
    });
  }

  if (cleanEndpoint === '/invoices' && upperMethod === 'GET') {
    let list = [...state.invoices];

    if (params.search) {
      const q = String(params.search).trim().toLowerCase();
      list = list.filter((inv) =>
        [inv.invoiceNumber, inv.customerName, inv.cashierName]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      );
    }

    if (params.customerId) list = list.filter((inv) => inv.customerId === params.customerId);
    if (params.status && params.status !== 'all') list = list.filter((inv) => inv.status === params.status);
    if (params.paymentMethod && params.paymentMethod !== 'all') {
      list = list.filter((inv) => inv.paymentMethod === params.paymentMethod);
    }
    if (params.dateFrom) {
      const from = new Date(String(params.dateFrom)).getTime();
      list = list.filter((inv) => new Date(inv.issueDate).getTime() >= from);
    }
    if (params.dateTo) {
      const to = new Date(String(params.dateTo)).getTime();
      list = list.filter((inv) => new Date(inv.issueDate).getTime() <= to);
    }

    const sortBy = String(params.sortBy || 'createdAt');
    const sortOrder = params.sortOrder === 'asc' ? 1 : -1;
    list.sort((a: any, b: any) => {
      const av = a[sortBy] ?? '';
      const bv = b[sortBy] ?? '';
      if (av < bv) return -1 * sortOrder;
      if (av > bv) return 1 * sortOrder;
      return 0;
    });

    const paged = paginate(list, Number(params.page) || 1, Number(params.perPage) || 50);
    return respond({
      success: true,
      data: paged.data,
      meta: paged.meta,
      message: `Found ${paged.meta.total} invoices`,
    });
  }

  if (cleanEndpoint === '/invoices' && upperMethod === 'POST') {
    const incomingItems = Array.isArray(body.items) ? body.items : [];
    if (incomingItems.length === 0) throwHttpError('At least one invoice item is required');

    const total = Number(body.total || 0);
    if (total <= 0) throwHttpError('Total amount must be greater than 0');

    const receivedAmount = body.receivedAmount !== undefined ? Number(body.receivedAmount) : total;
    const paymentMethod = String(body.paymentMethod || 'cash').toLowerCase() as DemoInvoice['paymentMethod'];
    const status: DemoInvoice['status'] =
      paymentMethod === 'credit' || receivedAmount < total ? 'pending' : 'paid';

    const customer =
      state.customers.find((c) => c.id === body.customerId) ||
      state.customers.find((c) => c.id === 'default-customer') ||
      state.customers[0];

    const nowIso = new Date().toISOString();
    const invoiceId = `inv-demo-${Date.now()}`;
    const invoiceNumber = nextInvoiceNumber(state.invoices);

    const items: DemoInvoiceItem[] = incomingItems.map((it: any, idx: number) => {
      const prod = state.products.find((p) => p.id === it.productId && !p.isDeleted);
      const qty = Number(it.quantity || 0);
      if (prod && qty > 0) {
        prod.storeQty = Math.max(0, prod.storeQty - qty);
        prod.status = deriveProductStatus(prod.storeQty, prod.status);
        prod.updatedAt = nowIso;
      }
      return {
        id: makeItemId(idx),
        productId: prod ? prod.id : '',
        productName: String(it.productName || prod?.name || 'Item'),
        productNameSi: it.productNameSi ?? prod?.nameSinhala,
        quantity: qty,
        unitPrice: Number(it.unitPrice || 0),
        originalPrice: it.originalPrice !== undefined ? Number(it.originalPrice) : undefined,
        discount: it.discount !== undefined ? Number(it.discount) : undefined,
        total: Number(it.total || 0),
      };
    });

    const creditTransactions: DemoCreditTransaction[] = [];
    const remainingDebt = Math.max(0, total - receivedAmount);
    if ((paymentMethod === 'credit' || remainingDebt > 0) && customer && customer.id !== 'default-customer' && remainingDebt > 0) {
      const prev = customer.loanBalance;
      const next = prev + remainingDebt;
      customer.loanBalance = next;
      customer.updatedAt = nowIso;
      creditTransactions.push({
        id: `ct-${Date.now()}`,
        customerId: customer.id,
        invoiceId,
        type: 'loan_issued',
        amount: remainingDebt,
        prevBalance: prev,
        newBalance: next,
        description: `Invoice ${invoiceNumber} — Credit/debt of LKR ${remainingDebt.toFixed(2)}`,
        createdAt: nowIso,
      });
    }

    const newInvoice: DemoInvoice = {
      id: invoiceId,
      invoiceNumber,
      customerId: customer.id,
      customerName: body.customerName || customer.name,
      cashierName: 'Demo Admin',
      items,
      creditTransactions,
      subtotal: Number(body.subtotal || total),
      discount: Number(body.discount || 0),
      discountType: body.discountType || 'none',
      discountValue: body.discountValue,
      enableTax: Boolean(body.enableTax),
      taxRate: body.taxRate,
      tax: Number(body.tax || 0),
      total,
      receivedAmount: body.receivedAmount !== undefined ? Number(body.receivedAmount) : undefined,
      changeAmount: body.changeAmount !== undefined ? Number(body.changeAmount) : undefined,
      issueDate: body.issueDate || nowIso,
      dueDate: body.dueDate || daysFromNow(30),
      status,
      paymentMethod,
      notes: body.notes,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    state.invoices.unshift(newInvoice);
    saveState(state);
    return respond({
      success: true,
      data: newInvoice,
      message: 'Invoice created successfully',
    });
  }

  if (cleanEndpoint.startsWith('/invoices/')) {
    const id = cleanEndpoint.replace('/invoices/', '');
    const inv = resolveInvoice(state, id);
    if (!inv) throwHttpError('Invoice not found');

    if (upperMethod === 'GET') {
      return respond({ success: true, data: inv });
    }

    if (upperMethod === 'PUT' || upperMethod === 'PATCH') {
      const nowIso = new Date().toISOString();
      const oldDebt = Math.max(0, Number(inv.total || 0) - Number(inv.receivedAmount || 0));
      const newTotal = body.total !== undefined ? Number(body.total) : inv.total;
      const newReceived =
        body.receivedAmount !== undefined ? Number(body.receivedAmount) : Number(inv.receivedAmount || 0);
      const newDebt = Math.max(0, newTotal - newReceived);

      const oldCust = state.customers.find((c) => c.id === inv.customerId);
      const nextCustId = body.customerId ?? inv.customerId;
      const newCust = state.customers.find((c) => c.id === nextCustId) || oldCust;

      if (oldCust && newCust && oldCust.id !== newCust.id) {
        if (oldCust.id !== 'default-customer' && oldDebt > 0) {
          const prev = oldCust.loanBalance;
          oldCust.loanBalance = Math.max(0, prev - oldDebt);
          inv.creditTransactions.push({
            id: `ct-${Date.now()}-rev`,
            customerId: oldCust.id,
            invoiceId: inv.id,
            type: 'adjustment',
            amount: -oldDebt,
            prevBalance: prev,
            newBalance: oldCust.loanBalance,
            description: `Reversal — Invoice ${inv.invoiceNumber} customer reassigned`,
            createdAt: nowIso,
          });
        }
        if (newCust.id !== 'default-customer' && newDebt > 0) {
          const prev = newCust.loanBalance;
          newCust.loanBalance = prev + newDebt;
          inv.creditTransactions.push({
            id: `ct-${Date.now()}-new`,
            customerId: newCust.id,
            invoiceId: inv.id,
            type: 'loan_issued',
            amount: newDebt,
            prevBalance: prev,
            newBalance: newCust.loanBalance,
            description: `Invoice ${inv.invoiceNumber} update — Credit LKR ${newDebt.toFixed(2)}`,
            createdAt: nowIso,
          });
        }
      } else if (newCust && newCust.id !== 'default-customer') {
        const delta = newDebt - oldDebt;
        if (delta !== 0) {
          const prev = newCust.loanBalance;
          newCust.loanBalance = Math.max(0, prev + delta);
          inv.creditTransactions.push({
            id: `ct-${Date.now()}-adj`,
            customerId: newCust.id,
            invoiceId: inv.id,
            type: delta > 0 ? 'loan_issued' : 'adjustment',
            amount: delta,
            prevBalance: prev,
            newBalance: newCust.loanBalance,
            description: `Invoice ${inv.invoiceNumber} adjustment`,
            createdAt: nowIso,
          });
        }
      }

      if (Array.isArray(body.items)) {
        inv.items = body.items
          .filter((it: any) => Number(it.quantity) > 0)
          .map((it: any, idx: number) => ({
            id: makeItemId(idx),
            productId: it.productId || '',
            productName: String(it.productName || 'Item'),
            productNameSi: it.productNameSi,
            quantity: Number(it.quantity),
            unitPrice: Number(it.unitPrice || 0),
            originalPrice: it.originalPrice !== undefined ? Number(it.originalPrice) : undefined,
            discount: it.discount !== undefined ? Number(it.discount) : undefined,
            total: Number(it.total || 0),
          }));
      }

      inv.customerId = newCust?.id || inv.customerId;
      inv.customerName = body.customerName || newCust?.name || inv.customerName;
      inv.subtotal = body.subtotal !== undefined ? Number(body.subtotal) : inv.subtotal;
      inv.discount = body.discount !== undefined ? Number(body.discount) : inv.discount;
      inv.discountType = body.discountType || inv.discountType;
      inv.total = newTotal;
      inv.receivedAmount = body.receivedAmount !== undefined ? Number(body.receivedAmount) : inv.receivedAmount;
      inv.changeAmount = body.changeAmount !== undefined ? Number(body.changeAmount) : inv.changeAmount;
      inv.paymentMethod = body.paymentMethod || inv.paymentMethod;
      inv.status = body.status || (inv.paymentMethod === 'credit' || newReceived < newTotal ? 'pending' : 'paid');
      inv.notes = body.notes !== undefined ? body.notes : inv.notes;
      inv.updatedAt = nowIso;

      saveState(state);
      return respond({ success: true, data: inv, message: 'Invoice updated successfully' });
    }

    if (upperMethod === 'DELETE') {
      const debt = Math.max(0, Number(inv.total || 0) - Number(inv.receivedAmount || 0));
      const cust = state.customers.find((c) => c.id === inv.customerId);
      if (cust && cust.id !== 'default-customer' && debt > 0) {
        cust.loanBalance = Math.max(0, cust.loanBalance - debt);
      }
      state.invoices = state.invoices.filter((i) => i.id !== inv.id);
      saveState(state);
      return respond({ success: true, message: 'Invoice deleted successfully' });
    }
  }

  // ── Users ──
  if (cleanEndpoint === '/users' && upperMethod === 'GET') {
    return respond({ success: true, data: state.users.map(sanitizeUser) });
  }

  if (cleanEndpoint === '/users' && upperMethod === 'POST') {
    if (!body.username || !body.name) throwHttpError('Username and name are required');
    const nextId = state.users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
    const newUser: DemoUser = {
      id: nextId,
      username: String(body.username).trim(),
      name: String(body.name).trim(),
      email: body.email || `${body.username}@aquacraft.lk`,
      role: body.role || 'CASHIER',
      active: true,
      password: body.password || 'demo-password',
      createdAt: new Date().toISOString(),
    };
    state.users.push(newUser);
    saveState(state);
    return respond({ success: true, data: sanitizeUser(newUser), message: 'User created successfully' });
  }

  if (cleanEndpoint.startsWith('/users/')) {
    const id = parseInt(cleanEndpoint.replace('/users/', ''), 10);
    const idx = state.users.findIndex((u) => u.id === id);
    if (idx === -1) throwHttpError('User not found');

    if (upperMethod === 'GET') {
      return respond({ success: true, data: sanitizeUser(state.users[idx]) });
    }
    if (upperMethod === 'PUT' || upperMethod === 'PATCH') {
      state.users[idx] = { ...state.users[idx], ...body, id };
      saveState(state);
      return respond({
        success: true,
        data: sanitizeUser(state.users[idx]),
        message: 'User updated successfully',
      });
    }
    if (upperMethod === 'DELETE') {
      if (id === 1) throwHttpError('Cannot delete primary demo admin');
      state.users.splice(idx, 1);
      saveState(state);
      return respond({ success: true, message: 'User deleted successfully' });
    }
  }

  console.warn('[DEMO MOCK UNMATCHED]', upperMethod, cleanEndpoint);
  return respond({ success: true, data: null });
}
