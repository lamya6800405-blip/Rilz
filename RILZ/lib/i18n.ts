import type { Language } from './types';

export interface Translations {
  brandTagline: string;
  nav: {
    home: string;
    stores: string;
    createStore: string;
    womens: string;
    accessories: string;
    about: string;
    myStore: string;
    controlPanel: string;
    backToMain: string;
    searchPlaceholder: string;
    settings: string;
  };
  womensNav: {
    womens: string;
    dresses: string;
    abayas: string;
    casual: string;
    evening: string;
    categories: string;
  };
  womensFilters: {
    title: string;
    season: string;
    allSeasons: string;
    summer: string;
    winter: string;
    summerBadge: string;
    winterBadge: string;
    color: string;
    size: string;
    material: string;
    style: string;
    length: string;
    priceRange: string;
    upTo: string;
    all: string;
    clearAll: string;
    resultsCount: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  accessoriesNav: {
    title: string;
    subtitle: string;
    accessories: string;
    watch: string;
    necklace: string;
    earrings: string;
    details: string;
    detailsTitle: string;
    eveningWear: string;
    outfit: string;
    crown: string;
    wreath: string;
    color: string;
    specifyDetails: string;
    specifyPlaceholder: string;
    resetDetails: string;
  };
  bottomBar: {
    favorites: string;
    purchases: string;
    account: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroLookbookLabel: string;
    heroPrevLook: string;
    heroNextLook: string;
    heroLooks: {
      formal: string;
      evening: string;
      casual: string;
      homewear: string;
      modest: string;
    };
    heroAskLina: string;
    exploreWomens: string;
    openBoutique: string;
    railEyebrow: string;
    railTitle: string;
    railHint: string;
    railFront: string;
    railBack: string;
    railSize: string;
    railSizeSelected: string;
    railSizeBadge: string;
    railSelectSizePrompt: string;
    railAddToCart: string;
    railAddedToCart: string;
    railViewInShop: string;
    railClose: string;
    fabricRoseSilk: string;
    fabricSandLinen: string;
    fabricSummerSky: string;
    fabricWinterWine: string;
    fabricCrimsonRed: string;
    marketplaceTitle: string;
    marketplaceSubtitle: string;
    allStoresFeed: string;
    viewAllStores: string;
  };
  stores: {
    title: string;
    subtitle: string;
    visitStore: string;
    productsCount: string;
    followersCount: string;
    shippingPolicy: string;
    returnPolicy: string;
    storeCatalog: string;
    closeStore: string;
    atelierEyebrow: string;
    philosophyLabel: string;
    inspirationLabel: string;
    playCinemagraph: string;
    pauseCinemagraph: string;
    moodBoardTitle: string;
    moodBoardSubtitle: string;
    paletteLabel: string;
    collectionsLabel: string;
    tabAll: string;
    tabBestsellers: string;
    tabExclusive: string;
    seasonSummer: string;
    seasonWinter: string;
    catEvening: string;
    catDresses: string;
    catCasual: string;
    catAbayas: string;
    catWatches: string;
    catJewelry: string;
    catCrowns: string;
    emptyCollectionTitle: string;
    emptyCollectionDesc: string;
    viewAllCollection: string;
    detailInspect: string;
    exitDetailInspect: string;
    savedCountLabel: string;
    availableSizesLabel: string;
    availableColorsLabel: string;
  };
  createStore: {
    eyebrow: string;
    title: string;
    subtitle: string;
    guestNotice: string;
    signInAsOwner: string;
    ownerVerifiedBadge: string;
    stepLabel: string;
    stepIdentityShort: string;
    stepMerchandiseShort: string;
    stepPreviewShort: string;
    stepIdentity: string;
    stepMerchandise: string;
    stepPreview: string;
    storeNameLabel: string;
    storeNamePlaceholder: string;
    slugLabel: string;
    slugPlaceholder: string;
    slugHint: string;
    slugAvailable: string;
    slugTaken: string;
    slugInvalid: string;
    taglineLabel: string;
    taglinePlaceholder: string;
    accentColorLabel: string;
    customColorLabel: string;
    logoUploadLabel: string;
    logoUploadHint: string;
    logoRemove: string;
    shippingLabel: string;
    shippingPlaceholder: string;
    returnLabel: string;
    returnPlaceholder: string;
    miniPreviewEyebrow: string;
    miniPreviewPlaceholderName: string;
    miniPreviewPlaceholderTagline: string;
    miniPreviewNoPolicies: string;
    miniPreviewPiecesQueued: string;
    continueToMerchandise: string;
    backToIdentity: string;
    continueToPreview: string;
    backToMerchandise: string;
    addProductTitle: string;
    editProductTitle: string;
    productNameLabel: string;
    productNamePlaceholder: string;
    productDescLabel: string;
    productDescPlaceholder: string;
    productPriceLabel: string;
    productPricePlaceholder: string;
    productDeptLabel: string;
    productCategoryLabel: string;
    productSeasonLabel: string;
    productColorLabel: string;
    productSizeLabel: string;
    productSizeHint: string;
    productImageLabel: string;
    productImageUploadBtn: string;
    productImageReplaceBtn: string;
    productImageRemoveBtn: string;
    productImageHint: string;
    productImageSilhouetteNote: string;
    addProductBtn: string;
    saveProductEditBtn: string;
    cancelEditBtn: string;
    addedProductsTitle: string;
    emptyQueueTitle: string;
    emptyQueueDesc: string;
    editItemBtn: string;
    deleteItemBtn: string;
    confirmDeleteBtn: string;
    cancelDeleteBtn: string;
    desktopPreviewBtn: string;
    mobilePreviewBtn: string;
    editStepBtn: string;
    summaryTitle: string;
    summaryCheckNameUrl: string;
    summaryCheckTaglinePalette: string;
    summaryCheckPolicies: string;
    summaryCheckMerchandise: string;
    summaryCheckOwnerAuth: string;
    summaryReadyBadge: string;
    summaryMissingBadge: string;
    summaryEmptyQueueMasa: string;
    publishStoreBtn: string;
    publishingBtn: string;
    publishedTitle: string;
    publishedSuccess: string;
    publishedUrlLabel: string;
    viewStorefrontBtn: string;
    openMyStoreBtn: string;
    createAnotherBtn: string;
    validationStoreName: string;
    validationStoreNameDuplicate: string;
    validationSlug: string;
    validationSlugTaken: string;
    validationTagline: string;
    validationPolicies: string;
    validationProduct: string;
    validationSizes: string;
    validationImageType: string;
    validationImageSize: string;
    masaAskBtn: string;
    masaTitle: string;
    masaLoading: string;
    masaApplyHint: string;
    masaClose: string;
    masaRetry: string;
    masaEmptyNote: string;
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    pillars: Array<{ title: string; desc: string }>;
    videoTitle: string;
    videoSubtitle: string;
    activeVideoLang: string;
    uploadLabel: string;
    uploadHint: string;
    playShowcase: string;
    pauseShowcase: string;
    uploadedCustom: string;
    defaultShowcase: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearanceTitle: string;
    dayMode: string;
    nightMode: string;
    languageTitle: string;
    assistantTitle: string;
    assistantDesc: string;
    assistantName: string;
    skinTone: string;
    height: string;
    heightPetite: string;
    heightMedium: string;
    heightTall: string;
    eyeColor: string;
    clothing: string;
    outfitEvening: string;
    outfitAbaya: string;
    outfitBlazer: string;
    outfitCasual: string;
    clothingColor: string;
    hairStyle: string;
    hairFlowing: string;
    hairBob: string;
    hairUpdo: string;
    hairHijab: string;
    hairColor: string;
    accessory: string;
    accessoryNone: string;
    accessoryPearl: string;
    accessoryBeret: string;
    accessoryHoops: string;
    accessoryGlasses: string;
    personality: string;
    personalityGraceful: string;
    personalityPlayful: string;
    personalityEditorial: string;
    mouseTrackingToggle: string;
    idleBehaviorToggle: string;
    companionVisibilityToggle: string;
    saveClose: string;
  };
  assistant: {
    greetingPrefix: string;
    greetingBody: string;
    placeholder: string;
    send: string;
    quickPrompts: string[];
    peekingLabel: string;
    openAssistant: string;
    closeAssistant: string;
    minimizeAssistant: string;
    restoreAssistant: string;
    nextStep: string;
    exitGuide: string;
    stepLabel: string;
    ofLabel: string;
    guideComplete: string;
    waitingForAction: string;
    guideChipCreateStore: string;
    guideChipFilterWomens: string;
    guideChipFavorites: string;
  };
  auth: {
    signInSignUpTitle: string;
    signInSignUpSubtitle: string;
    signInTab: string;
    signUpTab: string;
    googleButton: string;
    fullNameLabel: string;
    emailLabel: string;
    selectLoginType: string;
    roles: {
      guest: { title: string; desc: string };
      customer: { title: string; desc: string };
      store_owner: { title: string; desc: string };
      admin: { title: string; desc: string };
    };
    guestActionBlocked: string;
    continueWithGoogle: string;
    switchAccount: string;
    signOut: string;
    registeredMember: string;
    guestStatusTitle: string;
    guestStatusDesc: string;
  };
  account: {
    title: string;
    profileDetails: string;
    roleLabel: string;
    emailLabel: string;
    cityLabel: string;
    phoneLabel: string;
    savedCount: string;
    ordersCount: string;
    saveProfile: string;
    savedToast: string;
  };
  favorites: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    browseNow: string;
    remove: string;
    moveToBag: string;
  };
  purchases: {
    title: string;
    currentBagTab: string;
    recentOrdersTab: string;
    emptyBagTitle: string;
    emptyBagDesc: string;
    subtotal: string;
    shipping: string;
    free: string;
    total: string;
    addressLabel: string;
    paymentMethodLabel: string;
    payCard: string;
    payCod: string;
    placeOrder: string;
    orderPlaced: string;
    emptyOrders: string;
    orderNumber: string;
    statusConfirmed: string;
    statusPreparing: string;
    statusShipped: string;
    statusCompleted: string;
  };
  productModal: {
    selectColor: string;
    selectSize: string;
    material: string;
    style: string;
    length: string;
    inStock: string;
    addToBag: string;
    addedToBag: string;
    saveFavorite: string;
    savedFavorite: string;
    visitStore: string;
    tryOnTitle: string;
    tryOnDesc: string;
    tryOnBtn: string;
    tryOnActive: string;
    smartSizeLabel: string;
  };
  ownerDashboard: {
    title: string;
    subtitle: string;
    totalRevenue: string;
    totalOrders: string;
    activeProducts: string;
    storeFollowers: string;
    manageProducts: string;
    recentStoreOrders: string;
    createNewStoreCta: string;
    stockLabel: string;
  };
  adminDashboard: {
    title: string;
    subtitle: string;
    platformRevenue: string;
    activeStores: string;
    totalOrders: string;
    aiCreditsUsed: string;
    storesManagement: string;
    approveStore: string;
    publishedBadge: string;
    pendingBadge: string;
    revenueShare: string;
    subscriptionPlan: string;
  };
  common: {
    currency: string;
    close: string;
    searchResultsFor: string;
    noSearchResults: string;
    storeLabel: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandTagline: 'AI Women\'s Fashion Platform',
    nav: {
      home: 'Home',
      stores: 'Stores',
      createStore: 'Create a Store',
      womens: 'Women\'s',
      accessories: 'Accessories',
      about: 'About Us',
      myStore: 'My Store',
      controlPanel: 'Control Panel',
      backToMain: 'Main Menu',
      searchPlaceholder: 'Search dresses, stores...',
      settings: 'Settings',
    },
    womensNav: {
      womens: 'Women\'s',
      dresses: 'Dresses',
      abayas: 'Abayas',
      casual: 'Casual Wear',
      evening: 'Evening Wear',
      categories: 'Categories',
    },
    womensFilters: {
      title: 'Refine Women\'s Collection',
      season: 'Season Palette',
      allSeasons: 'All Seasons',
      summer: 'Summer',
      winter: 'Winter',
      summerBadge: 'Summer Cerulean Palette Active',
      winterBadge: 'Winter Burgundy Palette Active',
      color: 'Color',
      size: 'Size',
      material: 'Material',
      style: 'Style',
      length: 'Length',
      priceRange: 'Max Price',
      upTo: 'Up to',
      all: 'All',
      clearAll: 'Reset Filters',
      resultsCount: 'pieces curated',
      emptyTitle: 'No pieces match your exact criteria',
      emptyDesc: 'Adjust color, material, or price range to explore more creations.',
    },
    accessoriesNav: {
      title: 'Signature Accessories Atelier',
      subtitle: 'Curated timepieces, fine necklaces, sculptural earrings, and bespoke occasion details.',
      accessories: 'Accessories',
      watch: 'Watch',
      necklace: 'Necklace',
      earrings: 'Earrings',
      details: 'Details',
      detailsTitle: 'Occasion & Detail Refinement',
      eveningWear: 'Evening Wear',
      outfit: 'Outfit',
      crown: 'Crown',
      wreath: 'Wreath',
      color: 'Color',
      specifyDetails: 'Specify Details',
      specifyPlaceholder: 'e.g. pearl inlay, brushed rose gold, floral filigree...',
      resetDetails: 'Reset Details',
    },
    bottomBar: {
      favorites: 'Favorites',
      purchases: 'My Purchases',
      account: 'My Account',
    },
    home: {
      heroEyebrow: 'RILZ Couture House · Autumn–Winter Editorial',
      heroTitle: 'Tailored quietude across independent fashion houses',
      heroSubtitle:
        'Discover curated womenswear ateliers, browse signature RILZ seasonal looks in the editorial lookbook, or launch your own fashion boutique.',
      heroLookbookLabel: 'Seasonal Lookbook',
      heroPrevLook: 'Previous fashion look',
      heroNextLook: 'Next fashion look',
      heroLooks: {
        formal: 'Formal Style',
        evening: 'Evening Elegance',
        casual: 'Everyday Chic',
        homewear: 'Homewear',
        modest: 'Modest Fashion',
      },
      heroAskLina: 'Style with',
      exploreWomens: 'Explore Women\'s',
      openBoutique: 'Create a Store',
      railEyebrow: "WOMEN'S · HANG ON THE RAIL",
      railTitle: 'The Atelier Rail',
      railHint: 'Drag or scroll horizontally',
      railFront: 'Front',
      railBack: 'Back',
      railSize: 'Size',
      railSizeSelected: 'Size {size} selected',
      railSizeBadge: 'Size {size}',
      railSelectSizePrompt: 'Please select a size',
      railAddToCart: 'Add to cart',
      railAddedToCart: 'Added ✓',
      railViewInShop: 'View in the shop',
      railClose: 'Close ×',
      fabricRoseSilk: 'Blush Silk',
      fabricSandLinen: 'Champagne Sand',
      fabricSummerSky: 'Summer Cerulean',
      fabricWinterWine: 'Winter Burgundy',
      fabricCrimsonRed: 'Crimson Red',
      marketplaceTitle: 'Curated Marketplace Feed',
      marketplaceSubtitle: 'Fresh arrivals across independent RILZ fashion houses',
      allStoresFeed: 'All Boutiques',
      viewAllStores: 'View All Stores',
    },
    stores: {
      title: 'Independent Fashion Houses',
      subtitle: 'Each RILZ store operates its own curated storefront, palette, and bespoke policies.',
      visitStore: 'Open Storefront',
      productsCount: 'items',
      followersCount: 'followers',
      shippingPolicy: 'Shipping Policy',
      returnPolicy: 'Returns & Exchanges',
      storeCatalog: 'Boutique Collection',
      closeStore: 'Close Window',
      atelierEyebrow: 'Atelier Story',
      philosophyLabel: 'Design Philosophy',
      inspirationLabel: 'Collection Inspiration',
      playCinemagraph: 'Play Atelier Motion',
      pauseCinemagraph: 'Pause Motion',
      moodBoardTitle: 'Atelier Mood Board',
      moodBoardSubtitle: 'Textures, tones, and silhouettes guiding this house',
      paletteLabel: 'House Palette',
      collectionsLabel: 'Collections',
      tabAll: 'All',
      tabBestsellers: 'Bestsellers',
      tabExclusive: 'Exclusive Drops',
      seasonSummer: 'Summer',
      seasonWinter: 'Winter',
      catEvening: 'Evening',
      catDresses: 'Dresses',
      catCasual: 'Casual',
      catAbayas: 'Abayas',
      catWatches: 'Timepieces',
      catJewelry: 'Fine Jewelry',
      catCrowns: 'Crowns & Wreaths',
      emptyCollectionTitle: 'No pieces currently in this collection',
      emptyCollectionDesc: 'Explore the house’s full catalog or browse another seasonal edit.',
      viewAllCollection: 'View All Pieces',
      detailInspect: 'Craft Detail',
      exitDetailInspect: 'Full View',
      savedCountLabel: 'Saved',
      availableSizesLabel: 'Size',
      availableColorsLabel: 'Shade',
    },
    createStore: {
      eyebrow: 'RILZ Boutique Studio',
      title: 'Create Your Online Fashion House',
      subtitle: 'Craft your boutique identity, curate your opening collection, and preview your storefront before opening your doors.',
      guestNotice: 'You can compose and preview your boutique freely as a guest; signing in is required only when publishing live.',
      signInAsOwner: 'Sign in as Store Owner',
      ownerVerifiedBadge: 'Verified Owner Session',
      stepLabel: 'Step',
      stepIdentityShort: 'Store Identity',
      stepMerchandiseShort: 'Specify Merchandise',
      stepPreviewShort: 'Live Preview & Publish',
      stepIdentity: '01 — Store Identity',
      stepMerchandise: '02 — Specify Merchandise',
      stepPreview: '03 — Live Preview & Publish',
      storeNameLabel: 'Store Name',
      storeNamePlaceholder: 'e.g. Maison Opaline',
      slugLabel: 'Store URL / Slug',
      slugPlaceholder: 'maison-opaline',
      slugHint: 'Lowercase letters, numbers, and hyphens only (2–48 chars).',
      slugAvailable: 'Available on RILZ',
      slugTaken: 'Already taken in marketplace',
      slugInvalid: 'Invalid URL format',
      taglineLabel: 'Editorial Tagline',
      taglinePlaceholder: 'e.g. Sculpted linen silhouettes & evening silk',
      accentColorLabel: 'Store Accent Color',
      customColorLabel: 'Custom color',
      logoUploadLabel: 'Boutique Emblem / Logo (Optional)',
      logoUploadHint: 'PNG, JPG, or WebP up to 1.5 MB',
      logoRemove: 'Remove logo',
      shippingLabel: 'Shipping Policy',
      shippingPlaceholder: 'e.g. Complimentary courier dispatch within 2–4 business days.',
      returnLabel: 'Return & Refund Policy',
      returnPlaceholder: 'e.g. Unworn pieces accepted for return or exchange within 14 days.',
      miniPreviewEyebrow: 'Live Identity Preview',
      miniPreviewPlaceholderName: 'Your Boutique Name',
      miniPreviewPlaceholderTagline: 'Your editorial tagline will appear here',
      miniPreviewNoPolicies: 'Add shipping and return policies to build buyer trust',
      miniPreviewPiecesQueued: 'pieces in draft catalog',
      continueToMerchandise: 'Continue to Merchandise',
      backToIdentity: 'Back to Identity',
      continueToPreview: 'Live Preview & Publish',
      backToMerchandise: 'Back to Merchandise',
      addProductTitle: 'Curate a Piece',
      editProductTitle: 'Edit Queued Piece',
      productNameLabel: 'Item Name',
      productNamePlaceholder: 'e.g. Champagne Draped Silk Dress',
      productDescLabel: 'Product Description (Optional)',
      productDescPlaceholder: 'Describe fabric, tailoring details, and drape...',
      productPriceLabel: 'Price ($)',
      productPricePlaceholder: '240',
      productDeptLabel: 'Department',
      productCategoryLabel: 'Category',
      productSeasonLabel: 'Season',
      productColorLabel: 'Primary Color',
      productSizeLabel: 'Available Sizes',
      productSizeHint: 'Select one or more supported sizes',
      productImageLabel: 'Product Photo (Optional)',
      productImageUploadBtn: 'Upload Photo',
      productImageReplaceBtn: 'Replace Photo',
      productImageRemoveBtn: 'Remove',
      productImageHint: 'PNG, JPG, or WebP up to 2 MB',
      productImageSilhouetteNote: 'Using matched RILZ studio silhouette until a photo is uploaded',
      addProductBtn: 'Add Item to Catalog',
      saveProductEditBtn: 'Save Item Changes',
      cancelEditBtn: 'Cancel Edit',
      addedProductsTitle: 'Store Merchandise Queue',
      emptyQueueTitle: 'Your boutique is waiting for its first creation.',
      emptyQueueDesc: 'Add at least one garment or accessory on the left to prepare your opening catalog.',
      editItemBtn: 'Edit',
      deleteItemBtn: 'Remove',
      confirmDeleteBtn: 'Confirm',
      cancelDeleteBtn: 'Keep',
      desktopPreviewBtn: 'Desktop',
      mobilePreviewBtn: 'Mobile',
      editStepBtn: 'Edit',
      summaryTitle: 'Final Store Summary',
      summaryCheckNameUrl: 'Boutique Name & Unique Store URL',
      summaryCheckTaglinePalette: 'Editorial Tagline & Accent Color',
      summaryCheckPolicies: 'Shipping & Return Policies',
      summaryCheckMerchandise: 'Opening Merchandise Catalog',
      summaryCheckOwnerAuth: 'Store Owner Sign-In',
      summaryReadyBadge: 'Complete',
      summaryMissingBadge: 'Needed',
      summaryEmptyQueueMasa: 'masa suggests adding at least one signature piece to your catalog before opening your doors.',
      publishStoreBtn: 'Publish Store Live',
      publishingBtn: 'Publishing Boutique...',
      publishedTitle: 'Your Boutique Is Now Live',
      publishedSuccess: 'Your fashion house is published and welcoming guests in the RILZ directory.',
      publishedUrlLabel: 'Live Storefront URL',
      viewStorefrontBtn: 'View Storefront',
      openMyStoreBtn: 'Manage in My Store',
      createAnotherBtn: 'Create Another Boutique',
      validationStoreName: 'Please enter a valid boutique name (2–48 characters).',
      validationStoreNameDuplicate: 'A boutique with this name already exists on RILZ.',
      validationSlug: 'Use 2–48 lowercase letters, numbers, and single hyphens for the URL.',
      validationSlugTaken: 'This store URL is already taken. Choose another slug.',
      validationTagline: 'Please write an editorial tagline (6–90 characters).',
      validationPolicies: 'Please provide both your shipping and return policies (at least 6 characters each).',
      validationProduct: 'Please enter a valid item name and a positive price.',
      validationSizes: 'Select at least one available size.',
      validationImageType: 'Please choose a PNG, JPG, or WebP image file.',
      validationImageSize: 'Image file exceeds the size limit.',
      masaAskBtn: 'Ask masa',
      masaTitle: 'masa Writing Suggestions',
      masaLoading: 'masa is composing editorial options...',
      masaApplyHint: 'Click any option to insert — your draft stays editable.',
      masaClose: 'Dismiss',
      masaRetry: 'Try again',
      masaEmptyNote: 'Enter a few details first for more tailored suggestions.',
    },
    about: {
      eyebrow: 'About RILZ Platform',
      title: 'Empowering women\'s fashion houses through commerce & intelligent design',
      lead: 'RILZ unites independent fashion boutiques, tailors, and discerning shoppers in one serene multi-tenant ecosystem—combining capsule-crafted storefronts, 3D garment presentation, and an intelligent female stylist companion.',
      pillars: [
        {
          title: 'Multi-Store SaaS Architecture',
          desc: 'Launch an isolated storefront with custom branding, variant-level stock control, and multi-language readiness.',
        },
        {
          title: 'Women-First Fashion Taxonomy',
          desc: 'Deep discovery across Dresses, Abayas, Casual Wear, Evening Wear, and bespoke Jewelry & Hair Crowns.',
        },
        {
          title: 'AI Stylist & Virtual Companion',
          desc: 'Customizable personal assistant seated on your navigation bar to guide sizing, styling, and boutique creation.',
        },
      ],
      videoTitle: 'About RILZ — Language-Synced Film',
      videoSubtitle: 'Automatically switches between our English, French, and Arabic brand films—or upload your own three language reels below.',
      activeVideoLang: 'Now playing language reel:',
      uploadLabel: 'Upload Brand Video',
      uploadHint: 'Upload MP4 / WebM for EN, FR, and AR',
      playShowcase: 'Play Reel',
      pauseShowcase: 'Pause',
      uploadedCustom: 'Custom Uploaded Video',
      defaultShowcase: 'RILZ Brand Reel',
    },
    settings: {
      title: 'Site & Assistant Settings',
      subtitle: 'Personalize appearance, language, and your AI fashion companion.',
      appearanceTitle: 'Day & Night Appearance',
      dayMode: 'Day Mode',
      nightMode: 'Night Mode',
      languageTitle: 'Interface Language',
      assistantTitle: 'AI Female Assistant Creator',
      assistantDesc: 'Customize her look and watch her perch on the top bar & peek behind outfits.',
      assistantName: 'Assistant Name',
      skinTone: 'Skin Tone',
      height: 'Height',
      heightPetite: 'Petite',
      heightMedium: 'Medium',
      heightTall: 'Tall',
      eyeColor: 'Eye Color',
      clothing: 'Clothing Style',
      outfitEvening: 'Evening Gown',
      outfitAbaya: 'Chic Abaya',
      outfitBlazer: 'Parisian Blazer',
      outfitCasual: 'Casual Silk Set',
      clothingColor: 'Outfit Color',
      hairStyle: 'Hairstyle & Drape',
      hairFlowing: 'Flowing Waves',
      hairBob: 'Parisian Bob',
      hairUpdo: 'Atelier Updo',
      hairHijab: 'Silk Hijab',
      hairColor: 'Hair Color',
      accessory: 'Signature Accessory',
      accessoryNone: 'Minimal',
      accessoryPearl: 'Pearl Clip',
      accessoryBeret: 'Atelier Beret',
      accessoryHoops: 'Gold Hoops',
      accessoryGlasses: 'Editorial Frames',
      personality: 'Animation Style',
      personalityGraceful: 'Graceful',
      personalityPlayful: 'Playful',
      personalityEditorial: 'Editorial',
      mouseTrackingToggle: 'Cursor eye & head tracking',
      idleBehaviorToggle: 'Idle browsing reactions',
      companionVisibilityToggle: 'Minimize companion to corner badge',
      saveClose: 'Apply & Close',
    },
    assistant: {
      greetingPrefix: 'Hello! I\'m',
      greetingBody: 'your RILZ personal fashion companion. Ask for styling advice or ask me to guide you step-by-step through any feature!',
      placeholder: 'Ask for styling advice, or say "How do I create a store?"...',
      send: 'Send',
      quickPrompts: [
        'Suggest an evening outfit',
        'How do I create a store?',
        'How do I filter dresses?',
      ],
      peekingLabel: 'Style Companion',
      openAssistant: 'Chat with AI Companion',
      closeAssistant: 'Close Chat',
      minimizeAssistant: 'Minimize Companion',
      restoreAssistant: 'Bring Back Companion',
      nextStep: 'Next Step',
      exitGuide: 'Exit Guide',
      stepLabel: 'Step',
      ofLabel: 'of',
      guideComplete: 'All set! You are ready to explore.',
      waitingForAction: 'Tap the highlighted area to continue',
      guideChipCreateStore: 'Guide: Create a Store',
      guideChipFilterWomens: 'Guide: Filter Dresses',
      guideChipFavorites: 'Guide: Saved & Bag',
    },
    auth: {
      signInSignUpTitle: 'Sign In / Sign Up with Google',
      signInSignUpSubtitle: 'Choose your Google account and select your RILZ experience mode.',
      signInTab: 'Sign In',
      signUpTab: 'Sign Up',
      googleButton: 'Continue with Google Account',
      fullNameLabel: 'Full Name',
      emailLabel: 'Google Email',
      selectLoginType: 'Select Account Type (4 Login Modes)',
      roles: {
        guest: {
          title: 'Host (Guest)',
          desc: 'Browse and search all public collections; login required to favorite, buy, or create stores.',
        },
        customer: {
          title: 'Customer',
          desc: 'Full marketplace shopping, favorites, cart, recent orders, and AI stylist access.',
        },
        store_owner: {
          title: 'Online Store Creator / Owner',
          desc: 'Opens with "My Store" as your primary hub to build stores, manage stock, and view orders.',
        },
        admin: {
          title: 'Platform Admin',
          desc: 'Opens with the Revenue & Control Panel to oversee stores, subscriptions, and AI credits.',
        },
      },
      guestActionBlocked: 'You are currently browsing as a Guest (Host). Sign in with Google to interact, save favorites, shop, or create a store.',
      continueWithGoogle: 'Sign In / Sign Up with Google',
      switchAccount: 'Switch Account / Role',
      signOut: 'Return to Guest Mode',
      registeredMember: 'Verified Google Member',
      guestStatusTitle: 'Guest Browsing Mode (Host)',
      guestStatusDesc: 'You can browse all stores, 3D couture, and categories. Sign in with Google to save favorites, purchase items, or create your own boutique.',
    },
    account: {
      title: 'My Account',
      profileDetails: 'Account Information',
      roleLabel: 'Active Login Mode',
      emailLabel: 'Google Account',
      cityLabel: 'City / Delivery Region',
      phoneLabel: 'Phone Number',
      savedCount: 'Saved Favorites',
      ordersCount: 'Completed Orders',
      saveProfile: 'Update Profile',
      savedToast: 'Account details updated.',
    },
    favorites: {
      title: 'My Favorites',
      subtitle: 'Curated pieces you liked across RILZ boutiques.',
      emptyTitle: 'Your favorites wardrobe is empty',
      emptyDesc: 'Tap the heart on any dress, abaya, or accessory to save it here.',
      browseNow: 'Discover Collections',
      remove: 'Remove',
      moveToBag: 'Add to Bag',
    },
    purchases: {
      title: 'My Purchases',
      currentBagTab: 'Current Shopping Bag',
      recentOrdersTab: 'Recent Purchases',
      emptyBagTitle: 'Your shopping bag is empty',
      emptyBagDesc: 'Explore Women\'s fashion and Accessories to add pieces to your bag.',
      subtotal: 'Subtotal',
      shipping: 'Shipping',
      free: 'Complimentary',
      total: 'Total',
      addressLabel: 'Delivery Address',
      paymentMethodLabel: 'Payment Method',
      payCard: 'Card / Apple Pay',
      payCod: 'Cash on Delivery',
      placeOrder: 'Confirm Purchase',
      orderPlaced: 'Order confirmed! Check Recent Purchases for full details.',
      emptyOrders: 'No completed purchases yet.',
      orderNumber: 'Order',
      statusConfirmed: 'Confirmed',
      statusPreparing: 'Preparing',
      statusShipped: 'Shipped',
      statusCompleted: 'Delivered',
    },
    productModal: {
      selectColor: 'Color',
      selectSize: 'Size',
      material: 'Material',
      style: 'Style',
      length: 'Length',
      inStock: 'available in stock',
      addToBag: 'Add to My Purchases',
      addedToBag: 'Added to Bag!',
      saveFavorite: 'Save to Favorites',
      savedFavorite: 'Saved in Favorites',
      visitStore: 'Visit Boutique',
      tryOnTitle: 'AI Virtual Try-On Preview',
      tryOnDesc: 'Simulation preview based on selected garment silhouette (approximate visual guide).',
      tryOnBtn: 'Preview AI Fit Simulation',
      tryOnActive: 'Simulation Active',
      smartSizeLabel: 'Smart Size Guide: Fits true to tailored measurements.',
    },
    ownerDashboard: {
      title: 'My Store Command Hub',
      subtitle: 'Manage your independent boutique catalog, stock levels, and customer orders.',
      totalRevenue: 'Monthly Store Revenue',
      totalOrders: 'Store Orders',
      activeProducts: 'Listed Products',
      storeFollowers: 'Boutique Followers',
      manageProducts: 'My Boutique Catalog',
      recentStoreOrders: 'Recent Store Orders',
      createNewStoreCta: 'Launch Another Store',
      stockLabel: 'In stock',
    },
    adminDashboard: {
      title: 'Platform Control Panel',
      subtitle: 'Global RILZ revenue overview, store moderation, subscriptions, and AI credit telemetry.',
      platformRevenue: 'Overall Platform Revenue',
      activeStores: 'Active Stores',
      totalOrders: 'Marketplace Orders',
      aiCreditsUsed: 'AI Credits Consumed',
      storesManagement: 'Store Revenue & Moderation',
      approveStore: 'Approve Store',
      publishedBadge: 'Published',
      pendingBadge: 'Pending Review',
      revenueShare: 'Monthly GMV',
      subscriptionPlan: 'Plan',
    },
    common: {
      currency: '$',
      close: 'Close',
      searchResultsFor: 'Search results for',
      noSearchResults: 'No matching products or boutiques found.',
      storeLabel: 'Boutique',
    },
  },
  fr: {
    brandTagline: 'Plateforme Mode Féminine IA',
    nav: {
      home: 'Accueil',
      stores: 'Boutiques',
      createStore: 'Créer une Boutique',
      womens: 'Femme',
      accessories: 'Accessoires',
      about: 'À Propos',
      myStore: 'Mon Magasin',
      controlPanel: 'Panneau de Contrôle',
      backToMain: 'Menu Principal',
      searchPlaceholder: 'Rechercher robes, boutiques...',
      settings: 'Paramètres',
    },
    womensNav: {
      womens: 'Femme',
      dresses: 'Robes',
      abayas: 'Abayas',
      casual: 'Tenues Décontractées',
      evening: 'Tenues de Soirée',
      categories: 'Catégories',
    },
    womensFilters: {
      title: 'Affiner la Collection Femme',
      season: 'Palette Saisonnière',
      allSeasons: 'Toutes Saisons',
      summer: 'Été',
      winter: 'Hiver',
      summerBadge: 'Palette Céruléenne Été Active',
      winterBadge: 'Palette Bordeaux Hiver Active',
      color: 'Couleur',
      size: 'Taille',
      material: 'Matière',
      style: 'Style',
      length: 'Longueur',
      priceRange: 'Prix Maximum',
      upTo: 'Jusqu\'à',
      all: 'Tout',
      clearAll: 'Réinitialiser',
      resultsCount: 'pièces sélectionnées',
      emptyTitle: 'Aucune pièce ne correspond à ces critères',
      emptyDesc: 'Modifiez la couleur, la matière ou le budget pour explorer d\'autres créations.',
    },
    accessoriesNav: {
      title: 'Atelier Accessoires Signature',
      subtitle: 'Montres raffinées, colliers délicats, boucles sculpturales et ornements de cérémonie.',
      accessories: 'Accessoires',
      watch: 'Montre',
      necklace: 'Collier',
      earrings: 'Boucles d\'oreilles',
      details: 'Détails',
      detailsTitle: 'Précision Occasion & Détails',
      eveningWear: 'Tenue de Soirée',
      outfit: 'Tenue Complète',
      crown: 'Couronne',
      wreath: 'Couronne Florale',
      color: 'Couleur',
      specifyDetails: 'Préciser les Détails',
      specifyPlaceholder: 'ex. perles fines, or rose brossé, filigrane floral...',
      resetDetails: 'Réinitialiser les Détails',
    },
    bottomBar: {
      favorites: 'Favoris',
      purchases: 'Mes Achats',
      account: 'Mon Compte',
    },
    home: {
      heroEyebrow: 'Maison RILZ · Édition Automne–Hiver',
      heroTitle: 'L\'allure tailleur au cœur des maisons indépendantes',
      heroSubtitle:
        'Découvrez des créatrices choisies avec soin, parcourez nos silhouettes éditoriales de saison, ou ouvrez votre propre boutique.',
      heroLookbookLabel: 'Lookbook de Saison',
      heroPrevLook: 'Look précédent',
      heroNextLook: 'Look suivant',
      heroLooks: {
        formal: 'Tailleur Formel',
        evening: 'Élégance du Soir',
        casual: 'Chic Quotidien',
        homewear: 'Tenue d\'Intérieur',
        modest: 'Mode Pudique',
      },
      heroAskLina: 'Conseil avec',
      exploreWomens: 'Explorer Femme',
      openBoutique: 'Créer une Boutique',
      railEyebrow: 'FEMME · SUR LE PORTANT',
      railTitle: 'The Atelier Rail',
      railHint: 'Glisser ou faire défiler horizontalement',
      railFront: 'Devant',
      railBack: 'Dos',
      railSize: 'Taille',
      railSizeSelected: 'Taille {size} sélectionnée',
      railSizeBadge: 'Taille {size}',
      railSelectSizePrompt: 'Choisissez une taille',
      railAddToCart: 'Ajouter au panier',
      railAddedToCart: 'Ajouté ✓',
      railViewInShop: 'Voir en boutique',
      railClose: 'Fermer ×',
      fabricRoseSilk: 'Soie Rose Poudré',
      fabricSandLinen: 'Sable Champagne',
      fabricSummerSky: 'Céruléen d\'Été',
      fabricWinterWine: 'Bordeaux d\'Hiver',
      fabricCrimsonRed: 'Rouge Carmin',
      marketplaceTitle: 'Sélection des Boutiques',
      marketplaceSubtitle: 'Nouveautés issues des créatrices partenaires sur RILZ',
      allStoresFeed: 'Toutes les Boutiques',
      viewAllStores: 'Voir les Boutiques',
    },
    stores: {
      title: 'Maisons de Mode Indépendantes',
      subtitle: 'Chaque boutique RILZ possède sa propre vitrine, son identité chromatique et ses conditions.',
      visitStore: 'Ouvrir la Vitrine',
      productsCount: 'articles',
      followersCount: 'abonnées',
      shippingPolicy: 'Livraison',
      returnPolicy: 'Retours & Échanges',
      storeCatalog: 'Collection de la Boutique',
      closeStore: 'Fermer la Fenêtre',
      atelierEyebrow: 'Histoire de l\'Atelier',
      philosophyLabel: 'Philosophie de Création',
      inspirationLabel: 'Inspiration de la Collection',
      playCinemagraph: 'Animer l\'Atelier',
      pauseCinemagraph: 'Mettre en Pause',
      moodBoardTitle: 'Planche d\'Inspiration',
      moodBoardSubtitle: 'Matières, nuances et coupes emblématiques de la maison',
      paletteLabel: 'Palette Maison',
      collectionsLabel: 'Collections',
      tabAll: 'Tout',
      tabBestsellers: 'Meilleures Ventes',
      tabExclusive: 'Éditions Exclusives',
      seasonSummer: 'Été',
      seasonWinter: 'Hiver',
      catEvening: 'Soirée',
      catDresses: 'Robes',
      catCasual: 'Décontracté',
      catAbayas: 'Abayas',
      catWatches: 'Horlogerie',
      catJewelry: 'Joaillerie',
      catCrowns: 'Couronnes & Diadèmes',
      emptyCollectionTitle: 'Aucune pièce dans cette sélection pour le moment',
      emptyCollectionDesc: 'Parcourez l\'ensemble du catalogue de la maison ou changez d\'onglet.',
      viewAllCollection: 'Voir Toute la Collection',
      detailInspect: 'Détail Matière',
      exitDetailInspect: 'Vue Complète',
      savedCountLabel: 'Favoris',
      availableSizesLabel: 'Taille',
      availableColorsLabel: 'Nuance',
    },
    createStore: {
      eyebrow: 'Studio Atelier RILZ',
      title: 'Créer Votre Maison de Mode',
      subtitle: 'Façonnez l\'identité de votre boutique, composez votre catalogue inaugural et prévisualisez votre vitrine avant l\'ouverture.',
      guestNotice: 'Vous pouvez composer et prévisualiser librement en mode invitée ; la connexion est demandée uniquement pour publier.',
      signInAsOwner: 'Connexion Propriétaire',
      ownerVerifiedBadge: 'Session Propriétaire Vérifiée',
      stepLabel: 'Étape',
      stepIdentityShort: 'Identité',
      stepMerchandiseShort: 'Articles',
      stepPreviewShort: 'Aperçu & Publication',
      stepIdentity: '01 — Identité de la Boutique',
      stepMerchandise: '02 — Sélection des Articles',
      stepPreview: '03 — Aperçu & Publication',
      storeNameLabel: 'Nom de la Boutique',
      storeNamePlaceholder: 'ex. Maison Opaline',
      slugLabel: 'Adresse URL / Slug',
      slugPlaceholder: 'maison-opaline',
      slugHint: 'Lettres minuscules, chiffres et tirets uniquement (2–48 car.).',
      slugAvailable: 'Disponible sur RILZ',
      slugTaken: 'Déjà utilisé sur la plateforme',
      slugInvalid: 'Format URL invalide',
      taglineLabel: 'Slogan Éditorial',
      taglinePlaceholder: 'ex. Silhouettes en lin sculpté et soie du soir',
      accentColorLabel: 'Couleur d\'Accent',
      customColorLabel: 'Couleur personnalisée',
      logoUploadLabel: 'Emblème / Logo (Optionnel)',
      logoUploadHint: 'PNG, JPG ou WebP jusqu\'à 1,5 Mo',
      logoRemove: 'Retirer le logo',
      shippingLabel: 'Politique de Livraison',
      shippingPlaceholder: 'ex. Expédition suivie sous 2 à 4 jours ouvrés.',
      returnLabel: 'Politique de Retour',
      returnPlaceholder: 'ex. Retours ou échanges acceptés sous 14 jours.',
      miniPreviewEyebrow: 'Aperçu Identité en Direct',
      miniPreviewPlaceholderName: 'Nom de Votre Boutique',
      miniPreviewPlaceholderTagline: 'Votre slogan éditorial apparaîtra ici',
      miniPreviewNoPolicies: 'Ajoutez vos conditions de livraison et de retour',
      miniPreviewPiecesQueued: 'pièces en attente',
      continueToMerchandise: 'Passer aux Articles',
      backToIdentity: 'Retour à l\'Identité',
      continueToPreview: 'Aperçu & Publication',
      backToMerchandise: 'Retour aux Articles',
      addProductTitle: 'Ajouter une Création',
      editProductTitle: 'Modifier l\'Article',
      productNameLabel: 'Nom de l\'Article',
      productNamePlaceholder: 'ex. Robe Drapée Soie Champagne',
      productDescLabel: 'Description (Optionnelle)',
      productDescPlaceholder: 'Décrivez la matière, la coupe et les finitions...',
      productPriceLabel: 'Prix ($)',
      productPricePlaceholder: '240',
      productDeptLabel: 'Rayon',
      productCategoryLabel: 'Catégorie',
      productSeasonLabel: 'Saison',
      productColorLabel: 'Couleur Principale',
      productSizeLabel: 'Tailles Disponibles',
      productSizeHint: 'Sélectionnez une ou plusieurs tailles',
      productImageLabel: 'Photo Produit (Optionnelle)',
      productImageUploadBtn: 'Importer une Photo',
      productImageReplaceBtn: 'Remplacer',
      productImageRemoveBtn: 'Retirer',
      productImageHint: 'PNG, JPG ou WebP jusqu\'à 2 Mo',
      productImageSilhouetteNote: 'Silhouette studio RILZ associée tant qu\'aucune photo n\'est importée',
      addProductBtn: 'Ajouter au Catalogue',
      saveProductEditBtn: 'Enregistrer les Modifications',
      cancelEditBtn: 'Annuler',
      addedProductsTitle: 'File d\'Articles de la Boutique',
      emptyQueueTitle: 'Votre boutique attend sa première création.',
      emptyQueueDesc: 'Ajoutez au moins une pièce ou un accessoire à gauche pour composer votre collection inaugurale.',
      editItemBtn: 'Modifier',
      deleteItemBtn: 'Retirer',
      confirmDeleteBtn: 'Confirmer',
      cancelDeleteBtn: 'Garder',
      desktopPreviewBtn: 'Bureau',
      mobilePreviewBtn: 'Mobile',
      editStepBtn: 'Modifier',
      summaryTitle: 'Récapitulatif Final',
      summaryCheckNameUrl: 'Nom & Adresse URL Unique',
      summaryCheckTaglinePalette: 'Slogan Éditorial & Couleur',
      summaryCheckPolicies: 'Livraison & Retours',
      summaryCheckMerchandise: 'Catalogue Inaugural',
      summaryCheckOwnerAuth: 'Compte Propriétaire',
      summaryReadyBadge: 'Prêt',
      summaryMissingBadge: 'À compléter',
      summaryEmptyQueueMasa: 'masa vous suggère d\'ajouter au moins une pièce signature avant d\'ouvrir votre vitrine.',
      publishStoreBtn: 'Publier la Boutique',
      publishingBtn: 'Publication en cours...',
      publishedTitle: 'Votre Boutique Est En Ligne',
      publishedSuccess: 'Votre maison de mode est désormais publiée dans l\'annuaire RILZ.',
      publishedUrlLabel: 'URL de la Vitrine',
      viewStorefrontBtn: 'Voir la Vitrine',
      openMyStoreBtn: 'Gérer dans Mon Magasin',
      createAnotherBtn: 'Créer une Autre Boutique',
      validationStoreName: 'Veuillez saisir un nom de boutique valide (2 à 48 caractères).',
      validationStoreNameDuplicate: 'Une boutique portant ce nom existe déjà sur RILZ.',
      validationSlug: 'Utilisez 2 à 48 lettres minuscules, chiffres et tirets simples.',
      validationSlugTaken: 'Cette adresse URL est déjà prise.',
      validationTagline: 'Veuillez rédiger un slogan éditorial (6 à 90 caractères).',
      validationPolicies: 'Veuillez renseigner vos politiques de livraison et de retour (6 car. min).',
      validationProduct: 'Veuillez saisir un nom d\'article valide et un prix positif.',
      validationSizes: 'Sélectionnez au moins une taille disponible.',
      validationImageType: 'Veuillez choisir une image PNG, JPG ou WebP.',
      validationImageSize: 'Le fichier image dépasse la taille autorisée.',
      masaAskBtn: 'Demander à masa',
      masaTitle: 'Suggestions Éditoriales masa',
      masaLoading: 'masa compose des propositions...',
      masaApplyHint: 'Cliquez sur une suggestion pour l\'appliquer sans écraser vos choix.',
      masaClose: 'Fermer',
      masaRetry: 'Réessayer',
      masaEmptyNote: 'Ajoutez quelques mots pour affiner les suggestions.',
    },
    about: {
      eyebrow: 'À Propos de RILZ',
      title: 'Révéler les maisons de mode féminine grâce au commerce et à l\'IA',
      lead: 'RILZ réunit boutiques indépendantes, créatrices et clientes exigeantes au sein d\'un écosystème raffiné, alliant vitrines en style capsule, présentation couture 3D et assistante styliste IA.',
      pillars: [
        {
          title: 'Architecture SaaS Multi-Boutiques',
          desc: 'Lancez une vitrine isolée avec votre propre charte, gestion des variantes et support multilingue complet.',
        },
        {
          title: 'Taxonomie Mode Féminine Dédiée',
          desc: 'Navigation précise par Robes, Abayas, Tenues Décontractées, Soirée, Montres, Colliers et Couronnes.',
        },
        {
          title: 'Styliste IA & Compagne Virtuelle',
          desc: 'Assistante personnalisable installée sur la barre supérieure pour vous conseiller sur les coupes et boutiques.',
        },
      ],
      videoTitle: 'Découvrir RILZ — Film Synchronisé par Langue',
      videoSubtitle: 'Bascule automatiquement entre les vidéos en français, anglais et arabe — ou importez vos trois vidéos ci-dessous.',
      activeVideoLang: 'Langue de lecture active :',
      uploadLabel: 'Importer Vidéo',
      uploadHint: 'Importer MP4 / WebM pour EN, FR et AR',
      playShowcase: 'Lire le Film',
      pauseShowcase: 'Pause',
      uploadedCustom: 'Vidéo Importée',
      defaultShowcase: 'Film Officiel RILZ',
    },
    settings: {
      title: 'Paramètres du Site & Assistante',
      subtitle: 'Personnalisez l\'apparence, la langue et votre compagne de mode IA.',
      appearanceTitle: 'Mode Jour & Nuit',
      dayMode: 'Mode Jour',
      nightMode: 'Mode Nuit',
      languageTitle: 'Langue du Site',
      assistantTitle: 'Créateur d\'Assistante IA Féminine',
      assistantDesc: 'Personnalisez son apparence et retrouvez-la assise sur la barre supérieure et derrière les tenues.',
      assistantName: 'Nom de l\'Assistante',
      skinTone: 'Teint',
      height: 'Taille',
      heightPetite: 'Petite',
      heightMedium: 'Moyenne',
      heightTall: 'Grande',
      eyeColor: 'Couleur des Yeux',
      clothing: 'Tenue Vestimentaire',
      outfitEvening: 'Robe de Soirée',
      outfitAbaya: 'Abaya Chic',
      outfitBlazer: 'Blazer Parisien',
      outfitCasual: 'Ensemble Soie',
      clothingColor: 'Couleur de Tenue',
      hairStyle: 'Coiffure & Drapé',
      hairFlowing: 'Ondes Fluides',
      hairBob: 'Carré Parisien',
      hairUpdo: 'Chignon Atelier',
      hairHijab: 'Voile en Soie',
      hairColor: 'Couleur de Cheveux',
      accessory: 'Accessoire Signature',
      accessoryNone: 'Minimaliste',
      accessoryPearl: 'Barrette Perle',
      accessoryBeret: 'Béret Atelier',
      accessoryHoops: 'Créoles Dorées',
      accessoryGlasses: 'Lunettes Éditoriales',
      personality: 'Style d\'Animation',
      personalityGraceful: 'Gracieuse',
      personalityPlayful: 'Enjouée',
      personalityEditorial: 'Éditoriale',
      mouseTrackingToggle: 'Suivi du regard au curseur',
      idleBehaviorToggle: 'Réactions spontanées au repos',
      companionVisibilityToggle: 'Réduire la compagne en badge discret',
      saveClose: 'Appliquer & Fermer',
    },
    assistant: {
      greetingPrefix: 'Bonjour ! Je suis',
      greetingBody: 'votre compagne mode RILZ. Demandez un conseil style ou laissez-moi vous guider étape par étape sur le site !',
      placeholder: 'Conseil style ou « Comment créer une boutique ? »...',
      send: 'Envoyer',
      quickPrompts: [
        'Suggérer une tenue de soirée',
        'Comment créer une boutique ?',
        'Comment filtrer les robes ?',
      ],
      peekingLabel: 'Compagne Style',
      openAssistant: 'Discuter avec la Compagne IA',
      closeAssistant: 'Fermer le Chat',
      minimizeAssistant: 'Réduire la Compagne',
      restoreAssistant: 'Afficher la Compagne',
      nextStep: 'Étape Suivante',
      exitGuide: 'Quitter le Guide',
      stepLabel: 'Étape',
      ofLabel: 'sur',
      guideComplete: 'Parfait ! Vous êtes prête à explorer.',
      waitingForAction: 'Touchez la zone mise en lumière pour continuer',
      guideChipCreateStore: 'Guide : Créer une Boutique',
      guideChipFilterWomens: 'Guide : Filtrer les Robes',
      guideChipFavorites: 'Guide : Favoris & Panier',
    },
    auth: {
      signInSignUpTitle: 'Connexion / Inscription avec Google',
      signInSignUpSubtitle: 'Choisissez votre compte Google et votre mode d\'accès RILZ.',
      signInTab: 'Se Connecter',
      signUpTab: 'S\'inscrire',
      googleButton: 'Continuer avec un compte Google',
      fullNameLabel: 'Nom Complet',
      emailLabel: 'E-mail Google',
      selectLoginType: 'Type de Compte (4 Modes d\'Accès)',
      roles: {
        guest: {
          title: 'Hôte (Invitée)',
          desc: 'Navigation et recherche libres ; connexion requise pour favoris, achats ou création de boutique.',
        },
        customer: {
          title: 'Cliente',
          desc: 'Accès complet aux achats, favoris, panier, suivi de commandes et styliste IA.',
        },
        store_owner: {
          title: 'Créatrice / Propriétaire de Boutique',
          desc: 'Ouvre sur « Mon Magasin » comme page principale pour gérer catalogue, stocks et ventes.',
        },
        admin: {
          title: 'Administrateur Plateforme',
          desc: 'Ouvre sur le Panneau de Contrôle avec revenus globaux, boutiques et crédits IA.',
        },
      },
      guestActionBlocked: 'Vous naviguez actuellement en mode Invitée (Hôte). Connectez-vous avec Google pour enregistrer des favoris, acheter ou créer une boutique.',
      continueWithGoogle: 'Connexion / Inscription Google',
      switchAccount: 'Changer de Compte / Rôle',
      signOut: 'Revenir en Mode Invitée',
      registeredMember: 'Membre Google Vérifiée',
      guestStatusTitle: 'Navigation Invitée (Hôte)',
      guestStatusDesc: 'Explorez toutes les collections et la couture 3D. Connectez-vous avec Google pour acheter, aimer ou ouvrir une boutique.',
    },
    account: {
      title: 'Mon Compte',
      profileDetails: 'Informations du Compte',
      roleLabel: 'Mode de Connexion Actif',
      emailLabel: 'Compte Google',
      cityLabel: 'Ville / Région de Livraison',
      phoneLabel: 'Téléphone',
      savedCount: 'Favoris Enregistrés',
      ordersCount: 'Commandes Passées',
      saveProfile: 'Mettre à Jour',
      savedToast: 'Informations enregistrées.',
    },
    favorites: {
      title: 'Mes Favoris',
      subtitle: 'Les pièces que vous avez aimées dans les boutiques RILZ.',
      emptyTitle: 'Votre liste de favoris est vide',
      emptyDesc: 'Cliquez sur le cœur d\'une robe, abaya ou bijou pour l\'enregistrer ici.',
      browseNow: 'Découvrir les Collections',
      remove: 'Retirer',
      moveToBag: 'Ajouter au Panier',
    },
    purchases: {
      title: 'Mes Achats',
      currentBagTab: 'Panier en Cours',
      recentOrdersTab: 'Achats Récents',
      emptyBagTitle: 'Votre panier est vide',
      emptyBagDesc: 'Parcourez la mode femme et les accessoires pour composer votre commande.',
      subtotal: 'Sous-total',
      shipping: 'Livraison',
      free: 'Offerte',
      total: 'Total',
      addressLabel: 'Adresse de Livraison',
      paymentMethodLabel: 'Mode de Paiement',
      payCard: 'Carte Bancaire / Apple Pay',
      payCod: 'Paiement à la Livraison',
      placeOrder: 'Valider la Commande',
      orderPlaced: 'Commande confirmée ! Retrouvez le détail dans Achats Récents.',
      emptyOrders: 'Aucun achat récent pour le moment.',
      orderNumber: 'Commande',
      statusConfirmed: 'Confirmée',
      statusPreparing: 'En Préparation',
      statusShipped: 'Expédiée',
      statusCompleted: 'Livrée',
    },
    productModal: {
      selectColor: 'Couleur',
      selectSize: 'Taille',
      material: 'Matière',
      style: 'Style',
      length: 'Longueur',
      inStock: 'en stock',
      addToBag: 'Ajouter à Mes Achats',
      addedToBag: 'Ajouté au Panier !',
      saveFavorite: 'Ajouter aux Favoris',
      savedFavorite: 'Dans vos Favoris',
      visitStore: 'Visiter la Boutique',
      tryOnTitle: 'Aperçu Essayage Virtuel IA',
      tryOnDesc: 'Simulation visuelle basée sur la coupe sélectionnée (guide indicatif).',
      tryOnBtn: 'Lancer la Simulation IA',
      tryOnActive: 'Simulation Active',
      smartSizeLabel: 'Guide Taille IA : Coupe fidèle aux mensurations habituelles.',
    },
    ownerDashboard: {
      title: 'Espace Mon Magasin',
      subtitle: 'Pilotez le catalogue, les stocks et les commandes de votre boutique.',
      totalRevenue: 'Revenu Mensuel Boutique',
      totalOrders: 'Commandes Boutique',
      activeProducts: 'Articles Publiés',
      storeFollowers: 'Abonnées',
      manageProducts: 'Catalogue de Ma Boutique',
      recentStoreOrders: 'Commandes Récentes',
      createNewStoreCta: 'Créer une Autre Boutique',
      stockLabel: 'En stock',
    },
    adminDashboard: {
      title: 'Panneau de Contrôle Global',
      subtitle: 'Revenus globaux des boutiques, modération, abonnements SaaS et consommation IA.',
      platformRevenue: 'Revenu Global Plateforme',
      activeStores: 'Boutiques Actives',
      totalOrders: 'Commandes Totales',
      aiCreditsUsed: 'Crédits IA Utilisés',
      storesManagement: 'Revenus & Gestion des Boutiques',
      approveStore: 'Approuver',
      publishedBadge: 'Publiée',
      pendingBadge: 'En Attente',
      revenueShare: 'CA Mensuel',
      subscriptionPlan: 'Forfait',
    },
    common: {
      currency: '$',
      close: 'Fermer',
      searchResultsFor: 'Résultats pour',
      noSearchResults: 'Aucun produit ou boutique trouvé.',
      storeLabel: 'Boutique',
    },
  },
  ar: {
    brandTagline: 'منصة الأزياء النسائية بالذكاء الاصطناعي',
    nav: {
      home: 'الرئيسية',
      stores: 'المتاجر',
      createStore: 'إنشاء متجر',
      womens: 'نسائي',
      accessories: 'الإكسسوارات',
      about: 'من نحن',
      myStore: 'متجري',
      controlPanel: 'لوحة التحكم',
      backToMain: 'القائمة الرئيسية',
      searchPlaceholder: 'ابحثي عن فساتين، متاجر...',
      settings: 'الإعدادات',
    },
    womensNav: {
      womens: 'نسائي',
      dresses: 'فساتين',
      abayas: 'عبايات',
      casual: 'ملابس كاجوال',
      evening: 'ملابس سهرة',
      categories: 'الفئات',
    },
    womensFilters: {
      title: 'تصفية تشكيلة النساء',
      season: 'لوحة الموسم',
      allSeasons: 'كل المواسم',
      summer: 'الصيف',
      winter: 'الشتاء',
      summerBadge: 'تم تفعيل ألوان قسم الصيف السماوية',
      winterBadge: 'تم تفعيل ألوان قسم الشتاء العنابية',
      color: 'اللون',
      size: 'المقاس',
      material: 'الخامة',
      style: 'الأسلوب',
      length: 'الطول',
      priceRange: 'الحد الأقصى للسعر',
      upTo: 'حتى',
      all: 'الكل',
      clearAll: 'إعادة الضبط',
      resultsCount: 'قطعة مختارة',
      emptyTitle: 'لا توجد قطع مطابقة لخياراتك',
      emptyDesc: 'عدّلي اللون أو الخامة أو السعر لاستكشاف تصاميم أخرى.',
    },
    accessoriesNav: {
      title: 'قسم الإكسسوارات الفاخرة',
      subtitle: 'ساعات راقية، عقود، أقراط، وتفاصيل المناسبات المصممة بعناية.',
      accessories: 'الإكسسوارات',
      watch: 'ساعة',
      necklace: 'عقد',
      earrings: 'أقراط',
      details: 'تفاصيل',
      detailsTitle: 'تخصيص المناسبة والتفاصيل',
      eveningWear: 'سهرة',
      outfit: 'طقم متكامل',
      crown: 'تاج',
      wreath: 'طوق',
      color: 'اللون',
      specifyDetails: 'تحديد التفاصيل',
      specifyPlaceholder: 'مثال: لؤلؤ طبيعي، ذهب وردي، زخرفة ناعمة...',
      resetDetails: 'إعادة ضبط التفاصيل',
    },
    bottomBar: {
      favorites: 'المفضلة',
      purchases: 'مشترياتي',
      account: 'حسابي',
    },
    home: {
      heroEyebrow: 'دار RILZ للأزياء · إصدار الخريف والشتاء',
      heroTitle: 'أناقة مفصّلة تجمع أرقى دور الأزياء المستقلة',
      heroSubtitle:
        'اكتشفي متاجر نسائية منتقاة بعناية، استعرضي إطلالات RILZ المتنوعة في دليل الأزياء، أو افتحي بوتيككِ الخاص.',
      heroLookbookLabel: 'دليل الإطلالات',
      heroPrevLook: 'الإطلالة السابقة',
      heroNextLook: 'الإطلالة التالية',
      heroLooks: {
        formal: 'إطلالة رسمية',
        evening: 'أناقة المساء',
        casual: 'شياكة يومية',
        homewear: 'ملابس منزلية',
        modest: 'أزياء محتشمة',
      },
      heroAskLina: 'استشيري',
      exploreWomens: 'تصفحي قسم النساء',
      openBoutique: 'أنشئي متجرك',
      railEyebrow: 'قسم النساء · معلّقة على الحامل',
      railTitle: 'The Atelier Rail',
      railHint: 'اسحبي أفقياً لاستعراض القطع',
      railFront: 'الأمام',
      railBack: 'الخلف',
      railSize: 'المقاس',
      railSizeSelected: 'تم اختيار المقاس {size}',
      railSizeBadge: 'المقاس {size}',
      railSelectSizePrompt: 'يرجى اختيار المقاس',
      railAddToCart: 'إضافة إلى السلة',
      railAddedToCart: 'تمت الإضافة ✓',
      railViewInShop: 'عرض في المتجر',
      railClose: 'إغلاق ×',
      fabricRoseSilk: 'حرير وردي',
      fabricSandLinen: 'رملي شامبانيا',
      fabricSummerSky: 'سماوي صيفي',
      fabricWinterWine: 'عنابي شتوي',
      fabricCrimsonRed: 'أحمر قرمزي',
      marketplaceTitle: 'تشكيلة المتاجر المختارة',
      marketplaceSubtitle: 'إبداعات متنوعة من متاجر RILZ المستقلة',
      allStoresFeed: 'جميع المتاجر',
      viewAllStores: 'استعراض المتاجر',
    },
    stores: {
      title: 'المتاجر المنشأة على RILZ',
      subtitle: 'لكل متجر نافذته المستقلة وهويته اللونية وسياسات الشحن والإرجاع الخاصة به.',
      visitStore: 'فتح واجهة المتجر',
      productsCount: 'منتج',
      followersCount: 'متابعة',
      shippingPolicy: 'سياسة الشحن',
      returnPolicy: 'الإرجاع والاستبدال',
      storeCatalog: 'تشكيلة المتجر',
      closeStore: 'إغلاق النافذة',
      atelierEyebrow: 'قصة الأتيليه',
      philosophyLabel: 'فلسفة التصميم',
      inspirationLabel: 'إلهام التشكيلة',
      playCinemagraph: 'تشغيل حركة القماش',
      pauseCinemagraph: 'إيقاف الحركة',
      moodBoardTitle: 'لوحة الإلهام والألوان',
      moodBoardSubtitle: 'خامات ودرجات لونية وتفاصيل تعكس هوية الدار',
      paletteLabel: 'لوحة الدار',
      collectionsLabel: 'المجموعات',
      tabAll: 'الكل',
      tabBestsellers: 'الأكثر مبيعاً',
      tabExclusive: 'إصدارات حصرية',
      seasonSummer: 'الصيف',
      seasonWinter: 'الشتاء',
      catEvening: 'السهرة',
      catDresses: 'الفساتين',
      catCasual: 'كاجوال',
      catAbayas: 'العبايات',
      catWatches: 'الساعات',
      catJewelry: 'المجوهرات',
      catCrowns: 'التيجان والأطواق',
      emptyCollectionTitle: 'لا توجد قطع في هذه المجموعة حالياً',
      emptyCollectionDesc: 'استعرضي جميع تصاميم الدار أو اختاري مجموعة أخرى.',
      viewAllCollection: 'عرض كل القطع',
      detailInspect: 'تفاصيل الخامة',
      exitDetailInspect: 'العرض الكامل',
      savedCountLabel: 'المفضلة',
      availableSizesLabel: 'المقاس',
      availableColorsLabel: 'اللون',
    },
    createStore: {
      eyebrow: 'استوديو إنشاء المتاجر RILZ',
      title: 'أنشئي دار أزيائكِ الخاصة',
      subtitle: 'صمّمي هوية متجركِ، أضيفي تشكيلتكِ الافتتاحية، وعايني واجهة المتجر المباشرة قبل إطلاقها.',
      guestNotice: 'يمكنكِ تجربة الإعداد والمعاينة بحرية كزائرة، ويُطلب تسجيل الدخول عند النشر المباشر فقط.',
      signInAsOwner: 'تسجيل الدخول كصاحبة متجر',
      ownerVerifiedBadge: 'جلسة مالكة موثقة',
      stepLabel: 'الخطوة',
      stepIdentityShort: 'هوية المتجر',
      stepMerchandiseShort: 'تحديد البضائع',
      stepPreviewShort: 'المعاينة والنشر',
      stepIdentity: '٠١ — هوية المتجر',
      stepMerchandise: '٠٢ — تحديد البضائع',
      stepPreview: '٠٣ — المعاينة والنشر المباشر',
      storeNameLabel: 'اسم المتجر',
      storeNamePlaceholder: 'مثال: دار أوبالين',
      slugLabel: 'رابط المتجر المختصر',
      slugPlaceholder: 'maison-opaline',
      slugHint: 'حروف إنجليزية صغيرة وأرقام وشرطات فقط (٢–٤٨ حرفاً).',
      slugAvailable: 'متاح على منصة RILZ',
      slugTaken: 'مستخدم بالفعل في المتاجر',
      slugInvalid: 'صيغة الرابط غير صالحة',
      taglineLabel: 'الوصف التحريري المختصر',
      taglinePlaceholder: 'مثال: تصاميم كتان منحوتة وحرير السهرات الراقية',
      accentColorLabel: 'لون تمييز المتجر',
      customColorLabel: 'لون مخصص',
      logoUploadLabel: 'شعار المتجر (اختياري)',
      logoUploadHint: 'PNG أو JPG أو WebP بحد أقصى 1.5 ميجابايت',
      logoRemove: 'إزالة الشعار',
      shippingLabel: 'سياسة الشحن والتوصيل',
      shippingPlaceholder: 'مثال: شحن سريع مؤمّن خلال ٢–٤ أيام عمل.',
      returnLabel: 'سياسة الاسترجاع والاستبدال',
      returnPlaceholder: 'مثال: استرجاع أو استبدال خلال ١٤ يوماً للقطع غير المستخدمة.',
      miniPreviewEyebrow: 'معاينة الهوية المباشرة',
      miniPreviewPlaceholderName: 'اسم متجركِ هنا',
      miniPreviewPlaceholderTagline: 'سيظهر الوصف التحريري لمتجركِ هنا',
      miniPreviewNoPolicies: 'أضيفي سياسات الشحن والاسترجاع لتظهر في واجهة المتجر',
      miniPreviewPiecesQueued: 'قطع في المسودة',
      continueToMerchandise: 'المتابعة إلى البضائع',
      backToIdentity: 'العودة إلى الهوية',
      continueToPreview: 'المعاينة والنشر',
      backToMerchandise: 'العودة إلى البضائع',
      addProductTitle: 'إضافة قطعة جديدة',
      editProductTitle: 'تعديل القطعة المضافة',
      productNameLabel: 'اسم القطعة',
      productNamePlaceholder: 'مثال: فستان حرير منسدل بلون الشامبانيا',
      productDescLabel: 'وصف القطعة (اختياري)',
      productDescPlaceholder: 'صفي الخامة وتفاصيل الخياطة والإطلالة...',
      productPriceLabel: 'السعر ($)',
      productPricePlaceholder: '240',
      productDeptLabel: 'القسم',
      productCategoryLabel: 'الفئة',
      productSeasonLabel: 'الموسم',
      productColorLabel: 'اللون الأساسي',
      productSizeLabel: 'المقاسات المتاحة',
      productSizeHint: 'اختاري مقاساً واحداً أو أكثر',
      productImageLabel: 'صورة القطعة (اختياري)',
      productImageUploadBtn: 'رفع صورة',
      productImageReplaceBtn: 'تغيير الصورة',
      productImageRemoveBtn: 'إزالة',
      productImageHint: 'PNG أو JPG أو WebP بحد أقصى 2 ميجابايت',
      productImageSilhouetteNote: 'تُعرض صورة استوديو RILZ مطابقة حتى تقومي برفع صورة خاصة',
      addProductBtn: 'إضافة القطعة للمتجر',
      saveProductEditBtn: 'حفظ التعديلات',
      cancelEditBtn: 'إلغاء التعديل',
      addedProductsTitle: 'قائمة بضائع المتجر',
      emptyQueueTitle: 'متجركِ بانتظار أول إبداع فيه.',
      emptyQueueDesc: 'أضيفي قطعة أزياء أو إكسسواراً واحداً على الأقل لبناء تشكيلتكِ الافتتاحية.',
      editItemBtn: 'تعديل',
      deleteItemBtn: 'حذف',
      confirmDeleteBtn: 'تأكيد',
      cancelDeleteBtn: 'تراجع',
      desktopPreviewBtn: 'سطح المكتب',
      mobilePreviewBtn: 'الجوال',
      editStepBtn: 'تعديل',
      summaryTitle: 'ملخص الجاهزية النهائي',
      summaryCheckNameUrl: 'اسم المتجر والرابط الفريد',
      summaryCheckTaglinePalette: 'الوصف التحريري ولوحة الألوان',
      summaryCheckPolicies: 'سياسات الشحن والاسترجاع',
      summaryCheckMerchandise: 'قائمة البضائع الافتتاحية',
      summaryCheckOwnerAuth: 'توثيق حساب صاحبة المتجر',
      summaryReadyBadge: 'مكتمل',
      summaryMissingBadge: 'مطلوب',
      summaryEmptyQueueMasa: 'تقترح masa إضافة قطعة واحدة على الأقل إلى بضائع المتجر قبل افتتاحه.',
      publishStoreBtn: 'نشر المتجر مباشرة',
      publishingBtn: 'جاري نشر المتجر...',
      publishedTitle: 'أصبح متجركِ متاحاً الآن',
      publishedSuccess: 'تم نشر دار أزيائكِ بنجاح في دليل متاجر RILZ.',
      publishedUrlLabel: 'رابط المتجر المباشر',
      viewStorefrontBtn: 'معاينة واجهة المتجر',
      openMyStoreBtn: 'إدارة في متجري',
      createAnotherBtn: 'إنشاء متجر آخر',
      validationStoreName: 'يرجى إدخال اسم متجر صحيح (٢–٤٨ حرفاً).',
      validationStoreNameDuplicate: 'يوجد متجر مسجّل بهذا الاسم مسبقاً في RILZ.',
      validationSlug: 'استخدمي ٢–٤٨ من الحروف الإنجليزية الصغيرة والأرقام والشرطات المفردة للرابط.',
      validationSlugTaken: 'رابط المتجر هذا مستخدم بالفعل. اختاري رابطاً آخر.',
      validationTagline: 'يرجى كتابة وصف تحريري مختصر (٦–٩٠ حرفاً).',
      validationPolicies: 'يرجى كتابة سياسة الشحن وسياسة الاسترجاع (٦ أحرف على الأقل لكل منهما).',
      validationProduct: 'يرجى إدخال اسم القطعة وسعر صحيح.',
      validationSizes: 'اختاري مقاساً متاحاً واحداً على الأقل.',
      validationImageType: 'يرجى اختيار ملف صورة بصيغة PNG أو JPG أو WebP.',
      validationImageSize: 'حجم ملف الصورة يتجاوز الحد المسموح.',
      masaAskBtn: 'استشارة masa',
      masaTitle: 'اقتراحات masa التحريرية',
      masaLoading: 'تقوم masa بصياغة خيارات أنيقة...',
      masaApplyHint: 'اضغطي على أي اقتراح لإدراجه مع إمكانية التعديل.',
      masaClose: 'إغلاق',
      masaRetry: 'إعادة المحاولة',
      masaEmptyNote: 'أدخلي بعض التفاصيل أولاً لاقتراحات أدق.',
    },
    about: {
      eyebrow: 'عن منصة RILZ',
      title: 'تمكين عالم الأزياء النسائية بالتجارة الإلكترونية والذكاء الاصطناعي',
      lead: 'تجمع منصة RILZ المتاجر النسائية المستقلة والمصممات والمتسوقات في تجربة دائرية انسيابية، مع عرض ثلاثي الأبعاد للأزياء ومساعدة ذكية قابلة للتخصيص.',
      pillars: [
        {
          title: 'منظومة متاجر مستقلة',
          desc: 'كل متجر يتمتع بواجهة خاصة وهوية مستقلة وإدارة مخزون ومقاسات بدقة.',
        },
        {
          title: 'تصنيفات نسائية متكاملة',
          desc: 'بحث متقدم عبر الفساتين والعبايات والكاجوال والسهرات والساعات والمجوهرات والتيجان.',
        },
        {
          title: 'مساعدة أزياء ذكية وتفاعلية',
          desc: 'شخصية مساعدة أنثوية قابلة للتخصيص تجلس على الشريط العلوي وترافقك في جميع الصفحات.',
        },
      ],
      videoTitle: 'فيديو تعريفي عن RILZ حسب لغة الموقع',
      videoSubtitle: 'يعرض الفيديو باللغة العربية عند تفعيل العربية، وبالإنجليزية أو الفرنسية عند تغيير اللغة — مع إمكانية رفع الفيديوهات الثلاثة مباشرة.',
      activeVideoLang: 'لغة العرض الحالية:',
      uploadLabel: 'رفع فيديو',
      uploadHint: 'ارفعي ملف MP4 / WebM لكل من العربية والإنجليزية والفرنسية',
      playShowcase: 'تشغيل العرض',
      pauseShowcase: 'إيقاف مؤقت',
      uploadedCustom: 'فيديو مرفوع مخصص',
      defaultShowcase: 'العرض التعريفي للمنصة',
    },
    settings: {
      title: 'إعدادات الموقع والمساعدة الذكية',
      subtitle: 'تحكمي في الوضع النهاري والليلي واللغة وتصميم شخصية المساعدة.',
      appearanceTitle: 'الوضع النهاري والليلي',
      dayMode: 'الوضع النهاري',
      nightMode: 'الوضع الليلي',
      languageTitle: 'لغة الموقع',
      assistantTitle: 'تخصيص المساعدة الذكية (أنثى)',
      assistantDesc: 'اختاري اسمها ولون بشرتها وطولها ولون عينيها وملابسها لتجلس على الشريط العلوي وتطل من خلف الملابس.',
      assistantName: 'اسم المساعدة',
      skinTone: 'لون البشرة',
      height: 'الطول',
      heightPetite: 'قصيرة',
      heightMedium: 'متوسطة',
      heightTall: 'طويلة',
      eyeColor: 'لون العينين',
      clothing: 'الملابس',
      outfitEvening: 'فستان سهرة',
      outfitAbaya: 'عباية أنيقة',
      outfitBlazer: 'بليزر باريسي',
      outfitCasual: 'طقم حرير كاجوال',
      clothingColor: 'لون الملابس',
      hairStyle: 'التسريحة والوشاح',
      hairFlowing: 'شعر مموج منسدل',
      hairBob: 'قصّة باريسية',
      hairUpdo: 'رفعة أتيليه',
      hairHijab: 'حجاب حريري',
      hairColor: 'لون الشعر',
      accessory: 'الإكسسوار المميز',
      accessoryNone: 'بسيط',
      accessoryPearl: 'مشبك لؤلؤ',
      accessoryBeret: 'قبعة أتيليه',
      accessoryHoops: 'أقراط ذهبية',
      accessoryGlasses: 'نظارات أنيقة',
      personality: 'أسلوب الحركة',
      personalityGraceful: 'ناعم وهادئ',
      personalityPlayful: 'مرح وحيوي',
      personalityEditorial: 'أنيق وكلاسيكي',
      mouseTrackingToggle: 'تتبع النظر والرأس للمؤشر',
      idleBehaviorToggle: 'تفاعلات تلقائية عند التوقف',
      companionVisibilityToggle: 'تصغير المساعدة إلى شارة جانبية',
      saveClose: 'حفظ وإغلاق',
    },
    assistant: {
      greetingPrefix: 'أهلاً بكِ! أنا',
      greetingBody: 'رفيقتكِ الذكية في منصة RILZ. اسأليني عن تنسيق الإطلالات أو اطلبي مني إرشادكِ خطوة بخطوة!',
      placeholder: 'اسألي عن إطلالة أو اكتبي "كيف أنشئ متجراً؟"...',
      send: 'إرسال',
      quickPrompts: [
        'اقترحي إطلالة سهرة',
        'كيف أنشئ متجراً؟',
        'كيف أصفّي الفساتين؟',
      ],
      peekingLabel: 'رفيقة الأناقة',
      openAssistant: 'تحدثي مع الرفيقة الذكية',
      closeAssistant: 'إغلاق المحادثة',
      minimizeAssistant: 'تصغير الرفيقة',
      restoreAssistant: 'إظهار الرفيقة',
      nextStep: 'الخطوة التالية',
      exitGuide: 'إنهاء الإرشاد',
      stepLabel: 'الخطوة',
      ofLabel: 'من',
      guideComplete: 'رائع! أصبحتِ جاهزة للمتابعة.',
      waitingForAction: 'اضغطي على العنصر المحدد للمتابعة',
      guideChipCreateStore: 'إرشاد: إنشاء متجر',
      guideChipFilterWomens: 'إرشاد: تصفية الفساتين',
      guideChipFavorites: 'إرشاد: المفضلة والسلة',
    },
    auth: {
      signInSignUpTitle: 'تسجيل الدخول / إنشاء حساب عبر جوجل',
      signInSignUpSubtitle: 'سجّلي بحسابك في Google واختاري نوع الدخول المطلوب.',
      signInTab: 'تسجيل الدخول',
      signUpTab: 'إنشاء حساب',
      googleButton: 'المتابعة بحساب Google',
      fullNameLabel: 'الاسم الكامل',
      emailLabel: 'بريد Google',
      selectLoginType: 'أنواع تسجيل الدخول الأربعة',
      roles: {
        guest: {
          title: 'مضيف / زائر (Guest)',
          desc: 'تصفح الموقع والتنقل بحرية؛ يتطلب تسجيل الدخول للحفظ أو الشراء أو إنشاء متجر.',
        },
        customer: {
          title: 'عميلة (Customer)',
          desc: 'التسوق الكامل، المفضلة، سلة المشتريات، سجل الطلبات، والمستشارة الذكية.',
        },
        store_owner: {
          title: 'صاحب متجر إلكتروني (Store Owner)',
          desc: 'يفتح على صفحة "متجري" كواجهة رئيسية لإدارة المنتجات والمبيعات.',
        },
        admin: {
          title: 'المدير العام (Admin)',
          desc: 'يفتح على لوحة التحكم لعرض إجمالي عائدات المتاجر وإدارة المنصة.',
        },
      },
      guestActionBlocked: 'أنتِ تتصفحين حالياً بوضع الزائر (مضيف). يرجى تسجيل الدخول بحساب Google للتفاعل أو الشراء أو إنشاء متجر.',
      continueWithGoogle: 'تسجيل الدخول / الاشتراك عبر Google',
      switchAccount: 'تبديل الحساب / الدور',
      signOut: 'العودة لوضع الزائر',
      registeredMember: 'حساب Google موثق',
      guestStatusTitle: 'وضع التصفح كزائر (مضيف)',
      guestStatusDesc: 'يمكنك استعراض جميع المتاجر والمجسم ثلاثي الأبعاد. سجّلي الدخول عبر Google لحفظ المفضلة أو الشراء أو إنشاء متجرك.',
    },
    account: {
      title: 'حسابي',
      profileDetails: 'معلومات الحساب',
      roleLabel: 'نوع الحساب النشط',
      emailLabel: 'حساب Google',
      cityLabel: 'المدينة / منطقة التوصيل',
      phoneLabel: 'رقم الهاتف',
      savedCount: 'عناصر المفضلة',
      ordersCount: 'الطلبات المكتملة',
      saveProfile: 'حفظ التعديلات',
      savedToast: 'تم تحديث بيانات الحساب.',
    },
    favorites: {
      title: 'المفضلة',
      subtitle: 'القطع التي أعجبتك من متاجر RILZ.',
      emptyTitle: 'قائمة المفضلة فارغة',
      emptyDesc: 'اضغطي على أيقونة القلب في أي قطعة لحفظها هنا.',
      browseNow: 'تصفحي التشكيلات',
      remove: 'إزالة',
      moveToBag: 'نقل إلى المشتريات',
    },
    purchases: {
      title: 'مشترياتي',
      currentBagTab: 'المشتريات الحالية',
      recentOrdersTab: 'المشتريات السابقة',
      emptyBagTitle: 'سلة المشتريات فارغة',
      emptyBagDesc: 'أضيفي فساتين أو إكسسوارات لإتمام الطلب.',
      subtotal: 'المجموع الفرعي',
      shipping: 'الشحن',
      free: 'مجاني',
      total: 'الإجمالي',
      addressLabel: 'عنوان التوصيل',
      paymentMethodLabel: 'طريقة الدفع',
      payCard: 'بطاقة ائتمانية / Apple Pay',
      payCod: 'الدفع عند الاستلام',
      placeOrder: 'تأكيد الشراء',
      orderPlaced: 'تم تأكيد طلبك بنجاح! راجعي تفاصيله في المشتريات السابقة.',
      emptyOrders: 'لا توجد مشتريات سابقة بعد.',
      orderNumber: 'طلب رقم',
      statusConfirmed: 'مؤكد',
      statusPreparing: 'قيد التجهيز',
      statusShipped: 'تم الشحن',
      statusCompleted: 'تم التسليم',
    },
    productModal: {
      selectColor: 'اللون',
      selectSize: 'المقاس',
      material: 'الخامة',
      style: 'الأسلوب',
      length: 'الطول',
      inStock: 'متوفرة بالمخزون',
      addToBag: 'إضافة إلى مشترياتي',
      addedToBag: 'تمت الإضافة!',
      saveFavorite: 'حفظ في المفضلة',
      savedFavorite: 'محفوظة في المفضلة',
      visitStore: 'زيارة المتجر',
      tryOnTitle: 'معاينة القياس الافتراضي بالذكاء الاصطناعي',
      tryOnDesc: 'محاكاة تقريبية لإطلالة القطعة (للاسترشاد البصري فقط).',
      tryOnBtn: 'تشغيل المحاكاة الذكية',
      tryOnActive: 'المحاكاة نشطة',
      smartSizeLabel: 'دليل المقاس الذكي: مقاس مطابق للمعايير القياسية.',
    },
    ownerDashboard: {
      title: 'لوحة متجري',
      subtitle: 'إدارة منتجات متجرك والمخزون والطلبات الواردة.',
      totalRevenue: 'عائدات المتجر الشهرية',
      totalOrders: 'طلبات المتجر',
      activeProducts: 'المنتجات المعروضة',
      storeFollowers: 'متابعات المتجر',
      manageProducts: 'بضائع متجري',
      recentStoreOrders: 'أحدث طلبات المتجر',
      createNewStoreCta: 'إنشاء متجر إضافي',
      stockLabel: 'المتوفر',
    },
    adminDashboard: {
      title: 'لوحة تحكم الإدارة العامة',
      subtitle: 'ملخص عائدات المتاجر الإجمالية وإدارة المنصة والاشتراكات واستهلاك الذكاء الاصطناعي.',
      platformRevenue: 'إجمالي عائدات المتاجر',
      activeStores: 'المتاجر النشطة',
      totalOrders: 'إجمالي الطلبات',
      aiCreditsUsed: 'رصيد الذكاء الاصطناعي المستهلك',
      storesManagement: 'عائدات المتاجر والإدارة',
      approveStore: 'اعتماد المتجر',
      publishedBadge: 'منشور',
      pendingBadge: 'قيد المراجعة',
      revenueShare: 'المبيعات الشهرية',
      subscriptionPlan: 'الباقة',
    },
    common: {
      currency: '$',
      close: 'إغلاق',
      searchResultsFor: 'نتائج البحث عن',
      noSearchResults: 'لا توجد منتجات أو متاجر مطابقة.',
      storeLabel: 'المتجر',
    },
  },
};
