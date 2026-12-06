import type {
  LocalizedText,
  Product,
  Store,
  StoreEditorialMediaKey,
  UserRole,
} from './types';

export type RilzFeedTab = 'for_you' | 'following' | 'latest';

export interface RilzComment {
  id: string;
  authorName: string;
  text: string;
  createdAtLabel: string;
}

export interface RilzVideoReel {
  id: string;
  storeId: string;
  productId: string;
  atelierCategory: LocalizedText;
  caption: LocalizedText;
  hashtags: string[];
  mediaKey: StoreEditorialMediaKey;
  avatarMediaKey: StoreEditorialMediaKey;
  customVideoUrl?: string;
  baseLikes: number;
  initialCommentCount: number;
  baseComments: RilzComment[];
  durationSeconds: number;
  publishedOrder: number;
  verified: boolean;
}

export const SEED_RILZ_REELS: RilzVideoReel[] = [
  {
    id: 'reel-lumiere-aura',
    storeId: 'store-lumiere',
    productId: 'prod-1',
    atelierCategory: {
      en: 'Parisian Atelier',
      fr: 'Atelier Parisien',
      ar: 'أتيليه باريسي',
    },
    caption: {
      en: "Aurore Draped Silk Evening Gown — Hand-draped in our Parisian atelier for candlelit movement.",
      fr: "Robe du Soir Aurore en Soie Drapée — Drapée main dans notre atelier parisien.",
      ar: "فستان سهرة أورور من الحرير المنسدل — تصميم وتشكيل يدوي في أتيليه باريس لإطلالة مسائية ساحرة.",
    },
    hashtags: ['#HauteCouture', '#SilkGown', '#RILZ'],
    mediaKey: 'dress_silk_evening',
    avatarMediaKey: 'atelier_lumiere_silk_craft',
    baseLikes: 14299,
    initialCommentCount: 384,
    baseComments: [
      {
        id: 'cmt-1',
        authorName: 'Salma A.',
        text: 'The champagne mulberry silk drape catches the studio light so gracefully.',
        createdAtLabel: '2h',
      },
      {
        id: 'cmt-2',
        authorName: 'Camille R.',
        text: 'Tried MASA Smart Fit on this piece — recommended S and it nailed the bias waist.',
        createdAtLabel: '5h',
      },
    ],
    durationSeconds: 18,
    publishedOrder: 5,
    verified: true,
  },
  {
    id: 'reel-nour-safiya',
    storeId: 'store-nour-atelier',
    productId: 'prod-2',
    atelierCategory: {
      en: 'Modest Couture',
      fr: 'Couture Modeste',
      ar: 'أزياء محتشمة فاخرة',
    },
    caption: {
      en: "Safiya Pearl-Cuff Champagne Abaya — Breathable linen-silk with hand-sewn freshwater pearls.",
      fr: "Abaya Safiya Champagne — Lin et soie respirants avec poignets ornés de perles d'eau douce.",
      ar: "عباية صفية بلون الشامبانيا — مزيج كتان وحرير مسامي مع تطريز يدوي بلآلئ المياه العذبة.",
    },
    hashtags: ['#ModestCouture', '#PearlDetails', '#NourAtelier'],
    mediaKey: 'abaya_champagne_linen',
    avatarMediaKey: 'atelier_nour_pearl_craft',
    baseLikes: 9840,
    initialCommentCount: 218,
    baseComments: [
      {
        id: 'cmt-3',
        authorName: 'Noura M.',
        text: 'The pearl cuff detailing elevates modest tailoring to pure quiet luxury.',
        createdAtLabel: '1h',
      },
    ],
    durationSeconds: 16,
    publishedOrder: 6,
    verified: true,
  },
  {
    id: 'reel-azur-coat',
    storeId: 'store-azur-resort',
    productId: 'prod-5',
    atelierCategory: {
      en: 'Winter Capsule',
      fr: 'Capsule Hiver',
      ar: 'مجموعة الشتاء',
    },
    caption: {
      en: "Val d'Isère Burgundy Cashmere Coat — Double-faced tailoring paired with sage silk foulard.",
      fr: "Manteau Cachemire Bordeaux — Coupe double face et foulard en soie vert sauge.",
      ar: "معطف كشمير عنابي شتوي — تفصيل مزدوج فاخر من الصوف والكشمير مع وشاح حريري.",
    },
    hashtags: ['#WinterAtelier', '#BurgundyWool', '#AzurSol'],
    mediaKey: 'winter_burgundy_coat',
    avatarMediaKey: 'atelier_azur_fabric_archive',
    baseLikes: 11420,
    initialCommentCount: 164,
    baseComments: [
      {
        id: 'cmt-4',
        authorName: 'Claire D.',
        text: 'Deep burgundy and warm ivory knitwear is my favorite RILZ palette.',
        createdAtLabel: '4h',
      },
    ],
    durationSeconds: 20,
    publishedOrder: 4,
    verified: true,
  },
  {
    id: 'reel-aurelia-crown',
    storeId: 'store-aurelia-jewels',
    productId: 'prod-10',
    atelierCategory: {
      en: 'Fine Jewelry Atelier',
      fr: 'Haute Joaillerie',
      ar: 'أتيليه المجوهرات والتيجان',
    },
    caption: {
      en: "Botanical Pearl Hair Crown & Étoile Finery — Hand-wired gilded brass leaves and luminous pearl.",
      fr: "Couronne Florale aux Perles — Feuillage doré façonné à la main et perles lumineuses.",
      ar: "تاج وطوق شعر ذهبي مزين باللؤلؤ — أوراق مصاغة يدوياً لإطلالات السهرة والمناسبات.",
    },
    hashtags: ['#BridalFinery', '#PearlCrown', '#Aurelia'],
    mediaKey: 'atelier_aurelia_crown_studio',
    avatarMediaKey: 'atelier_aurelia_horology_craft',
    baseLikes: 7620,
    initialCommentCount: 129,
    baseComments: [
      {
        id: 'cmt-5',
        authorName: 'Hana K.',
        text: 'Paired this wreath with the ivory silk gown for an effortless reception look.',
        createdAtLabel: '6h',
      },
    ],
    durationSeconds: 15,
    publishedOrder: 3,
    verified: true,
  },
  {
    id: 'reel-lumiere-rivegauche',
    storeId: 'store-lumiere',
    productId: 'prod-3',
    atelierCategory: {
      en: 'Parisian Minimal',
      fr: 'Minimaliste Parisien',
      ar: 'أناقة باريسية يومية',
    },
    caption: {
      en: "Rive Gauche Ivory Tailored Set — Crisp organic linen blazer with fluid pleated trousers.",
      fr: "Ensemble Rive Gauche Ivoire — Blazer en lin bio et pantalon fluide plissé.",
      ar: "طقم بليزر كاجوال عاجي — كتان عضوي مصقول مع بنطال واسع بكسرات باريسية.",
    },
    hashtags: ['#TailoredLinen', '#ParisianChic', '#RILZ'],
    mediaKey: 'casual_parisian_set',
    avatarMediaKey: 'atelier_lumiere_couture_atelier',
    baseLikes: 8510,
    initialCommentCount: 95,
    baseComments: [
      {
        id: 'cmt-6',
        authorName: 'Lina T.',
        text: 'Ideal for gallery mornings and evening dinners alike.',
        createdAtLabel: '9h',
      },
    ],
    durationSeconds: 17,
    publishedOrder: 2,
    verified: true,
  },
  {
    id: 'reel-azur-riviera',
    storeId: 'store-azur-resort',
    productId: 'prod-4',
    atelierCategory: {
      en: 'Summer Resort',
      fr: 'Édition Été',
      ar: 'مجموعة الصيف',
    },
    caption: {
      en: "Riviera Cerulean Smocked Dress — Sunlit organic linen crafted for Mediterranean escapes.",
      fr: "Robe Céruléenne Riviera — Lin bio aérien avec bustier smocké artisanal.",
      ar: "فستان ميدي سماوي صيفي — كتان عضوي خفيف بقصة مريحة لأيام الصيف المشرقة.",
    },
    hashtags: ['#SummerEdit', '#CeruleanLinen', '#ResortWear'],
    mediaKey: 'summer_cerulean_dress',
    avatarMediaKey: 'atelier_azur_fabric_archive',
    baseLikes: 6930,
    initialCommentCount: 112,
    baseComments: [],
    durationSeconds: 14,
    publishedOrder: 1,
    verified: true,
  },
];

