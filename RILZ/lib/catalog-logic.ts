import type {
  AccessoriesFilterState,
  CartItem,
  Language,
  MainView,
  Product,
  Store,
  UserRole,
  WomensFilterState,
} from './types';

export interface NavItemDescriptor {
  id: MainView;
  translationKey:
    | 'myStore'
    | 'controlPanel'
    | 'home'
    | 'stores'
    | 'createStore'
    | 'womens'
    | 'accessories'
    | 'about';
}

/**
 * Computes top-bar navigation items strictly adhering to role rules:
 * - Guest / Customer: Home, Stores, Create a Store, Women's, Accessories, About Us
 *   (NEVER shows My Store or Control Panel)
 * - Store Owner: My Store FIRST, followed by Home, Stores, Create a Store, Women's, Accessories, About Us
 *   (NEVER shows Admin Control Panel)
 * - Admin: Control Panel FIRST, followed by Home, Stores, Women's, Accessories, About Us
 *   (NEVER shows Store Owner's My Store)
 */
export function getTopNavItemsForRole(role: UserRole): NavItemDescriptor[] {
  if (role === 'store_owner') {
    return [
      { id: 'my-store', translationKey: 'myStore' },
      { id: 'home', translationKey: 'home' },
      { id: 'stores', translationKey: 'stores' },
      { id: 'create-store', translationKey: 'createStore' },
      { id: 'womens', translationKey: 'womens' },
      { id: 'accessories', translationKey: 'accessories' },
      { id: 'about', translationKey: 'about' },
    ];
  }

  if (role === 'admin') {
    return [
      { id: 'admin-panel', translationKey: 'controlPanel' },
      { id: 'home', translationKey: 'home' },
      { id: 'stores', translationKey: 'stores' },
      { id: 'womens', translationKey: 'womens' },
      { id: 'accessories', translationKey: 'accessories' },
      { id: 'about', translationKey: 'about' },
    ];
  }

  // guest or customer
  return [
    { id: 'home', translationKey: 'home' },
    { id: 'stores', translationKey: 'stores' },
    { id: 'create-store', translationKey: 'createStore' },
    { id: 'womens', translationKey: 'womens' },
    { id: 'accessories', translationKey: 'accessories' },
    { id: 'about', translationKey: 'about' },
  ];
}

export function getDefaultViewForRole(role: UserRole): MainView {
  if (role === 'store_owner') return 'my-store';
  if (role === 'admin') return 'admin-panel';
  return 'home';
}

export function canPerformProtectedAction(role: UserRole): boolean {
  return role !== 'guest';
}

import {
  getMaterialDescriptor,
  getProductTypeDescriptor,
  getSoleMaterialDescriptor,
} from './marketplace-taxonomy';

export function isProductPubliclyVisible(product: Product): boolean {
  return product.status !== 'draft';
}

function productMatchesMaterialIds(
  product: Product,
  selectedIds: readonly string[] | undefined
): boolean {
  if (!selectedIds || selectedIds.length === 0) return true;
  const candidateIds = new Set<string>();
  if (product.materialId) candidateIds.add(product.materialId);
  if (product.materialIds) {
    for (const id of product.materialIds) candidateIds.add(id);
  }
  if (candidateIds.size > 0) {
    return selectedIds.some((id) => candidateIds.has(id));
  }
  const fallback = product.material.en.toLowerCase();
  return selectedIds.some((id) => fallback.includes(id.replace(/_/g, ' ')));
}

