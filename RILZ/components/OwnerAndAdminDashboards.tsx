'use client';

import React from 'react';
import {
  CheckCircle2,
  Cpu,
  DollarSign,
  Package,
  Plus,
  ShoppingBag,
  Store as StoreIcon,
  Users,
} from 'lucide-react';
import type { Language, Order, Product, Store } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { computePlatformRevenue } from '@/lib/catalog-logic';

interface StoreOwnerDashboardProps {
  t: Translations;
  language: Language;
  store: Store;
  products: Product[];
  orders: Order[];
  onGoToCreateStore: () => void;
  onOpenStorefront: (store: Store, originEl?: HTMLElement | null) => void;
}

export function StoreOwnerDashboard({
  t,
  language,
  store,
  products,
  orders,
  onGoToCreateStore,
  onOpenStorefront,
}: StoreOwnerDashboardProps) {
  const storeProducts = products.filter((p) => p.storeId === store.id);

  return (
    <section className="space-y-6">
      <div className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[var(--color-text-accent)]">
            {store.name[language]}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)]">
            {t.ownerDashboard.title}
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            {t.ownerDashboard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={(e) => onOpenStorefront(store, e.currentTarget)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] text-[var(--color-button-secondary-text)] border border-[var(--color-border)] px-5 py-2.5 text-xs font-semibold transition-colors"
          >
            <StoreIcon className="w-4 h-4" />
            {t.stores.visitStore}
          </button>
          <button
            type="button"
            onClick={onGoToCreateStore}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-5 py-2.5 text-xs font-semibold transition-colors shadow-[var(--shadow-sm)]"
          >
            <Plus className="w-4 h-4" />
            {t.ownerDashboard.createNewStoreCta}
          </button>
        </div>
      </div>

      {/* Store Owner KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <DollarSign className="w-5 h-5 text-[var(--color-text-accent)]" />
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            {t.ownerDashboard.totalRevenue}
          </p>
          <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
            {t.common.currency}
            {store.monthlyRevenue.toLocaleString()}
          </p>
        </div>

        <div className="rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <ShoppingBag className="w-5 h-5 text-[var(--color-text-accent)]" />
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            {t.ownerDashboard.totalOrders}
          </p>
          <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">{orders.length + 142}</p>
        </div>

        <div className="rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <Package className="w-5 h-5 text-[var(--color-text-accent)]" />
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            {t.ownerDashboard.activeProducts}
          </p>
          <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">{storeProducts.length}</p>
        </div>

        <div className="rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <Users className="w-5 h-5 text-[var(--color-text-accent)]" />
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            {t.ownerDashboard.storeFollowers}
          </p>
          <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
            {store.followers.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Store Catalog Inventory List */}
      <div className="rounded-[30px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
          {t.ownerDashboard.manageProducts}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {storeProducts.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-[22px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4"
            >
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate text-[var(--color-text-primary)]">{p.name[language]}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {p.material[language]} · {p.stock} {t.ownerDashboard.stockLabel}
                </p>
              </div>
              <span className="text-sm font-bold tabular-nums shrink-0 text-[var(--color-text-accent)]">
                {t.common.currency}
                {p.price}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface AdminControlPanelProps {
  t: Translations;
  language: Language;
  stores: Store[];
  orders: Order[];
  onApproveStore: (storeId: string) => void;
  onOpenStorefront: (store: Store, originEl?: HTMLElement | null) => void;
}

export function AdminControlPanel({
  t,
  language,
  stores,
  orders,
  onApproveStore,
  onOpenStorefront,
}: AdminControlPanelProps) {
  const totalRevenue = computePlatformRevenue(stores);

  return (
    <section className="space-y-6">
      <div className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)]">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)]">
          {t.adminDashboard.title}
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          {t.adminDashboard.subtitle}
        </p>
      </div>

      {/* Admin Platform KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <DollarSign className="w-5 h-5 text-[var(--color-text-accent)]" />
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            {t.adminDashboard.platformRevenue}
          </p>
          <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
            {t.common.currency}
            {totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <StoreIcon className="w-5 h-5 text-[var(--color-text-accent)]" />
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            {t.adminDashboard.activeStores}
          </p>
          <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">{stores.length}</p>
        </div>

        <div className="rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <ShoppingBag className="w-5 h-5 text-[var(--color-text-accent)]" />
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            {t.adminDashboard.totalOrders}
          </p>
          <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">{orders.length + 618}</p>
        </div>

        <div className="rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
          <Cpu className="w-5 h-5 text-[var(--color-text-accent)]" />
          <p className="text-xs text-[var(--color-text-muted)] mt-2">
            {t.adminDashboard.aiCreditsUsed}
          </p>
          <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">14,820</p>
        </div>
      </div>

      {/* Store Revenue & Moderation Table */}
      <div className="rounded-[30px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
          {t.adminDashboard.storesManagement}
        </h2>
        <div className="space-y-3">
          {stores.map((s) => (
            <div
              key={s.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[24px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4"
            >
              <div>
                <button
                  type="button"
                  onClick={(e) => onOpenStorefront(s, e.currentTarget)}
                  className="font-semibold text-sm text-[var(--color-text-primary)] hover:underline text-start"
                >
                  {s.name[language]}
                </button>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {s.ownerName} · {s.ownerEmail}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold tabular-nums text-[var(--color-text-primary)]">
                  {t.adminDashboard.revenueShare}: {t.common.currency}
                  {s.monthlyRevenue.toLocaleString()}
                </span>
                <span className="rounded-full bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-secondary)] text-[var(--color-text-primary)] px-3 py-1 text-xs font-semibold">
                  {s.status === 'published'
                    ? t.adminDashboard.publishedBadge
                    : t.adminDashboard.pendingBadge}
                </span>
                {s.status !== 'published' && (
                  <button
                    type="button"
                    onClick={() => onApproveStore(s.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--color-success)] text-[#FAF4EC] px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.adminDashboard.approveStore}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
