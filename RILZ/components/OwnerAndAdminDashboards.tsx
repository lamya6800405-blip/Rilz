'use client';

import React, { useState } from 'react';
import { AtelierProximityText } from './AtelierProximityText';
import {
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  DollarSign,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Sparkles,
  Store as StoreIcon,
  Users,
  Video,
  X,
} from 'lucide-react';
import type {
  Language,
  Order,
  Product,
  ProductPublishStatus,
  Store,
  StoreAtelierRailItem,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { computePlatformRevenue } from '@/lib/catalog-logic';
import { getLocalizedProductMaterialSummary } from '@/lib/marketplace-taxonomy';
import { getOrderStatusLabel } from '@/lib/order-confirmation';
import {
  formatEstimatedDeliveryTime,
  type OwnerOrderAction,
} from '@/lib/order-tracking';
import { getEffectiveStoreRailConfig } from '@/lib/store-rail';
import {
  AtelierInteractiveCard,
  AtelierReveal,
  AtelierStaggerGrid,
  AtelierStaggerItem,
} from './AtelierMotion';
import { ManageAtelierRailModal } from './ManageAtelierRailModal';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface StoreOwnerDashboardProps {
  t: Translations;
  language: Language;
  store: Store;
  ownedStores?: Store[];
  onSelectOwnerStore?: (storeId: string) => void;
  products: Product[];
  orders: Order[];
  storeRailConfig?: readonly StoreAtelierRailItem[] | null;
  reducedMotion?: boolean;
  onGoToCreateStore: () => void;
  onOpenStorefront: (store: Store, originEl?: HTMLElement | null) => void;
  onOpenAddRilzVideo?: () => void;
  onOwnerOrderAction?: (orderId: string, action: OwnerOrderAction) => void;
  onSaveStoreRail?: (storeId: string, nextItems: StoreAtelierRailItem[]) => void;
  onUpdateProductSpecs?: (
    productId: string,
    updates: { price: number; stock: number; status?: ProductPublishStatus }
  ) => void;
}

export function StoreOwnerDashboard({
  t,
  language,
  store,
  ownedStores,
  onSelectOwnerStore,
  products,
  orders,
  storeRailConfig,
  reducedMotion = false,
  onGoToCreateStore,
  onOpenStorefront,
  onOpenAddRilzVideo,
  onOwnerOrderAction,
  onSaveStoreRail,
  onUpdateProductSpecs,
}: StoreOwnerDashboardProps) {
  const [etaDraftByOrderId, setEtaDraftByOrderId] = useState<Record<string, string>>({});
  const [railModalOpen, setRailModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [stockDraft, setStockDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<ProductPublishStatus>('published');

  const storeProducts = products.filter((p) => p.storeId === store.id);
  const effectiveRailItems = getEffectiveStoreRailConfig(
    store.id,
    products,
    storeRailConfig !== undefined ? storeRailConfig : store.atelierRail
  );
  const enabledRailCount = effectiveRailItems.filter((item) => item.enabled).length;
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
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-xs font-semibold text-[var(--color-text-accent)]">
                {store.name[language]}
              </p>
              {ownedStores && ownedStores.length > 1 && onSelectOwnerStore && (
                <select
                  aria-label={t.ownerDashboard.switchStoreLabel}
                  data-testid="owner-store-switcher"
                  value={store.id}
                  onChange={(e) => {
                    setEditingProductId(null);
                    onSelectOwnerStore(e.target.value);
                  }}
                  className="h-7 rounded-full border border-[var(--color-border)] bg-[var(--color-background-secondary)] px-3 text-xs font-medium text-[var(--color-text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                >
                  {ownedStores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name[language]}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)]">
              <AtelierProximityText>{t.ownerDashboard.title}</AtelierProximityText>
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
            {onSaveStoreRail && (
              <Button
                type="button"
                variant="outline"
                data-testid="owner-manage-rail-btn"
                onClick={() => setRailModalOpen(true)}
                className="h-10 px-5 text-xs font-semibold border-[var(--color-border)] bg-[var(--color-background-secondary)] hover:bg-[var(--color-selected)] text-[var(--color-text-primary)] hover:text-[var(--color-ink-on-pink)]"
              >
                <Sparkles className="w-4 h-4 text-[var(--color-text-accent)]" />
                {t.ownerDashboard.manageRailBtn}
              </Button>
            )}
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

      {/* Store Catalog Inventory & Atelier Rail Curation */}
      <AtelierReveal delayIndex={1}>
        <Card className="rounded-[30px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
                <AtelierProximityText>{t.ownerDashboard.manageProducts}</AtelierProximityText>
              </h2>
              {onSaveStoreRail && (
                <p className="text-xs text-[var(--color-text-secondary)] mt-0.5 tabular-nums">
                  {t.stores.railTitle}: {enabledRailCount} {t.ownerDashboard.railSummaryCount}
                </p>
              )}
            </div>
            {onSaveStoreRail && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-testid="owner-manage-rail-card-btn"
                onClick={() => setRailModalOpen(true)}
                className="h-9 rounded-full px-4 text-xs font-semibold shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                {t.ownerDashboard.manageRailBtn}
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {storeProducts.map((p) => {
              const isEditing = editingProductId === p.id;
              return (
                <div
                  key={p.id}
                  data-testid={`owner-product-card-${p.id}`}
                  className="flex flex-col gap-3 rounded-[22px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm truncate text-[var(--color-text-primary)]">
                          {p.name[language]}
                        </p>
                        {p.status === 'draft' && (
                          <span className="rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-text-muted)] shrink-0">
                            {t.createStore.draftBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-text-muted)] tabular-nums">
                        {getLocalizedProductMaterialSummary(p, language)} · {p.stock}{' '}
                        {t.ownerDashboard.stockLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        data-testid={`owner-product-price-${p.id}`}
                        className="text-sm font-bold tabular-nums text-[var(--color-text-accent)]"
                      >
                        {t.common.currency}
                        {p.price}
                      </span>
                      {onUpdateProductSpecs && !isEditing && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProductId(p.id);
                            setPriceDraft(String(p.price));
                            setStockDraft(String(p.stock));
                            setStatusDraft(p.status ?? 'published');
                          }}
                          aria-label={`${t.ownerDashboard.editProductBtn}: ${p.name[language]}`}
                          data-testid={`owner-edit-product-${p.id}`}
                          className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] inline-flex items-center justify-center transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing && onUpdateProductSpecs && (
                    <div className="flex flex-wrap items-end gap-2 pt-2 border-t border-[var(--color-border)]/70">
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
                        <span>{t.ownerDashboard.priceInputLabel}</span>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          data-testid={`owner-price-input-${p.id}`}
                          className="w-24 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs tabular-nums text-[var(--color-text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
                        <span>{t.ownerDashboard.stockInputLabel}</span>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={stockDraft}
                          onChange={(e) => setStockDraft(e.target.value)}
                          data-testid={`owner-stock-input-${p.id}`}
                          className="w-20 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs tabular-nums text-[var(--color-text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
                        <span>{t.createStore.productStatusLabel}</span>
                        <select
                          value={statusDraft}
                          onChange={(e) =>
                            setStatusDraft(e.target.value as ProductPublishStatus)
                          }
                          data-testid={`owner-status-select-${p.id}`}
                          className="h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs text-[var(--color-text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                        >
                          <option value="published">{t.createStore.statusPublished}</option>
                          <option value="draft">{t.createStore.statusDraft}</option>
                        </select>
                      </label>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          data-testid={`owner-save-product-${p.id}`}
                          onClick={() => {
                            const nextPrice = Number(priceDraft);
                            const nextStock = Number(stockDraft);
                            if (
                              Number.isFinite(nextPrice) &&
                              nextPrice > 0 &&
                              Number.isFinite(nextStock) &&
                              nextStock >= 0
                            ) {
                              onUpdateProductSpecs(p.id, {
                                price: Math.round(nextPrice),
                                stock: Math.round(nextStock),
                                status: statusDraft,
                              });
                              setEditingProductId(null);
                            }
                          }}
                          className="h-8 rounded-full px-3 text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {t.ownerDashboard.saveProductBtn}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingProductId(null)}
                          className="h-8 rounded-full px-3 text-xs font-semibold"
                        >
                          <X className="w-3.5 h-3.5" />
                          {t.ownerDashboard.cancelEditBtn}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </AtelierReveal>

      {/* Store Orders Fulfillment Queue */}
      <AtelierReveal delayIndex={2}>
        <Card className="rounded-[30px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
            <AtelierProximityText>{t.ownerDashboard.recentStoreOrders}</AtelierProximityText>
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
                const canEditEta = ord.status !== 'completed';
                const etaDraft = etaDraftByOrderId[ord.id] ?? '';
                const parsedDraftMs = etaDraft ? Date.parse(etaDraft) : Number.NaN;
                const hasValidDraftEta = Boolean(etaDraft && Number.isFinite(parsedDraftMs));
                const existingEtaInfo = formatEstimatedDeliveryTime(ord, language);

                return (
                  <div
                    key={ord.id}
                    data-testid={`owner-order-row-${ord.id}`}
                    className="flex flex-col gap-3 rounded-[22px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                        {existingEtaInfo.available && existingEtaInfo.formatted && (
                          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                            <Clock className="w-3 h-3 text-[var(--color-text-accent)]" />
                            <span>
                              {t.purchases.tracking.estimatedDeliveryTimeLabel}:{' '}
                              {existingEtaInfo.formatted}
                            </span>
                          </p>
                        )}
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
                                  ...(hasValidDraftEta
                                    ? { estimatedDeliveryAt: new Date(parsedDraftMs).toISOString() }
                                    : ord.estimatedDelivery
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

                    {onOwnerOrderAction && canEditEta && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-border)]/70">
                        <label
                          htmlFor={`owner-eta-input-${ord.id}`}
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-text-secondary)]"
                        >
                          <Clock className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                          <span>{t.ownerDashboard.etaInputLabel}</span>
                        </label>
                        <input
                          id={`owner-eta-input-${ord.id}`}
                          type="datetime-local"
                          data-testid={`owner-eta-input-${ord.id}`}
                          value={etaDraft}
                          onChange={(e) =>
                            setEtaDraftByOrderId((prev) => ({
                              ...prev,
                              [ord.id]: e.target.value,
                            }))
                          }
                          className="h-8 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-3 text-xs text-[var(--color-text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={!hasValidDraftEta}
                          data-testid={`owner-save-eta-${ord.id}`}
                          onClick={() => {
                            if (!hasValidDraftEta) return;
                            onOwnerOrderAction(ord.id, {
                              type: 'update_eta',
                              estimatedDeliveryAt: new Date(parsedDraftMs).toISOString(),
                            });
                          }}
                          className="h-8 rounded-full px-3.5 text-xs font-semibold"
                        >
                          {t.ownerDashboard.saveEtaBtn}
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </AtelierReveal>
      {onSaveStoreRail && (
        <ManageAtelierRailModal
          open={railModalOpen}
          store={store}
          products={products}
          savedConfig={storeRailConfig !== undefined ? storeRailConfig : store.atelierRail}
          language={language}
          t={t}
          reducedMotion={reducedMotion}
          onSave={onSaveStoreRail}
          onClose={() => setRailModalOpen(false)}
        />
      )}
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
            <AtelierProximityText>{t.adminDashboard.title}</AtelierProximityText>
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
            <AtelierProximityText>{t.adminDashboard.storesManagement}</AtelierProximityText>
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
