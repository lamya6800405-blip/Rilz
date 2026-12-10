'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Star,
  Store as StoreIcon,
} from 'lucide-react';
import {
  AtelierInteractiveCard,
  AtelierReveal,
  AtelierStaggerGrid,
  AtelierStaggerItem,
} from './AtelierMotion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AtelierProximityText } from './AtelierProximityText';
import type {
  Language,
  Product,
  Store,
  UserRole,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import {
  buildCreateStoreDraftStorageKey,
  buildPublishedStorePayload,
  computeStorePublishSummary,
  createInitialIdentityDraft,
  createInitialStoreDraftState,
  sanitizeRestoredDraftState,
  validateStepOneIdentity,
  type CreateStoreIdentityDraft,
  type CreateStoreStep,
  type IdentityValidationErrors,
} from '@/lib/create-store';
import { CreateStoreStepper } from './CreateStoreStepper';
import { CreateStoreIdentityStep } from './CreateStoreIdentityStep';
import { CreateStoreMerchandiseStep } from './CreateStoreMerchandiseStep';
import { CreateStorePreviewPublishStep } from './CreateStorePreviewPublishStep';
export { StorefrontModal } from './StorefrontModal';

interface StoresSectionProps {
  t: Translations;
  language: Language;
  stores: Store[];
  products: Product[];
  onOpenStorefront: (store: Store, originEl?: HTMLElement | null) => void;
}

export function StoresSection({
  t,
  language,
  stores,
  products,
  onOpenStorefront,
}: StoresSectionProps) {
  const publishedStores = stores.filter((s) => s.status === 'published');

  return (
    <section className="space-y-6">
      <AtelierReveal>
        <div className="rounded-[32px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)]">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)]">
            <AtelierProximityText>{t.stores.title}</AtelierProximityText>
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1 max-w-2xl">
            {t.stores.subtitle}
          </p>
        </div>
      </AtelierReveal>

      <AtelierStaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {publishedStores.map((store, index) => {
          const storeProducts = products.filter((p) => p.storeId === store.id);
          return (
            <AtelierStaggerItem key={store.id} index={index}>
              <AtelierInteractiveCard className="rounded-[32px]">
                <Card className="group gap-0 py-0 rounded-[32px] bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all">
                  <div className="relative h-52 w-full overflow-hidden">
                    <Image
                      src={PRODUCT_IMAGES[store.coverImageKey]}
                      alt={store.name[language]}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    <div className="absolute bottom-4 inset-x-5 flex items-end justify-between gap-3 text-[#FAF4EC]">
                      <div>
                        <div className="flex items-center gap-2.5">
                          {store.logoUrl ? (
                            <span className="w-8 h-8 rounded-full overflow-hidden border border-white/75 shrink-0 bg-black/20">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={store.logoUrl}
                                alt={store.name[language]}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </span>
                          ) : (
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                              style={{ backgroundColor: store.accentColor }}
                              aria-hidden="true"
                            />
                          )}
                          <h2 className="font-display text-2xl font-semibold">
                            {store.name[language]}
                          </h2>
                        </div>
                        <p className="text-xs text-[#FAF4EC]/85 mt-0.5">{store.tagline[language]}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-xs font-semibold tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#E8B9C8] text-[#E8B9C8]" />
                        {store.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                      {store.description[language]}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--color-border)]">
                      <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)] tabular-nums">
                        <span>
                          {storeProducts.length} {t.stores.productsCount}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {store.followers.toLocaleString()} {t.stores.followersCount}
                        </span>
                      </div>

                      <Button
                        type="button"
                        variant="default"
                        onClick={(e) => onOpenStorefront(store, e.currentTarget)}
                        className="h-9 px-5 text-xs font-semibold shadow-[var(--shadow-sm)]"
                      >
                        <StoreIcon className="w-3.5 h-3.5" />
                        {t.stores.visitStore}
                      </Button>
                    </div>
                  </div>
                </Card>
              </AtelierInteractiveCard>
            </AtelierStaggerItem>
          );
        })}
      </AtelierStaggerGrid>
    </section>
  );
}

interface CreateStoreSectionProps {
  t: Translations;
  language: Language;
  role: UserRole;
  ownerName: string;
  ownerEmail: string;
  existingStores: Store[];
  reducedMotion?: boolean;
  onPromptOwnerLogin: () => void;
  onPublishStore: (store: Store, newProducts: Product[]) => void;
  onOpenStorefront: (store: Store, originEl?: HTMLElement | null) => void;
  onOpenMyStore?: () => void;
}