export function canUserAddRilzVideo(role: UserRole): boolean {
  return role === 'store_owner';
}

export function normalizeReelHashtags(raw: string): string[] {
  const tokens = raw
    .split(/[\s,]+/)
    .map((token) => token.trim().replace(/^#+/, ''))
    .filter((token) => token.length > 0)
    .slice(0, 5);

  const unique: string[] = [];
  for (const token of tokens) {
    const tag = `#${token}`;
    if (!unique.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
      unique.push(tag);
    }
  }
  return unique;
}

export type NewReelValidationError =
  | 'unauthorized'
  | 'missing_video'
  | 'invalid_video_url'
  | 'missing_caption'
  | 'caption_too_long'
  | 'missing_product';

export function isValidVideoSourceUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:video/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateNewReelInput(params: {
  role: UserRole;
  videoUrl: string;
  caption: string;
  productId: string;
  storeId: string;
}): { valid: true } | { valid: false; errorKey: NewReelValidationError } {
  if (!canUserAddRilzVideo(params.role)) {
    return { valid: false, errorKey: 'unauthorized' };
  }
  const trimmedVideo = params.videoUrl.trim();
  if (!trimmedVideo) {
    return { valid: false, errorKey: 'missing_video' };
  }
  if (!isValidVideoSourceUrl(trimmedVideo)) {
    return { valid: false, errorKey: 'invalid_video_url' };
  }
  const trimmedCaption = params.caption.trim();
  if (trimmedCaption.length < 4) {
    return { valid: false, errorKey: 'missing_caption' };
  }
  if (trimmedCaption.length > 220) {
    return { valid: false, errorKey: 'caption_too_long' };
  }
  if (!params.productId.trim() || !params.storeId.trim()) {
    return { valid: false, errorKey: 'missing_product' };
  }
  return { valid: true };
}

export function buildCustomRilzReel(params: {
  store: Store;
  product: Product;
  videoUrl: string;
  caption: string;
  hashtagsRaw: string;
  durationSeconds?: number;
}): RilzVideoReel {
  const cleanCaption = params.caption.trim();
  const hashtags = normalizeReelHashtags(params.hashtagsRaw);
  const safeDuration =
    typeof params.durationSeconds === 'number' &&
    Number.isFinite(params.durationSeconds) &&
    params.durationSeconds > 1
      ? Math.round(params.durationSeconds)
      : 18;

  return {
    id: `reel-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    storeId: params.store.id,
    productId: params.product.id,
    atelierCategory: params.store.tagline,
    caption: {
      en: cleanCaption,
      fr: cleanCaption,
      ar: cleanCaption,
    },
    hashtags: hashtags.length > 0 ? hashtags : ['#RILZ'],
    mediaKey: params.product.imageKey,
    avatarMediaKey: params.store.coverImageKey,
    customVideoUrl: params.videoUrl.trim(),
    baseLikes: 1,
    initialCommentCount: 0,
    baseComments: [],
    durationSeconds: safeDuration,
    publishedOrder: Date.now(),
    verified: true,
  };
}

export function filterReelsByFeedTab(
  reels: RilzVideoReel[],
  tab: RilzFeedTab,
  followedStoreIds: string[]
): RilzVideoReel[] {
  if (tab === 'following') {
    const followedSet = new Set(followedStoreIds);
    return reels.filter((reel) => followedSet.has(reel.storeId));
  }
  if (tab === 'latest') {
    return [...reels].sort((a, b) => b.publishedOrder - a.publishedOrder);
  }
  return reels;
}

export function cycleReelIndex(
  currentIndex: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  const normalizedCurrent = ((currentIndex % total) + total) % total;
  return (((normalizedCurrent + delta) % total) + total) % total;
}

export function toggleIdInList(ids: string[], targetId: string): string[] {
  if (ids.includes(targetId)) {
    return ids.filter((id) => id !== targetId);
  }
  return [...ids, targetId];
}

export function formatCompactCount(count: number): string {
  const safe = Math.max(0, Math.floor(count));
  if (safe >= 1_000_000) {
    const tenths = Math.floor(safe / 100_000) / 10;
    return `${tenths.toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (safe >= 1_000) {
    const tenths = Math.floor(safe / 100) / 10;
    return `${tenths.toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(safe);
}

export function validateReelComment(raw: string): {
  valid: boolean;
  trimmed: string;
  reason?: 'empty' | 'too_long';
} {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { valid: false, trimmed, reason: 'empty' };
  }
  if (trimmed.length > 240) {
    return { valid: false, trimmed, reason: 'too_long' };
  }
  return { valid: true, trimmed };
}

export function computeProgressPercent(
  elapsedSeconds: number,
  durationSeconds: number
): number {
  if (durationSeconds <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, elapsedSeconds / durationSeconds));
  return Math.round(ratio * 1000) / 10;
}
