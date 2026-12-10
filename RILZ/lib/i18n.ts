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
    hijabs: string;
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
    hijabsEyebrow: string;
    hijabsTitle: string;
    hijabsSubtitle: string;
    hijabTypesLabel: string;
    allHijabTypes: string;
    hijabMaterialsLabel: string;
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
    shoes: string;
    bags: string;
    watch: string;
    necklace: string;
    earrings: string;
    details: string;
    shoeTypesLabel: string;
    allShoeTypes: string;
    bagTypesLabel: string;
    allBagTypes: string;
    materialsLabel: string;
    soleMaterialLabel: string;
    allSoleMaterials: string;
    sizeLabel: string;
    priceRangeLabel: string;
    storeLabel: string;
    allStores: string;
    emptyTitle: string;
    emptyDesc: string;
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
    rilz: string;
    purchases: string;
    account: string;
    scrollToTop: string;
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
    storesStripEyebrow: string;
    storesStripTitle: string;
    storesStripSubtitle: string;
    storesStripPrevAria: string;
    storesStripNextAria: string;
    storesStripHint: string;
    storesStripProductsCount: string;
    storesStripExploreBtn: string;
    storesStripCloseAria: string;
    storesStripSignaturePieces: string;
    storesStripShippingLabel: string;
    storesStripReturnLabel: string;
    featuredHijabStoresTitle: string;
    featuredHijabStoresSubtitle: string;
    featuredShoeStoresTitle: string;
    featuredShoeStoresSubtitle: string;
    featuredBagStoresTitle: string;
    featuredBagStoresSubtitle: string;
    viewAllCategoryBtn: string;
    recommendedPiecesCount: string;
    recommendedVisitStore: string;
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
    catHijabs: string;
    catShoes: string;
    catBags: string;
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
    railEyebrow: string;
    railTitle: string;
    railHint: string;
    railScrollLeftAria: string;
    railScrollRightAria: string;
    railEmptyTitle: string;
    railEmptyDesc: string;
    railOutOfStockLabel: string;
    railFilterAll: string;
    railTags: {
      signature: string;
      evening: string;
      seasonal: string;
      essentials: string;
      accessories: string;
    };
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
    productTypeLabel: string;
    productMaterialLabel: string;
    productMaterialMultiHint: string;
    productCompositionLabel: string;
    productCompositionPlaceholder: string;
    productSoleMaterialLabel: string;
    productSoleMaterialOptional: string;
    productDimensionsLabel: string;
    productDimensionsPlaceholder: string;
    productOriginalPriceLabel: string;
    productOriginalPricePlaceholder: string;
    productStockLabel: string;
    productStatusLabel: string;
    statusPublished: string;
    statusDraft: string;
    draftBadge: string;
    publishedBadge: string;
    discountBadge: string;
    guideStep1Dept: string;
    guideStep2Category: string;
    guideStep3Type: string;
    guideStep4Material: string;
    guideStep5Details: string;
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
    validationType: string;
    validationMaterial: string;
    validationOriginalPrice: string;
    validationStock: string;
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
    confirmation: {
      eyebrow: string;
      closeLabel: string;
      orderDateLabel: string;
      orderStatusLabel: string;
      paymentStatusLabel: string;
      colorLabel: string;
      sizeLabel: string;
      qtyLabel: string;
      unitPriceLabel: string;
      itemSubtotalLabel: string;
      prevPieceAria: string;
      nextPieceAria: string;
      detailsToggleShow: string;
      detailsToggleHide: string;
      trackOrderBtn: string;
      stylePieceBtn: string;
      returnAtelierBtn: string;
      swipeHint: string;
    };
    tracking: {
      title: string;
      viewDetailsBtn: string;
      hideDetailsBtn: string;
      trackingNumberLabel: string;
      estimatedDeliveryLabel: string;
      pendingDispatchNote: string;
      itemsHeading: string;
      floatingButtonAria: string;
      floatingButtonTitle: string;
      activeOrdersLabel: string;
      selectOrderLabel: string;
      openInteractiveMapBtn: string;
      closeTrackingAria: string;
      stage1Title: string;
      stage2Title: string;
      stage3Title: string;
      awaitingAcceptanceLabel: string;
      needleAriaLabel: string;
      mapTitle: string;
      storeMarkerLabel: string;
      homeMarkerLabel: string;
      courierMarkerLabel: string;
      zoomInAria: string;
      zoomOutAria: string;
      resetViewAria: string;
      liveLocationUnavailable: string;
      deliveredBanner: string;
      timelineHeading: string;
      timestampPending: string;
      activeDeliveryBadge: string;
      invoiceSummaryTitle: string;
      completeOrderBtn: string;
      completeOrderConfirmTitle: string;
      completeOrderConfirmDesc: string;
      completeOrderConfirmAction: string;
      completeOrderCancelAction: string;
      completeOrderSuccessToast: string;
      estimatedDeliveryTimeLabel: string;
      etaWindowReached: string;
      arrivalDialogTitle: string;
      arrivalDialogSubtitle: string;
      arrivalReceivedBtn: string;
      arrivalReceivedConfirmTitle: string;
      arrivalReceivedConfirmDesc: string;
      arrivalReceivedConfirmAction: string;
      arrivalReceivedBackAction: string;
      arrivalNotReceivedBtn: string;
      arrivalNotReceivedMessage: string;
      arrivalContactStoreLabel: string;
      arrivalStoreIdLabel: string;
      arrivalPhoneUnavailable: string;
      arrivalEmailFallbackLabel: string;
      arrivalDismissBtn: string;
      arrivalReopenBtn: string;
      arrivalErrorFallback: string;
    };
    discounts: string;
    deliveryFee: string;
    taxesAndFees: string;
    deliveryMethodLabel: string;
    standardDeliveryOption: string;
    expressDeliveryOption: string;
    deliveryFeePendingAddress: string;
    editorialSubtitle: string;
    orderSummaryTitle: string;
    unitPriceLabel: string;
    quantityLabel: string;
    lineSubtotalLabel: string;
    decreaseQtyAria: string;
    increaseQtyAria: string;
    removeItemAria: string;
    maxStockReached: string;
    saveToFavorites: string;
    atelierCareNote: string;
    shippingThresholdHint: string;
    editAddressAria: string;
    saveAddressBtn: string;
    cancelAddressBtn: string;
    giftWrappingLabel: string;
    giftNoteLabel: string;
    giftNotePlaceholder: string;
    giftWrappingIncludedTag: string;
    confirmingPurchase: string;
    masaCheckoutSuggestion: string;
    deleteBinAria: string;
    deleteBinIdleHint: string;
    deleteFailedNotice: string;
    browseCollectionsBtn: string;
  };
  productModal: {
    selectColor: string;
    selectSize: string;
    material: string;
    materialComposition: string;
    productType: string;
    soleMaterial: string;
    dimensions: string;
    discountOff: string;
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
    availability: {
      noticeTitle: string;
      combinationUnavailableMsg: string;
      colorUnavailableMsg: string;
      sizeUnavailableMsg: string;
      productOutOfStockMsg: string;
      masaPromptLine: string;
      masaPromptProductOutLine: string;
      masaHelperLine: string;
      notifyBtn: string;
      notifySavedBtn: string;
      notifySuccessMsg: string;
      notifyDuplicateMsg: string;
      notifyLocalNote: string;
      notifyEmailPlaceholder: string;
      notifyEmailLabel: string;
      notifySubmitEmailBtn: string;
      notifyInvalidEmail: string;
      notifySignInPrompt: string;
      exploreOptionsBtn: string;
      availableSizesForShade: string;
      availableShadesForSize: string;
      availableCombinationsLabel: string;
      noAlternativeVariants: string;
      suggestSimilarBtn: string;
      masaHeader: string;
      similarIntro: string;
      similarEmpty: string;
      similarSizeTag: string;
      viewPieceBtn: string;
      unavailableOptionHint: string;
      unavailableOptionShadeOnlyHint: string;
      unavailableCtaLabel: string;
      outOfStockBadge: string;
    };
    smartFit: {
      triggerBtn: string;
      triggerSubtitle: string;
      panelTitle: string;
      closePanelAria: string;
      savedRecognitionTitle: string;
      savedRecognitionSubtitle: string;
      privacyBannerTitle: string;
      privacyBannerDesc: string;
      privacyNoteLine: string;
      consentCheckboxLabel: string;
      editMeasurementsBtn: string;
      deleteMeasurementsBtn: string;
      deletedNotice: string;
      calculateBtn: string;
      updateRecBtn: string;
      cancelEditBtn: string;
      heightLabel: string;
      feetLabel: string;
      inchesLabel: string;
      weightLabel: string;
      usualSizeLabel: string;
      preferredFitLabel: string;
      fitFitted: string;
      fitRegular: string;
      fitLoose: string;
      optionalDetailsToggle: string;
      bustLabel: string;
      waistLabel: string;
      hipLabel: string;
      referenceBrandLabel: string;
      referenceBrandNone: string;
      referenceBrandSizeLabel: string;
      quickIndicatorPrefix: string;
      quickIndicatorHighlightLabel: string;
      resultEyebrow: string;
      matchScoreLabel: string;
      sizeLabel: string;
      selectThisSizeBtn: string;
      sizeSelectedConfirm: string;
      moreFittedLabel: string;
      moreRelaxedLabel: string;
      unavailableShort: string;
      measuredPrecisionBadge: string;
      estimatedPrecisionBadge: string;
      qaSectionTitle: string;
      qaInputPlaceholder: string;
      qaSendAria: string;
      qaQuickQuestions: string[];
      qaGreetingNote: string;
      feetInchesError: string;
    };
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
    addRilzVideoCta: string;
    stockLabel: string;
    acceptOrderBtn: string;
    dispatchOrderBtn: string;
    deliverOrderBtn: string;
    recordCheckpointBtn: string;
    etaInputLabel: string;
    saveEtaBtn: string;
    noStoreOrders: string;
    manageRailBtn: string;
    manageRailTitle: string;
    manageRailSubtitle: string;
    railPreviewTitle: string;
    railOrderListTitle: string;
    railCatalogTitle: string;
    addToRailBtn: string;
    onRailBadge: string;
    removeFromRailBtn: string;
    moveUpAria: string;
    moveDownAria: string;
    dragReorderHint: string;
    enableItemLabel: string;
    disableItemLabel: string;
    collectionTagLabel: string;
    tagNone: string;
    savePublishRailBtn: string;
    cancelRailBtn: string;
    railSavedToast: string;
    railEmptyOwnerMsg: string;
    railSummaryCount: string;
    editProductBtn: string;
    saveProductBtn: string;
    cancelEditBtn: string;
    priceInputLabel: string;
    stockInputLabel: string;
    switchStoreLabel: string;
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
  rilzVideos: {
    pageTitle: string;
    tabForYou: string;
    tabFollowing: string;
    tabLatest: string;
    muteAria: string;
    unmuteAria: string;
    playAria: string;
    pauseAria: string;
    followBtn: string;
    followingBtn: string;
    shopLookBtn: string;
    prevReelAria: string;
    nextReelAria: string;
    likeAria: string;
    commentAria: string;
    saveBtn: string;
    savedBtn: string;
    shareBtn: string;
    linkCopiedNotice: string;
    commentsTitle: string;
    commentsEmpty: string;
    commentPlaceholder: string;
    commentSendAria: string;
    commentErrorEmpty: string;
    commentErrorLong: string;
    closeCommentsAria: string;
    emptyFollowingTitle: string;
    emptyFollowingDesc: string;
    exploreForYouBtn: string;
    visitAtelierAria: string;
    reelCounterLabel: string;
    addVideo: {
      addVideoBtn: string;
      addVideoAria: string;
      modalTitle: string;
      modalSubtitle: string;
      storeBadgeLabel: string;
      modeUploadLabel: string;
      modeUrlLabel: string;
      fileInputLabel: string;
      fileSelectedLabel: string;
      fileHint: string;
      fileInvalidType: string;
      fileTooLarge: string;
      urlInputLabel: string;
      urlPlaceholder: string;
      selectProductLabel: string;
      captionLabel: string;
      captionPlaceholder: string;
      hashtagsLabel: string;
      hashtagsPlaceholder: string;
      previewTitle: string;
      previewEmpty: string;
      publishBtn: string;
      cancelBtn: string;
      publishedNotice: string;
      errors: {
        unauthorized: string;
        missing_video: string;
        invalid_video_url: string;
        missing_caption: string;
        caption_too_long: string;
        missing_product: string;
      };
    };
  };
  common: {
    currency: string;
    close: string;
    back: string;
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
      hijabs: 'Hijabs',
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
      hijabsEyebrow: 'Women’s Modest Headwear',
      hijabsTitle: 'Curated Hijabs Atelier',
      hijabsSubtitle: 'Filter across Shaylas, Square Hijabs, Instant Styles, Khimars, and Sports Hijabs.',
      hijabTypesLabel: 'Hijab Style',
      allHijabTypes: 'All Hijabs',
      hijabMaterialsLabel: 'Fabric & Drape Material',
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
      subtitle: 'Curated footwear, structured leather bags, timepieces, jewelry, and occasion pieces.',
      accessories: 'Accessories',
      shoes: 'Shoes',
      bags: 'Bags',
      watch: 'Watch',
      necklace: 'Necklace',
      earrings: 'Earrings',
      details: 'Details',
      shoeTypesLabel: 'Shoe Style',
      allShoeTypes: 'All Shoes',
      bagTypesLabel: 'Bag Style',
      allBagTypes: 'All Bags',
      materialsLabel: 'Material',
      soleMaterialLabel: 'Sole Material',
      allSoleMaterials: 'All Soles',
      sizeLabel: 'Size',
      priceRangeLabel: 'Max Price',
      storeLabel: 'Boutique',
      allStores: 'All Boutiques',
      emptyTitle: 'No accessories match these criteria',
      emptyDesc: 'Adjust type, material, size, or price range to view more pieces.',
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
      rilz: 'Rilz',
      purchases: 'My Purchases',
      account: 'My Account',
      scrollToTop: 'Scroll to top',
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
      storesStripEyebrow: 'DISCOVER ATELIERS',
      storesStripTitle: 'Horizontal Stores Strip',
      storesStripSubtitle:
        'Browse independent fashion houses and open an instant boutique preview directly from the strip',
      storesStripPrevAria: 'Scroll stores left',
      storesStripNextAria: 'Scroll stores right',
      storesStripHint: 'Drag or use arrows to browse',
      storesStripProductsCount: 'pieces',
      storesStripExploreBtn: 'Open Full Storefront',
      storesStripCloseAria: 'Close store preview',
      storesStripSignaturePieces: 'Signature Pieces',
      storesStripShippingLabel: 'Shipping',
      storesStripReturnLabel: 'Returns',
      featuredHijabStoresTitle: 'Featured Hijab Ateliers',
      featuredHijabStoresSubtitle: 'Boutiques curated by published shayla, silk square, khimar, and instant hijab assortments',
      featuredShoeStoresTitle: 'Featured Shoe Stores',
      featuredShoeStoresSubtitle: 'Workshops offering artisanal flats, sculpted heels, and winter leather boots',
      featuredBagStoresTitle: 'Featured Bag Stores',
      featuredBagStoresSubtitle: 'Independent houses crafting structured everyday totes, clutches, and mini evening bags',
      viewAllCategoryBtn: 'View All',
      recommendedPiecesCount: 'pieces',
      recommendedVisitStore: 'Visit Store',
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
      catHijabs: 'Hijabs',
      catShoes: 'Shoes',
      catBags: 'Bags',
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
      railEyebrow: 'Curated Showroom',
      railTitle: 'The Atelier Rail',
      railHint: 'Drag or scroll horizontally',
      railScrollLeftAria: 'Scroll rail left',
      railScrollRightAria: 'Scroll rail right',
      railEmptyTitle: 'Atelier Rail is being curated',
      railEmptyDesc: 'Browse the full boutique collection below while new hanging pieces are prepared.',
      railOutOfStockLabel: 'Currently Unavailable',
      railFilterAll: 'All Pieces',
      railTags: {
        signature: 'Signature',
        evening: 'Evening',
        seasonal: 'Seasonal',
        essentials: 'Essentials',
        accessories: 'Accessories',
      },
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
      productTypeLabel: 'Product Type',
      productMaterialLabel: 'Material / Fabric',
      productMaterialMultiHint: 'Select main material (and optional secondary blend materials)',
      productCompositionLabel: 'Fabric / Material Blend Note (Optional)',
      productCompositionPlaceholder: 'e.g. 85% Mulberry Silk · 15% Linen',
      productSoleMaterialLabel: 'Sole Material (Optional)',
      productSoleMaterialOptional: 'Optional outsole specification',
      productDimensionsLabel: 'Bag Dimensions (Optional)',
      productDimensionsPlaceholder: 'e.g. 30 × 22 × 11 cm',
      productOriginalPriceLabel: 'Original Price ($) — Optional',
      productOriginalPricePlaceholder: 'Optional compare-at price for discount',
      productStockLabel: 'Available Stock',
      productStatusLabel: 'Listing Status',
      statusPublished: 'Published',
      statusDraft: 'Draft',
      draftBadge: 'Draft',
      publishedBadge: 'Published',
      discountBadge: 'OFF',
      guideStep1Dept: '1. Department',
      guideStep2Category: '2. Category',
      guideStep3Type: '3. Product Type',
      guideStep4Material: '4. Material',
      guideStep5Details: '5. Details & Inventory',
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
      validationType: 'Select a specific product type for this category.',
      validationMaterial: 'Select a primary material for this creation.',
      validationOriginalPrice: 'Compare-at price must be greater than the selling price.',
      validationStock: 'Enter a valid non-negative integer stock quantity.',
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
      confirmation: {
        eyebrow: 'Atelier Order Confirmation',
        closeLabel: 'Dismiss confirmation',
        orderDateLabel: 'Order Date',
        orderStatusLabel: 'Order Status',
        paymentStatusLabel: 'Payment Status',
        colorLabel: 'Color',
        sizeLabel: 'Size',
        qtyLabel: 'Quantity',
        unitPriceLabel: 'Unit Price',
        itemSubtotalLabel: 'Line Subtotal',
        prevPieceAria: 'Previous purchased piece',
        nextPieceAria: 'Next purchased piece',
        detailsToggleShow: 'Order & Delivery Details',
        detailsToggleHide: 'Hide Details',
        trackOrderBtn: 'Track Order',
        stylePieceBtn: 'Style This Piece',
        returnAtelierBtn: 'Return to the Atelier',
        swipeHint: 'Swipe or use arrow keys to view each piece',
      },
      tracking: {
        title: 'Atelier Order Tracking',
        viewDetailsBtn: 'Track Order',
        hideDetailsBtn: 'Hide Tracking',
        trackingNumberLabel: 'Tracking Reference',
        estimatedDeliveryLabel: 'Estimated Delivery',
        pendingDispatchNote: 'Tracking details will appear once your order is dispatched by the atelier.',
        itemsHeading: 'Curated Pieces',
        floatingButtonAria: 'Open RILZ Smart Order Tracking',
        floatingButtonTitle: 'Track active order',
        activeOrdersLabel: 'Active Orders',
        selectOrderLabel: 'Select Order',
        openInteractiveMapBtn: 'Open Interactive Map',
        closeTrackingAria: 'Close order tracking',
        stage1Title: 'Accepted by Store',
        stage2Title: 'On Its Way',
        stage3Title: 'Delivered',
        awaitingAcceptanceLabel: 'Order confirmed · Awaiting store acceptance',
        needleAriaLabel: 'Atelier sewing needle tracking stage',
        mapTitle: 'RILZ Atelier Delivery Route',
        storeMarkerLabel: 'Boutique Origin',
        homeMarkerLabel: 'Destination',
        courierMarkerLabel: 'RILZ Courier',
        zoomInAria: 'Zoom in map',
        zoomOutAria: 'Zoom out map',
        resetViewAria: 'Reset map view',
        liveLocationUnavailable: 'Live courier location is currently unavailable. Confirmed status and route remain visible.',
        deliveredBanner: 'Your RILZ package has arrived safely. Full history remains saved in Recent Purchases.',
        timelineHeading: 'Verified Journey Timeline',
        timestampPending: 'Awaiting update',
        activeDeliveryBadge: 'In Transit',
        invoiceSummaryTitle: 'Final Order Invoice',
        completeOrderBtn: 'Complete Order',
        completeOrderConfirmTitle: 'Confirm Order Completion?',
        completeOrderConfirmDesc: 'Marking this order as complete confirms you have received it and cannot be undone.',
        completeOrderConfirmAction: 'Confirm Completion',
        completeOrderCancelAction: 'Keep Active',
        completeOrderSuccessToast: 'Order marked as completed and saved in Recent Purchases.',
        estimatedDeliveryTimeLabel: 'Estimated Delivery Time',
        etaWindowReached: 'Estimated delivery window reached',
        arrivalDialogTitle: 'Have you received your order?',
        arrivalDialogSubtitle: 'Please let us know whether you have received your parcel from {store}.',
        arrivalReceivedBtn: 'Yes, I received it',
        arrivalReceivedConfirmTitle: 'Confirm delivery receipt?',
        arrivalReceivedConfirmDesc: 'Confirming delivery moves your order to Stage 3 (Delivered) and keeps it saved in Recent Purchases.',
        arrivalReceivedConfirmAction: 'Yes, Confirm Received',
        arrivalReceivedBackAction: 'Back',
        arrivalNotReceivedBtn: 'Not received yet',
        arrivalNotReceivedMessage: 'Your order is still active. Please reach out directly to the store using the contact details below.',
        arrivalContactStoreLabel: 'Contact Store',
        arrivalStoreIdLabel: 'Store ID',
        arrivalPhoneUnavailable: "The store's phone number is currently unavailable. Please contact customer support.",
        arrivalEmailFallbackLabel: 'Boutique Email',
        arrivalDismissBtn: 'Close',
        arrivalReopenBtn: 'Confirm Arrival',
        arrivalErrorFallback: 'Unable to update your order right now. Please try again.',
      },
      discounts: 'Discounts',
      deliveryFee: 'Delivery Fee',
      taxesAndFees: 'Taxes & Additional Fees',
      deliveryMethodLabel: 'Delivery Option',
      standardDeliveryOption: 'Standard Atelier',
      expressDeliveryOption: 'Express Courier ($28)',
      deliveryFeePendingAddress: 'Enter a valid delivery address to calculate fee',
      editorialSubtitle: 'Curated selections awaiting your final atelier review',
      orderSummaryTitle: 'Order Summary',
      unitPriceLabel: 'Unit Price',
      quantityLabel: 'Quantity',
      lineSubtotalLabel: 'Subtotal',
      decreaseQtyAria: 'Decrease quantity',
      increaseQtyAria: 'Increase quantity',
      removeItemAria: 'Remove piece from bag',
      maxStockReached: 'Maximum available atelier stock in bag',
      saveToFavorites: 'Save to Favorites',
      atelierCareNote:
        'Your piece is prepared with care and presented in a complimentary protective silk-fabric garment bag.',
      shippingThresholdHint: 'Complimentary standard delivery from $250',
      editAddressAria: 'Edit delivery address',
      saveAddressBtn: 'Save',
      cancelAddressBtn: 'Cancel',
      giftWrappingLabel: 'Gift wrapping with a personalized note',
      giftNoteLabel: 'Personalized gift note',
      giftNotePlaceholder: 'Write a personal atelier note for the recipient...',
      giftWrappingIncludedTag: 'Gift Wrapped',
      confirmingPurchase: 'Confirming Purchase...',
      masaCheckoutSuggestion: 'Need a matching scarf or clutch? Ask masa before checkout.',
      deleteBinAria: 'Atelier removal bin — click the bin icon on any piece to remove it',
      deleteBinIdleHint: 'Click the bin icon beside any piece to remove it from your bag.',
      deleteFailedNotice: 'Unable to remove this piece right now. Please try again.',
      browseCollectionsBtn: 'Explore Collections',
    },
    productModal: {
      selectColor: 'Color',
      selectSize: 'Size',
      material: 'Material',
      materialComposition: 'Material Composition',
      productType: 'Type',
      soleMaterial: 'Sole Material',
      dimensions: 'Dimensions',
      discountOff: 'OFF',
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
      availability: {
        noticeTitle: 'This piece is currently away from the atelier',
        combinationUnavailableMsg:
          'This piece in {color}, size {size}, is currently unavailable. You can request a restock notification or explore available alternatives.',
        colorUnavailableMsg:
          'This piece in {color} is currently unavailable across all sizes. You can request a restock notification or explore available shades.',
        sizeUnavailableMsg:
          'Size {size} is currently unavailable for this piece. You can request a restock notification or explore available alternatives.',
        productOutOfStockMsg:
          'All shades and sizes of this piece are currently away from the atelier. You can request a restock notification or explore similar pieces.',
        masaPromptLine:
          'Size {size} in this shade is currently unavailable. Would you like masa to notify you when it returns or suggest a similar style?',
        masaPromptProductOutLine:
          'This piece is currently away from the atelier. Would you like masa to notify you when it returns or suggest a similar style?',
        masaHelperLine:
          "Can't find your size? I can help you discover a similar piece.",
        notifyBtn: 'Notify Me',
        notifySavedBtn: 'Restock Alert Saved',
        notifySuccessMsg:
          "You're on the list. We'll notify you when this piece is available again.",
        notifyDuplicateMsg:
          'You already have a restock request saved for this shade and size.',
        notifyLocalNote:
          'Saved locally on this device. Live email alerts require server notification integration.',
        notifyEmailPlaceholder: 'your.email@atelier.com',
        notifyEmailLabel: 'Email for restock alert',
        notifySubmitEmailBtn: 'Save Alert',
        notifyInvalidEmail: 'Please enter a valid email address.',
        notifySignInPrompt: 'Or sign in to your account',
        exploreOptionsBtn: 'Explore Available Options',
        availableSizesForShade: 'Available sizes in {color}',
        availableShadesForSize: 'Available shades in size {size}',
        availableCombinationsLabel: 'In-stock atelier combinations',
        noAlternativeVariants:
          'No other shades or sizes of this piece are currently in stock.',
        suggestSimilarBtn: 'Suggest a Similar Piece ✨',
        masaHeader: 'Curated by masa',
        similarIntro:
          'In-stock atelier pieces currently available in size {size}:',
        similarEmpty:
          'No other marketplace pieces are currently in stock for size {size}.',
        similarSizeTag: 'In stock · {size}',
        viewPieceBtn: 'View Piece',
        unavailableOptionHint: 'Currently unavailable',
        unavailableOptionShadeOnlyHint: 'Unavailable in this shade',
        unavailableCtaLabel: 'Currently Unavailable',
        outOfStockBadge: 'Away from Atelier',
      },
      smartFit: {
        triggerBtn: 'MASA — Best Fit for Me',
        triggerSubtitle: 'Personalized sizing from your proportions & fabric cut',
        panelTitle: 'MASA Smart Fit Advisor',
        closePanelAria: 'Collapse MASA Smart Fit panel',
        savedRecognitionTitle: 'MASA already knows your fit preferences.',
        savedRecognitionSubtitle: 'Recommendation calibrated to your saved silhouette profile and this piece’s exact cut.',
        privacyBannerTitle: 'Tailored to your proportions',
        privacyBannerDesc: 'Sharing your measurements helps MASA distinguish between sculpted gowns, relaxed modest cuts, and structured outerwear for a more accurate fit.',
        privacyNoteLine: 'Your measurements stay private to your RILZ customer profile and are never shared with boutiques or order records.',
        consentCheckboxLabel: 'Save my measurements to my private RILZ profile for future pieces',
        editMeasurementsBtn: 'Edit',
        deleteMeasurementsBtn: 'Delete Saved Measurements',
        deletedNotice: 'Your saved fit measurements have been removed.',
        calculateBtn: 'Reveal My Best Fit',
        updateRecBtn: 'Update Fit Recommendation',
        cancelEditBtn: 'Cancel',
        heightLabel: 'Height',
        feetLabel: 'ft',
        inchesLabel: 'in',
        weightLabel: 'Weight',
        usualSizeLabel: 'Usual clothing size',
        preferredFitLabel: 'Preferred fit',
        fitFitted: 'Fitted',
        fitRegular: 'Regular',
        fitLoose: 'Loose',
        optionalDetailsToggle: 'Optional measurements & familiar brand calibration',
        bustLabel: 'Bust',
        waistLabel: 'Waist',
        hipLabel: 'Hip',
        referenceBrandLabel: 'Familiar brand',
        referenceBrandNone: 'None selected',
        referenceBrandSizeLabel: 'Usual size there',
        quickIndicatorPrefix: 'MASA recommends',
        quickIndicatorHighlightLabel: 'MASA fit match',
        resultEyebrow: 'MASA recommends:',
        matchScoreLabel: 'Match',
        sizeLabel: 'Size',
        selectThisSizeBtn: 'Select This Size',
        sizeSelectedConfirm: 'Selected size {size} for this piece',
        moreFittedLabel: 'More Fitted',
        moreRelaxedLabel: 'More Relaxed',
        unavailableShort: 'Unavailable',
        measuredPrecisionBadge: 'Verified garment chart',
        estimatedPrecisionBadge: 'Proportional estimate',
        qaSectionTitle: 'Ask MASA about this fit',
        qaInputPlaceholder: 'Ask about waist comfort, fabric stretch, or comparing sizes...',
        qaSendAria: 'Ask MASA fit question',
        qaQuickQuestions: [
          'Will this fit comfortably around the waist?',
          'Does this fabric stretch?',
          'Should I choose a looser size?',
        ],
        qaGreetingNote: 'Answers come directly from this boutique’s published measurements and fabric elasticity.',
        feetInchesError: 'Please enter valid feet (4–7) and inches (0–11).',
      },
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
      addRilzVideoCta: 'Add Rilz Video',
      stockLabel: 'In stock',
      acceptOrderBtn: 'Accept Order',
      dispatchOrderBtn: 'Dispatch Order',
      deliverOrderBtn: 'Confirm Delivered',
      recordCheckpointBtn: 'Log Courier Point',
      etaInputLabel: 'Estimated Delivery',
      saveEtaBtn: 'Set ETA',
      noStoreOrders: 'No customer orders recorded for this boutique yet.',
      manageRailBtn: 'Manage Atelier Rail',
      manageRailTitle: 'Manage The Atelier Rail',
      manageRailSubtitle: 'Curate, reorder, and publish hanging pieces linked directly to your boutique catalog.',
      railPreviewTitle: 'Live Storefront Rail Preview',
      railOrderListTitle: 'Hanging Sequence on Rail',
      railCatalogTitle: 'Boutique Catalog Pieces',
      addToRailBtn: 'Add to Rail',
      onRailBadge: 'On Rail',
      removeFromRailBtn: 'Remove from Rail',
      moveUpAria: 'Move piece earlier on rail',
      moveDownAria: 'Move piece later on rail',
      dragReorderHint: 'Drag rows or use the arrows to reorder how pieces hang.',
      enableItemLabel: 'Visible on rail',
      disableItemLabel: 'Hidden from rail',
      collectionTagLabel: 'Rail Grouping',
      tagNone: 'No grouping tag',
      savePublishRailBtn: 'Save & Publish Rail',
      cancelRailBtn: 'Cancel',
      railSavedToast: 'Atelier Rail updated and published to your storefront.',
      railEmptyOwnerMsg: 'No pieces are currently hanging on your rail. Add items from your catalog below or save empty to hide them.',
      railSummaryCount: 'enabled on storefront rail',
      editProductBtn: 'Edit Price / Stock',
      saveProductBtn: 'Save',
      cancelEditBtn: 'Cancel',
      priceInputLabel: 'Price',
      stockInputLabel: 'Stock',
      switchStoreLabel: 'Active Boutique',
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
    rilzVideos: {
      pageTitle: 'RILZ Editorial Reels',
      tabForYou: 'For You',
      tabFollowing: 'Following',
      tabLatest: 'Latest',
      muteAria: 'Mute reel audio',
      unmuteAria: 'Unmute reel audio',
      playAria: 'Play reel motion',
      pauseAria: 'Pause reel motion',
      followBtn: 'Follow',
      followingBtn: 'Following',
      shopLookBtn: 'Shop This Look',
      prevReelAria: 'Previous reel',
      nextReelAria: 'Next reel',
      likeAria: 'Like this look',
      commentAria: 'Comments on this reel',
      saveBtn: 'Save',
      savedBtn: 'Saved',
      shareBtn: 'Share',
      linkCopiedNotice: 'Atelier reel link copied',
      commentsTitle: 'Atelier Notes & Comments',
      commentsEmpty: 'Be the first to share a styling note on this look.',
      commentPlaceholder: 'Add a styling note...',
      commentSendAria: 'Post comment',
      commentErrorEmpty: 'Please write a short comment before posting.',
      commentErrorLong: 'Comments are limited to 240 characters.',
      closeCommentsAria: 'Close comments',
      emptyFollowingTitle: 'You are not following any ateliers yet',
      emptyFollowingDesc: 'Follow your favorite fashion houses in For You to curate your personal runway stream.',
      exploreForYouBtn: 'Explore For You',
      visitAtelierAria: 'Visit atelier storefront',
      reelCounterLabel: 'Look {index} of {total}',
      addVideo: {
        addVideoBtn: 'Add Video',
        addVideoAria: 'Publish a new RILZ runway video for your boutique',
        modalTitle: 'Publish Atelier Reel',
        modalSubtitle: 'Share a vertical 9:16 lookbook clip linked directly to a piece in your boutique.',
        storeBadgeLabel: 'Publishing as Boutique',
        modeUploadLabel: 'Upload Video File',
        modeUrlLabel: 'Video URL',
        fileInputLabel: 'Choose MP4, WebM, or MOV video',
        fileSelectedLabel: 'Selected clip',
        fileHint: 'Recommended 9:16 vertical clip · MP4, WebM, or MOV up to 25 MB',
        fileInvalidType: 'Please select a valid video file (MP4, WebM, or MOV).',
        fileTooLarge: 'Video file must be 25 MB or smaller.',
        urlInputLabel: 'Direct Video URL',
        urlPlaceholder: 'https://example.com/atelier-lookbook.mp4',
        selectProductLabel: 'Featured Boutique Piece',
        captionLabel: 'Editorial Caption',
        captionPlaceholder: 'Describe the silhouette, drape, or atelier craftsmanship...',
        hashtagsLabel: 'Hashtags (optional)',
        hashtagsPlaceholder: '#SilkGown #ParisianAtelier #RILZ',
        previewTitle: '9:16 Theater Preview',
        previewEmpty: 'Upload a video or paste a direct video URL to preview your reel.',
        publishBtn: 'Publish Reel',
        cancelBtn: 'Cancel',
        publishedNotice: 'Your boutique reel is now live in RILZ Videos',
        errors: {
          unauthorized: 'Only signed-in store owners can publish RILZ videos.',
          missing_video: 'Please upload a video file or enter a video URL.',
          invalid_video_url: 'Please enter a valid http(s) video URL or upload a clip.',
          missing_caption: 'Please write an editorial caption of at least 4 characters.',
          caption_too_long: 'Caption must be 220 characters or fewer.',
          missing_product: 'Please choose a featured product from your boutique.',
        },
      },
    },
    common: {
      currency: '$',
      close: 'Close',
      back: 'Back',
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
      hijabs: 'Hijabs',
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
      hijabsEyebrow: 'Voiles & Hijabs Femme',
      hijabsTitle: 'Atelier Hijabs',
      hijabsSubtitle: 'Filtrez par Châle (Shayla), Foulard carré, Hijab prêt-à-porter, Khimar et Hijab de sport.',
      hijabTypesLabel: 'Type de Hijab',
      allHijabTypes: 'Tous les Hijabs',
      hijabMaterialsLabel: 'Matière & Tissu',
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
      subtitle: 'Chaussures, sacs, montres raffinées, colliers délicats et ornements de cérémonie.',
      accessories: 'Accessoires',
      shoes: 'Chaussures',
      bags: 'Sacs',
      watch: 'Montre',
      necklace: 'Collier',
      earrings: 'Boucles d\'oreilles',
      details: 'Détails',
      shoeTypesLabel: 'Type de Chaussures',
      allShoeTypes: 'Toutes les Chaussures',
      bagTypesLabel: 'Type de Sacs',
      allBagTypes: 'Tous les Sacs',
      materialsLabel: 'Matière',
      soleMaterialLabel: 'Matière de la Semelle',
      allSoleMaterials: 'Toutes les Semelles',
      sizeLabel: 'Pointure / Taille',
      priceRangeLabel: 'Prix Max',
      storeLabel: 'Boutique',
      allStores: 'Toutes les Boutiques',
      emptyTitle: 'Aucun accessoire ne correspond à ces critères',
      emptyDesc: 'Ajustez le type, la matière, la taille ou le budget pour voir d\'autres créations.',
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
      rilz: 'Rilz',
      purchases: 'Mes Achats',
      account: 'Mon Compte',
      scrollToTop: 'Retour en haut',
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
      storesStripEyebrow: 'DÉCOUVRIR LES MAISONS',
      storesStripTitle: 'Galerie des Boutiques',
      storesStripSubtitle:
        'Parcourez les maisons indépendantes et ouvrez un aperçu en direct depuis la galerie',
      storesStripPrevAria: 'Faire défiler les boutiques à gauche',
      storesStripNextAria: 'Faire défiler les boutiques à droite',
      storesStripHint: 'Glisser ou utiliser les flèches',
      storesStripProductsCount: 'pièces',
      storesStripExploreBtn: 'Ouvrir la Boutique Complète',
      storesStripCloseAria: 'Fermer l\'aperçu boutique',
      storesStripSignaturePieces: 'Pièces Signatures',
      storesStripShippingLabel: 'Livraison',
      storesStripReturnLabel: 'Retours',
      featuredHijabStoresTitle: 'Boutiques de hijabs à découvrir',
      featuredHijabStoresSubtitle: 'Maisons sélectionnées pour leurs châles, carrés de soie, khimars et hijabs instantanés',
      featuredShoeStoresTitle: 'Boutiques de chaussures à découvrir',
      featuredShoeStoresSubtitle: 'Ateliers dédiés aux chaussures plates, escarpins et bottes d\'hiver',
      featuredBagStoresTitle: 'Boutiques de sacs à découvrir',
      featuredBagStoresSubtitle: 'Maisons proposant sacs du quotidien, pochettes et mini-sacs de soirée',
      viewAllCategoryBtn: 'Voir tout',
      recommendedPiecesCount: 'pièces',
      recommendedVisitStore: 'Visiter la boutique',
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
      catHijabs: 'Hijabs',
      catShoes: 'Chaussures',
      catBags: 'Sacs',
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
      railEyebrow: 'Salon d’Exposition',
      railTitle: 'The Atelier Rail',
      railHint: 'Glisser ou faire défiler horizontalement',
      railScrollLeftAria: 'Faire défiler le portant à gauche',
      railScrollRightAria: 'Faire défiler le portant à droite',
      railEmptyTitle: 'Le portant est en cours de préparation',
      railEmptyDesc: 'Découvrez l’ensemble de la collection de la boutique ci-dessous.',
      railOutOfStockLabel: 'Indisponible',
      railFilterAll: 'Toutes les pièces',
      railTags: {
        signature: 'Signature',
        evening: 'Soirée',
        seasonal: 'Saison',
        essentials: 'Essentiels',
        accessories: 'Accessoires',
      },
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
      productTypeLabel: 'Type de Produit',
      productMaterialLabel: 'Matière / Tissu',
      productMaterialMultiHint: 'Sélectionnez la matière principale (et des matières secondaires optionnelles)',
      productCompositionLabel: 'Composition Textile (Optionnelle)',
      productCompositionPlaceholder: 'ex. 85 % Soie de Mûrier · 15 % Lin',
      productSoleMaterialLabel: 'Matière de la Semelle (Optionnelle)',
      productSoleMaterialOptional: 'Précision optionnelle de semelle extérieure',
      productDimensionsLabel: 'Dimensions du Sac (Optionnelles)',
      productDimensionsPlaceholder: 'ex. 30 × 22 × 11 cm',
      productOriginalPriceLabel: 'Prix d\'Origine ($) — Optionnel',
      productOriginalPricePlaceholder: 'Ancien prix pour afficher la remise',
      productStockLabel: 'Stock Disponible',
      productStatusLabel: 'Statut de Publication',
      statusPublished: 'Publié',
      statusDraft: 'Brouillon',
      draftBadge: 'Brouillon',
      publishedBadge: 'Publié',
      discountBadge: 'REMISE',
      guideStep1Dept: '1. Rayon',
      guideStep2Category: '2. Catégorie',
      guideStep3Type: '3. Type',
      guideStep4Material: '4. Matière',
      guideStep5Details: '5. Détails & Stock',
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
      validationType: 'Sélectionnez un type pour cette catégorie.',
      validationMaterial: 'Sélectionnez une matière principale.',
      validationOriginalPrice: 'Le prix barré doit être supérieur au prix de vente.',
      validationStock: 'Indiquez un stock entier positif ou nul.',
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
      confirmation: {
        eyebrow: 'Confirmation de l’Atelier',
        closeLabel: 'Fermer la confirmation',
        orderDateLabel: 'Date de commande',
        orderStatusLabel: 'Statut de commande',
        paymentStatusLabel: 'Statut du paiement',
        colorLabel: 'Couleur',
        sizeLabel: 'Taille',
        qtyLabel: 'Quantité',
        unitPriceLabel: 'Prix unitaire',
        itemSubtotalLabel: 'Sous-total',
        prevPieceAria: 'Pièce précédente',
        nextPieceAria: 'Pièce suivante',
        detailsToggleShow: 'Détails de livraison & paiement',
        detailsToggleHide: 'Masquer les détails',
        trackOrderBtn: 'Suivre la commande',
        stylePieceBtn: 'Associer cette pièce',
        returnAtelierBtn: "Retour à l'atelier",
        swipeHint: 'Balayez ou utilisez les flèches pour parcourir vos pièces',
      },
      tracking: {
        title: 'Suivi de Commande Atelier',
        viewDetailsBtn: 'Suivre la commande',
        hideDetailsBtn: 'Masquer le suivi',
        trackingNumberLabel: 'Référence de suivi',
        estimatedDeliveryLabel: 'Livraison estimée',
        pendingDispatchNote: "Les informations de suivi apparaîtront dès l'expédition depuis l'atelier.",
        itemsHeading: 'Pièces commandées',
        floatingButtonAria: 'Ouvrir le suivi intelligent RILZ',
        floatingButtonTitle: 'Suivre la commande active',
        activeOrdersLabel: 'Commandes actives',
        selectOrderLabel: 'Choisir une commande',
        openInteractiveMapBtn: 'Ouvrir la carte interactive',
        closeTrackingAria: 'Fermer le suivi de commande',
        stage1Title: 'Acceptée par la boutique',
        stage2Title: 'En cours de livraison',
        stage3Title: 'Livrée',
        awaitingAcceptanceLabel: 'Commande confirmée · En attente de validation boutique',
        needleAriaLabel: 'Aiguille de suivi d’étape atelier',
        mapTitle: 'Itinéraire de Livraison RILZ',
        storeMarkerLabel: 'Atelier d’origine',
        homeMarkerLabel: 'Destination',
        courierMarkerLabel: 'Coursier RILZ',
        zoomInAria: 'Agrandir la carte',
        zoomOutAria: 'Réduire la carte',
        resetViewAria: 'Réinitialiser la vue',
        liveLocationUnavailable: 'La position GPS en direct du livreur est actuellement indisponible. Le statut confirmé reste affiché.',
        deliveredBanner: 'Votre colis RILZ est bien arrivé. L’historique complet reste accessible dans Achats Récents.',
        timelineHeading: 'Chronologie Vérifiée',
        timestampPending: 'En attente',
        activeDeliveryBadge: 'En route',
        invoiceSummaryTitle: 'Facture Finale de la Commande',
        completeOrderBtn: 'Terminer la commande',
        completeOrderConfirmTitle: 'Confirmer la finalisation ?',
        completeOrderConfirmDesc: 'Confirmer cette commande atteste de sa réception et est irréversible.',
        completeOrderConfirmAction: 'Confirmer la finalisation',
        completeOrderCancelAction: 'Garder active',
        completeOrderSuccessToast: 'Commande marquée comme livrée et conservée dans Achats Récents.',
        estimatedDeliveryTimeLabel: 'Heure de Livraison Estimée',
        etaWindowReached: 'Heure de livraison estimée atteinte',
        arrivalDialogTitle: 'Avez-vous reçu votre commande ?',
        arrivalDialogSubtitle: 'Indiquez-nous si vous avez bien reçu votre colis de {store}.',
        arrivalReceivedBtn: 'Oui, je l’ai reçue',
        arrivalReceivedConfirmTitle: 'Confirmer la réception de la commande ?',
        arrivalReceivedConfirmDesc: 'Cette confirmation fait passer votre commande à l’étape 3 (Livrée) et la conserve dans Achats Récents.',
        arrivalReceivedConfirmAction: 'Oui, confirmer la réception',
        arrivalReceivedBackAction: 'Retour',
        arrivalNotReceivedBtn: 'Pas encore reçue',
        arrivalNotReceivedMessage: 'Votre commande reste active. Vous pouvez contacter la boutique directement à l’aide des coordonnées ci-dessous.',
        arrivalContactStoreLabel: 'Contacter la boutique',
        arrivalStoreIdLabel: 'ID de la boutique',
        arrivalPhoneUnavailable: 'Le numéro de téléphone de la boutique est actuellement indisponible. Veuillez contacter le service client.',
        arrivalEmailFallbackLabel: 'E-mail de la boutique',
        arrivalDismissBtn: 'Fermer',
        arrivalReopenBtn: 'Confirmer l’arrivée',
        arrivalErrorFallback: 'Impossible de mettre à jour la commande pour le moment. Veuillez réessayer.',
      },
      discounts: 'Remises',
      deliveryFee: 'Frais de livraison',
      taxesAndFees: 'Taxes et frais additionnels',
      deliveryMethodLabel: 'Mode de livraison',
      standardDeliveryOption: 'Atelier Standard',
      expressDeliveryOption: 'Coursier Express (28 $)',
      deliveryFeePendingAddress: 'Saisissez une adresse valide pour calculer les frais',
      editorialSubtitle: 'Vos pièces sélectionnées avant la validation à l’atelier',
      orderSummaryTitle: 'Résumé de Commande',
      unitPriceLabel: 'Prix Unitaire',
      quantityLabel: 'Quantité',
      lineSubtotalLabel: 'Sous-total',
      decreaseQtyAria: 'Diminuer la quantité',
      increaseQtyAria: 'Augmenter la quantité',
      removeItemAria: 'Retirer la pièce du panier',
      maxStockReached: 'Stock maximal disponible atteint',
      saveToFavorites: 'Enregistrer en Favoris',
      atelierCareNote:
        'Votre pièce est préparée avec soin et présentée dans une housse de protection en soie offerte.',
      shippingThresholdHint: 'Livraison standard offerte dès 250 $',
      editAddressAria: 'Modifier l’adresse de livraison',
      saveAddressBtn: 'Enregistrer',
      cancelAddressBtn: 'Annuler',
      giftWrappingLabel: 'Emballage cadeau avec mot personnalisé',
      giftNoteLabel: 'Mot personnalisé',
      giftNotePlaceholder: 'Rédigez un mot attentionné pour le destinataire...',
      giftWrappingIncludedTag: 'Coffret Cadeau',
      confirmingPurchase: 'Validation en cours...',
      masaCheckoutSuggestion: 'Besoin d’un foulard ou d’une pochette assortie ? Demandez à masa avant de finaliser.',
      deleteBinAria: 'Corbeille de retrait — cliquez sur l’icône corbeille d’une pièce pour la retirer',
      deleteBinIdleHint: 'Cliquez sur l’icône corbeille d’une pièce pour la retirer du panier.',
      deleteFailedNotice: 'Impossible de retirer cette pièce pour le moment.',
      browseCollectionsBtn: 'Découvrir les Collections',
    },
    productModal: {
      selectColor: 'Couleur',
      selectSize: 'Taille',
      material: 'Matière',
      materialComposition: 'Composition',
      productType: 'Type',
      soleMaterial: 'Matière de la Semelle',
      dimensions: 'Dimensions',
      discountOff: 'REMISE',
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
      availability: {
        noticeTitle: "Cette pièce est momentanément absente de l'atelier",
        combinationUnavailableMsg:
          'Cette pièce en {color}, taille {size}, est momentanément indisponible. Vous pouvez demander une alerte de retour ou explorer les options disponibles.',
        colorUnavailableMsg:
          'La nuance {color} est actuellement épuisée dans toutes les tailles. Demandez une alerte ou explorez les autres teintes.',
        sizeUnavailableMsg:
          'La taille {size} est momentanément épuisée pour cette pièce. Vous pouvez demander une alerte ou découvrir d’autres tailles.',
        productOutOfStockMsg:
          "Toutes les nuances et tailles de cette pièce sont actuellement épuisées à l'atelier.",
        masaPromptLine:
          'La taille {size} dans cette nuance est indisponible. Souhaitez-vous que masa vous prévienne de son retour ou vous suggère une coupe similaire ?',
        masaPromptProductOutLine:
          "Cette pièce est momentanément indisponible. Souhaitez-vous être prévenue par masa ou découvrir une pièce similaire ?",
        masaHelperLine:
          'Vous ne trouvez pas votre taille ? Je peux vous aider à trouver une pièce similaire.',
        notifyBtn: 'Me Prévenir',
        notifySavedBtn: 'Alerte Enregistrée',
        notifySuccessMsg:
          'Vous êtes inscrite. Nous vous préviendrons dès le retour de cette pièce.',
        notifyDuplicateMsg:
          'Une alerte est déjà enregistrée pour cette nuance et cette taille.',
        notifyLocalNote:
          'Enregistré localement sur cet appareil (l’envoi d’e-mails nécessite une intégration serveur).',
        notifyEmailPlaceholder: 'votre.email@atelier.com',
        notifyEmailLabel: 'E-mail pour alerte de retour',
        notifySubmitEmailBtn: 'Enregistrer',
        notifyInvalidEmail: 'Veuillez saisir une adresse e-mail valide.',
        notifySignInPrompt: 'Ou connectez-vous à votre compte',
        exploreOptionsBtn: 'Explorer les Options Disponibles',
        availableSizesForShade: 'Tailles disponibles en {color}',
        availableShadesForSize: 'Nuances disponibles en taille {size}',
        availableCombinationsLabel: "Combinaisons en stock à l'atelier",
        noAlternativeVariants:
          'Aucune autre nuance ou taille n’est actuellement disponible pour cette pièce.',
        suggestSimilarBtn: 'Suggérer une Pièce Similaire ✨',
        masaHeader: 'Sélection par masa',
        similarIntro:
          'Pièces de la maison actuellement disponibles en taille {size} :',
        similarEmpty:
          'Aucune autre pièce du catalogue n’est actuellement en stock pour la taille {size}.',
        similarSizeTag: 'En stock · {size}',
        viewPieceBtn: 'Voir la Pièce',
        unavailableOptionHint: 'Actuellement indisponible',
        unavailableOptionShadeOnlyHint: 'Indisponible dans cette nuance',
        unavailableCtaLabel: 'Momentanément Indisponible',
        outOfStockBadge: "Absente de l'Atelier",
      },
      smartFit: {
        triggerBtn: 'MASA — Ma taille idéale',
        triggerSubtitle: 'Conseil sur mesure selon la coupe et le tissu',
        panelTitle: 'Conseiller Morphologie MASA',
        closePanelAria: 'Fermer le conseiller MASA',
        savedRecognitionTitle: 'MASA mémorise déjà vos préférences de coupe.',
        savedRecognitionSubtitle: 'Recommandation ajustée à votre profil enregistré et à la coupe de cette création.',
        privacyBannerTitle: 'Conseil ajusté à vos proportions',
        privacyBannerDesc: 'Vos mesures permettent à MASA de comparer votre silhouette aux coupes cintrées, fluides ou structurées de chaque maison.',
        privacyNoteLine: 'Vos mensurations restent strictement privées sur votre profil cliente et ne sont jamais transmises aux boutiques ni aux commandes.',
        consentCheckboxLabel: 'Enregistrer mes mensurations sur mon profil privé RILZ pour mes prochains achats',
        editMeasurementsBtn: 'Modifier',
        deleteMeasurementsBtn: 'Supprimer mes mesures',
        deletedNotice: 'Vos mensurations enregistrées ont été supprimées.',
        calculateBtn: 'Découvrir ma taille idéale',
        updateRecBtn: 'Actualiser la recommandation',
        cancelEditBtn: 'Annuler',
        heightLabel: 'Taille (hauteur)',
        feetLabel: 'pi',
        inchesLabel: 'po',
        weightLabel: 'Poids',
        usualSizeLabel: 'Taille habituelle',
        preferredFitLabel: 'Tombé souhaité',
        fitFitted: 'Ajusté',
        fitRegular: 'Classique',
        fitLoose: 'Ample',
        optionalDetailsToggle: 'Mensurations détaillées & marque de référence (optionnel)',
        bustLabel: 'Poitrine',
        waistLabel: 'Taille',
        hipLabel: 'Hanches',
        referenceBrandLabel: 'Marque familière',
        referenceBrandNone: 'Aucune',
        referenceBrandSizeLabel: 'Votre taille là-bas',
        quickIndicatorPrefix: 'MASA recommande',
        quickIndicatorHighlightLabel: 'Recommandation MASA',
        resultEyebrow: 'MASA vous recommande :',
        matchScoreLabel: 'Compatibilité',
        sizeLabel: 'Taille',
        selectThisSizeBtn: 'Choisir cette taille',
        sizeSelectedConfirm: 'Taille {size} sélectionnée pour cette pièce',
        moreFittedLabel: 'Plus ajusté',
        moreRelaxedLabel: 'Plus ample',
        unavailableShort: 'Épuisée',
        measuredPrecisionBadge: 'Grille atelier vérifiée',
        estimatedPrecisionBadge: 'Estimation proportionnelle',
        qaSectionTitle: 'Interroger MASA sur cette coupe',
        qaInputPlaceholder: 'Posez une question sur la taille, l’élasticité ou deux tailles...',
        qaSendAria: 'Envoyer la question à MASA',
        qaQuickQuestions: [
          'Est-ce confortable au niveau de la taille ?',
          'Le tissu est-il extensible ?',
          'Dois-je prendre une taille plus ample ?',
        ],
        qaGreetingNote: 'Réponses basées uniquement sur les mesures publiées et l’élasticité réelle de la pièce.',
        feetInchesError: 'Veuillez saisir des valeurs valides en pieds (4–7) et pouces (0–11).',
      },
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
      addRilzVideoCta: 'Ajouter une Vidéo Rilz',
      stockLabel: 'En stock',
      acceptOrderBtn: 'Accepter',
      dispatchOrderBtn: 'Expédier',
      deliverOrderBtn: 'Confirmer Livraison',
      recordCheckpointBtn: 'Position Coursier',
      etaInputLabel: 'Livraison estimée',
      saveEtaBtn: 'Définir l’heure',
      noStoreOrders: 'Aucune commande enregistrée pour cette boutique.',
      manageRailBtn: 'Gérer Atelier Rail',
      manageRailTitle: 'Gérer The Atelier Rail',
      manageRailSubtitle: 'Sélectionnez, réorganisez et publiez les pièces suspendues liées à votre catalogue.',
      railPreviewTitle: 'Aperçu en Direct sur la Vitrine',
      railOrderListTitle: 'Ordre d’Exposition sur le Portant',
      railCatalogTitle: 'Pièces du Catalogue Boutique',
      addToRailBtn: 'Ajouter au Portant',
      onRailBadge: 'Sur le Portant',
      removeFromRailBtn: 'Retirer du Portant',
      moveUpAria: 'Monter la pièce sur le portant',
      moveDownAria: 'Descendre la pièce sur le portant',
      dragReorderHint: 'Glissez les lignes ou utilisez les flèches pour modifier l’ordre.',
      enableItemLabel: 'Visible sur le portant',
      disableItemLabel: 'Masquée du portant',
      collectionTagLabel: 'Catégorie du Portant',
      tagNone: 'Sans étiquette',
      savePublishRailBtn: 'Enregistrer & Publier',
      cancelRailBtn: 'Annuler',
      railSavedToast: 'Atelier Rail mis à jour et publié sur votre vitrine.',
      railEmptyOwnerMsg: 'Aucune pièce n’est actuellement suspendue. Ajoutez des articles ci-dessous.',
      railSummaryCount: 'actives sur le portant',
      editProductBtn: 'Prix / Stock',
      saveProductBtn: 'Enregistrer',
      cancelEditBtn: 'Annuler',
      priceInputLabel: 'Prix',
      stockInputLabel: 'Stock',
      switchStoreLabel: 'Boutique Active',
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
    rilzVideos: {
      pageTitle: 'Vidéos Éditoriales RILZ',
      tabForYou: 'Pour Vous',
      tabFollowing: 'Abonnements',
      tabLatest: 'Récents',
      muteAria: 'Couper le son',
      unmuteAria: 'Activer le son',
      playAria: 'Lire la silhouette',
      pauseAria: 'Mettre en pause',
      followBtn: 'Suivre',
      followingBtn: 'Suivi',
      shopLookBtn: 'Acheter ce Look',
      prevReelAria: 'Vidéo précédente',
      nextReelAria: 'Vidéo suivante',
      likeAria: 'Aimer ce look',
      commentAria: 'Commentaires',
      saveBtn: 'Enregistrer',
      savedBtn: 'Enregistré',
      shareBtn: 'Partager',
      linkCopiedNotice: 'Lien du look copié',
      commentsTitle: 'Notes & Commentaires',
      commentsEmpty: 'Soyez la première à partager votre avis sur cette pièce.',
      commentPlaceholder: 'Ajouter une note de style...',
      commentSendAria: 'Publier le commentaire',
      commentErrorEmpty: 'Veuillez écrire un court commentaire avant de publier.',
      commentErrorLong: 'Les commentaires sont limités à 240 caractères.',
      closeCommentsAria: 'Fermer les commentaires',
      emptyFollowingTitle: 'Vous ne suivez encore aucune maison',
      emptyFollowingDesc: 'Suivez vos ateliers préférés dans Pour Vous pour retrouver leurs dernières créations ici.',
      exploreForYouBtn: 'Découvrir Pour Vous',
      visitAtelierAria: 'Visiter la boutique de l’atelier',
      reelCounterLabel: 'Look {index} sur {total}',
      addVideo: {
        addVideoBtn: 'Ajouter une Vidéo',
        addVideoAria: 'Publier une nouvelle vidéo RILZ pour votre boutique',
        modalTitle: 'Publier un Reel Atelier',
        modalSubtitle: 'Partagez un look vertical 9:16 lié directement à une pièce de votre boutique.',
        storeBadgeLabel: 'Publication Boutique',
        modeUploadLabel: 'Importer un Fichier',
        modeUrlLabel: 'Lien Vidéo',
        fileInputLabel: 'Choisir une vidéo MP4, WebM ou MOV',
        fileSelectedLabel: 'Vidéo sélectionnée',
        fileHint: 'Format vertical 9:16 recommandé · MP4, WebM ou MOV jusqu’à 25 Mo',
        fileInvalidType: 'Veuillez sélectionner un fichier vidéo valide (MP4, WebM ou MOV).',
        fileTooLarge: 'Le fichier vidéo ne doit pas dépasser 25 Mo.',
        urlInputLabel: 'URL directe de la vidéo',
        urlPlaceholder: 'https://exemple.com/defile-atelier.mp4',
        selectProductLabel: 'Pièce Mise en Avant',
        captionLabel: 'Légende Éditoriale',
        captionPlaceholder: 'Décrivez la coupe, la matière ou le savoir-faire de la maison...',
        hashtagsLabel: 'Hashtags (optionnel)',
        hashtagsPlaceholder: '#Soie #AtelierParisien #RILZ',
        previewTitle: 'Aperçu Cinéma 9:16',
        previewEmpty: 'Importez une vidéo ou collez un lien direct pour prévisualiser.',
        publishBtn: 'Publier la Vidéo',
        cancelBtn: 'Annuler',
        publishedNotice: 'Votre vidéo boutique est maintenant en ligne dans RILZ',
        errors: {
          unauthorized: 'Seules les propriétaires de boutique connectées peuvent publier des vidéos RILZ.',
          missing_video: 'Veuillez importer un fichier vidéo ou saisir une URL vidéo.',
          invalid_video_url: 'Veuillez saisir une URL http(s) valide ou importer un fichier.',
          missing_caption: 'Veuillez rédiger une légende d’au moins 4 caractères.',
          caption_too_long: 'La légende est limitée à 220 caractères.',
          missing_product: 'Veuillez choisir une pièce de votre boutique.',
        },
      },
    },
    common: {
      currency: '$',
      close: 'Fermer',
      back: 'Retour',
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
      hijabs: 'الحجابات',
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
      hijabsEyebrow: 'أزياء النساء · الحجابات',
      hijabsTitle: 'أتيليه الحجابات المختارة',
      hijabsSubtitle: 'استعرضي الشيلة والإيشارب المربع والحجاب الجاهز والخمار والحجاب الرياضي.',
      hijabTypesLabel: 'نوع الحجاب',
      allHijabTypes: 'كل الحجابات',
      hijabMaterialsLabel: 'الخامة والنسيج',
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
      subtitle: 'أحذية وحقائب وساعات راقية وعقود وتفاصيل المناسبات المصممة بعناية.',
      accessories: 'الإكسسوارات',
      shoes: 'الأحذية',
      bags: 'الشنط',
      watch: 'ساعة',
      necklace: 'عقد',
      earrings: 'أقراط',
      details: 'تفاصيل',
      shoeTypesLabel: 'نوع الحذاء',
      allShoeTypes: 'كل الأحذية',
      bagTypesLabel: 'نوع الحقيبة',
      allBagTypes: 'كل الشنط',
      materialsLabel: 'الخامة',
      soleMaterialLabel: 'مادة النعل',
      allSoleMaterials: 'كل أنواع النعل',
      sizeLabel: 'المقاس',
      priceRangeLabel: 'الحد الأقصى للسعر',
      storeLabel: 'المتجر',
      allStores: 'كل المتاجر',
      emptyTitle: 'لا توجد إكسسوارات مطابقة لهذه التصفية',
      emptyDesc: 'جرّبي تعديل النوع أو الخامة أو المقاس أو نطاق السعر.',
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
      rilz: 'ريلز',
      purchases: 'مشترياتي',
      account: 'حسابي',
      scrollToTop: 'العودة إلى الأعلى',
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
      storesStripEyebrow: 'اكتشفي دور الأزياء',
      storesStripTitle: 'شريط المتاجر الأفقي',
      storesStripSubtitle:
        'تصفحي دور الأزياء المستقلة وافتحي معاينة فورية لأي متجر مباشرة من الشريط',
      storesStripPrevAria: 'تمرير المتاجر لليسار',
      storesStripNextAria: 'تمرير المتاجر لليمين',
      storesStripHint: 'اسحبي أفقياً أو استخدمي الأسهم',
      storesStripProductsCount: 'قطعة',
      storesStripExploreBtn: 'دخول المتجر الكامل',
      storesStripCloseAria: 'إغلاق معاينة المتجر',
      storesStripSignaturePieces: 'أبرز القطع',
      storesStripShippingLabel: 'الشحن',
      storesStripReturnLabel: 'الإرجاع',
      featuredHijabStoresTitle: 'متاجر الحجابات المميزة',
      featuredHijabStoresSubtitle: 'متاجر منتقاة تعرض تشكيلة حقيقية من الشيلات والإيشاربات والخمارات',
      featuredShoeStoresTitle: 'متاجر الأحذية المميزة',
      featuredShoeStoresSubtitle: 'دور متخصصة في الأحذية المسطحة والكعب العالي والأبوات الشتوية',
      featuredBagStoresTitle: 'متاجر الشنط المميزة',
      featuredBagStoresSubtitle: 'متاجر تقدّم الشنط اليومية والكلاتش وحقائب السهرة الصغيرة',
      viewAllCategoryBtn: 'عرض الكل',
      recommendedPiecesCount: 'قطعة',
      recommendedVisitStore: 'زيارة المتجر',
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
      catHijabs: 'الحجابات',
      catShoes: 'الأحذية',
      catBags: 'الشنط',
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
      railEyebrow: 'معرض الدار المختار',
      railTitle: 'The Atelier Rail',
      railHint: 'اسحبي أفقياً لاستعراض القطع',
      railScrollLeftAria: 'تمرير الحامل لليسار',
      railScrollRightAria: 'تمرير الحامل لليمين',
      railEmptyTitle: 'يجري تنسيق حامل الأزياء حالياً',
      railEmptyDesc: 'استعرضي التشكيلة الكاملة للمتجر أدناه بينما تُجهّز القطع المعلّقة.',
      railOutOfStockLabel: 'غير متوفر حالياً',
      railFilterAll: 'جميع القطع',
      railTags: {
        signature: 'قطع مميزة',
        evening: 'سهرة',
        seasonal: 'موسمية',
        essentials: 'أساسية',
        accessories: 'إكسسوارات',
      },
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
      productTypeLabel: 'نوع المنتج',
      productMaterialLabel: 'الخامة / القماش',
      productMaterialMultiHint: 'اختاري الخامة الأساسية (ويمكنك إضافة خامات مكمّلة اختيارياً)',
      productCompositionLabel: 'نسبة مزج الخامات (اختياري)',
      productCompositionPlaceholder: 'مثال: ٨٥٪ حرير طبيعي · ١٥٪ كتان',
      productSoleMaterialLabel: 'مادة النعل (اختياري)',
      productSoleMaterialOptional: 'تحديد مادة النعل الخارجي للحذاء',
      productDimensionsLabel: 'أبعاد الحقيبة (اختياري)',
      productDimensionsPlaceholder: 'مثال: ٣٠ × ٢٢ × ١١ سم',
      productOriginalPriceLabel: 'السعر قبل الخصم ($) — اختياري',
      productOriginalPricePlaceholder: 'اختياري لعرض نسبة الخصم',
      productStockLabel: 'الكمية بالمخزون',
      productStatusLabel: 'حالة النشر',
      statusPublished: 'منشور',
      statusDraft: 'مسودة',
      draftBadge: 'مسودة',
      publishedBadge: 'منشور',
      discountBadge: 'خصم',
      guideStep1Dept: '١. القسم',
      guideStep2Category: '٢. الفئة',
      guideStep3Type: '٣. النوع',
      guideStep4Material: '٤. الخامة',
      guideStep5Details: '٥. التفاصيل والمخزون',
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
      validationType: 'اختاري نوع المنتج ضمن هذه الفئة.',
      validationMaterial: 'اختاري الخامة الأساسية للقطعة.',
      validationOriginalPrice: 'يجب أن يكون السعر قبل الخصم أعلى من سعر البيع.',
      validationStock: 'أدخلي كمية مخزون صحيحة غير سالبة.',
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
      confirmation: {
        eyebrow: 'تأكيد طلب الأتيليه',
        closeLabel: 'إغلاق بطاقة التأكيد',
        orderDateLabel: 'تاريخ الطلب',
        orderStatusLabel: 'حالة الطلب',
        paymentStatusLabel: 'حالة الدفع',
        colorLabel: 'اللون',
        sizeLabel: 'المقاس',
        qtyLabel: 'الكمية',
        unitPriceLabel: 'سعر القطعة',
        itemSubtotalLabel: 'المجموع الفرعي',
        prevPieceAria: 'القطعة السابقة',
        nextPieceAria: 'القطعة التالية',
        detailsToggleShow: 'تفاصيل التوصيل والدفع',
        detailsToggleHide: 'إخفاء التفاصيل',
        trackOrderBtn: 'متابعة الطلب',
        stylePieceBtn: 'نسّقي هذه القطعة',
        returnAtelierBtn: 'العودة إلى الأتيليه',
        swipeHint: 'اسحبي أو استخدمي الأسهم لاستعراض جميع القطع',
      },
      tracking: {
        title: 'متابعة حالة الطلب',
        viewDetailsBtn: 'متابعة الطلب',
        hideDetailsBtn: 'إغلاق المتابعة',
        trackingNumberLabel: 'مرجع التتبع',
        estimatedDeliveryLabel: 'موعد التوصيل المتوقع',
        pendingDispatchNote: 'ستظهر بيانات الشحن والتتبع فور شحن الطلب من الأتيليه.',
        itemsHeading: 'القطع المختارة',
        floatingButtonAria: 'فتح خريطة تتبع طلب RILZ الذكي',
        floatingButtonTitle: 'تتبع الطلب النشط',
        activeOrdersLabel: 'الطلبات النشطة',
        selectOrderLabel: 'اختاري الطلب',
        openInteractiveMapBtn: 'فتح الخريطة التفاعلية',
        closeTrackingAria: 'إغلاق نافذة التتبع',
        stage1Title: 'تم القبول من المتجر',
        stage2Title: 'توصيل المنتج',
        stage3Title: 'وصل الطلب',
        awaitingAcceptanceLabel: 'تم تأكيد الطلب · بانتظار قبول المتجر',
        needleAriaLabel: 'مؤشر إبرة الخياطة لمرحلة الطلب',
        mapTitle: 'مسار التوصيل من الأتيليه',
        storeMarkerLabel: 'موقع المتجر',
        homeMarkerLabel: 'وجهة العميلة',
        courierMarkerLabel: 'مندوب RILZ',
        zoomInAria: 'تكبير الخريطة',
        zoomOutAria: 'تصغير الخريطة',
        resetViewAria: 'إعادة ضبط العرض',
        liveLocationUnavailable: 'الموقع المباشر للمندوب غير متاح حالياً، وتظهر بيانات الحالة والمسار المؤكدة.',
        deliveredBanner: 'تم تسليم طلبكِ بنجاح من RILZ. يمكنكِ مراجعة السجل الكامل في المشتريات السابقة.',
        timelineHeading: 'سجل مراحل التوصيل المؤكد',
        timestampPending: 'بانتظار التحديث',
        activeDeliveryBadge: 'قيد التوصيل',
        invoiceSummaryTitle: 'ملخص الفاتورة النهائية',
        completeOrderBtn: 'إكمال الطلب',
        completeOrderConfirmTitle: 'تأكيد إكمال الطلب؟',
        completeOrderConfirmDesc: 'تأكيد إكمال الطلب يعني استلامه بالكامل ولا يمكن التراجع عنه.',
        completeOrderConfirmAction: 'تأكيد الإكمال',
        completeOrderCancelAction: 'إبقاء الطلب نشطاً',
        completeOrderSuccessToast: 'تم إكمال الطلب وحفظه في المشتريات السابقة.',
        estimatedDeliveryTimeLabel: 'وقت التوصيل المتوقع',
        etaWindowReached: 'حلّ موعد التوصيل المتوقع',
        arrivalDialogTitle: 'هل استلمت الطلب؟',
        arrivalDialogSubtitle: 'أخبرينا ما إذا كنتِ قد استلمتِ طردكِ من {store}.',
        arrivalReceivedBtn: 'نعم، استلمت الطلب',
        arrivalReceivedConfirmTitle: 'هل تؤكدين استلام الطلب؟',
        arrivalReceivedConfirmDesc: 'سيؤدي التأكيد إلى انتقال الطلب للمرحلة ٣ (تم التسليم) وحفظه في المشتريات السابقة.',
        arrivalReceivedConfirmAction: 'نعم، تأكيد الاستلام',
        arrivalReceivedBackAction: 'رجوع',
        arrivalNotReceivedBtn: 'لم أستلمه بعد',
        arrivalNotReceivedMessage: 'لا يزال طلبكِ نشطاً. يمكنكِ التواصل مباشرة مع المتجر عبر بيانات الاتصال التالية.',
        arrivalContactStoreLabel: 'التواصل مع المتجر',
        arrivalStoreIdLabel: 'معرّف المتجر',
        arrivalPhoneUnavailable: 'رقم هاتف المتجر غير متوفر حالياً. يرجى التواصل مع خدمة العملاء.',
        arrivalEmailFallbackLabel: 'البريد الإلكتروني للمتجر',
        arrivalDismissBtn: 'إغلاق',
        arrivalReopenBtn: 'تأكيد الوصول',
        arrivalErrorFallback: 'تعذر تحديث حالة الطلب حالياً. يرجى المحاولة مرة أخرى.',
      },
      discounts: 'الخصومات',
      deliveryFee: 'رسوم التوصيل',
      taxesAndFees: 'الضرائب والرسوم الإضافية',
      deliveryMethodLabel: 'خيار التوصيل',
      standardDeliveryOption: 'توصيل الأتيليه القياسي',
      expressDeliveryOption: 'توصيل سريع ($28)',
      deliveryFeePendingAddress: 'أدخلي عنوان توصيل صالحاً لحساب الرسوم',
      editorialSubtitle: 'مختاراتكِ الأنيقة قبل إتمام الطلب من الأتيليه',
      orderSummaryTitle: 'ملخص الطلب',
      unitPriceLabel: 'سعر القطعة',
      quantityLabel: 'الكمية',
      lineSubtotalLabel: 'المجموع',
      decreaseQtyAria: 'تقليل الكمية',
      increaseQtyAria: 'زيادة الكمية',
      removeItemAria: 'إزالة القطعة من الحقيبة',
      maxStockReached: 'تم بلوغ الحد الأقصى المتوفر في الأتيليه',
      saveToFavorites: 'حفظ في المفضلة',
      atelierCareNote:
        'تُحضّر قطعتكِ بعناية وتُقدّم داخل حقيبة قماشية حريرية حافظة.',
      shippingThresholdHint: 'شحن قياسي مجاني للطلبات من $250',
      editAddressAria: 'تعديل عنوان التوصيل',
      saveAddressBtn: 'حفظ',
      cancelAddressBtn: 'إلغاء',
      giftWrappingLabel: 'تغليف كهدية مع بطاقة إهداء',
      giftNoteLabel: 'رسالة بطاقة الإهداء',
      giftNotePlaceholder: 'اكتبي رسالة أنيقة تُرفق مع الهدية...',
      giftWrappingIncludedTag: 'تغليف هدية',
      confirmingPurchase: 'جارٍ تأكيد الطلب...',
      masaCheckoutSuggestion: 'هل ترغبين بوشاح أو حقيبة تناسب إطلالتكِ؟ اسألي masa قبل إتمام الشراء.',
      deleteBinAria: 'سلة الإزالة — اضغطي على أيقونة السلة بجانب أي قطعة لإزالتها',
      deleteBinIdleHint: 'اضغطي على أيقونة السلة بجانب أي قطعة لإزالتها من الحقيبة.',
      deleteFailedNotice: 'تعذرت إزالة هذه القطعة حالياً. يرجى المحاولة مرة أخرى.',
      browseCollectionsBtn: 'استكشاف المجموعات',
    },
    productModal: {
      selectColor: 'اللون',
      selectSize: 'المقاس',
      material: 'الخامة',
      materialComposition: 'تكوين الخامة',
      productType: 'النوع',
      soleMaterial: 'مادة النعل',
      dimensions: 'الأبعاد',
      discountOff: 'خصم',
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
      availability: {
        noticeTitle: 'هذه القطعة بانتظار عودتها إلى الأتيليه',
        combinationUnavailableMsg:
          'هذه القطعة باللون {color} ومقاس {size} غير متوفرة حالياً. يمكنكِ طلب إشعار فور توفرها أو استكشاف الخيارات المتاحة.',
        colorUnavailableMsg:
          'اللون {color} من هذه القطعة غير متوفر حالياً بأي مقاس. يمكنكِ طلب إشعار فور توفره أو استكشاف الدرجات المتاحة.',
        sizeUnavailableMsg:
          'مقاس {size} من هذه القطعة غير متوفر حالياً. يمكنكِ طلب إشعار فور توفره أو استكشاف المقاسات والألوان المتاحة.',
        productOutOfStockMsg:
          'جميع خيارات هذه القطعة بانتظار عودتها إلى الأتيليه حالياً. يمكنكِ طلب إشعار فور توفرها أو استعراض قطع مشابهة.',
        masaPromptLine:
          'نفد مقاس {size} بهذا اللون حالياً. هل ترغبين بتنبيهك فور توفره، أم تقترح لكِ masa قطعة بقصة مشابهة؟',
        masaPromptProductOutLine:
          'هذه القطعة غير متوفرة حالياً. هل ترغبين بتنبيهك فور توفرها، أم تقترح لكِ masa قطعة بقصة مشابهة؟',
        masaHelperLine:
          'لم تجدي مقاسكِ؟ يمكنني مساعدتكِ في العثور على قطعة مشابهة.',
        notifyBtn: 'أعلمني عند التوفر',
        notifySavedBtn: 'تم حفظ التنبيه',
        notifySuccessMsg: 'تم تسجيل طلبكِ. سنخبركِ فور توفر القطعة.',
        notifyDuplicateMsg: 'تم تسجيل طلب تنبيه مسبقاً لهذا اللون والمقاس.',
        notifyLocalNote:
          'تم الحفظ محلياً على هذا الجهاز؛ إرسال البريد الإلكتروني التلقائي يتطلب ربط الخادم.',
        notifyEmailPlaceholder: 'name@example.com',
        notifyEmailLabel: 'البريد الإلكتروني للتنبيه',
        notifySubmitEmailBtn: 'حفظ التنبيه',
        notifyInvalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
        notifySignInPrompt: 'أو سجلي الدخول إلى حسابكِ',
        exploreOptionsBtn: 'استكشفي الخيارات المتاحة',
        availableSizesForShade: 'المقاسات المتوفرة بلون {color}',
        availableShadesForSize: 'الألوان المتوفرة لمقاس {size}',
        availableCombinationsLabel: 'الخيارات المتوفرة حالياً في الأتيليه',
        noAlternativeVariants: 'لا تتوفر مقاسات أو ألوان أخرى من هذه القطعة حالياً.',
        suggestSimilarBtn: 'اقتراح قطعة مشابهة ✨',
        masaHeader: 'ترشيحات masa',
        similarIntro: 'قطع متوفرة حالياً في الأتيليه بمقاس {size}:',
        similarEmpty: 'لا توجد قطع أخرى متوفرة حالياً بمقاس {size} في هذا القسم.',
        similarSizeTag: 'متوفر · {size}',
        viewPieceBtn: 'عرض القطعة',
        unavailableOptionHint: 'غير متوفر حالياً',
        unavailableOptionShadeOnlyHint: 'غير متوفر بهذا اللون',
        unavailableCtaLabel: 'غير متوفرة حالياً',
        outOfStockBadge: 'بانتظار العودة للأتيليه',
      },
      smartFit: {
        triggerBtn: 'MASA — الأفضل لي',
        triggerSubtitle: 'توصية مخصصة حسب قياساتكِ وقصّة القطعة',
        panelTitle: 'مستشارة المقاس الذكي من MASA',
        closePanelAria: 'إغلاق مستشارة المقاس',
        savedRecognitionTitle: 'تتذكر MASA تفضيلات مقاسكِ.',
        savedRecognitionSubtitle: 'تُحسب التوصية وفق قياساتكِ المحفوظة وتفاصيل قصّة هذه القطعة.',
        privacyBannerTitle: 'توصية مصممة لقوامكِ',
        privacyBannerDesc: 'تساعد قياساتكِ MASA على التفريق بدقة بين الفساتين المحددة والعبايات الواسعة والمعاطف المفصلة.',
        privacyNoteLine: 'تبقى قياساتكِ محفوظة بخصوصية تامة في حسابكِ ولا تُشارك مع المتاجر أو تفاصيل الطلبات.',
        consentCheckboxLabel: 'حفظ قياساتي في ملفي الشخصي لاستخدامها في القطع القادمة',
        editMeasurementsBtn: 'تعديل',
        deleteMeasurementsBtn: 'حذف القياسات المحفوظة',
        deletedNotice: 'تم حذف قياساتكِ المحفوظة بنجاح.',
        calculateBtn: 'اكتشفي مقاسكِ الأنسب',
        updateRecBtn: 'تحديث التوصية',
        cancelEditBtn: 'إلغاء',
        heightLabel: 'الطول',
        feetLabel: 'قدم',
        inchesLabel: 'بوصة',
        weightLabel: 'الوزن',
        usualSizeLabel: 'المقاس المعتاد',
        preferredFitLabel: 'القصّة المفضلة',
        fitFitted: 'محددة',
        fitRegular: 'متوازنة',
        fitLoose: 'واسعة',
        optionalDetailsToggle: 'قياسات اختيارية أدق ومعايرة العلامات المعتادة',
        bustLabel: 'محيط الصدر',
        waistLabel: 'محيط الخصر',
        hipLabel: 'محيط الورك',
        referenceBrandLabel: 'علامة معتادة',
        referenceBrandNone: 'غير محدد',
        referenceBrandSizeLabel: 'مقاسكِ فيها',
        quickIndicatorPrefix: 'توصية MASA:',
        quickIndicatorHighlightLabel: 'ترشيح MASA الأنسب',
        resultEyebrow: 'توصيتي لكِ:',
        matchScoreLabel: 'نسبة التطابق',
        sizeLabel: 'المقاس',
        selectThisSizeBtn: 'اختاري هذا المقاس',
        sizeSelectedConfirm: 'تم تحديد مقاس {size} لهذه القطعة',
        moreFittedLabel: 'أكثر تحديداً',
        moreRelaxedLabel: 'أوسع قليلاً',
        unavailableShort: 'غير متوفر',
        measuredPrecisionBadge: 'وفق جدول المتجر الفعلي',
        estimatedPrecisionBadge: 'تقدير تناسبي',
        qaSectionTitle: 'اسألي MASA عن مقاس هذه القطعة',
        qaInputPlaceholder: 'اسألي عن راحة الخصر، تمدد القماش، أو المقارنة بين مقاسين...',
        qaSendAria: 'إرسال السؤال إلى MASA',
        qaQuickQuestions: [
          'هل هو مريح عند الخصر؟',
          'هل يتمدد هذا القماش؟',
          'هل أختار مقاساً أوسع؟',
        ],
        qaGreetingNote: 'الإجابات مستندة حصرياً إلى جدول قياسات القطعة ومرونة قماشها الفعلية.',
        feetInchesError: 'يرجى إدخال قيمة صحيحة للقدم (4–7) والبوصة (0–11).',
      },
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
      addRilzVideoCta: 'إضافة فيديو ريلز',
      stockLabel: 'المتوفر',
      acceptOrderBtn: 'قبول الطلب',
      dispatchOrderBtn: 'بدء التوصيل',
      deliverOrderBtn: 'تأكيد التسليم',
      recordCheckpointBtn: 'تحديث موقع المندوب',
      etaInputLabel: 'موعد التوصيل المتوقع',
      saveEtaBtn: 'تحديد الموعد',
      noStoreOrders: 'لا توجد طلبات مسجلة لهذا المتجر حالياً.',
      manageRailBtn: 'إدارة Atelier Rail',
      manageRailTitle: 'إدارة حامل الأزياء (Atelier Rail)',
      manageRailSubtitle: 'اختاري القطع المرتبطة بكتالوج متجركِ، وأعيدي ترتيبها وانشريها على الواجهة.',
      railPreviewTitle: 'معاينة الحامل المباشرة في المتجر',
      railOrderListTitle: 'ترتيب القطع المعلّقة على الحامل',
      railCatalogTitle: 'منتجات كتالوج المتجر',
      addToRailBtn: 'إضافة إلى الحامل',
      onRailBadge: 'مضاف للحامل',
      removeFromRailBtn: 'إزالة من الحامل',
      moveUpAria: 'تحريك القطعة للأعلى',
      moveDownAria: 'تحريك القطعة للأسفل',
      dragReorderHint: 'اسحبي الصفوف أو استخدمي الأسهم لإعادة ترتيب العرض على الحامل.',
      enableItemLabel: 'ظاهرة على الحامل',
      disableItemLabel: 'مخفية عن الحامل',
      collectionTagLabel: 'تصنيف المجموعة',
      tagNone: 'بدون تصنيف',
      savePublishRailBtn: 'حفظ ونشر التعديلات',
      cancelRailBtn: 'إلغاء',
      railSavedToast: 'تم تحديث ونشر حامل الأزياء في واجهة متجركِ.',
      railEmptyOwnerMsg: 'لا توجد قطع معلّقة حالياً. أضيفي قطعاً من الكتالوج أدناه.',
      railSummaryCount: 'قطعة مفعّلة على الحامل',
      editProductBtn: 'تعديل السعر / المخزون',
      saveProductBtn: 'حفظ',
      cancelEditBtn: 'إلغاء',
      priceInputLabel: 'السعر',
      stockInputLabel: 'المخزون',
      switchStoreLabel: 'المتجر النشط',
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
    rilzVideos: {
      pageTitle: 'فيديوهات ريلز للأزياء',
      tabForYou: 'لكِ',
      tabFollowing: 'المتابَعون',
      tabLatest: 'الأحدث',
      muteAria: 'كتم الصوت',
      unmuteAria: 'تشغيل الصوت',
      playAria: 'تشغيل العرض',
      pauseAria: 'إيقاف مؤقت',
      followBtn: 'متابعة',
      followingBtn: 'متابَع',
      shopLookBtn: 'تسوقي هذه الإطلالة',
      prevReelAria: 'الإطلالة السابقة',
      nextReelAria: 'الإطلالة التالية',
      likeAria: 'إعجاب بالإطلالة',
      commentAria: 'التعليقات',
      saveBtn: 'حفظ',
      savedBtn: 'محفوظ',
      shareBtn: 'مشاركة',
      linkCopiedNotice: 'تم نسخ رابط الإطلالة',
      commentsTitle: 'ملاحظات وتعليقات الأتيليه',
      commentsEmpty: 'كوني أول من يشارك رأيه في هذه الإطلالة.',
      commentPlaceholder: 'أضيفي تعليقاً أو رأياً...',
      commentSendAria: 'إرسال التعليق',
      commentErrorEmpty: 'يرجى كتابة تعليق قصير قبل الإرسال.',
      commentErrorLong: 'الحد الأقصى للتعليق هو ٢٤٠ حرفاً.',
      closeCommentsAria: 'إغلاق التعليقات',
      emptyFollowingTitle: 'لا تتابعين أي دار أزياء حالياً',
      emptyFollowingDesc: 'تابعي دور الأزياء المفضلة لديكِ من تبويب «لكِ» لتظهر إطلالاتها هنا.',
      exploreForYouBtn: 'استكشفي «لكِ»',
      visitAtelierAria: 'زيارة واجهة الدار',
      reelCounterLabel: 'إطلالة {index} من {total}',
      addVideo: {
        addVideoBtn: 'إضافة فيديو',
        addVideoAria: 'نشر فيديو ريلز جديد لمتجركِ',
        modalTitle: 'نشر فيديو أتيليه جديد',
        modalSubtitle: 'شاركي مقطع عرض عمودي 9:16 مرتبطاً مباشرة بقطعة من متجركِ.',
        storeBadgeLabel: 'النشر باسم المتجر',
        modeUploadLabel: 'رفع ملف فيديو',
        modeUrlLabel: 'رابط فيديو',
        fileInputLabel: 'اختاري ملف MP4 أو WebM أو MOV',
        fileSelectedLabel: 'المقطع المختار',
        fileHint: 'يُفضل مقطع عمودي 9:16 · MP4 أو WebM أو MOV حتى 25 ميجابايت',
        fileInvalidType: 'يرجى اختيار ملف فيديو صالح (MP4 أو WebM أو MOV).',
        fileTooLarge: 'يجب ألا يتجاوز حجم ملف الفيديو 25 ميجابايت.',
        urlInputLabel: 'رابط الفيديو المباشر',
        urlPlaceholder: 'https://example.com/atelier-lookbook.mp4',
        selectProductLabel: 'القطعة المرتبطة بالعرض',
        captionLabel: 'وصف الإطلالة',
        captionPlaceholder: 'صفي قصة التصميم والخامة وتفاصيل الأتيليه...',
        hashtagsLabel: 'الوسوم (اختياري)',
        hashtagsPlaceholder: '#أزياء_فاخرة #حرير #RILZ',
        previewTitle: 'معاينة العرض 9:16',
        previewEmpty: 'ارفعي ملف فيديو أو ألصقي رابط فيديو مباشر للمعاينة.',
        publishBtn: 'نشر الفيديو',
        cancelBtn: 'إلغاء',
        publishedNotice: 'تم نشر فيديو متجركِ الآن في ريلز RILZ',
        errors: {
          unauthorized: 'يمكن لصاحبات المتاجر المسجلات فقط نشر فيديوهات RILZ.',
          missing_video: 'يرجى رفع ملف فيديو أو إدخال رابط فيديو صالح.',
          invalid_video_url: 'يرجى إدخال رابط http(s) صالح أو رفع ملف فيديو.',
          missing_caption: 'يرجى كتابة وصف لا يقل عن 4 أحرف.',
          caption_too_long: 'يجب ألا يتجاوز الوصف 220 حرفاً.',
          missing_product: 'يرجى اختيار قطعة من متجركِ لربطها بالفيديو.',
        },
      },
    },
    common: {
      currency: '$',
      close: 'إغلاق',
      back: 'رجوع',
      searchResultsFor: 'نتائج البحث عن',
      noSearchResults: 'لا توجد منتجات أو متاجر مطابقة.',
      storeLabel: 'المتجر',
    },
  },
};
