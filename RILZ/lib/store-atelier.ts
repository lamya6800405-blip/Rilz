import type {
  LocalizedText,
  Order,
  Product,
  Store,
  StoreEditorialMediaKey,
  StoreOriginRect,
} from './types';

export type StoreLayoutVariant =
  | 'editorial-split'
  | 'serene-monograph'
  | 'seasonal-diptych'
  | 'macro-atelier'
  | 'veil-sanctuary'
  | 'leather-atelier';

export interface StoreMoodBoardTile {
  id: string;
  imageKey: StoreEditorialMediaKey;
  aspect: 'landscape' | 'portrait';
  caption: LocalizedText;
  note: LocalizedText;
}

export interface StorePaletteSwatch {
  name: LocalizedText;
  hex: string;
}

export interface StoreAtelierProfile {
  storeId: string;
  monogram: string;
  heritageOrigin: LocalizedText;
  fashionCategory: LocalizedText;
  brandStory: LocalizedText;
  designPhilosophy: LocalizedText;
  collectionInspiration: LocalizedText;
  storyMediaKey: StoreEditorialMediaKey;
  hasAmbientCinemagraph: boolean;
  storyVideoUrl?: string | null;
  layoutVariant: StoreLayoutVariant;
  paletteSwatches: StorePaletteSwatch[];
  moodBoard: StoreMoodBoardTile[];
}

export interface StoreCollectionTabDescriptor {
  id: string;
  kind: 'all' | 'bestsellers' | 'exclusive' | 'season' | 'category';
  labelKey: string;
  count: number;
}

export interface ProductAtelierMediaKeys {
  primaryEditorialImageKey?: StoreEditorialMediaKey;
  alternateImageKey?: StoreEditorialMediaKey;
  detailImageKey?: StoreEditorialMediaKey;
}