export function CreateStoreSection({
  t,
  language,
  role,
  ownerName,
  ownerEmail,
  existingStores,
  reducedMotion = false,
  onPromptOwnerLogin,
  onPublishStore,
  onOpenStorefront,
  onOpenMyStore,
}: CreateStoreSectionProps) {
  const storageKey = buildCreateStoreDraftStorageKey(ownerEmail, role);
  const [step, setStep] = useState<CreateStoreStep>(1);
  const [identity, setIdentity] = useState<CreateStoreIdentityDraft>(() =>
    createInitialIdentityDraft()
  );
  const [draftProducts, setDraftProducts] = useState<Product[]>([]);
  const [identityErrors, setIdentityErrors] = useState<IdentityValidationErrors>({});
  const [highlightQueue, setHighlightQueue] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedStore, setPublishedStore] = useState<Store | null>(null);
  const [draftReady, setDraftReady] = useState(false);

  const prevRoleRef = useRef<UserRole>(role);
  const prevStorageKeyRef = useRef<string | null>(null);
  const publishTimerRef = useRef<number | null>(null);

  // Safely restore saved draft per account scope while preserving an in-progress guest draft when signing in
  useEffect(() => {
    const previousRole = prevRoleRef.current;
    const previousKey = prevStorageKeyRef.current;
    prevRoleRef.current = role;
    prevStorageKeyRef.current = storageKey;

    queueMicrotask(() => {
      if (previousKey === null) {
        try {
          const raw = window.localStorage.getItem(storageKey);
          if (raw) {
            const restored = sanitizeRestoredDraftState(JSON.parse(raw));
            if (restored) {
              setStep(restored.step);
              setIdentity(restored.identity);
              setDraftProducts(restored.draftProducts);
            }
          }
        } catch {
          // Ignore invalid draft JSON
        }
        setDraftReady(true);
        return;
      }

      if (previousKey !== storageKey && previousRole === 'guest' && role !== 'guest') {
        try {
          const guestKey = buildCreateStoreDraftStorageKey('', 'guest');
          window.localStorage.removeItem(guestKey);
        } catch {
          // Ignore storage removal errors
        }
        setDraftReady(true);
        return;
      }

      if (previousKey !== storageKey) {
        try {
          const raw = window.localStorage.getItem(storageKey);
          if (raw) {
            const restored = sanitizeRestoredDraftState(JSON.parse(raw));
            if (restored) {
              setStep(restored.step);
              setIdentity(restored.identity);
              setDraftProducts(restored.draftProducts);
              setIdentityErrors({});
              setPublishedStore(null);
              setDraftReady(true);
              return;
            }
          }
        } catch {
          // Ignore invalid draft JSON
        }
        const initial = createInitialStoreDraftState();
        setStep(initial.step);
        setIdentity(initial.identity);
        setDraftProducts(initial.draftProducts);
        setIdentityErrors({});
        setPublishedStore(null);
        setDraftReady(true);
      }
    });
  }, [storageKey, role]);

  // Persist active draft cleanly when editing
  useEffect(() => {
    if (!draftReady || publishedStore) return;
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          step,
          identity,
          draftProducts,
        })
      );
    } catch {
      // Ignore quota errors (for instance when large images exceed quota)
    }
  }, [draftReady, publishedStore, storageKey, step, identity, draftProducts]);

  useEffect(() => {
    return () => {
      if (publishTimerRef.current !== null) {
        window.clearTimeout(publishTimerRef.current);
      }
    };
  }, []);

  const step1Validation = validateStepOneIdentity(identity, existingStores);
  const step1Complete = Object.keys(step1Validation).length === 0;
  const summary = computeStorePublishSummary({
    identity,
    draftProducts,
    existingStores,
    role,
  });

  const handleIdentityUpdater = (
    updater: (prev: CreateStoreIdentityDraft) => CreateStoreIdentityDraft
  ) => {
    setIdentity((prev) => {
      const next = updater(prev);
      if (Object.keys(identityErrors).length > 0) {
        setIdentityErrors(validateStepOneIdentity(next, existingStores));
      }
      return next;
    });
  };

  const scrollStudioToTop = () => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleStepSelect = (targetStep: CreateStoreStep) => {
    if (publishedStore) return;
    if (targetStep === 1) {
      setHighlightQueue(false);
      setStep(1);
      scrollStudioToTop();
      return;
    }

    const errors = validateStepOneIdentity(identity, existingStores);
    if (Object.keys(errors).length > 0) {
      setIdentityErrors(errors);
      setStep(1);
      scrollStudioToTop();
      return;
    }

    setIdentityErrors({});
    setHighlightQueue(false);
    setStep(targetStep);
    scrollStudioToTop();
  };

  const handleContinueToMerchandise = () => {
    const errors = validateStepOneIdentity(identity, existingStores);
    if (Object.keys(errors).length > 0) {
      setIdentityErrors(errors);
      return;
    }
    setIdentityErrors({});
    setHighlightQueue(false);
    setStep(2);
    scrollStudioToTop();
  };

  const handleJumpFromPreview = (
    targetStep: CreateStoreStep,
    opts?: { highlightQueue?: boolean }
  ) => {
    setHighlightQueue(Boolean(opts?.highlightQueue));
    setStep(targetStep);
    scrollStudioToTop();
  };

  const handlePublish = () => {
    if (isPublishing) return;
    if (role === 'guest') {
      onPromptOwnerLogin();
      return;
    }

    const step1Errors = validateStepOneIdentity(identity, existingStores);
    if (Object.keys(step1Errors).length > 0) {
      setIdentityErrors(step1Errors);
      setStep(1);
      return;
    }

    if (draftProducts.length === 0) {
      setHighlightQueue(true);
      setStep(2);
      return;
    }

    setIsPublishing(true);
    const delay = reducedMotion ? 20 : 180;
    publishTimerRef.current = window.setTimeout(() => {
      publishTimerRef.current = null;
      const { store, products } = buildPublishedStorePayload({
        identity,
        draftProducts,
        ownerName,
        ownerEmail,
      });
      onPublishStore(store, products);
      setPublishedStore(store);
      setIsPublishing(false);
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage removal errors
      }
    }, delay);
  };

  const handleResetCreateAnother = () => {
    const fresh = createInitialStoreDraftState();
    setPublishedStore(null);
    setIdentity(fresh.identity);
    setDraftProducts(fresh.draftProducts);
    setIdentityErrors({});
    setHighlightQueue(false);
    setStep(1);
  };

  return (
    <section className="space-y-6">
      {/* Studio Editorial Header & 3-Step Navigation */}
      <header className="rounded-[32px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-accent)]">
              {t.createStore.eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)] tracking-tight">
              <AtelierProximityText>{t.createStore.title}</AtelierProximityText>
            </h1>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              {t.createStore.subtitle}
            </p>
          </div>

          <div className="shrink-0">
            {role === 'guest' ? (
              <button
                type="button"
                onClick={onPromptOwnerLogin}
                className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-5 py-2.5 text-xs font-semibold shadow-[var(--shadow-sm)] transition-colors whitespace-nowrap"
              >
                {t.createStore.signInAsOwner}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-success-bg)] border border-[var(--color-success)]/35 px-4 py-2 text-xs font-semibold text-[var(--color-success-text)]">
                <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{t.createStore.ownerVerifiedBadge}</span>
              </span>
            )}
          </div>
        </div>

        {role === 'guest' && !publishedStore && (
          <p className="rounded-2xl bg-[var(--color-background-secondary)] border border-[var(--color-border-subtle)] px-4 py-2.5 text-xs text-[var(--color-text-secondary)]">
            {t.createStore.guestNotice}
          </p>
        )}

        {!publishedStore && (
          <CreateStoreStepper
            t={t}
            currentStep={step}
            step1Complete={step1Complete}
            step2HasItems={summary.hasMerchandise}
            onSelectStep={handleStepSelect}
          />
        )}
      </header>

      {/* Active Studio Step */}
      <motion.div
        key={publishedStore ? 'published' : `step-${step}`}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0.08 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {step === 1 && !publishedStore && (
          <CreateStoreIdentityStep
            t={t}
            language={language}
            identity={identity}
            existingStores={existingStores}
            draftProductCount={draftProducts.length}
            errors={identityErrors}
            onChangeIdentity={handleIdentityUpdater}
            onContinue={handleContinueToMerchandise}
          />
        )}

        {step === 2 && !publishedStore && (
          <CreateStoreMerchandiseStep
            t={t}
            language={language}
            storeName={identity.storeName}
            draftProducts={draftProducts}
            reducedMotion={reducedMotion}
            highlightQueue={highlightQueue}
            onChangeProducts={(updater) => {
              setHighlightQueue(false);
              setDraftProducts(updater);
            }}
            onBackToIdentity={() => {
              setStep(1);
              scrollStudioToTop();
            }}
            onContinueToPreview={() => {
              setHighlightQueue(false);
              setStep(3);
              scrollStudioToTop();
            }}
          />
        )}

        {(step === 3 || publishedStore !== null) && (
          <CreateStorePreviewPublishStep
            t={t}
            language={language}
            role={role}
            identity={identity}
            draftProducts={draftProducts}
            existingStores={existingStores}
            isPublishing={isPublishing}
            publishedStore={publishedStore}
            onJumpToStep={handleJumpFromPreview}
            onPromptOwnerLogin={onPromptOwnerLogin}
            onPublish={handlePublish}
            onOpenStorefront={onOpenStorefront}
            onOpenMyStore={onOpenMyStore}
            onResetCreateAnother={handleResetCreateAnother}
          />
        )}
      </motion.div>
    </section>
  );
}

