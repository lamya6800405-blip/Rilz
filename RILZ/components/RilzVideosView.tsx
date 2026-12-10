'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  BadgeCheck,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Film,
  Heart,
  Link2,
  MessageCircle,
  Pause,
  Play,
  PlayCircle,
  Plus,
  Send,
  Share2,
  ShoppingBag,
  Upload,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Language, Product, Store, UserAccount } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { STORE_EDITORIAL_IMAGES } from '@/lib/media';
import {
  SEED_RILZ_REELS,
  buildCustomRilzReel,
  canUserAddRilzVideo,
  computeProgressPercent,
  cycleReelIndex,
  filterReelsByFeedTab,
  formatCompactCount,
  isValidVideoSourceUrl,
  toggleIdInList,
  validateNewReelInput,
  validateReelComment,
  type RilzComment,
  type RilzFeedTab,
  type RilzVideoReel,
} from '@/lib/rilz-videos';
import { AtelierProximityText } from './AtelierProximityText';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const DATA_URL_PERSIST_LIMIT_BYTES = 2.5 * 1024 * 1024;

interface RilzVideosViewProps {
  t: Translations;
  language: Language;
  stores: Store[];
  products: Product[];
  user: UserAccount;
  reducedMotion: boolean;
  customReels: RilzVideoReel[];
  ownerStore?: Store;
  followedStoreIds: string[];
  likedReelIds: string[];
  savedReelIds: string[];
  commentsByReelId: Record<string, RilzComment[]>;
  addModalOpen?: boolean;
  onSetAddModalOpen?: (open: boolean) => void;
  onAddCustomReel: (reel: RilzVideoReel) => void;
  onToggleFollowStore: (storeId: string) => void;
  onToggleLikeReel: (reelId: string) => void;
  onToggleSaveReel: (reelId: string) => void;
  onAddReelComment: (reelId: string, comment: RilzComment) => void;
  onOpenProduct: (product: Product) => void;
  onOpenStore: (store: Store, originEl?: HTMLElement | null) => void;
}