export const STORE_ATELIER_PROFILES: Record<string, StoreAtelierProfile> = {
  'store-lumiere': {
    storeId: 'store-lumiere',
    monogram: 'ML',
    heritageOrigin: {
      en: 'Paris · Riyadh',
      fr: 'Paris · Riyad',
      ar: 'باريس · الرياض',
    },
    fashionCategory: {
      en: 'Evening Silk & Tailored Couture',
      fr: 'Soieries du Soir & Tailleur Couture',
      ar: 'حرير السهرة والتفصيل الباريسي',
    },
    brandStory: {
      en: 'Born between an arched Parisian limestone studio and Riyadh evening salons, Maison Lumière builds silhouettes around weightless movement and architectural drape.',
      fr: 'Née entre un atelier parisien baigné de lumière et les salons de Riyad, Maison Lumière sculpte des silhouettes autour du drapé fluide.',
      ar: 'وُلدت دار لوميار بين أتيليه باريسي مضاء بالضوء الطبيعي وصالونات الرياض، لتصيغ تصاميم تمنح الحركة انسيابية معمارية هادئة.',
    },
    designPhilosophy: {
      en: 'Every fold is pinned on linen forms by hand, pairing mulberry silk pleats with restrained metallic beadwork.',
      fr: 'Chaque pli est épinglé à la main sur mannequin de lin, unissant soie de mûrier plissée et broderie discrète.',
      ar: 'تُثبّت كل طيّة يدوياً على المانيكان الكتاني، ليمتزج حرير التوت الطبيعي بالتطريز الهادئ المتقن.',
    },
    collectionInspiration: {
      en: 'Morning window light falling across quiet travertine rooms, softened rose petals, and warm ivory tailoring.',
      fr: 'La lumière matinale sur la pierre blonde, les pétales de rose poudrés et le lin ivoire tailleur.',
      ar: 'ضوء الصباح الساقط على جدران الحجر الجيري، وبتلات الورد الناعمة، وتفصيل الكتان العاجي.',
    },
    storyMediaKey: 'atelier_lumiere_silk_craft',
    hasAmbientCinemagraph: true,
    storyVideoUrl: null,
    layoutVariant: 'editorial-split',
    paletteSwatches: [
      { name: { en: 'Blush Silk', fr: 'Soie Poudrée', ar: 'حرير وردي' }, hex: '#E8B9C8' },
      { name: { en: 'Warm Ivory', fr: 'Ivoire Chaud', ar: 'عاجي دافئ' }, hex: '#EFE0CE' },
      { name: { en: 'Nocturne Burgundy', fr: 'Bordeaux Soir', ar: 'عنابي ليلي' }, hex: '#70263D' },
    ],
    moodBoard: [
      {
        id: 'lumiere-craft',
        imageKey: 'atelier_lumiere_silk_craft',
        aspect: 'landscape',
        caption: {
          en: 'Hand-Pleated Mulberry Silk',
          fr: 'Soie de Mûrier Plissée Main',
          ar: 'حرير مطوي ومطرز يدوياً',
        },
        note: {
          en: 'Worktable embroidery detail',
          fr: 'Détail de broderie d\'atelier',
          ar: 'تفاصيل التطريز على طاولة الأتيليه',
        },
      },
      {
        id: 'lumiere-atelier',
        imageKey: 'atelier_lumiere_couture_atelier',
        aspect: 'portrait',
        caption: {
          en: 'Rive Gauche Window Study',
          fr: 'Étude Lumière Rive Gauche',
          ar: 'إضاءة الأتيليه الباريسي',
        },
        note: {
          en: 'Daytime organic linen suiting',
          fr: 'Tailleur en lin bio de jour',
          ar: 'طقم الكتان العضوي النهاري',
        },
      },
      {
        id: 'lumiere-drape',
        imageKey: 'dress_silk_evening',
        aspect: 'portrait',
        caption: {
          en: 'Asymmetric Cascade Silhouette',
          fr: 'Silhouette Cascade Asymétrique',
          ar: 'قصة حرير منسدلة غير متماثلة',
        },
        note: {
          en: 'Signature evening gown form',
          fr: 'Coupe signature du soir',
          ar: 'تصميم السهرة الأيقوني',
        },
      },
    ],
  },
  'store-nour-atelier': {
    storeId: 'store-nour-atelier',
    monogram: 'NA',
    heritageOrigin: {
      en: 'Riyadh · Doha',
      fr: 'Riyad · Doha',
      ar: 'الرياض · الدوحة',
    },
    fashionCategory: {
      en: 'Modest Couture & Pearl Tailoring',
      fr: 'Couture Modeste & Perles d\'Eau Douce',
      ar: 'أزياء محتشمة وتطريز اللؤلؤ',
    },
    brandStory: {
      en: 'Nour Atelier approaches modest dressing with architectural poise—balancing breathable linen-silk blends, serene sand hues, and luminous cuff craftsmanship.',
      fr: 'L\'Atelier Nour réinvente la couture modeste avec sérénité, entre lin-soie respirant, teintes sable et poignets perlés.',
      ar: 'يقدّم أتيليه نور الأزياء المحتشمة برؤية هادئة متزنة تجمع بين الكتان والحرير الطبيعي وتطريز اللؤلؤ المتقن على الأكمام.',
    },
    designPhilosophy: {
      en: 'Unrestricted flow, hidden French seams, and hand-stitched freshwater pearls designed to wear effortlessly from afternoon gatherings to evening receptions.',
      fr: 'Coupes fluides, coutures anglaises invisibles et perles naturelles cousues main pour passer du jour au soir.',
      ar: 'انسيابية مريحة وخياطة داخلية متقنة وحبات لؤلؤ طبيعية تخاط يدوياً لتناسب الإطلالات النهارية والمسائية.',
    },
    collectionInspiration: {
      en: 'Desert limestone, morning mist over travertine courtyards, and heritage coastal pearl diving.',
      fr: 'Pierre calcaire du désert, brume matinale et perles nacrées des côtes du Golfe.',
      ar: 'حجر الصحراء الجيري وضباب الصباح وتراث اللؤلؤ البحري الهادئ.',
    },
    storyMediaKey: 'atelier_nour_pearl_craft',
    hasAmbientCinemagraph: false,
    storyVideoUrl: null,
    layoutVariant: 'serene-monograph',
    paletteSwatches: [
      { name: { en: 'Champagne Linen', fr: 'Lin Champagne', ar: 'كتان شامبانيا' }, hex: '#E8D5C0' },
      { name: { en: 'Pearl Ivory', fr: 'Ivoire Nacré', ar: 'عاجي لؤلؤي' }, hex: '#FAF4EC' },
      { name: { en: 'Desert Sand', fr: 'Sable Doux', ar: 'رملي ناعم' }, hex: '#CBB299' },
    ],
    moodBoard: [
      {
        id: 'nour-cuff',
        imageKey: 'atelier_nour_pearl_craft',
        aspect: 'landscape',
        caption: {
          en: 'Freshwater Pearl Cuff',
          fr: 'Poignet Brodé de Perles',
          ar: 'كمّ مطرّز باللؤلؤ الطبيعي',
        },
        note: {
          en: 'Hand-sewn botanical cluster',
          fr: 'Motif botanique cousu main',
          ar: 'زخرفة نباتية بخياطة يدوية',
        },
      },
      {
        id: 'nour-silhouette',
        imageKey: 'abaya_champagne_linen',
        aspect: 'portrait',
        caption: {
          en: 'Open Champagne Drape',
          fr: 'Drapé Ouvert Champagne',
          ar: 'انسيابية الشامبانيا المفتوحة',
        },
        note: {
          en: 'Breathable silk-linen weave',
          fr: 'Tissage lin et soie léger',
          ar: 'نسيج خفيف من الكتان والحرير',
        },
      },
    ],
  },
  'store-azur-resort': {
    storeId: 'store-azur-resort',
    monogram: 'AS',
    heritageOrigin: {
      en: 'Milan · Côte d\'Azur',
      fr: 'Milan · Côte d\'Azur',
      ar: 'ميلانو · الريفييرا',
    },
    fashionCategory: {
      en: 'Dual-Season Resort & Alpine Capsule',
      fr: 'Vestiaire Estival & Cachemire Alpin',
      ar: 'كبسولة الصيف والشتاء الموسمية',
    },
    brandStory: {
      en: 'Azur & Sol composes disciplined two-season capsules—breezy cerulean organic linens for coastal warmth and structured double-faced burgundy cashmere for crisp alpine winters.',
      fr: 'Azur & Sol imagine deux vestiaires complémentaires : lins céruléens d\'été et manteaux en cachemire bordeaux pour l\'hiver.',
      ar: 'تصمم دار أزور آند سول خزانتين موسميتين متناغمتين: كتان سماوي صيفي خفيف ومعاطف كشمير عنابية مزدوجة للشتاء.',
    },
    designPhilosophy: {
      en: 'Honest natural fibers finished with heirloom brass hardware and timeless waist proportions.',
      fr: 'Fibres naturelles nobles, boutons blason dorés et proportions intemporelles.',
      ar: 'ألياف طبيعية خالصة مزدانة بأزرار ذهبية كلاسيكية وقصّات خالدة متوازنة.',
    },
    collectionInspiration: {
      en: 'Sunlit sea horizons contrasted against deep winter burgundy wool and pine-forest silk scarves.',
      fr: 'L\'azur méditerranéen face à la laine bordeaux et aux foulards vert sapin.',
      ar: 'أفق البحر المشرق في مقابل دفء الصوف العنابي الشتوي وأوشحة الحرير الداكنة.',
    },
    storyMediaKey: 'atelier_azur_fabric_archive',
    hasAmbientCinemagraph: false,
    storyVideoUrl: null,
    layoutVariant: 'seasonal-diptych',
    paletteSwatches: [
      { name: { en: 'Riviera Cerulean', fr: 'Céruléen Riviera', ar: 'سماوي ريفييرا' }, hex: '#619DC6' },
      { name: { en: 'Alpine Burgundy', fr: 'Bordeaux Alpin', ar: 'عنابي شتوي' }, hex: '#70263D' },
      { name: { en: 'Travertine Linen', fr: 'Lin Travertin', ar: 'كتان دافئ' }, hex: '#E8D5C0' },
    ],
    moodBoard: [
      {
        id: 'azur-archive',
        imageKey: 'atelier_azur_fabric_archive',
        aspect: 'landscape',
        caption: {
          en: 'Summer Linen & Winter Cashmere',
          fr: 'Lin d\'Été & Cachemire d\'Hiver',
          ar: 'كتان الصيف وكشمير الشتاء',
        },
        note: {
          en: 'Material library contrast study',
          fr: 'Étude de matières contrastées',
          ar: 'دراسة التباين بين الخامات الموسمية',
        },
      },
      {
        id: 'azur-summer',
        imageKey: 'summer_cerulean_dress',
        aspect: 'portrait',
        caption: {
          en: 'Cerulean Bodice Smocking',
          fr: 'Smocks Céruléens',
          ar: 'تفاصيل الصدر السماوية',
        },
        note: {
          en: 'Warm-weather organic weave',
          fr: 'Lin bio aérien d\'été',
          ar: 'نسيج كتان عضوي منعش',
        },
      },
      {
        id: 'azur-winter',
        imageKey: 'winter_burgundy_coat',
        aspect: 'portrait',
        caption: {
          en: 'Double-Faced Wool Crest',
          fr: 'Laine Double Face & Blason',
          ar: 'صوف مزدوج بأزرار ذهبية',
        },
        note: {
          en: 'Structured winter tailoring',
          fr: 'Coupe hivernale structurée',
          ar: 'تفصيل شتوي متماسك',
        },
      },
    ],
  },
  'store-aurelia-jewels': {
    storeId: 'store-aurelia-jewels',
    monogram: 'AF',
    heritageOrigin: {
      en: 'Geneva · Paris',
      fr: 'Genève · Paris',
      ar: 'جنيف · باريس',
    },
    fashionCategory: {
      en: 'Fine Watchmaking & Ceremonial Jewelry',
      fr: 'Horlogerie Fine & Joaillerie de Cérémonie',
      ar: 'الساعات الفاخرة ومجوهرات المناسبات',
    },
    brandStory: {
      en: 'Aurélia Finery crafts understated heirloom pieces—mother-of-pearl dial timepieces, solitaire pearls, and hand-wired botanical headpieces proportioned to complement silk and linen wardrobes.',
      fr: 'Aurélia façonne des pièces intemporelles : montres à cadran nacre, perles solitaires et couronnes botaniques dorées.',
      ar: 'تصوغ أوريليا للمجوهرات قطعاً خالدة تشمل ساعات عرق اللؤلؤ، وعقود اللؤلؤ المنفرد، وتيجان الزهور الذهبية المصنوعة يدوياً.',
    },
    designPhilosophy: {
      en: 'Matte-brushed 18k rose gold paired with organic freshwater pearl luster, never loud or overstated.',
      fr: 'Or rose 18 carats brossé mat associé à l\'éclat doux des perles d\'eau douce.',
      ar: 'ذهب وردي مصقول بنعومة مع بريق اللؤلؤ الطبيعي بأسلوب هادئ غير متكلّف.',
    },
    collectionInspiration: {
      en: 'Olive leaf wreaths cast in sunlit limestone shadows and slender vintage oval watch cases.',
      fr: 'Couronnes de feuilles d\'olivier dans la lumière dorée et boîtiers ovales vintage.',
      ar: 'أغصان الزيتون الذهبية في ضوء الحجر الدافئ وتصاميم الساعات البيضاوية الكلاسيكية.',
    },
    storyMediaKey: 'atelier_aurelia_horology_craft',
    hasAmbientCinemagraph: false,
    storyVideoUrl: null,
    layoutVariant: 'macro-atelier',
    paletteSwatches: [
      { name: { en: 'Rose Gold', fr: 'Or Rose', ar: 'ذهب وردي' }, hex: '#D4A373' },
      { name: { en: 'Mother of Pearl', fr: 'Nacre Blanche', ar: 'عرق اللؤلؤ' }, hex: '#F6F1EA' },
      { name: { en: 'Blush Velvet', fr: 'Velours Rose', ar: 'مخمل وردي' }, hex: '#E8B9C8' },
    ],
    moodBoard: [
      {
        id: 'aurelia-horology',
        imageKey: 'atelier_aurelia_horology_craft',
        aspect: 'landscape',
        caption: {
          en: 'Mother-of-Pearl Dial & Solitaire',
          fr: 'Cadran Nacre & Perle Solitaire',
          ar: 'مينا عرق اللؤلؤ وعقد اللؤلؤ',
        },
        note: {
          en: 'Slim 18k rose-gold link craft',
          fr: 'Maillons fins plaqué or rose 18k',
          ar: 'سوار رفيع من الذهب الوردي',
        },
      },
      {
        id: 'aurelia-crown',
        imageKey: 'atelier_aurelia_crown_studio',
        aspect: 'portrait',
        caption: {
          en: 'Hand-Wired Olive Leaf Crown',
          fr: 'Couronne Feuilles d\'Olivier',
          ar: 'تاج أوراق الزيتون واللؤلؤ',
        },
        note: {
          en: 'Gilded brass & ivory pearls',
          fr: 'Laiton doré et perles ivoire',
          ar: 'نحاس مذهب وحبات لؤلؤ عاجية',
        },
      },
      {
        id: 'aurelia-collection',
        imageKey: 'accessories_gold_watch_jewelry',
        aspect: 'landscape',
        caption: {
          en: 'Travertine Salon Presentation',
          fr: 'Présentation sur Travertin',
          ar: 'عرض التشكيلة على حجر الترافرتين',
        },
        note: {
          en: 'Coordinated evening & outing set',
          fr: 'Parure coordonnée jour et soir',
          ar: 'تنسيق متكامل للنهار والمساء',
        },
      },
    ],
  },
  'store-safa-veil': {
    storeId: 'store-safa-veil',
    monogram: 'SV',
    heritageOrigin: {
      en: 'Dubai · Istanbul',
      fr: 'Dubaï · Istanbul',
      ar: 'دبي · إسطنبول',
    },
    fashionCategory: {
      en: 'Modest Hijabs, Modal Shaylas & Couture Khimars',
      fr: 'Hijabs Modestes, Châles Modal & Khimars',
      ar: 'الحجابات الفاخرة والشيلات والخمارات',
    },
    brandStory: {
      en: 'Safa Veil & Silk curates lightweight modal wraps, hand-rolled silk square hijabs, breathable sports scarves, and flowing khimar silhouettes designed for effortless poise.',
      fr: 'Maison Safa imagine des châles en modal aérien, foulards carrés en soie roulottés main et khimars fluides d\'une grande douceur.',
      ar: 'تقدّم دار صفا شيلات المودال الخفيفة والإيشاربات المربعة من الحرير والخمارات المنسدلة بتصاميم تجمع الراحة والرصانة.',
    },
    designPhilosophy: {
      en: 'Every weave is chosen for breathable comfort, opaque drape, and gentle sheen across warm afternoons and winter evenings.',
      fr: 'Chaque tissage est choisi pour sa respirabilité, son opacité soignée et son éclat discret en toute saison.',
      ar: 'يُختار كل نسيج بعناية ليوفر التهوية المثالية والثبات والتغطية المريحة طوال العام.',
    },
    collectionInspiration: {
      en: 'Desert rose stone, cool sage courtyard foliage, and luminous pearl oyster silk.',
      fr: 'Pierre rose du désert, feuillage sauge et soie nacrée lumineuse.',
      ar: 'حجر الورد الصحراوي وأوراق الميرمية الهادئة ولمعة الحرير اللؤلؤي.',
    },
    storyMediaKey: 'hijab_modal_shayla',
    hasAmbientCinemagraph: false,
    storyVideoUrl: null,
    layoutVariant: 'veil-sanctuary',
    paletteSwatches: [
      { name: { en: 'Blush Sand', fr: 'Sable Rosé', ar: 'رملي وردي' }, hex: '#D8B3A0' },
      { name: { en: 'Champagne Silk', fr: 'Soie Champagne', ar: 'حرير شامبانيا' }, hex: '#EFE0CE' },
      { name: { en: 'Dusty Sage', fr: 'Sauge Douce', ar: 'أخضر هادئ' }, hex: '#889982' },
    ],
    moodBoard: [
      {
        id: 'safa-shayla',
        imageKey: 'hijab_modal_shayla',
        aspect: 'portrait',
        caption: {
          en: 'Featherlight Modal Drape',
          fr: 'Drapé Modal Aérien',
          ar: 'انسيابية المودال الخفيف',
        },
        note: {
          en: 'Soft plant-fiber breathability',
          fr: 'Fibre végétale douce et respirante',
          ar: 'ألياف نباتية ناعمة ومريحة',
        },
      },
      {
        id: 'safa-satin-khimar',
        imageKey: 'hijab_satin_khimar',
        aspect: 'portrait',
        caption: {
          en: 'Silk Satin & Crepe Finishes',
          fr: 'Finitions Satin de Soie & Crêpe',
          ar: 'تشطيبات الساتان الحريري والكريب',
        },
        note: {
          en: 'Day-to-evening modest textile library',
          fr: 'Matières modestes du jour au soir',
          ar: 'مكتبة خامات محتشمة للنهار والسهرة',
        },
      },
    ],
  },
  'store-maison-marche': {
    storeId: 'store-maison-marche',
    monogram: 'AM',
    heritageOrigin: {
      en: 'Florence · Paris',
      fr: 'Florence · Paris',
      ar: 'فلورنسا · باريس',
    },
    fashionCategory: {
      en: 'Artisanal Footwear & Structured Leather Bags',
      fr: 'Souliers Artisanaux & Maroquinerie Structurée',
      ar: 'الأحذية الحرفية وحقائب الجلد المنظمة',
    },
    brandStory: {
      en: 'Atelier Marché pairs Florentine cobbling with Parisian saddlery—sculpting full-grain winter boots, blush suede flats, pebbled everyday totes, and evening mini bags.',
      fr: 'Atelier Marché unit savoir-faire bottier florentin et maroquinerie parisienne : bottines en cuir pleine fleur, ballerines en daim et cabas grainés.',
      ar: 'يجمع أتيليه مارشيه بين صناعة الأحذية الفلورنسية وفن الحقائب الباريسية لتقديم أبوات شتوية وشنط توت وميني باق متقنة.',
    },
    designPhilosophy: {
      en: 'Honest natural hides, resilient rubber and cork soles, and hand-painted leather edges built to age with grace.',
      fr: 'Cuirs nobles, semelles caoutchouc ou liège durables et tranches cirées à la main.',
      ar: 'جلود طبيعية منتقاة ونعال مطاط وفلين متينة وحواف مصقولة يدوياً.',
    },
    collectionInspiration: {
      en: 'Sunlit limestone arcades, deep burgundy saddle leather, and delicate crochet resort bags.',
      fr: 'Arcades calcaires ensoleillées, cuir bordeaux profond et pochettes crochet estivales.',
      ar: 'أقواس الحجر الدافئ والجلد العنابي العميق وحقائب الكروشيه الصيفية.',
    },
    storyMediaKey: 'bags_everyday_tote',
    hasAmbientCinemagraph: false,
    storyVideoUrl: null,
    layoutVariant: 'leather-atelier',
    paletteSwatches: [
      { name: { en: 'Warm Sand', fr: 'Sable Chaud', ar: 'رملي دافئ' }, hex: '#C6A37E' },
      { name: { en: 'Saddle Burgundy', fr: 'Bordeaux Sellier', ar: 'عنابي سادل' }, hex: '#5D1E2D' },
      { name: { en: 'Blush Suede', fr: 'Daim Poudré', ar: 'سويد وردي' }, hex: '#D8A39D' },
    ],
    moodBoard: [
      {
        id: 'marche-tote',
        imageKey: 'bags_everyday_tote',
        aspect: 'portrait',
        caption: {
          en: 'Structured Pebbled Calfskin',
          fr: 'Cuir de Veau Grainé Structuré',
          ar: 'جلد عجل محبب متماسك',
        },
        note: {
          en: 'Brushed champagne hardware',
          fr: 'Fermoir champagne brossé',
          ar: 'قفل معدني بلون الشامبانيا',
        },
      },
      {
        id: 'marche-boots',
        imageKey: 'shoes_winter_boots',
        aspect: 'portrait',
        caption: {
          en: 'Full-Grain Winter Craft',
          fr: 'Bottines Hiver Pleine Fleur',
          ar: 'بوت شتوي من الجلد الطبيعي',
        },
        note: {
          en: 'Grip-tested natural rubber sole',
          fr: 'Semelle caoutchouc haute adhérence',
          ar: 'نعل مطاطي متين مانع للانزلاق',
        },
      },
      {
        id: 'marche-evening',
        imageKey: 'bags_evening_clutch',
        aspect: 'portrait',
        caption: {
          en: 'Nappa Mini & Crochet Clutch',
          fr: 'Mini Nappa & Pochette Crochet',
          ar: 'ميني باق نابا وكلاتش كروشيه',
        },
        note: {
          en: 'From sunset cocktail to gala dinner',
          fr: 'Du cocktail estival aux soirées habillées',
          ar: 'من الخروجات الصيفية إلى السهرات',
        },
      },
    ],
  },
};

