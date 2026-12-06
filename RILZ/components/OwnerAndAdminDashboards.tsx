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
  Video,
} from 'lucide-react';
import type { Language, Order, Product, Store } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { computePlatformRevenue } from '@/lib/catalog-logic';
import { getOrderStatusLabel } from '@/lib/order-confirmation';
import type { OwnerOrderAction } from '@/lib/order-tracking';
import {
  AtelierInteractiveCard,
  AtelierReveal,
  AtelierStaggerGrid,
  AtelierStaggerItem,
} from './AtelierMotion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface StoreOwnerDashboardProps {
  t: Translations;
  language: Language;
  store: Store;
  products: Product[];
  orders: Order[];
  onGoToCreateStore: () => void;
  onOpenStorefront: (store: Store, originEl?: HTMLElement | null) => void;
  onOpenAddRilzVideo?: () => void;
  onOwnerOrderAction?: (orderId: string, action: OwnerOrderAction) => void;
}

export function StoreOwnerDashboard({
  t,
  language,
  store,
  products,
  orders,
  onGoToCreateStore,
  onOpenStorefront,
  onOpenAddRilzVideo,
  onOwnerOrderAction,
}: StoreOwnerDashboardProps) {
  const storeProducts = products.filter((p) => p.storeId === store.id);
  const storeOrders = orders.filter(
    (o) =>
      o.storeId === store.id ||
      o.items.some(
        (item) =>
          item.storeName === store.name.en ||
          item.storeName === store.name.fr ||
          item.storeName === store.name.ar
      )
  );

  return (
    <section className="space-y-6">
      <AtelierReveal>
        <Card className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] flex flex-col md:flex-row md:items-center justify-between gap-4">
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
            <Button
              type="button"
              variant="secondary"
              onClick={(e) => onOpenStorefront(store, e.currentTarget)}
              className="h-10 px-5 text-xs font-semibold"
            >
              <StoreIcon className="w-4 h-4" />
              {t.stores.visitStore}
            </Button>
            {onOpenAddRilzVideo && (
              <Button
                type="button"
                variant="outline"
                data-testid="owner-add-rilz-video-btn"
                onClick={onOpenAddRilzVideo}
                className="h-10 px-5 text-xs font-semibold bg-[var(--color-brand-secondary-soft)] hover:bg-[var(--color-selected)] text-[var(--color-text-primary)] hover:text-[var(--color-ink-on-pink)] border-[var(--color-brand-secondary)]"
              >
                <Video className="w-4 h-4" />
                {t.ownerDashboard.addRilzVideoCta}
              </Button>
            )}
            <Button
              type="button"
              variant="default"
              onClick={onGoToCreateStore}
              className="h-10 px-5 text-xs font-semibold shadow-[var(--shadow-sm)]"
            >
              <Plus className="w-4 h-4" />
              {t.ownerDashboard.createNewStoreCta}
            </Button>
          </div>
        </Card>
      </AtelierReveal>

      {/* Store Owner KPI Strip */}
      <AtelierStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AtelierStaggerItem index={0}>
          <AtelierInteractiveCard className="rounded-[26px]">
            <Card className="gap-1 rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
              <DollarSign className="w-5 h-5 text-[var(--color-text-accent)]" />
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                {t.ownerDashboard.totalRevenue}
              </p>
              <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
                {t.common.currency}
                {store.monthlyRevenue.toLocaleString()}
              </p>
            </Card>
          </AtelierInteractiveCard>
        </AtelierStaggerItem>

        <AtelierStaggerItem index={1}>
          <AtelierInteractiveCard className="rounded-[26px]">
            <Card className="gap-1 rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
              <ShoppingBag className="w-5 h-5 text-[var(--color-text-accent)]" />
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                {t.ownerDashboard.totalOrders}
              </p>
              <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
                {orders.length + 142}
              </p>
            </Card>
          </AtelierInteractiveCard>
        </AtelierStaggerItem>

        <AtelierStaggerItem index={2}>
          <AtelierInteractiveCard className="rounded-[26px]">
            <Card className="gap-1 rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
              <Package className="w-5 h-5 text-[var(--color-text-accent)]" />
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                {t.ownerDashboard.activeProducts}
              </p>
              <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
                {storeProducts.length}
              </p>
            </Card>
          </AtelierInteractiveCard>
        </AtelierStaggerItem>

        <AtelierStaggerItem index={3}>
          <AtelierInteractiveCard className="rounded-[26px]">
            <Card className="gap-1 rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
              <Users className="w-5 h-5 text-[var(--color-text-accent)]" />
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                {t.ownerDashboard.storeFollowers}
              </p>
              <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
                {store.followers.toLocaleString()}
              </p>
            </Card>
          </AtelierInteractiveCard>
        </AtelierStaggerItem>
      </AtelierStaggerGrid>

      {/* Store Catalog Inventory List */}
      <AtelierReveal delayIndex={1}>
        <Card className="rounded-[30px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
            {t.ownerDashboard.manageProducts}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {storeProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-[22px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 transition-transform duration-200 hover:-translate-y-0.5"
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
        </Card>
      </AtelierReveal>

      {/* Store Orders Fulfillment Queue */}
      <AtelierReveal delayIndex={2}>
        <Card className="rounded-[30px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
            {t.ownerDashboard.recentStoreOrders}
          </h2>
          {storeOrders.length === 0 ? (
            <p className="text-xs text-[var(--color-text-muted)]">
              {t.ownerDashboard.noStoreOrders}
            </p>
          ) : (
            <div className="space-y-3">
              {storeOrders.map((ord) => {
                const canAccept = ord.status === 'confirmed' && !ord.storeAcceptedAt;
                const canDispatch =
                  ord.status === 'preparing' || (ord.status === 'confirmed' && Boolean(ord.storeAcceptedAt));
                const canDeliver = ord.status === 'shipped';

                return (
                  <div
                    key={ord.id}
                    data-testid={`owner-order-row-${ord.id}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[22px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm tabular-nums text-[var(--color-text-primary)]">
                          #{ord.orderNumber}
                        </span>
                        <Badge
                          variant="outline"
                          className="h-5 rounded-full border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[11px] font-semibold text-[var(--color-text-accent)]"
                        >
                          {getOrderStatusLabel(ord.status, language)}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--color-text-secondary)] truncate">
                        {ord.items.map((i) => `${i.name[language]} ×${i.quantity}`).join(', ')}
                      </p>
                    </div>

                    {onOwnerOrderAction && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {canAccept && (
                          <Button
                            type="button"
                            size="sm"
                            data-testid={`owner-accept-order-${ord.id}`}
                            onClick={() => onOwnerOrderAction(ord.id, { type: 'accept' })}
                            className="h-8 rounded-full px-3.5 text-xs font-semibold"
                          >
                            {t.ownerDashboard.acceptOrderBtn}
                          </Button>
                        )}
                        {canDispatch && (
                          <Button
                            type="button"
                            size="sm"
                            data-testid={`owner-dispatch-order-${ord.id}`}
                            onClick={() =>
                              onOwnerOrderAction(ord.id, {
                                type: 'dispatch',
                                trackingNumber:
                                  ord.trackingNumber ?? `RLZ-EXP-${ord.orderNumber.slice(-4)}`,
                                ...(ord.estimatedDelivery
                                  ? { estimatedDelivery: ord.estimatedDelivery }
                                  : {}),
                              })
                            }
                            className="h-8 rounded-full px-3.5 text-xs font-semibold"
                          >
                            {t.ownerDashboard.dispatchOrderBtn}
                          </Button>
                        )}
                        {canDeliver && store.location?.coords && ord.destinationCoords && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            data-testid={`owner-checkpoint-order-${ord.id}`}
                            onClick={() =>
                              onOwnerOrderAction(ord.id, {
                                type: 'update_courier',
                                courierLocation: {
                                  lat:
                                    (store.location!.coords.lat + ord.destinationCoords!.lat) / 2,
                                  lng:
                                    (store.location!.coords.lng + ord.destinationCoords!.lng) / 2,
                                  updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                                  note: {
                                    en: `In transit between ${store.location!.city} & destination`,
                                    fr: `En transit entre ${store.location!.city} et votre adresse`,
                                    ar: `في الطريق من ${store.location!.city} إلى وجهتكِ`,
                                  },
                                },
                              })
                            }
                            className="h-8 rounded-full px-3.5 text-xs font-semibold"
                          >
                            {t.ownerDashboard.recordCheckpointBtn}
                          </Button>
                        )}
                        {canDeliver && (
                          <Button
                            type="button"
                            size="sm"
                            data-testid={`owner-deliver-order-${ord.id}`}
                            onClick={() => onOwnerOrderAction(ord.id, { type: 'deliver' })}
                            className="h-8 rounded-full bg-[var(--color-success)] hover:opacity-90 text-[#FAF4EC] px-3.5 text-xs font-semibold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t.ownerDashboard.deliverOrderBtn}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </AtelierReveal>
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
      <AtelierReveal>
        <Card className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)]">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)]">
            {t.adminDashboard.title}
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            {t.adminDashboard.subtitle}
          </p>
        </Card>
      </AtelierReveal>

      {/* Admin Platform KPIs */}
      <AtelierStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AtelierStaggerItem index={0}>
          <AtelierInteractiveCard className="rounded-[26px]">
            <Card className="gap-1 rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
              <DollarSign className="w-5 h-5 text-[var(--color-text-accent)]" />
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                {t.adminDashboard.platformRevenue}
              </p>
              <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
                {t.common.currency}
                {totalRevenue.toLocaleString()}
              </p>
            </Card>
          </AtelierInteractiveCard>
        </AtelierStaggerItem>

        <AtelierStaggerItem index={1}>
          <AtelierInteractiveCard className="rounded-[26px]">
            <Card className="gap-1 rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
              <StoreIcon className="w-5 h-5 text-[var(--color-text-accent)]" />
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                {t.adminDashboard.activeStores}
              </p>
              <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
                {stores.length}
              </p>
            </Card>
          </AtelierInteractiveCard>
        </AtelierStaggerItem>

        <AtelierStaggerItem index={2}>
          <AtelierInteractiveCard className="rounded-[26px]">
            <Card className="gap-1 rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
              <ShoppingBag className="w-5 h-5 text-[var(--color-text-accent)]" />
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                {t.adminDashboard.totalOrders}
              </p>
              <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
                {orders.length + 618}
              </p>
            </Card>
          </AtelierInteractiveCard>
        </AtelierStaggerItem>

        <AtelierStaggerItem index={3}>
          <AtelierInteractiveCard className="rounded-[26px]">
            <Card className="gap-1 rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5">
              <Cpu className="w-5 h-5 text-[var(--color-text-accent)]" />
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                {t.adminDashboard.aiCreditsUsed}
              </p>
              <p className="text-2xl font-bold tabular-nums mt-0.5 text-[var(--color-text-primary)]">
                14,820
              </p>
            </Card>
          </AtelierInteractiveCard>
        </AtelierStaggerItem>
      </AtelierStaggerGrid>

      {/* Store Revenue & Moderation Table */}
      <AtelierReveal delayIndex={1}>
        <Card className="rounded-[30px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
            {t.adminDashboard.storesManagement}
          </h2>
          <div className="space-y-3">
            {stores.map((s) => (
              <div
                key={s.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[24px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <button
                    type="button"
                    onClick={(e) => onOpenStorefront(s, e.currentTarget)}
                    className="font-semibold text-sm text-[var(--color-text-primary)] hover:underline text-start cursor-pointer"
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
                  <Badge
                    variant="outline"
                    className="h-6 rounded-full bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-secondary)] text-[var(--color-text-primary)] px-3 text-xs font-semibold"
                  >
                    {s.status === 'published'
                      ? t.adminDashboard.publishedBadge
                      : t.adminDashboard.pendingBadge}
                  </Badge>
                  {s.status !== 'published' && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onApproveStore(s.id)}
                      className="h-8 rounded-full bg-[var(--color-success)] hover:opacity-90 text-[#FAF4EC] px-3.5 text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t.adminDashboard.approveStore}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </AtelierReveal>
    </section>
  );
}