export function RilzVideosView({
  t,
  language,
  stores,
  products,
  user,
  reducedMotion,
  customReels,
  ownerStore,
  followedStoreIds,
  likedReelIds,
  savedReelIds,
  commentsByReelId,
  addModalOpen,
  onSetAddModalOpen,
  onAddCustomReel,
  onToggleFollowStore,
  onToggleLikeReel,
  onToggleSaveReel,
  onAddReelComment,
  onOpenProduct,
  onOpenStore,
}: RilzVideosViewProps) {
  const [feedTab, setFeedTab] = useState<RilzFeedTab>('for_you');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(5.4);
  const [videoDurationById, setVideoDurationById] = useState<Record<string, number>>({});
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [shareToastVisible, setShareToastVisible] = useState(false);
  const [publishedToastVisible, setPublishedToastVisible] = useState(false);

  // Store-owner-only Add Video composer state
  const isStoreOwner = canUserAddRilzVideo(user.role);
  const [internalAddModalOpen, setInternalAddModalOpen] = useState(false);
  const isAddModalOpen = isStoreOwner && (addModalOpen ?? internalAddModalOpen);
  const setModalOpen = (open: boolean) => {
    if (!isStoreOwner && open) return;
    if (onSetAddModalOpen) {
      onSetAddModalOpen(open);
    } else {
      setInternalAddModalOpen(open);
    }
  };

  const [sourceMode, setSourceMode] = useState<'upload' | 'url'>('upload');
  const [draftVideoUrl, setDraftVideoUrl] = useState('');
  const [draftFileName, setDraftFileName] = useState('');
  const [draftDurationSeconds, setDraftDurationSeconds] = useState<number>(18);
  const [draftProductId, setDraftProductId] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftHashtags, setDraftHashtags] = useState('');
  const [addVideoError, setAddVideoError] = useState<string | null>(null);

  const touchStartYRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);
  const publishedTimerRef = useRef<number | null>(null);
  const theaterVideoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveStore = ownerStore ?? stores[0];
  const storeOwnedProducts = useMemo(() => {
    if (!effectiveStore) return products;
    const owned = products.filter((p) => p.storeId === effectiveStore.id);
    return owned.length > 0 ? owned : products;
  }, [effectiveStore, products]);

  const effectiveProductId =
    draftProductId && storeOwnedProducts.some((p) => p.id === draftProductId)
      ? draftProductId
      : storeOwnedProducts[0]?.id ?? '';

  const allReels = useMemo(
    () => [...customReels, ...SEED_RILZ_REELS],
    [customReels]
  );

  const visibleReels = useMemo(
    () => filterReelsByFeedTab(allReels, feedTab, followedStoreIds),
    [allReels, feedTab, followedStoreIds]
  );

  const safeIndex =
    visibleReels.length > 0 ? Math.min(activeIndex, visibleReels.length - 1) : 0;
  const activeReel: RilzVideoReel | null = visibleReels[safeIndex] ?? null;

  const activeStore = useMemo(() => {
    if (!activeReel) return null;
    return stores.find((s) => s.id === activeReel.storeId) ?? stores[0] ?? null;
  }, [activeReel, stores]);

  const activeProduct = useMemo(() => {
    if (!activeReel) return null;
    return products.find((p) => p.id === activeReel.productId) ?? products[0] ?? null;
  }, [activeReel, products]);

  // Subtle playback timer for editorial photo reels (real <video> reels drive progress via onTimeUpdate)
  useEffect(() => {
    if (
      !activeReel ||
      Boolean(activeReel.customVideoUrl) ||
      !isPlaying ||
      reducedMotion ||
      commentsOpen ||
      isAddModalOpen
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 0.25;
        return next >= activeReel.durationSeconds ? 0 : next;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [activeReel, isPlaying, reducedMotion, commentsOpen, isAddModalOpen]);

  // Keep HTML <video> playback & mute state synchronized with theater controls
  useEffect(() => {
    const videoEl = theaterVideoRef.current;
    if (!videoEl || !activeReel?.customVideoUrl) return;
    videoEl.muted = isMuted;
    if (isPlaying && !commentsOpen && !isAddModalOpen) {
      void videoEl.play().catch(() => {
        // Browser autoplay guard handled smoothly
      });
    } else {
      videoEl.pause();
    }
  }, [
    activeReel?.id,
    activeReel?.customVideoUrl,
    isPlaying,
    isMuted,
    commentsOpen,
    isAddModalOpen,
  ]);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      if (publishedTimerRef.current !== null) {
        window.clearTimeout(publishedTimerRef.current);
      }
    };
  }, []);

  const handleSwitchTab = (nextTab: RilzFeedTab) => {
    setFeedTab(nextTab);
    setActiveIndex(0);
    setElapsedSeconds(3.2);
    setCommentsOpen(false);
    setCommentError(null);
  };

  const handleStepReel = (delta: number) => {
    if (visibleReels.length <= 1) return;
    setActiveIndex((prev) => cycleReelIndex(prev, delta, visibleReels.length));
    setElapsedSeconds(0);
    setCommentsOpen(false);
    setCommentError(null);
  };

  // Keyboard navigation (ArrowUp / ArrowDown / Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isAddModalOpen) {
          if (onSetAddModalOpen) {
            onSetAddModalOpen(false);
          } else {
            setInternalAddModalOpen(false);
          }
          return;
        }
        if (commentsOpen) {
          setCommentsOpen(false);
          return;
        }
      }
      if (isAddModalOpen) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => cycleReelIndex(prev, 1, visibleReels.length));
        setElapsedSeconds(0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => cycleReelIndex(prev, -1, visibleReels.length));
        setElapsedSeconds(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visibleReels.length, commentsOpen, isAddModalOpen, onSetAddModalOpen]);

  const handleShare = async () => {
    if (!activeReel) return;
    try {
      const shareUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/?reel=${encodeURIComponent(activeReel.id)}`
          : activeReel.id;
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      // Clipboard fallback silently handled with confirmation pill
    }
    setShareToastVisible(true);
    if (shareTimerRef.current !== null) {
      window.clearTimeout(shareTimerRef.current);
    }
    shareTimerRef.current = window.setTimeout(() => {
      setShareToastVisible(false);
    }, 2400);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReel) return;
    const validation = validateReelComment(commentInput);
    if (!validation.valid) {
      setCommentError(
        validation.reason === 'too_long'
          ? t.rilzVideos.commentErrorLong
          : t.rilzVideos.commentErrorEmpty
      );
      return;
    }

    const authorName =
      user.role !== 'guest' && user.name.trim().length > 0
        ? user.name.trim()
        : 'Atelier Guest';

    onAddReelComment(activeReel.id, {
      id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorName,
      text: validation.trimmed,
      createdAtLabel: language === 'ar' ? 'الآن' : language === 'fr' ? 'À l’instant' : 'Just now',
    });
    setCommentInput('');
    setCommentError(null);
  };

  const handleVideoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isSupportedVideo =
      file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    if (!isSupportedVideo) {
      setAddVideoError(t.rilzVideos.addVideo.fileInvalidType);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setAddVideoError(t.rilzVideos.addVideo.fileTooLarge);
      return;
    }

    setAddVideoError(null);
    setDraftFileName(file.name);

    if (file.size <= DATA_URL_PERSIST_LIMIT_BYTES) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setDraftVideoUrl(reader.result);
        } else {
          setDraftVideoUrl(URL.createObjectURL(file));
        }
      };
      reader.onerror = () => {
        setDraftVideoUrl(URL.createObjectURL(file));
      };
      reader.readAsDataURL(file);
    } else {
      setDraftVideoUrl(URL.createObjectURL(file));
    }
  };

  const resetComposer = () => {
    setDraftVideoUrl('');
    setDraftFileName('');
    setDraftDurationSeconds(18);
    setDraftCaption('');
    setDraftHashtags('');
    setAddVideoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePublishReel = (e: React.FormEvent) => {
    e.preventDefault();
    const targetProduct =
      storeOwnedProducts.find((p) => p.id === effectiveProductId) ?? storeOwnedProducts[0];

    const validation = validateNewReelInput({
      role: user.role,
      videoUrl: draftVideoUrl,
      caption: draftCaption,
      productId: targetProduct?.id ?? '',
      storeId: effectiveStore?.id ?? '',
    });

    if (!validation.valid) {
      setAddVideoError(t.rilzVideos.addVideo.errors[validation.errorKey]);
      return;
    }

    if (!effectiveStore || !targetProduct) {
      setAddVideoError(t.rilzVideos.addVideo.errors.missing_product);
      return;
    }

    const newReel = buildCustomRilzReel({
      store: effectiveStore,
      product: targetProduct,
      videoUrl: draftVideoUrl,
      caption: draftCaption,
      hashtagsRaw: draftHashtags,
      durationSeconds: draftDurationSeconds,
    });

    onAddCustomReel(newReel);
    setFeedTab('for_you');
    setActiveIndex(0);
    setElapsedSeconds(0);
    setIsPlaying(true);
    resetComposer();
    setModalOpen(false);

    setPublishedToastVisible(true);
    if (publishedTimerRef.current !== null) {
      window.clearTimeout(publishedTimerRef.current);
    }
    publishedTimerRef.current = window.setTimeout(() => {
      setPublishedToastVisible(false);
    }, 3200);
  };

  const isLiked = activeReel ? likedReelIds.includes(activeReel.id) : false;
  const isSaved = activeReel ? savedReelIds.includes(activeReel.id) : false;
  const isFollowing = activeReel ? followedStoreIds.includes(activeReel.storeId) : false;

  const extraComments = activeReel ? commentsByReelId[activeReel.id] ?? [] : [];
  const allComments = activeReel ? [...extraComments, ...activeReel.baseComments] : [];
  const displayedLikeCount = activeReel
    ? formatCompactCount(activeReel.baseLikes + (isLiked ? 1 : 0))
    : '0';
  const displayedCommentCount = activeReel
    ? formatCompactCount(activeReel.initialCommentCount + extraComments.length)
    : '0';

  const effectiveReelDuration = activeReel
    ? activeReel.customVideoUrl && videoDurationById[activeReel.id]
      ? videoDurationById[activeReel.id]
      : activeReel.durationSeconds
    : 1;
  const progressPercent = activeReel
    ? computeProgressPercent(elapsedSeconds, effectiveReelDuration)
    : 0;

  const feedTabs: Array<{ id: RilzFeedTab; label: string }> = [
    { id: 'for_you', label: t.rilzVideos.tabForYou },
    { id: 'following', label: t.rilzVideos.tabFollowing },
    { id: 'latest', label: t.rilzVideos.tabLatest },
  ];

  const feedTabBar = (
    <div
      role="tablist"
      aria-label={t.rilzVideos.pageTitle}
      className="flex items-center gap-1 p-1 rounded-full bg-[#21171B]/50 backdrop-blur-md border border-[#FAF4EC]/15"
    >
      {feedTabs.map((tab) => {
        const active = feedTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-testid={`rilz-feed-tab-${tab.id}`}
            onClick={() => handleSwitchTab(tab.id)}
            className={`px-3.5 min-h-[36px] rounded-full text-xs font-semibold tracking-wide transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
              active
                ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                : 'text-[#FFFBF6]/90 hover:bg-[#FFFBF6]/15'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );

  const previewUrlValid = isValidVideoSourceUrl(draftVideoUrl);

  return (
    <section
      aria-label={t.rilzVideos.pageTitle}
      data-testid="rilz-videos-view"
      className="relative flex flex-col items-center justify-center gap-3.5 rounded-[28px] bg-gradient-to-b from-[var(--color-background-secondary)]/55 via-[var(--color-surface)]/75 to-[var(--color-background-secondary)]/45 border border-[var(--color-border)] p-2 sm:px-8 sm:py-6 shadow-[var(--shadow-sm)]"
    >
      <h1 className="sr-only">{t.rilzVideos.pageTitle}</h1>

      {/* Store-Owner Exclusive Studio Bar */}
      {isStoreOwner && effectiveStore && (
        <div
          data-testid="rilz-owner-studio-bar"
          className="w-full max-w-[460px] flex items-center justify-between gap-2.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-3.5 py-1.5 shadow-[var(--shadow-xs)]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-secondary)] text-[var(--color-brand-accent)] flex items-center justify-center shrink-0">
              <Film className="w-4 h-4" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-[var(--color-text-muted)] leading-none">
                {t.rilzVideos.addVideo.storeBadgeLabel}
              </p>
              <p className="text-xs font-semibold text-[var(--color-text-primary)] truncate mt-0.5">
                {effectiveStore.name[language]}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="rilz-add-video-btn"
            aria-label={t.rilzVideos.addVideo.addVideoAria}
            onClick={() => {
              setAddVideoError(null);
              setModalOpen(true);
            }}
            className="min-h-[40px] sm:min-h-[42px] inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-4 py-1.5 text-xs font-semibold shadow-sm active:scale-[0.98] transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            <span>{t.rilzVideos.addVideo.addVideoBtn}</span>
          </button>
        </div>
      )}

      <div className="relative flex items-center justify-center gap-5 lg:gap-7 w-full max-w-3xl">
        {/* 9:16 Editorial Theater Player */}
        <div
          data-testid="rilz-theater-player"
          onTouchStart={(e) => {
            touchStartYRef.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartYRef.current === null) return;
            const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
            const deltaY = touchStartYRef.current - endY;
            touchStartYRef.current = null;
            if (Math.abs(deltaY) > 48) {
              handleStepReel(deltaY > 0 ? 1 : -1);
            }
          }}
          className={`relative w-full max-w-[390px] sm:w-auto aspect-[9/16] min-h-[440px] rounded-[28px] overflow-hidden bg-[#21171B] border border-[var(--color-border)] shadow-[var(--shadow-lg)] select-none ${
            isStoreOwner
              ? 'max-h-[calc(100dvh-16.5rem)] sm:h-[min(calc(100vh-16.5rem),640px)]'
              : 'max-h-[calc(100dvh-12rem)] sm:h-[min(calc(100vh-13rem),680px)]'
          }`}
        >
          {!activeReel || !activeStore || !activeProduct ? (
            /* Empty Following State inside Theater Frame */
            <div className="relative h-full w-full flex flex-col justify-between p-5 bg-gradient-to-b from-[var(--color-background-secondary)] via-[var(--color-surface)] to-[var(--color-background)] text-[var(--color-text-primary)]">
              <div className="flex items-center justify-center pt-1">{feedTabBar}</div>

              <div className="my-auto flex flex-col items-center text-center px-3 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-secondary)] flex items-center justify-center text-[var(--color-brand-accent)]">
                  <PlayCircle className="w-8 h-8" strokeWidth={1.75} />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
                    <AtelierProximityText>{t.rilzVideos.emptyFollowingTitle}</AtelierProximityText>
                  </h2>
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed max-w-[280px] mx-auto">
                    {t.rilzVideos.emptyFollowingDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwitchTab('for_you')}
                  className="min-h-[44px] px-6 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] text-xs font-semibold tracking-wide shadow-sm transition-colors"
                >
                  {t.rilzVideos.exploreForYouBtn}
                </button>
              </div>

              <div className="h-4" />
            </div>
          ) : (
            <>
              {/* Animated Editorial Runway Media or Real Custom Store-Owner Video */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeReel.id}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0.45, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0.9 } : { opacity: 0.4 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  {activeReel.customVideoUrl ? (
                    <video
                      ref={theaterVideoRef}
                      data-testid="rilz-custom-video-player"
                      src={activeReel.customVideoUrl}
                      poster={STORE_EDITORIAL_IMAGES[activeReel.mediaKey].src}
                      autoPlay={!reducedMotion && isPlaying}
                      loop
                      muted={isMuted}
                      playsInline
                      onLoadedMetadata={(e) => {
                        const dur = e.currentTarget.duration;
                        if (Number.isFinite(dur) && dur > 0) {
                          setVideoDurationById((prev) => ({
                            ...prev,
                            [activeReel.id]: dur,
                          }));
                        }
                      }}
                      onTimeUpdate={(e) => {
                        setElapsedSeconds(e.currentTarget.currentTime);
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={STORE_EDITORIAL_IMAGES[activeReel.mediaKey]}
                      alt={activeProduct.name[language]}
                      fill
                      priority
                      sizes="(max-width: 640px) 100vw, 410px"
                      referrerPolicy="no-referrer"
                      className={`object-cover transition-transform duration-[12000ms] ease-linear ${
                        isPlaying && !reducedMotion ? 'scale-[1.06]' : 'scale-100'
                      }`}
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Top & Bottom Editorial Vignette Scrims */}
              <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#21171B]/72 via-[#21171B]/28 to-transparent pointer-events-none z-10" />
              <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-[#21171B]/92 via-[#21171B]/52 to-transparent pointer-events-none z-10" />

              {/* Top Feed Navigation Tabs + Audio / Playback Controls */}
              <div className="absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between gap-2">
                {feedTabBar}

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={isPlaying ? t.rilzVideos.pauseAria : t.rilzVideos.playAria}
                    data-testid="rilz-play-toggle"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="w-11 h-11 rounded-full bg-[#21171B]/45 hover:bg-[#21171B]/65 backdrop-blur-md border border-[#FAF4EC]/20 text-[#FFFBF6] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" strokeWidth={2} />
                    ) : (
                      <Play className="w-4 h-4" strokeWidth={2} />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={isMuted ? t.rilzVideos.unmuteAria : t.rilzVideos.muteAria}
                    data-testid="rilz-mute-toggle"
                    onClick={() => setIsMuted((prev) => !prev)}
                    className="w-11 h-11 rounded-full bg-[#21171B]/45 hover:bg-[#21171B]/65 backdrop-blur-md border border-[#FAF4EC]/20 text-[#FFFBF6] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" strokeWidth={2} />
                    ) : (
                      <Volume2 className="w-4 h-4" strokeWidth={2} />
                    )}
                  </button>
                </div>
              </div>

              {/* Mobile Compact Reel Stepper Pill */}
              <div className="sm:hidden absolute top-16 start-3.5 z-20 inline-flex items-center gap-0.5 rounded-full bg-[#21171B]/45 backdrop-blur-md border border-[#FAF4EC]/20 p-0.5 text-[#FFFBF6]">
                <button
                  type="button"
                  aria-label={t.rilzVideos.prevReelAria}
                  onClick={() => handleStepReel(-1)}
                  className="w-11 h-11 rounded-full hover:bg-[#FFFBF6]/15 flex items-center justify-center active:scale-95 transition-transform"
                >
                  <ChevronUp className="w-4 h-4" strokeWidth={2} />
                </button>
                <span className="px-1.5 text-[11px] font-semibold tabular-nums">
                  {safeIndex + 1}/{visibleReels.length}
                </span>
                <button
                  type="button"
                  aria-label={t.rilzVideos.nextReelAria}
                  onClick={() => handleStepReel(1)}
                  className="w-11 h-11 rounded-full hover:bg-[#FFFBF6]/15 flex items-center justify-center active:scale-95 transition-transform"
                >
                  <ChevronDown className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              {/* Mobile Inside-Frame Right-Edge Glassmorphic Action Stack */}
              <aside
                aria-label="Reel Actions"
                className="sm:hidden absolute end-3 bottom-48 z-20 flex flex-col items-center gap-2.5"
              >
                <button
                  type="button"
                  aria-label={t.rilzVideos.likeAria}
                  aria-pressed={isLiked}
                  onClick={() => onToggleLikeReel(activeReel.id)}
                  className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform"
                >
                  <span
                    className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors ${
                      isLiked
                        ? 'bg-[var(--color-selected)] border-[var(--color-selected)] text-[var(--color-brand-accent)]'
                        : 'bg-[#21171B]/45 border-[#FAF4EC]/20 text-[#FFFBF6]'
                    }`}
                  >
                    <Heart
                      className="w-5 h-5"
                      fill={isLiked ? 'currentColor' : 'none'}
                      strokeWidth={2}
                    />
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums text-[#FFFBF6] drop-shadow-xs">
                    {displayedLikeCount}
                  </span>
                </button>

                <button
                  type="button"
                  aria-label={t.rilzVideos.commentAria}
                  onClick={() => setCommentsOpen((prev) => !prev)}
                  className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform"
                >
                  <span className="w-11 h-11 rounded-full bg-[#21171B]/45 backdrop-blur-md border border-[#FAF4EC]/20 text-[#FFFBF6] flex items-center justify-center">
                    <MessageCircle className="w-5 h-5" strokeWidth={2} />
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums text-[#FFFBF6] drop-shadow-xs">
                    {displayedCommentCount}
                  </span>
                </button>

                <button
                  type="button"
                  aria-label={isSaved ? t.rilzVideos.savedBtn : t.rilzVideos.saveBtn}
                  aria-pressed={isSaved}
                  onClick={() => onToggleSaveReel(activeReel.id)}
                  className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform"
                >
                  <span
                    className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors ${
                      isSaved
                        ? 'bg-[var(--color-selected)] border-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[#21171B]/45 border-[#FAF4EC]/20 text-[#FFFBF6]'
                    }`}
                  >
                    <Bookmark
                      className="w-5 h-5"
                      fill={isSaved ? 'currentColor' : 'none'}
                      strokeWidth={2}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  aria-label={t.rilzVideos.shareBtn}
                  onClick={handleShare}
                  className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform"
                >
                  <span className="w-11 h-11 rounded-full bg-[#21171B]/45 backdrop-blur-md border border-[#FAF4EC]/20 text-[#FFFBF6] flex items-center justify-center">
                    <Share2 className="w-5 h-5" strokeWidth={2} />
                  </span>
                </button>
              </aside>

              {/* Share & Published Confirmation Pills */}
              <AnimatePresence>
                {publishedToastVisible && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    role="status"
                    aria-live="polite"
                    data-testid="rilz-published-toast"
                    className="absolute top-16 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-brand-secondary)] px-3.5 py-1.5 text-xs font-semibold shadow-md whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5 text-[var(--color-success)]" />
                    <span>{t.rilzVideos.addVideo.publishedNotice}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {shareToastVisible && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    role="status"
                    aria-live="polite"
                    className="absolute top-16 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-semibold shadow-md whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5 text-[var(--color-success)]" />
                    <span>{t.rilzVideos.linkCopiedNotice}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom Editorial Info, Shop This Look CTA & Progress Indicator */}
              <div className="absolute inset-x-4 bottom-4 z-20 flex flex-col gap-2.5">
                {/* Store Profile Avatar, Name & Follow Pill */}
                <div className="flex items-center justify-between gap-2 pe-12 sm:pe-0">
                  <button
                    type="button"
                    aria-label={`${t.rilzVideos.visitAtelierAria}: ${activeStore.name[language]}`}
                    onClick={(e) => onOpenStore(activeStore, e.currentTarget)}
                    className="flex items-center gap-2.5 min-w-0 text-start group focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] rounded-full"
                  >
                    <span className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-[#FAF4EC]/80 shrink-0">
                      <Image
                        src={STORE_EDITORIAL_IMAGES[activeReel.avatarMediaKey]}
                        alt={activeStore.name[language]}
                        fill
                        sizes="40px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </span>
                    <span className="flex flex-col min-w-0">
                      <span className="inline-flex items-center gap-1 min-w-0">
                        <span className="font-display text-lg font-semibold text-[#FFFBF6] leading-tight truncate group-hover:underline">
                          {activeStore.name[language]}
                        </span>
                        {activeReel.verified && (
                          <BadgeCheck
                            className="w-4 h-4 shrink-0 text-[var(--color-brand-secondary)]"
                            strokeWidth={2.2}
                          />
                        )}
                      </span>
                      <span className="text-[11px] font-medium text-[#FAF4EC]/80 truncate">
                        {activeReel.atelierCategory[language]}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="rilz-follow-btn"
                    aria-pressed={isFollowing}
                    onClick={() => onToggleFollowStore(activeStore.id)}
                    className={`min-h-[36px] px-4 rounded-full text-xs font-semibold border transition-all duration-200 shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                      isFollowing
                        ? 'bg-[var(--color-selected)] border-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                        : 'bg-[#FFFBF6]/18 hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] backdrop-blur-md text-[#FFFBF6] border-[#FFFBF6]/40'
                    }`}
                  >
                    {isFollowing ? t.rilzVideos.followingBtn : t.rilzVideos.followBtn}
                  </button>
                </div>

                {/* 2-Line Fashion Caption & Hashtags */}
                <div className="pe-14 sm:pe-0 space-y-1">
                  <p className="text-[13px] leading-snug text-[#FFFBF6]/95 line-clamp-2">
                    {activeReel.caption[language]}
                  </p>
                  <p className="text-[11px] font-semibold tracking-wide text-[var(--color-brand-secondary)] truncate">
                    <span dir="ltr" className="inline-block">
                      {activeReel.hashtags.join(' ')}
                    </span>
                  </p>
                </div>

                {/* Prominent "Shop This Look" Luxury Capsule CTA */}
                <button
                  type="button"
                  data-testid="rilz-shop-look-btn"
                  onClick={() => onOpenProduct(activeProduct)}
                  className="w-full h-11 sm:h-12 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] border border-[#FAF4EC]/25 font-semibold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{t.rilzVideos.shopLookBtn}</span>
                  <span className="text-xs opacity-90 tabular-nums">
                    · {t.common.currency}
                    {activeProduct.price}
                  </span>
                </button>

                {/* Sleek Editorial Progress Indicator */}
                <div
                  aria-hidden="true"
                  className="w-full h-1 rounded-full bg-[#FFFBF6]/25 overflow-hidden mt-0.5"
                >
                  <div
                    className="h-full rounded-full bg-[var(--color-brand-secondary)] transition-[width] duration-200"
                    style={{ width: `${Math.max(12, progressPercent)}%` }}
                  />
                </div>
              </div>

              {/* Inline Comments Drawer */}
              <AnimatePresence>
                {commentsOpen && (
                  <motion.div
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                    transition={{ duration: 0.22 }}
                    role="dialog"
                    aria-label={t.rilzVideos.commentsTitle}
                    data-testid="rilz-comments-drawer"
                    className="absolute inset-x-0 bottom-0 z-30 max-h-[72%] flex flex-col rounded-t-[26px] bg-[var(--color-modal)] text-[var(--color-text-primary)] border-t border-[var(--color-border)] shadow-2xl"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border-subtle)]">
                      <h2 className="font-display text-lg font-semibold text-[var(--color-text-primary)]">
                        <AtelierProximityText>{t.rilzVideos.commentsTitle}</AtelierProximityText>{' '}
                        <span className="text-xs font-sans font-medium text-[var(--color-text-muted)] tabular-nums">
                          ({displayedCommentCount})
                        </span>
                      </h2>
                      <button
                        type="button"
                        aria-label={t.rilzVideos.closeCommentsAria}
                        onClick={() => setCommentsOpen(false)}
                        className="w-9 h-9 rounded-full hover:bg-[var(--color-hover)] flex items-center justify-center text-[var(--color-text-secondary)]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                      {allComments.length === 0 ? (
                        <p className="text-xs text-[var(--color-text-muted)] text-center py-6">
                          {t.rilzVideos.commentsEmpty}
                        </p>
                      ) : (
                        allComments.map((comment) => (
                          <div
                            key={comment.id}
                            className="rounded-2xl bg-[var(--color-background)] border border-[var(--color-border-subtle)] px-3.5 py-2.5 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-semibold text-[var(--color-text-primary)]">
                                {comment.authorName}
                              </span>
                              <span className="text-[var(--color-text-muted)]">
                                {comment.createdAtLabel}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                              {comment.text}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={handleSubmitComment}
                      className="p-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)] space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={commentInput}
                          onChange={(e) => {
                            setCommentInput(e.target.value);
                            if (commentError) setCommentError(null);
                          }}
                          placeholder={t.rilzVideos.commentPlaceholder}
                          aria-label={t.rilzVideos.commentPlaceholder}
                          data-testid="rilz-comment-input"
                          className="flex-1 h-10 px-4 rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)]"
                        />
                        <button
                          type="submit"
                          aria-label={t.rilzVideos.commentSendAria}
                          data-testid="rilz-comment-submit"
                          className="w-10 h-10 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] flex items-center justify-center shrink-0 transition-colors"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                      {commentError && (
                        <p
                          role="alert"
                          data-testid="rilz-comment-error"
                          className="text-[11px] font-medium text-[var(--color-error-text)] px-2"
                        >
                          {commentError}
                        </p>
                      )}
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        {/* Desktop Right-Edge Controls: Vertical Swipe Arrows + Interaction Stack */}
        {activeReel && (
          <div className="hidden sm:flex flex-col items-center justify-between h-[480px] py-2 shrink-0">
            {/* Up / Down Reel Navigation */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                aria-label={t.rilzVideos.prevReelAria}
                data-testid="rilz-prev-btn"
                onClick={() => handleStepReel(-1)}
                className="w-11 h-11 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-selected)] text-[var(--color-text-primary)] hover:text-[var(--color-ink-on-pink)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] flex items-center justify-center active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                <ChevronUp className="w-5 h-5" strokeWidth={2} />
              </button>
              <span className="text-[11px] font-semibold tabular-nums text-[var(--color-text-muted)]">
                {safeIndex + 1}/{visibleReels.length}
              </span>
              <button
                type="button"
                aria-label={t.rilzVideos.nextReelAria}
                data-testid="rilz-next-btn"
                onClick={() => handleStepReel(1)}
                className="w-11 h-11 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-selected)] text-[var(--color-text-primary)] hover:text-[var(--color-ink-on-pink)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] flex items-center justify-center active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                <ChevronDown className="w-5 h-5" strokeWidth={2} />
              </button>
            </div>

            {/* Refined Vertical Interaction Stack */}
            <div className="flex flex-col items-center gap-4">
              {/* Like */}
              <button
                type="button"
                aria-label={t.rilzVideos.likeAria}
                aria-pressed={isLiked}
                data-testid="rilz-like-btn"
                onClick={() => onToggleLikeReel(activeReel.id)}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] rounded-xl"
              >
                <span
                  className={`w-11 h-11 rounded-full border shadow-[var(--shadow-sm)] flex items-center justify-center transition-colors ${
                    isLiked
                      ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-secondary)] text-[var(--color-heart)]'
                      : 'bg-[var(--color-surface)] group-hover:bg-[var(--color-hover)] border-[var(--color-border)] text-[var(--color-text-primary)]'
                  }`}
                >
                  <Heart
                    className="w-5 h-5"
                    fill={isLiked ? 'currentColor' : 'none'}
                    strokeWidth={2}
                  />
                </span>
                <span
                  data-testid="rilz-like-count"
                  className="text-xs font-semibold tabular-nums text-[var(--color-text-secondary)]"
                >
                  {displayedLikeCount}
                </span>
              </button>

              {/* Comment */}
              <button
                type="button"
                aria-label={t.rilzVideos.commentAria}
                aria-expanded={commentsOpen}
                data-testid="rilz-comment-btn"
                onClick={() => setCommentsOpen((prev) => !prev)}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] rounded-xl"
              >
                <span
                  className={`w-11 h-11 rounded-full border shadow-[var(--shadow-sm)] flex items-center justify-center transition-colors ${
                    commentsOpen
                      ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-secondary)] text-[var(--color-brand-accent)]'
                      : 'bg-[var(--color-surface)] group-hover:bg-[var(--color-hover)] border-[var(--color-border)] text-[var(--color-text-primary)]'
                  }`}
                >
                  <MessageCircle className="w-5 h-5" strokeWidth={2} />
                </span>
                <span
                  data-testid="rilz-comment-count"
                  className="text-xs font-semibold tabular-nums text-[var(--color-text-secondary)]"
                >
                  {displayedCommentCount}
                </span>
              </button>

              {/* Save */}
              <button
                type="button"
                aria-label={isSaved ? t.rilzVideos.savedBtn : t.rilzVideos.saveBtn}
                aria-pressed={isSaved}
                data-testid="rilz-save-btn"
                onClick={() => onToggleSaveReel(activeReel.id)}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] rounded-xl"
              >
                <span
                  className={`w-11 h-11 rounded-full border shadow-[var(--shadow-sm)] flex items-center justify-center transition-colors ${
                    isSaved
                      ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-secondary)] text-[var(--color-brand-accent)]'
                      : 'bg-[var(--color-surface)] group-hover:bg-[var(--color-hover)] border-[var(--color-border)] text-[var(--color-text-primary)]'
                  }`}
                >
                  <Bookmark
                    className="w-5 h-5"
                    fill={isSaved ? 'currentColor' : 'none'}
                    strokeWidth={2}
                  />
                </span>
                <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                  {isSaved ? t.rilzVideos.savedBtn : t.rilzVideos.saveBtn}
                </span>
              </button>

              {/* Share */}
              <button
                type="button"
                aria-label={t.rilzVideos.shareBtn}
                data-testid="rilz-share-btn"
                onClick={handleShare}
                className="flex flex-col items-center gap-1 group active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] rounded-xl"
              >
                <span className="w-11 h-11 rounded-full bg-[var(--color-surface)] group-hover:bg-[var(--color-hover)] border border-[var(--color-border)] text-[var(--color-text-primary)] shadow-[var(--shadow-sm)] flex items-center justify-center transition-colors">
                  <Share2 className="w-5 h-5" strokeWidth={2} />
                </span>
                <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                  {t.rilzVideos.shareBtn}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Store-Owner-Only Add Video Composer Modal */}
      <AnimatePresence>
        {isStoreOwner && isAddModalOpen && effectiveStore && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setModalOpen(false);
              }
            }}
            className="fixed inset-0 z-[65] flex items-center justify-center p-3 sm:p-5 bg-[#21171B]/65 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="rilz-add-video-title"
              data-testid="rilz-add-video-modal"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-2xl rounded-[30px] bg-[var(--color-modal)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-2xl overflow-hidden my-auto"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 px-5 sm:px-7 pt-5 pb-4 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-secondary)] px-3 py-1 text-[11px] font-semibold text-[var(--color-brand-accent)]">
                    <Video className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{effectiveStore.name[language]}</span>
                  </div>
                  <h2
                    id="rilz-add-video-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]"
                  >
                    <AtelierProximityText>{t.rilzVideos.addVideo.modalTitle}</AtelierProximityText>
                  </h2>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    {t.rilzVideos.addVideo.modalSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label={t.common.close}
                  data-testid="rilz-add-video-close"
                  onClick={() => setModalOpen(false)}
                  className="w-11 h-11 rounded-full bg-[var(--color-background-secondary)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-primary)] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Composer Body */}
              <form
                onSubmit={handlePublishReel}
                className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[1fr_205px] gap-5 max-h-[calc(100dvh-10rem)] overflow-y-auto"
              >
                <div className="space-y-4">
                  {/* Source Mode Switch */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)]">
                    <button
                      type="button"
                      data-testid="rilz-video-mode-upload"
                      onClick={() => {
                        setSourceMode('upload');
                        setAddVideoError(null);
                      }}
                      className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-all ${
                        sourceMode === 'upload'
                          ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t.rilzVideos.addVideo.modeUploadLabel}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="rilz-video-mode-url"
                      onClick={() => {
                        setSourceMode('url');
                        setAddVideoError(null);
                      }}
                      className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-all ${
                        sourceMode === 'url'
                          ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>{t.rilzVideos.addVideo.modeUrlLabel}</span>
                    </button>
                  </div>

                  {sourceMode === 'upload' ? (
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[var(--color-text-primary)]">
                        {t.rilzVideos.addVideo.fileInputLabel}
                      </label>
                      <label
                        htmlFor="rilz-owner-video-file"
                        className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--color-border)] hover:border-[var(--color-brand-accent)] bg-[var(--color-background-secondary)]/70 px-4 py-5 text-center cursor-pointer transition-colors"
                      >
                        <Upload className="w-5 h-5 text-[var(--color-brand-accent)]" />
                        <span className="text-xs font-semibold text-[var(--color-text-primary)]">
                          {draftFileName
                            ? `${t.rilzVideos.addVideo.fileSelectedLabel}: ${draftFileName}`
                            : t.rilzVideos.addVideo.fileInputLabel}
                        </span>
                        <span className="text-[11px] text-[var(--color-text-muted)]">
                          {t.rilzVideos.addVideo.fileHint}
                        </span>
                        <input
                          ref={fileInputRef}
                          id="rilz-owner-video-file"
                          data-testid="rilz-video-file-input"
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime,video/*"
                          onChange={handleVideoFileSelect}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="rilz-owner-video-url"
                        className="block text-xs font-semibold text-[var(--color-text-primary)]"
                      >
                        {t.rilzVideos.addVideo.urlInputLabel}
                      </label>
                      <input
                        id="rilz-owner-video-url"
                        data-testid="rilz-video-url-input"
                        type="url"
                        dir="ltr"
                        value={draftVideoUrl}
                        onChange={(e) => {
                          setDraftVideoUrl(e.target.value);
                          setDraftFileName('');
                          if (addVideoError) setAddVideoError(null);
                        }}
                        placeholder={t.rilzVideos.addVideo.urlPlaceholder}
                        className="w-full h-11 px-4 rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)]"
                      />
                    </div>
                  )}

                  {/* Linked Boutique Product */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="rilz-owner-video-product"
                      className="block text-xs font-semibold text-[var(--color-text-primary)]"
                    >
                      {t.rilzVideos.addVideo.selectProductLabel}
                    </label>
                    <select
                      id="rilz-owner-video-product"
                      data-testid="rilz-video-product-select"
                      value={effectiveProductId}
                      onChange={(e) => {
                        setDraftProductId(e.target.value);
                        if (addVideoError) setAddVideoError(null);
                      }}
                      className="w-full h-11 px-4 rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-xs font-medium text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-input-focus)]"
                    >
                      {storeOwnedProducts.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name[language]} · {t.common.currency}
                          {product.price}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Editorial Caption */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="rilz-owner-video-caption"
                        className="text-xs font-semibold text-[var(--color-text-primary)]"
                      >
                        {t.rilzVideos.addVideo.captionLabel}
                      </label>
                      <span className="text-[11px] tabular-nums text-[var(--color-text-muted)]">
                        {draftCaption.trim().length}/220
                      </span>
                    </div>
                    <textarea
                      id="rilz-owner-video-caption"
                      data-testid="rilz-video-caption-input"
                      rows={3}
                      maxLength={240}
                      value={draftCaption}
                      onChange={(e) => {
                        setDraftCaption(e.target.value);
                        if (addVideoError) setAddVideoError(null);
                      }}
                      placeholder={t.rilzVideos.addVideo.captionPlaceholder}
                      className="w-full p-3.5 rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)] resize-none"
                    />
                  </div>

                  {/* Hashtags */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="rilz-owner-video-hashtags"
                      className="block text-xs font-semibold text-[var(--color-text-primary)]"
                    >
                      {t.rilzVideos.addVideo.hashtagsLabel}
                    </label>
                    <input
                      id="rilz-owner-video-hashtags"
                      data-testid="rilz-video-hashtags-input"
                      type="text"
                      value={draftHashtags}
                      onChange={(e) => setDraftHashtags(e.target.value)}
                      placeholder={t.rilzVideos.addVideo.hashtagsPlaceholder}
                      className="w-full h-11 px-4 rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)]"
                    />
                  </div>

                  {addVideoError && (
                    <p
                      role="alert"
                      data-testid="rilz-add-video-error"
                      className="rounded-2xl bg-[var(--color-error-bg)] text-[var(--color-error-text)] px-3.5 py-2.5 text-xs font-medium"
                    >
                      {addVideoError}
                    </p>
                  )}

                  {/* Footer Actions */}
                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="min-h-[44px] px-5 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-hover)] text-[var(--color-button-secondary-text)] border border-[var(--color-border)] text-xs font-semibold transition-colors"
                    >
                      {t.rilzVideos.addVideo.cancelBtn}
                    </button>
                    <button
                      type="submit"
                      data-testid="rilz-publish-video-btn"
                      className="min-h-[44px] inline-flex items-center gap-2 px-6 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] text-xs font-semibold shadow-sm transition-colors"
                    >
                      <Video className="w-4 h-4" />
                      <span>{t.rilzVideos.addVideo.publishBtn}</span>
                    </button>
                  </div>
                </div>

                {/* Vertical 9:16 Live Preview Column */}
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
                    {t.rilzVideos.addVideo.previewTitle}
                  </p>
                  <div className="w-full max-w-[205px] mx-auto aspect-[9/16] rounded-[22px] overflow-hidden bg-[#21171B] border border-[var(--color-border)] flex items-center justify-center relative">
                    {previewUrlValid ? (
                      <video
                        data-testid="rilz-video-preview-player"
                        src={draftVideoUrl.trim()}
                        autoPlay
                        loop
                        controls
                        muted
                        playsInline
                        onLoadedMetadata={(e) => {
                          const dur = e.currentTarget.duration;
                          if (Number.isFinite(dur) && dur > 1) {
                            setDraftDurationSeconds(Math.round(dur));
                          }
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="p-4 text-center space-y-2 text-[#FAF4EC]/75">
                        <Film className="w-7 h-7 mx-auto opacity-80" strokeWidth={1.6} />
                        <p className="text-[11px] leading-relaxed">
                          {t.rilzVideos.addVideo.previewEmpty}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export { toggleIdInList };