export const PRODUCT_ATELIER_MEDIA: Record<string, ProductAtelierMediaKeys> = {
  'prod-1': {
    detailImageKey: 'atelier_lumiere_silk_craft',
  },
  'prod-2': {
    detailImageKey: 'atelier_nour_pearl_craft',
  },
  'prod-3': {
    alternateImageKey: 'atelier_lumiere_couture_atelier',
    detailImageKey: 'atelier_lumiere_couture_atelier',
  },
  'prod-4': {
    detailImageKey: 'atelier_azur_fabric_archive',
  },
  'prod-5': {
    detailImageKey: 'atelier_azur_fabric_archive',
  },
  'prod-7': {
    primaryEditorialImageKey: 'atelier_aurelia_horology_craft',
    alternateImageKey: 'accessories_gold_watch_jewelry',
    detailImageKey: 'atelier_aurelia_horology_craft',
  },
  'prod-8': {
    detailImageKey: 'atelier_aurelia_horology_craft',
  },
  'prod-9': {
    alternateImageKey: 'atelier_aurelia_crown_studio',
    detailImageKey: 'atelier_aurelia_crown_studio',
  },
  'prod-10': {
    primaryEditorialImageKey: 'atelier_aurelia_crown_studio',
    alternateImageKey: 'accessories_gold_watch_jewelry',
    detailImageKey: 'atelier_aurelia_crown_studio',
  },
  'prod-12': {
    primaryEditorialImageKey: 'atelier_aurelia_crown_studio',
    alternateImageKey: 'accessories_gold_watch_jewelry',
    detailImageKey: 'atelier_aurelia_crown_studio',
  },
};

