export type Language = 'en' | 'fr' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type UserRole = 'guest' | 'customer' | 'store_owner' | 'admin';

export type MainView =
  | 'home'
  | 'stores'
  | 'create-store'
  | 'womens'
  | 'accessories'
  | 'about'
  | 'my-store'
  | 'admin-panel'
  | 'favorites'
  | 'purchases'
  | 'account';

export type WomensSubTab =
  | 'all'
  | 'dresses'
  | 'abayas'
  | 'casual'
  | 'evening'
  | 'categories';

export type SeasonTheme = 'all' | 'summer' | 'winter';

export type AccessoriesSubTab =
  | 'all'
  | 'watch'
  | 'necklace'
  | 'earrings'
  | 'details';

export type AccessoryDetailOption =
  | 'all'
  | 'evening'
  | 'outing'
  | 'crown'
  | 'wreath';

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
}

export type StoreEditorialMediaKey =
  | Product['imageKey']
  | 'atelier_lumiere_silk_craft'
  | 'atelier_lumiere_couture_atelier'
  | 'atelier_nour_pearl_craft'
  | 'atelier_azur_fabric_archive'
  | 'atelier_aurelia_horology_craft'
  | 'atelier_aurelia_crown_studio';

export interface StoreOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Product {
  id: string;
  storeId: string;
  storeName: string;
  name: LocalizedText;
  description: LocalizedText;
  department: 'womens' | 'accessories';
  womensCategory?: 'dresses' | 'abayas' | 'casual' | 'evening';
  accessoryCategory?: 'watch' | 'necklace' | 'earrings' | 'crown' | 'wreath';
  accessoryOccasion?: 'evening' | 'outing';
  season?: 'summer' | 'winter' | 'all-season';
  price: number;
  originalPrice?: number;
  colors: string[];
  sizes: string[];
  material: LocalizedText;
  style: LocalizedText;
  length: 'mini' | 'midi' | 'maxi' | 'standard';
  stock: number;
  rating: number;
  imageKey:
    | 'dress_silk_evening'
    | 'abaya_champagne_linen'
    | 'casual_parisian_set'
    | 'winter_burgundy_coat'
    | 'summer_cerulean_dress'
    | 'accessories_gold_watch_jewelry';
  customImageUrl?: string;
  badge?: LocalizedText;
  isBestseller?: boolean;
  isExclusiveDrop?: boolean;
  salesCount?: number;
}

export interface Store {
  id: string;
  slug: string;
  name: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  ownerName: string;
  ownerEmail: string;
  accentColor: string;
  bannerTone: string;
  rating: number;
  followers: number;
  monthlyRevenue: number;
  status: 'published' | 'pending';
  shippingPolicy: LocalizedText;
  returnPolicy: LocalizedText;
  coverImageKey: Product['imageKey'];
  logoUrl?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
  price?: number;
  image?: string;
}

export interface AddToCartFlyMeta {
  productId?: string;
  price?: number;
  image?: string;
  sourceEl?: HTMLElement | null;
  sourceImgEl?: HTMLImageElement | null;
  imageSrc?: string;
  fallbackSrc?: string;
  imageFit?: 'cover' | 'contain';
  alt?: string;
  userTriggered?: boolean;
  eventTimeStamp?: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: 'confirmed' | 'preparing' | 'shipped' | 'completed';
  total: number;
  items: Array<{
    productId: string;
    name: LocalizedText;
    storeName: string;
    price: number;
    quantity: number;
    color: string;
    size: string;
    imageKey: Product['imageKey'];
  }>;
  shippingAddress: string;
  paymentMethod: 'card' | 'cod';
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  googleConnected: boolean;
  ownedStoreId?: string;
  city?: string;
  phone?: string;
}

export type AssistantHeight = 'petite' | 'medium' | 'tall';
export type AssistantOutfit = 'evening_gown' | 'chic_abaya' | 'parisian_blazer' | 'casual_silk';
export type AssistantHairStyle = 'flowing' | 'bob' | 'updo' | 'silk_hijab';
export type AssistantAccessory = 'none' | 'pearl_clip' | 'beret' | 'gold_hoops' | 'glasses';
export type AssistantPersonality = 'graceful' | 'playful' | 'editorial';

export type AssistantStateMode =
  | 'guidance'
  | 'chat'
  | 'transition'
  | 'interaction'
  | 'paused'
  | 'jumping'
  | 'card-resting'
  | 'scroll'
  | 'idle'
  | 'tracking';

export type AssistantPosture = 'standing' | 'sitting' | 'jumping';
export type JumpPhase = 'none' | 'anticipation' | 'jumping' | 'landing';

export type AssistantExpression =
  | 'idle'
  | 'happy'
  | 'curious'
  | 'thinking'
  | 'listening'
  | 'speaking'
  | 'excited'
  | 'guiding'
  | 'waving'
  | 'lookingAtUser'
  | 'lookingAtElement'
  | 'lookingAtProduct'
  | 'surprised'
  | 'resting';

export type GuidanceFlowId =
  | 'create-store'
  | 'filter-womens'
  | 'explore-accessories'
  | 'favorites-and-cart'
  | 'customize-settings';

export interface GuidanceStep {
  id: string;
  targetSelector: string;
  requiredView?: MainView;
  waitFor: 'click' | 'input' | 'either';
  instruction: LocalizedText;
  unavailableReason?: LocalizedText;
}

export interface AssistantConfig {
  name: string;
  skinTone: string;
  height: AssistantHeight;
  eyeColor: string;
  hairStyle: AssistantHairStyle;
  hairColor: string;
  outfit: AssistantOutfit;
  outfitColor: string;
  accessory: AssistantAccessory;
  personality: AssistantPersonality;
  enableMouseTracking: boolean;
  enableIdleBehavior: boolean;
  minimized: boolean;
  hidden: boolean;
}

export interface WomensFilterState {
  subTab: WomensSubTab;
  season: SeasonTheme;
  color: string;
  size: string;
  material: string;
  style: string;
  length: string;
  maxPrice: number;
}

export interface AccessoriesFilterState {
  subTab: AccessoriesSubTab;
  detailOption: AccessoryDetailOption;
  color: string;
  specifyDetails: string;
}

export interface AboutVideos {
  en: string | null;
  fr: string | null;
  ar: string | null;
}