export function filterWomensProducts(
  products: Product[],
  filters: WomensFilterState,
  searchQuery = ''
): Product[] {
  const q = searchQuery.trim().toLowerCase();

  return products.filter((p) => {
    if (!isProductPubliclyVisible(p)) return false;
    if (p.department !== 'womens') return false;

    if (
      filters.subTab !== 'all' &&
      filters.subTab !== 'categories' &&
      p.womensCategory !== filters.subTab
    ) {
      return false;
    }

    if (
      filters.subTab === 'hijabs' &&
      filters.hijabType &&
      filters.hijabType !== 'all' &&
      p.productTypeId !== filters.hijabType
    ) {
      return false;
    }

    if (filters.materialIds && filters.materialIds.length > 0) {
      if (!productMatchesMaterialIds(p, filters.materialIds)) return false;
    }

    if (filters.season !== 'all') {
      if (p.season !== filters.season && p.season !== 'all-season') {
        return false;
      }
      if (filters.season === 'summer' && p.season === 'winter') return false;
      if (filters.season === 'winter' && p.season === 'summer') return false;
    }

    if (filters.color !== 'all' && !p.colors.includes(filters.color)) {
      return false;
    }

    if (filters.size !== 'all' && !p.sizes.includes(filters.size)) {
      return false;
    }

    if (filters.material !== 'all' && p.material.en !== filters.material) {
      return false;
    }

    if (filters.style !== 'all' && p.style.en !== filters.style) {
      return false;
    }

    if (filters.length !== 'all' && p.length !== filters.length) {
      return false;
    }

    if (p.price > filters.maxPrice) {
      return false;
    }

    if (q) {
      const typeLabel = getProductTypeDescriptor(p.productTypeId);
      const matLabel = getMaterialDescriptor(p.materialId);
      const hay = `${p.name.en} ${p.name.fr} ${p.name.ar} ${p.storeName} ${p.description.en} ${p.material.en} ${p.material.fr} ${p.material.ar} ${typeLabel?.label.en ?? ''} ${typeLabel?.label.fr ?? ''} ${typeLabel?.label.ar ?? ''} ${matLabel?.label.en ?? ''} ${matLabel?.label.fr ?? ''} ${matLabel?.label.ar ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export function filterAccessoriesProducts(
  products: Product[],
  filters: AccessoriesFilterState,
  searchQuery = ''
): Product[] {
  const q = searchQuery.trim().toLowerCase();
  const detailQ = filters.specifyDetails.trim().toLowerCase();

  return products.filter((p) => {
    if (!isProductPubliclyVisible(p)) return false;
    if (p.department !== 'accessories') return false;

    if (filters.subTab !== 'all' && filters.subTab !== 'details') {
      if (p.accessoryCategory !== filters.subTab) return false;
    }

    if (filters.season && filters.season !== 'all') {
      if (p.season && p.season !== filters.season && p.season !== 'all-season') {
        return false;
      }
      if (filters.season === 'summer' && p.season === 'winter') return false;
      if (filters.season === 'winter' && p.season === 'summer') return false;
    }

    if (
      filters.subTab === 'shoes' &&
      filters.shoeType &&
      filters.shoeType !== 'all' &&
      p.productTypeId !== filters.shoeType
    ) {
      return false;
    }

    if (
      filters.subTab === 'bags' &&
      filters.bagType &&
      filters.bagType !== 'all' &&
      p.productTypeId !== filters.bagType
    ) {
      return false;
    }

    if (filters.materialIds && filters.materialIds.length > 0) {
      if (!productMatchesMaterialIds(p, filters.materialIds)) return false;
    }

    if (
      filters.subTab === 'shoes' &&
      filters.soleMaterialId &&
      filters.soleMaterialId !== 'all' &&
      p.soleMaterialId !== filters.soleMaterialId
    ) {
      return false;
    }

    if (filters.size && filters.size !== 'all' && !p.sizes.includes(filters.size)) {
      return false;
    }

    if (
      typeof filters.maxPrice === 'number' &&
      Number.isFinite(filters.maxPrice) &&
      p.price > filters.maxPrice
    ) {
      return false;
    }

    if (filters.storeId && filters.storeId !== 'all' && p.storeId !== filters.storeId) {
      return false;
    }

    if (filters.detailOption !== 'all') {
      if (filters.detailOption === 'evening' || filters.detailOption === 'outing') {
        if (p.accessoryOccasion !== filters.detailOption) return false;
      } else if (filters.detailOption === 'crown' || filters.detailOption === 'wreath') {
        if (p.accessoryCategory !== filters.detailOption) return false;
      }
    }

    if (filters.color !== 'all' && !p.colors.includes(filters.color)) {
      return false;
    }

    if (detailQ) {
      const hay = `${p.name.en} ${p.name.fr} ${p.name.ar} ${p.description.en} ${p.description.fr} ${p.material.en} ${p.style.en} ${p.dimensions ?? ''}`.toLowerCase();
      if (!hay.includes(detailQ)) return false;
    }

    if (q) {
      const typeLabel = getProductTypeDescriptor(p.productTypeId);
      const matLabel = getMaterialDescriptor(p.materialId);
      const soleLabel = getSoleMaterialDescriptor(p.soleMaterialId);
      const hay = `${p.name.en} ${p.name.fr} ${p.name.ar} ${p.storeName} ${p.material.en} ${p.material.fr} ${p.material.ar} ${typeLabel?.label.en ?? ''} ${typeLabel?.label.fr ?? ''} ${typeLabel?.label.ar ?? ''} ${matLabel?.label.en ?? ''} ${matLabel?.label.fr ?? ''} ${matLabel?.label.ar ?? ''} ${soleLabel?.label.en ?? ''} ${soleLabel?.label.fr ?? ''} ${soleLabel?.label.ar ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export function searchMarketplace(
  products: Product[],
  stores: Store[],
  query: string
): { products: Product[]; stores: Store[] } {
  const q = query.trim().toLowerCase();
  if (!q) return { products: [], stores: [] };

  const matchedProducts = products.filter((p) => {
    if (!isProductPubliclyVisible(p)) return false;
    const typeLabel = getProductTypeDescriptor(p.productTypeId);
    const matLabel = getMaterialDescriptor(p.materialId);
    const soleLabel = getSoleMaterialDescriptor(p.soleMaterialId);
    const hay = `${p.name.en} ${p.name.fr} ${p.name.ar} ${p.storeName} ${p.material.en} ${p.material.fr} ${p.material.ar} ${p.womensCategory ?? ''} ${p.accessoryCategory ?? ''} ${typeLabel?.label.en ?? ''} ${typeLabel?.label.fr ?? ''} ${typeLabel?.label.ar ?? ''} ${matLabel?.label.en ?? ''} ${matLabel?.label.fr ?? ''} ${matLabel?.label.ar ?? ''} ${soleLabel?.label.en ?? ''} ${soleLabel?.label.fr ?? ''} ${soleLabel?.label.ar ?? ''}`.toLowerCase();
    return hay.includes(q);
  });

  const matchedStores = stores.filter((s) => {
    if (s.status !== 'published') return false;
    const hay = `${s.name.en} ${s.name.fr} ${s.name.ar} ${s.tagline.en} ${s.tagline.fr} ${s.tagline.ar}`.toLowerCase();
    return hay.includes(q);
  });

  return { products: matchedProducts, stores: matchedStores };
}

export function computeCartSummary(
  cart: CartItem[],
  products: Product[]
): { subtotal: number; shipping: number; total: number; totalCount: number } {
  let subtotal = 0;
  let totalCount = 0;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    subtotal += (item.price ?? product.price) * item.quantity;
    totalCount += item.quantity;
  }

  const shipping = subtotal === 0 || subtotal >= 250 ? 0 : 18;
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    totalCount,
  };
}

export interface CheckoutInvoiceBreakdown {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  deliveryFeeDetermined: boolean;
  deliveryMethod: 'standard' | 'express';
  taxAmount: number;
  finalTotal: number;
  totalCount: number;
}

export const EXPRESS_DELIVERY_FEE = 28;
export const STANDARD_DELIVERY_FEE = 18;
export const COMPLIMENTARY_SHIPPING_THRESHOLD = 250;

export function computeCheckoutInvoice(params: {
  cart: readonly CartItem[];
  products: readonly Product[];
  address?: string;
  deliveryMethod?: 'standard' | 'express';
  discount?: number;
}): CheckoutInvoiceBreakdown {
  const {
    cart,
    products,
    address = '',
    deliveryMethod = 'standard',
    discount = 0,
  } = params;

  let subtotal = 0;
  let totalCount = 0;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    subtotal += (item.price ?? product.price) * item.quantity;
    totalCount += item.quantity;
  }

  const safeDiscount = Math.max(0, Math.min(subtotal, Math.round(discount * 100) / 100));
  const netMerchandise = Math.max(0, subtotal - safeDiscount);
  const deliveryFeeDetermined = address.trim().length >= 5;

  let deliveryFee = 0;
  if (deliveryFeeDetermined && subtotal > 0) {
    if (deliveryMethod === 'express') {
      deliveryFee = EXPRESS_DELIVERY_FEE;
    } else {
      deliveryFee = netMerchandise >= COMPLIMENTARY_SHIPPING_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    }
  }

  const taxAmount = 0;
  const finalTotal = Math.round((netMerchandise + deliveryFee + taxAmount) * 100) / 100;

  return {
    subtotal,
    discount: safeDiscount,
    deliveryFee,
    deliveryFeeDetermined,
    deliveryMethod,
    taxAmount,
    finalTotal,
    totalCount,
  };
}

export function getTextDirection(language: Language): 'rtl' | 'ltr' {
  return language === 'ar' ? 'rtl' : 'ltr';
}

export function computePlatformRevenue(stores: Store[]): number {
  return stores.reduce((sum, s) => sum + s.monthlyRevenue, 0);
}