const COLOR_SWATCH_HEX_MAP: Record<string, string> = {
  'rose pink': '#E8B9C8',
  champagne: '#E3D1B8',
  ivory: '#F7F1E7',
  'warm sand': '#D8C0A3',
  cerulean: '#619DC6',
  'ice blue': '#A6C8E2',
  burgundy: '#70263D',
  'forest green': '#4C735B',
  'rose gold': '#D6A18E',
  'champagne gold': '#D8BC8B',
  'pearl & rose gold': '#E5C6BB',
  'pearl & silver': '#D8DCE0',
  'ivory pearl': '#F4EDE1',
};

export function resolveFashionColorHex(colorName: string): string {
  const normalized = colorName.trim().toLowerCase();
  if (COLOR_SWATCH_HEX_MAP[normalized]) {
    return COLOR_SWATCH_HEX_MAP[normalized];
  }
  if (normalized.includes('burgundy') || normalized.includes('wine')) return '#70263D';
  if (normalized.includes('pink') || normalized.includes('blush')) return '#E8B9C8';
  if (normalized.includes('rose gold')) return '#D6A18E';
  if (normalized.includes('gold')) return '#D4B47D';
  if (normalized.includes('cerulean') || normalized.includes('blue')) return '#619DC6';
  if (normalized.includes('green') || normalized.includes('sage')) return '#558467';
  if (normalized.includes('ivory') || normalized.includes('pearl') || normalized.includes('white')) return '#F5EFE5';
  return '#E8D5C0';
}

export function getStoreAtelierProfile(store: Store): StoreAtelierProfile | null {
  return STORE_ATELIER_PROFILES[store.id] ?? null;
}

export function getProductAtelierMedia(product: Product): ProductAtelierMediaKeys {
  return PRODUCT_ATELIER_MEDIA[product.id] ?? {};
}

export function buildOrderQuantityByProduct(orders: Order[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const order of orders) {
    for (const item of order.items) {
      map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
    }
  }
  return map;
}

export function isProductBestseller(
  product: Product,
  orderQtyByProduct: Map<string, number>
): boolean {
  if (product.isBestseller === true) return true;
  if ((product.salesCount ?? 0) > 0) return true;
  if ((orderQtyByProduct.get(product.id) ?? 0) > 0) return true;
  const badgeText = product.badge?.en.toLowerCase() ?? '';
  return badgeText.includes('bestseller');
}

export function isProductExclusiveDrop(product: Product): boolean {
  if (product.isExclusiveDrop === true) return true;
  const badgeText = product.badge?.en.toLowerCase() ?? '';
  return badgeText.includes('exclusive');
}

export function getStoreCollectionTabs(
  storeProducts: Product[],
  orders: Order[]
): StoreCollectionTabDescriptor[] {
  const visibleProducts = storeProducts.filter((p) => p.status !== 'draft');
  const orderQty = buildOrderQuantityByProduct(orders);

  const bestsellersCount = visibleProducts.filter((p) =>
    isProductBestseller(p, orderQty)
  ).length;
  const exclusiveCount = visibleProducts.filter((p) =>
    isProductExclusiveDrop(p)
  ).length;

  const tabs: StoreCollectionTabDescriptor[] = [
    { id: 'all', kind: 'all', labelKey: 'tabAll', count: visibleProducts.length },
    { id: 'bestsellers', kind: 'bestsellers', labelKey: 'tabBestsellers', count: bestsellersCount },
    { id: 'exclusive', kind: 'exclusive', labelKey: 'tabExclusive', count: exclusiveCount },
  ];

  const womensCats = new Set(
    visibleProducts
      .map((p) => p.womensCategory)
      .filter((c): c is NonNullable<Product['womensCategory']> => Boolean(c))
  );
  const accCats = new Set(
    visibleProducts
      .map((p) => p.accessoryCategory)
      .filter((c): c is NonNullable<Product['accessoryCategory']> => Boolean(c))
  );
  const summerCount = visibleProducts.filter((p) => p.season === 'summer').length;
  const winterCount = visibleProducts.filter((p) => p.season === 'winter').length;

  const pushWomensCatTabs = () => {
    const order: Array<{ cat: NonNullable<Product['womensCategory']>; key: string }> = [
      { cat: 'evening', key: 'catEvening' },
      { cat: 'dresses', key: 'catDresses' },
      { cat: 'casual', key: 'catCasual' },
      { cat: 'abayas', key: 'catAbayas' },
      { cat: 'hijabs', key: 'catHijabs' },
    ];
    for (const item of order) {
      if (womensCats.has(item.cat)) {
        tabs.push({
          id: `wcat:${item.cat}`,
          kind: 'category',
          labelKey: item.key,
          count: visibleProducts.filter((p) => p.womensCategory === item.cat).length,
        });
      }
    }
  };

  const pushAccCatTabs = () => {
    const shoesCount = visibleProducts.filter((p) => p.accessoryCategory === 'shoes').length;
    const bagsCount = visibleProducts.filter((p) => p.accessoryCategory === 'bags').length;
    const watchCount = visibleProducts.filter((p) => p.accessoryCategory === 'watch').length;
    const jewelryCount = visibleProducts.filter(
      (p) => p.accessoryCategory === 'necklace' || p.accessoryCategory === 'earrings'
    ).length;
    const crownCount = visibleProducts.filter(
      (p) => p.accessoryCategory === 'crown' || p.accessoryCategory === 'wreath'
    ).length;
    if (shoesCount > 0) {
      tabs.push({ id: 'acat:shoes', kind: 'category', labelKey: 'catShoes', count: shoesCount });
    }
    if (bagsCount > 0) {
      tabs.push({ id: 'acat:bags', kind: 'category', labelKey: 'catBags', count: bagsCount });
    }
    if (watchCount > 0) {
      tabs.push({ id: 'acat:watch', kind: 'category', labelKey: 'catWatches', count: watchCount });
    }
    if (jewelryCount > 0) {
      tabs.push({ id: 'acat:jewelry', kind: 'category', labelKey: 'catJewelry', count: jewelryCount });
    }
    if (crownCount > 0) {
      tabs.push({ id: 'acat:crowns', kind: 'category', labelKey: 'catCrowns', count: crownCount });
    }
  };

  if (womensCats.size >= 3) {
    pushWomensCatTabs();
    if (accCats.size > 0) {
      pushAccCatTabs();
    }
    return tabs;
  }

  // Add seasonal collections naturally if store contrasts Summer & Winter edits without mixing into multiple cats
  if (summerCount > 0 && winterCount > 0 && womensCats.size <= 2 && accCats.size === 0) {
    tabs.push({ id: 'season:summer', kind: 'season', labelKey: 'seasonSummer', count: summerCount });
    tabs.push({ id: 'season:winter', kind: 'season', labelKey: 'seasonWinter', count: winterCount });
    return tabs;
  }

  if (womensCats.size > 1) {
    pushWomensCatTabs();
  }

  if (accCats.size > 1) {
    pushAccCatTabs();
  }

  return tabs;
}

export function filterStoreCollectionProducts(params: {
  storeProducts: Product[];
  orders: Order[];
  collectionId: string;
}): Product[] {
  const { storeProducts, orders, collectionId } = params;
  const visibleProducts = storeProducts.filter((p) => p.status !== 'draft');
  if (collectionId === 'all') return visibleProducts;

  if (collectionId === 'bestsellers') {
    const orderQty = buildOrderQuantityByProduct(orders);
    return visibleProducts.filter((p) => isProductBestseller(p, orderQty));
  }

  if (collectionId === 'exclusive') {
    return visibleProducts.filter((p) => isProductExclusiveDrop(p));
  }

  if (collectionId === 'season:summer') {
    return visibleProducts.filter((p) => p.season === 'summer');
  }
  if (collectionId === 'season:winter') {
    return visibleProducts.filter((p) => p.season === 'winter');
  }

  if (collectionId.startsWith('wcat:')) {
    const cat = collectionId.slice('wcat:'.length);
    return visibleProducts.filter((p) => p.womensCategory === cat);
  }

  if (collectionId === 'acat:shoes') {
    return visibleProducts.filter((p) => p.accessoryCategory === 'shoes');
  }
  if (collectionId === 'acat:bags') {
    return visibleProducts.filter((p) => p.accessoryCategory === 'bags');
  }
  if (collectionId === 'acat:watch') {
    return visibleProducts.filter((p) => p.accessoryCategory === 'watch');
  }
  if (collectionId === 'acat:jewelry') {
    return visibleProducts.filter(
      (p) => p.accessoryCategory === 'necklace' || p.accessoryCategory === 'earrings'
    );
  }
  if (collectionId === 'acat:crowns') {
    return visibleProducts.filter(
      (p) => p.accessoryCategory === 'crown' || p.accessoryCategory === 'wreath'
    );
  }

  return visibleProducts;
}

const STANDARD_SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL'] as const;

export function getQuickSizeOptions(sizes: string[]): string[] {
  const cleaned = sizes.map((s) => s.trim()).filter(Boolean);
  if (cleaned.length === 0) return [];
  const standard = cleaned.filter((s) =>
    (STANDARD_SIZE_ORDER as readonly string[]).includes(s.toUpperCase())
  );
  if (standard.length > 0) {
    return standard.sort(
      (a, b) =>
        STANDARD_SIZE_ORDER.indexOf(a.toUpperCase() as (typeof STANDARD_SIZE_ORDER)[number]) -
        STANDARD_SIZE_ORDER.indexOf(b.toUpperCase() as (typeof STANDARD_SIZE_ORDER)[number])
    );
  }
  return cleaned;
}

export function getStoreCardEntranceDelayMs(index: number, reducedMotion: boolean): number {
  if (reducedMotion || index <= 0) return 0;
  return Math.min(index, 6) * 42;
}

export function computeStoreModalOriginOffset(params: {
  originRect: StoreOriginRect | null;
  viewportWidth: number;
  viewportHeight: number;
}): { x: number; y: number; scale: number } {
  const { originRect, viewportWidth, viewportHeight } = params;
  if (
    !originRect ||
    originRect.width <= 0 ||
    originRect.height <= 0 ||
    viewportWidth <= 0 ||
    viewportHeight <= 0
  ) {
    return { x: 0, y: 12, scale: 0.97 };
  }

  const originCenterX = originRect.left + originRect.width / 2;
  const originCenterY = originRect.top + originRect.height / 2;
  const viewCenterX = viewportWidth / 2;
  const viewCenterY = viewportHeight / 2;

  // Gentle clamped directional nudge toward the originating store element without dramatic swoop
  const rawDx = (originCenterX - viewCenterX) * 0.12;
  const rawDy = (originCenterY - viewCenterY) * 0.12;
  const x = Math.max(-36, Math.min(36, Math.round(rawDx)));
  const y = Math.max(-28, Math.min(28, Math.round(rawDy)));

  return { x, y, scale: 0.965 };
}
