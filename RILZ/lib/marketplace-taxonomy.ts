import type {
  BagMaterialId,
  BagTypeId,
  HijabMaterialId,
  HijabTypeId,
  Language,
  LocalizedText,
  MaterialGroupId,
  Product,
  ProductTypeId,
  ShoeMaterialId,
  ShoeTypeId,
  SoleMaterialId,
  Store,
  StructuredMaterialId,
} from './types';

export interface ProductTypeDescriptor<T extends ProductTypeId = ProductTypeId> {
  id: T;
  category: 'hijabs' | 'shoes' | 'bags';
  label: LocalizedText;
  shortLabel: LocalizedText;
  description: LocalizedText;
}

export interface MaterialDescriptor<T extends StructuredMaterialId = StructuredMaterialId> {
  id: T;
  category: 'hijabs' | 'shoes' | 'bags';
  groupId?: MaterialGroupId;
  label: LocalizedText;
  description: LocalizedText;
}

export interface MaterialGroupDescriptor {
  id: MaterialGroupId;
  label: LocalizedText;
}

export interface SoleMaterialDescriptor {
  id: SoleMaterialId;
  label: LocalizedText;
  description: LocalizedText;
}

export interface CategoryStoreRecommendation {
  store: Store;
  category: 'hijabs' | 'shoes' | 'bags';
  categoryProductCount: number;
  inStockProductCount: number;
  representativeProduct: Product;
  score: number;
}

export const HIJAB_TYPES: readonly ProductTypeDescriptor<HijabTypeId>[] = [
  {
    id: 'shayla',
    category: 'hijabs',
    label: { en: 'Shayla', fr: 'Châle (Shayla)', ar: 'الشيلة' },
    shortLabel: { en: 'Shayla', fr: 'Shayla', ar: 'الشيلة' },
    description: {
      en: 'Long rectangular wrap draped gracefully over shoulders and crown.',
      fr: 'Long châle rectangulaire fluide à draper avec légèreté.',
      ar: 'وشاح مستطيل طويل ينسدل بأناقة وانسيابية مريحة.',
    },
  },
  {
    id: 'square_hijab',
    category: 'hijabs',
    label: { en: 'Square Hijab', fr: 'Foulard carré', ar: 'الإيشارب المربع' },
    shortLabel: { en: 'Square Hijab', fr: 'Foulard carré', ar: 'المربع' },
    description: {
      en: 'Classic square silk or cotton scarf folded into a soft diagonal point.',
      fr: 'Foulard carré classique plié en pointe structurée ou fluide.',
      ar: 'إيشارب مربع كلاسيكي يُطوى بشكل مثلث أنيق وثابت.',
    },
  },
  {
    id: 'instant_hijab',
    category: 'hijabs',
    label: {
      en: 'Instant / One-Piece Hijab',
      fr: 'Hijab prêt-à-porter / Hijab instantané',
      ar: 'الحجاب الجاهز / الفوري',
    },
    shortLabel: { en: 'Instant Hijab', fr: 'Hijab instantané', ar: 'الحجاب الجاهز' },
    description: {
      en: 'Pre-sewn slip-on design offering effortless, pin-free everyday wear.',
      fr: 'Modèle pré-cousu à enfiler sans épingles pour un maintien immédiat.',
      ar: 'تصميم مخيّط وجاهز للارتداء الفوري دون دبابيس.',
    },
  },
  {
    id: 'khimar',
    category: 'hijabs',
    label: { en: 'Khimar', fr: 'Khimar', ar: 'الخمار' },
    shortLabel: { en: 'Khimar', fr: 'Khimar', ar: 'الخمار' },
    description: {
      en: 'Full flowing modest cape veil offering generous front and back coverage.',
      fr: 'Voile cape long à couvrance ample devant et dos.',
      ar: 'خمار محتشم واسع يوفر تغطية كاملة وانسيابية فاخرة.',
    },
  },
  {
    id: 'sports_hijab',
    category: 'hijabs',
    label: { en: 'Sports Hijab', fr: 'Hijab de sport', ar: 'الحجاب الرياضي' },
    shortLabel: { en: 'Sports Hijab', fr: 'Hijab sport', ar: 'الرياضي' },
    description: {
      en: 'Breathable stretch construction engineered to stay secure during active movement.',
      fr: 'Conception extensible respirante assurant un maintien actif impeccable.',
      ar: 'قماش عملي مرن ومسامي يثبت بثقة أثناء الحركة والنشاط.',
    },
  },
];

export const HIJAB_MATERIALS: readonly MaterialDescriptor<HijabMaterialId>[] = [
  {
    id: 'jersey',
    category: 'hijabs',
    label: { en: 'Jersey', fr: 'Jersey', ar: 'الجيرسيه' },
    description: {
      en: 'Soft four-way stretch knit; opaque, cozy, and pin-free.',
      fr: 'Maille extensible douce, opaque et confortable sans épingles.',
      ar: 'نسيج مرن ناعم غير شفاف يثبت بسهولة دون دبابيس.',
    },
  },
  {
    id: 'chiffon',
    category: 'hijabs',
    label: { en: 'Chiffon', fr: 'Mousseline / Chiffon', ar: 'الشيفون' },
    description: {
      en: 'Airy crepe-textured drape ideal for refined daytime and evening layers.',
      fr: 'Tissu aérien au drapé fluide idéal pour le jour comme le soir.',
      ar: 'قماش خفيف انسيابي مثالي للإطلالات اليومية والمناسبات.',
    },
  },
  {
    id: 'modal',
    category: 'hijabs',
    label: { en: 'Modal', fr: 'Modal', ar: 'المودال' },
    description: {
      en: 'Featherlight plant-based beechwood fiber with cool breathable luster.',
      fr: 'Fibre de hêtre ultra-douce, respirante et légèrement satinée.',
      ar: 'ألياف نباتية فائقة النعومة والتهوية مع لمعة هادئة.',
    },
  },
  {
    id: 'satin',
    category: 'hijabs',
    label: { en: 'Satin', fr: 'Satin', ar: 'الساتان' },
    description: {
      en: 'Luminous smooth face engineered for evening occasions and special events.',
      fr: 'Fini lisse et brillant pensé pour les réceptions et soirées.',
      ar: 'ملمس ناعم وبريق راقٍ مخصص للمناسبات والسهرات.',
    },
  },
  {
    id: 'silk',
    category: 'hijabs',
    label: { en: 'Silk', fr: 'Soie', ar: 'الحرير' },
    description: {
      en: 'Pure mulberry silk offering weightless fluidity and natural glow.',
      fr: 'Soie naturelle fluide offrant légèreté et éclat subtil.',
      ar: 'حرير طبيعي فاخر خفيف الوزن وإشراقة متزنة.',
    },
  },
  {
    id: 'cotton',
    category: 'hijabs',
    label: { en: 'Cotton', fr: 'Coton', ar: 'القطن' },
    description: {
      en: 'Crisp natural weave breathable for warm weather and casual everyday styling.',
      fr: 'Tissage naturel frais et respirant pour le quotidien.',
      ar: 'نسيج قطني طبيعي منعش ومناسب للارتداء اليومي.',
    },
  },
  {
    id: 'linen',
    category: 'hijabs',
    label: { en: 'Linen', fr: 'Lin', ar: 'الكتان' },
    description: {
      en: 'Textured botanical weave prized for summer breathability and effortless volume.',
      fr: 'Lin texturé d\'été très respirant à la tenue naturelle.',
      ar: 'كتان نباتي فاخر بمسامية عالية مثالي لأجواء الصيف.',
    },
  },
  {
    id: 'crepe',
    category: 'hijabs',
    label: { en: 'Crepe', fr: 'Crêpe', ar: 'الكريب' },
    description: {
      en: 'Matte pebbled handfeel offering non-slip structure from morning to night.',
      fr: 'Crêpe mat antidérapant offrant une belle tenue toute la journée.',
      ar: 'كريب غير لامع ثابت لا ينزلق مع انسيابية متوازنة.',
    },
  },
  {
    id: 'pashmina',
    category: 'hijabs',
    label: { en: 'Pashmina', fr: 'Pashmina', ar: 'الباشمينا' },
    description: {
      en: 'Warm, plush winter weave blended for softness in crisp seasonal air.',
      fr: 'Tissage chaud et enveloppant pensé pour les journées d\'hiver.',
      ar: 'خامة شتوية دافئة وناعمة تمنح إحساساً مريحاً في البرد.',
    },
  },
];

export const SHOE_TYPES: readonly ProductTypeDescriptor<ShoeTypeId>[] = [
  {
    id: 'flats',
    category: 'shoes',
    label: { en: 'Flats', fr: 'Chaussures plates', ar: 'الأحذية المسطحة' },
    shortLabel: { en: 'Flats', fr: 'Plates', ar: 'مسطحة' },
    description: {
      en: 'Ballerinas, loafers, and artisanal flat mules for effortless daily stride.',
      fr: 'Ballerines, mocassins et mules plates pour une allure quotidienne raffinée.',
      ar: 'أحذية باليرينا ومسطحة مريحة لإطلالة يومية أنيقة.',
    },
  },
  {
    id: 'heels',
    category: 'shoes',
    label: { en: 'Heels', fr: 'Chaussures à talons hauts', ar: 'أحذية الكعب العالي' },
    shortLabel: { en: 'Heels', fr: 'Talons', ar: 'كعب عالي' },
    description: {
      en: 'Sculpted slingbacks, pumps, and occasion sandals with balanced arch poise.',
      fr: 'Escarpins, slingbacks sculptés et sandales habillées à cambrure équilibrée.',
      ar: 'أحذية بكعب منحوت وتصاميم سهرة متزنة الخطوات.',
    },
  },
  {
    id: 'boots',
    category: 'shoes',
    label: { en: 'Boots', fr: 'Bottes et chaussures d\'hiver', ar: 'البوت والأحذية الشتوية' },
    shortLabel: { en: 'Boots', fr: 'Bottes', ar: 'البوت' },
    description: {
      en: 'Tailored ankle boots and cold-weather silhouettes lined for winter durability.',
      fr: 'Bottines structurées et bottes d\'hiver doublées et résistantes.',
      ar: 'بوت كاحل وأحذية شتوية مصقولة لتحمل الأجواء الباردة.',
    },
  },
];

export const SHOE_MATERIAL_GROUPS: readonly MaterialGroupDescriptor[] = [
  {
    id: 'natural_leather',
    label: { en: 'Natural Leather', fr: 'Cuir naturel', ar: 'الجلد الطبيعي' },
  },
  {
    id: 'synthetic_pu',
    label: {
      en: 'Synthetic / PU Leather',
      fr: 'Cuir synthétique / PU',
      ar: 'الجلد الصناعي / البولي يوريثان',
    },
  },
  {
    id: 'textiles_fabrics',
    label: { en: 'Textiles & Fabrics', fr: 'Textiles et tissus', ar: 'الأقمشة والمنسوجات' },
  },
];

export const SHOE_MATERIALS: readonly MaterialDescriptor<ShoeMaterialId>[] = [
  {
    id: 'full_grain_leather',
    category: 'shoes',
    groupId: 'natural_leather',
    label: { en: 'Full-Grain Leather', fr: 'Cuir pleine fleur', ar: 'جلد طبيعي كامل الحبوب' },
    description: {
      en: 'Unaltered top hide layer delivering supple molding and longevity.',
      fr: 'Couche supérieure intacte du cuir alliant souplesse et longévité.',
      ar: 'أجود طبقات الجلد الطبيعي لمتانة عالية وليونة تتشكل مع القدم.',
    },
  },
  {
    id: 'patent_leather',
    category: 'shoes',
    groupId: 'natural_leather',
    label: { en: 'Patent Leather', fr: 'Cuir verni', ar: 'جلد لامع / ورنيش' },
    description: {
      en: 'High-gloss lacquered leather finish suited to formal silhouettes.',
      fr: 'Finition vernie lumineuse idéale pour les pièces habillées.',
      ar: 'جلد مصقول بلمعة عاكسة مثالي للمناسبات الرسمية.',
    },
  },
  {
    id: 'pebbled_leather',
    category: 'shoes',
    groupId: 'natural_leather',
    label: { en: 'Pebbled Leather', fr: 'Cuir grainé', ar: 'جلد محبب' },
    description: {
      en: 'Textured embossed hide resistant to daily scuffs and creasing.',
      fr: 'Cuir texturé résistant aux rayures du quotidien.',
      ar: 'جلد محبب الملمس يقاوم الخدوش والارتداء اليومي.',
    },
  },
  {
    id: 'suede',
    category: 'shoes',
    groupId: 'natural_leather',
    label: { en: 'Suede', fr: 'Daim', ar: 'سويد / شامواه' },
    description: {
      en: 'Velvety napped leather finish with soft muted depth.',
      fr: 'Finition veloutée et douce au toucher mat raffiné.',
      ar: 'جلد شامواه مخملي ناعم الملمس بعمق لوني هادئ.',
    },
  },
  {
    id: 'nubuck',
    category: 'shoes',
    groupId: 'natural_leather',
    label: { en: 'Nubuck', fr: 'Nubuck', ar: 'نوبوك' },
    description: {
      en: 'Fine-sanded outer grain leather combining rugged strength with cashmere touch.',
      fr: 'Cuir pleine fleur légèrement poncé offrant résistance et toucher doux.',
      ar: 'جلد طبيعي مصنفر بنعومة يجمع بين القوة والملمس الحريري.',
    },
  },
  {
    id: 'pu_leather',
    category: 'shoes',
    groupId: 'synthetic_pu',
    label: { en: 'PU Leather', fr: 'Cuir PU', ar: 'جلد صناعي PU' },
    description: {
      en: 'Animal-free polyurethane alternative with smooth wipe-clean finish.',
      fr: 'Alternative sans cuir animal facile d\'entretien.',
      ar: 'بديل جلد نباتي خفيف وسهل التنظيف.',
    },
  },
  {
    id: 'mesh_knit',
    category: 'shoes',
    groupId: 'textiles_fabrics',
    label: { en: 'Mesh / Knit', fr: 'Maille & Knit', ar: 'شبك ونسيج محبوك' },
    description: {
      en: 'Breathable engineered textile offering airy flexibility.',
      fr: 'Textile technique respirant épousant le pied avec souplesse.',
      ar: 'نسيج محبوك مسامي يمنح تهوية ومرونة خفيفة.',
    },
  },
  {
    id: 'canvas',
    category: 'shoes',
    groupId: 'textiles_fabrics',
    label: { en: 'Canvas', fr: 'Toile Canvas', ar: 'قماش كانفاس' },
    description: {
      en: 'Durable tight-woven cotton twill crafted for sunlit casual outings.',
      fr: 'Toile de coton robuste conçue pour la détente estivale.',
      ar: 'قماش قطني متين مناسب للإطلالات الصيفية المريحة.',
    },
  },
  {
    id: 'satin',
    category: 'shoes',
    groupId: 'textiles_fabrics',
    label: { en: 'Satin', fr: 'Satin', ar: 'ساتان' },
    description: {
      en: 'Fine silk-blend satin upper crafted for celebratory eveningwear.',
      fr: 'Tige en satin lumineux pensée pour les cérémonies et soirées.',
      ar: 'ساتان سهرة أنيق بلمعان هادئ للمناسبات.',
    },
  },
  {
    id: 'velvet',
    category: 'shoes',
    groupId: 'textiles_fabrics',
    label: { en: 'Velvet', fr: 'Velours', ar: 'مخمل' },
    description: {
      en: 'Rich dense pile textile bringing depth to autumn and winter pairs.',
      fr: 'Velours dense apportant chaleur et profondeur hivernale.',
      ar: 'قماش مخملي غني يضفي فخامة دافئة لأحذية الشتاء والسهرة.',
    },
  },
  {
    id: 'raffia',
    category: 'shoes',
    groupId: 'textiles_fabrics',
    label: { en: 'Raffia', fr: 'Raphia', ar: 'رافيا' },
    description: {
      en: 'Natural palm-fiber weave tailored for breezy resort warmth.',
      fr: 'Fibre de palmier tressée à la main pour les journées ensoleillées.',
      ar: 'ألياف رافيا طبيعية منسوجة خصيصاً لأجواء الصيف والمنتجعات.',
    },
  },
  {
    id: 'woven_straw',
    category: 'shoes',
    groupId: 'textiles_fabrics',
    label: { en: 'Woven Straw', fr: 'Paille tressée', ar: 'قش منسوج' },
    description: {
      en: 'Artisanal braided natural straw detail for warm-season silhouettes.',
      fr: 'Paille naturelle tressée apportant légèreté et charme artisanal.',
      ar: 'قش طبيعي مضفر يمنح طابعاً صيفياً وحرفياً مميزاً.',
    },
  },
];

export const SOLE_MATERIALS: readonly SoleMaterialDescriptor[] = [
  {
    id: 'rubber',
    label: { en: 'Rubber', fr: 'Caoutchouc', ar: 'المطاط' },
    description: {
      en: 'Traction-focused natural rubber outsole built for everyday grip and wear.',
      fr: 'Semelle extérieure en caoutchouc adhérente et durable.',
      ar: 'نعل مطاطي متين مانع للانزلاق ومناسب للاستخدام اليومي.',
    },
  },
  {
    id: 'eva_foam',
    label: { en: 'EVA Foam', fr: 'Mousse EVA', ar: 'فوم EVA' },
    description: {
      en: 'Featherlight shock-absorbing cushion ideal for long walking days.',
      fr: 'Semelle ultra-légère amortissante pour un confort prolongé.',
      ar: 'وسادة فوم خفيفة الوزن تمتص الصدمات لراحة طوال اليوم.',
    },
  },
  {
    id: 'cork',
    label: { en: 'Cork', fr: 'Liège', ar: 'الفلين' },
    description: {
      en: 'Breathable contoured natural cork footbed suited to summer sandals.',
      fr: 'Semelle anatomique en liège naturel respirant pour l\'été.',
      ar: 'نعل فلين طبيعي مريح يتكيّف مع شكل القدم في الصيف.',
    },
  },
];

export const BAG_TYPES: readonly ProductTypeDescriptor<BagTypeId>[] = [
  {
    id: 'everyday_bags',
    category: 'bags',
    label: { en: 'Everyday Bags', fr: 'Sacs du quotidien', ar: 'الشنط اليومية' },
    shortLabel: { en: 'Everyday Bags', fr: 'Quotidien', ar: 'يومية' },
    description: {
      en: 'Structured totes, top-handle day bags, and organized crossbody styles.',
      fr: 'Cabas structurés, sacs portés main et bandoulières fonctionnelles.',
      ar: 'شنط توت منظمة وحقائب يومية عملية بتفاصيل أنيقة.',
    },
  },
  {
    id: 'clutch',
    category: 'bags',
    label: { en: 'Clutch', fr: 'Pochette', ar: 'الكلاتش' },
    shortLabel: { en: 'Clutch', fr: 'Pochette', ar: 'كلاتش' },
    description: {
      en: 'Streamlined handheld frame clutches and refined woven pouches.',
      fr: 'Pochettes de main sculpturales et modèles tressés raffinés.',
      ar: 'حقائب يد مسطحة وإطارات كلاتش أنيقة للمناسبات.',
    },
  },
  {
    id: 'evening_mini_bag',
    category: 'bags',
    label: {
      en: 'Evening / Mini Bag',
      fr: 'Petit sac de soirée / Mini-sac',
      ar: 'شنطة السهرة الصغيرة',
    },
    shortLabel: { en: 'Evening / Mini', fr: 'Mini-sac', ar: 'سهرة صغيرة' },
    description: {
      en: 'Compact jewel-clasp chain bags sculpted for gala evenings.',
      fr: 'Mini-sacs bijou à chaîne fine sculptés pour le soir.',
      ar: 'ميني باق مصغّرة بسلسلة ومشبك أنيق لأمسيات السهرة.',
    },
  },
];

export const BAG_MATERIAL_GROUPS: readonly MaterialGroupDescriptor[] = [
  {
    id: 'natural_leather',
    label: { en: 'Natural Leather', fr: 'Cuir naturel', ar: 'الجلد الطبيعي' },
  },
  {
    id: 'faux_vegan',
    label: {
      en: 'Faux & Vegan Leather',
      fr: 'Similicuir & Cuir végan',
      ar: 'الجلد الصناعي والنباتي',
    },
  },
  {
    id: 'fabrics_textiles',
    label: { en: 'Fabrics & Textiles', fr: 'Tissus et textiles', ar: 'الأقمشة والمنسوجات' },
  },
];

export const BAG_MATERIALS: readonly MaterialDescriptor<BagMaterialId>[] = [
  {
    id: 'cowhide_calfskin',
    category: 'bags',
    groupId: 'natural_leather',
    label: { en: 'Cowhide / Calfskin', fr: 'Cuir de veau & vachette', ar: 'جلد البقر / العجل' },
    description: {
      en: 'Smooth architectural full-grain calfskin prized for structured silhouettes.',
      fr: 'Cuir de veau pleine fleur lisse offrant tenue architecturale et patine noble.',
      ar: 'جلد عجل ناعم ومتماسك يحافظ على الشكل الهندسي للحقيبة.',
    },
  },
  {
    id: 'saffiano_leather',
    category: 'bags',
    groupId: 'natural_leather',
    label: { en: 'Saffiano Leather', fr: 'Cuir Saffiano', ar: 'جلد سافيانو' },
    description: {
      en: 'Cross-hatch stamped waxed leather offering water and scratch resistance.',
      fr: 'Cuir texturé quadrillé traité contre l\'eau et les rayures.',
      ar: 'جلد مقلّم بنقشة متقاطعة مقاوم للماء والخدوش اليومية.',
    },
  },
  {
    id: 'pebbled_caviar_leather',
    category: 'bags',
    groupId: 'natural_leather',
    label: {
      en: 'Pebbled / Caviar Leather',
      fr: 'Cuir grainé / caviar',
      ar: 'جلد محبب / كافيار',
    },
    description: {
      en: 'Signature raised pebble texture blending resilience with tactile luxury.',
      fr: 'Cuir au grain caviar emblématique alliant résistance et souplesse.',
      ar: 'جلد كافيار محبب يجمع بين التحمّل والملمس الفاخر.',
    },
  },
  {
    id: 'lambskin_nappa',
    category: 'bags',
    groupId: 'natural_leather',
    label: { en: 'Lambskin / Nappa', fr: 'Cuir d\'agneau / Nappa', ar: 'جلد الخروف / النابا' },
    description: {
      en: 'Butter-soft nappa finish tailored for compact clutches and mini bags.',
      fr: 'Cuir d\'agneau ultra-souple idéal pour pochettes et mini-sacs.',
      ar: 'جلد نابا فائق النعومة مخصص لحقائب السهرة والكلاتش.',
    },
  },
  {
    id: 'suede',
    category: 'bags',
    groupId: 'natural_leather',
    label: { en: 'Suede', fr: 'Daim', ar: 'السويد' },
    description: {
      en: 'Soft brushed calf suede adding warm seasonal richness.',
      fr: 'Daim brossé doux apportant une profondeur saisonnière chaleureuse.',
      ar: 'سويد ناعم يضفي دفئاً وعمقاً أنيقاً.',
    },
  },
  {
    id: 'pu_leather',
    category: 'bags',
    groupId: 'faux_vegan',
    label: { en: 'PU Leather', fr: 'Cuir PU', ar: 'جلد PU' },
    description: {
      en: 'Lightweight vegan polyurethane leather with refined matte sheen.',
      fr: 'Polyuréthane végan léger à finition mate soignée.',
      ar: 'جلد بولي يوريثان نباتي خفيف ومصقول.',
    },
  },
  {
    id: 'microfiber_leather',
    category: 'bags',
    groupId: 'faux_vegan',
    label: { en: 'Microfiber Leather', fr: 'Cuir microfibre', ar: 'جلد الميكروفايبر' },
    description: {
      en: 'High-density breathable vegan micro-fiber engineered for daily durability.',
      fr: 'Cuir végan microfibre haute densité résistant à l\'usage quotidien.',
      ar: 'جلد ميكروفايبر نباتي عالي المتانة ومقاوم للتقشر.',
    },
  },
  {
    id: 'pvc_leather',
    category: 'bags',
    groupId: 'faux_vegan',
    label: { en: 'PVC Leather', fr: 'Cuir PVC', ar: 'جلد PVC' },
    description: {
      en: 'Structured moisture-resistant synthetic coated finish.',
      fr: 'Finition synthétique structurée résistante à l\'humidité.',
      ar: 'خامة صناعية متماسكة مقاومة للرطوبة وسهلة العناية.',
    },
  },
  {
    id: 'canvas',
    category: 'bags',
    groupId: 'fabrics_textiles',
    label: { en: 'Canvas', fr: 'Toile Canvas', ar: 'قماش الكانفاس' },
    description: {
      en: 'Heavyweight woven cotton canvas trimmed for generous everyday carry.',
      fr: 'Toile de coton épaisse pensée pour un porté quotidien généreux.',
      ar: 'قماش كانفاس سميك ومتين مثالي لحقائب الاستخدام اليومي.',
    },
  },
  {
    id: 'nylon',
    category: 'bags',
    groupId: 'fabrics_textiles',
    label: { en: 'Nylon', fr: 'Nylon', ar: 'النايلون' },
    description: {
      en: 'Featherlight water-repellent technical weave for effortless travel.',
      fr: 'Tissage technique déperlant et ultra-léger.',
      ar: 'نسيج نايلون خفيف الوزن ومقاوم للماء للسفر والتنقل.',
    },
  },
  {
    id: 'polyester',
    category: 'bags',
    groupId: 'fabrics_textiles',
    label: { en: 'Polyester', fr: 'Polyester', ar: 'البوليستر' },
    description: {
      en: 'Crisp wrinkle-resistant satin or jacquard textile blend.',
      fr: 'Textile jacquard ou satin infroissable et structuré.',
      ar: 'نسيج عملي متماسك مقاوم للتجعد.',
    },
  },
  {
    id: 'crochet',
    category: 'bags',
    groupId: 'fabrics_textiles',
    label: { en: 'Crochet', fr: 'Crochet', ar: 'الكروشيه' },
    description: {
      en: 'Hand-looped cotton cord texture suited to resort clutches and summer bags.',
      fr: 'Fil de coton crocheté main pour pochettes d\'été et sacs estivaux.',
      ar: 'حياكة كروشيه يدوية تمنح طابعاً صيفياً فنياً.',
    },
  },
  {
    id: 'linen',
    category: 'bags',
    groupId: 'fabrics_textiles',
    label: { en: 'Linen', fr: 'Lin', ar: 'الكتان' },
    description: {
      en: 'Raw natural Belgian-inspired flax canvas with understated elegance.',
      fr: 'Lin naturel brut d\'inspiration atelier.',
      ar: 'كتان طبيعي راقٍ بملمس تراثي هادئ.',
    },
  },
  {
    id: 'straw',
    category: 'bags',
    groupId: 'fabrics_textiles',
    label: { en: 'Straw', fr: 'Paille', ar: 'القش' },
    description: {
      en: 'Sun-bleached braided palm and raffia basketwork for warm seasons.',
      fr: 'Paille tressée naturelle dédiée aux escapades estivales.',
      ar: 'قش طبيعي مضفر مثالي للإطلالات الصيفية والمنتجعات.',
    },
  },
];

export const SHOE_EU_SIZES = ['36', '37', '38', '39', '40', '41', '42'] as const;
export const HIJAB_STANDARD_SIZES = ['One Size', 'Standard (180x70cm)', 'Square (110x110cm)', 'Long Cover'] as const;
export const BAG_STANDARD_SIZES = ['Mini', 'Compact', 'Medium Tote', 'Oversized'] as const;

export function getProductTypesForCategory(
  category: 'hijabs' | 'shoes' | 'bags'
): readonly ProductTypeDescriptor[] {
  if (category === 'hijabs') return HIJAB_TYPES;
  if (category === 'shoes') return SHOE_TYPES;
  return BAG_TYPES;
}

export function getMaterialsForCategory(
  category: 'hijabs' | 'shoes' | 'bags'
): readonly MaterialDescriptor[] {
  if (category === 'hijabs') return HIJAB_MATERIALS;
  if (category === 'shoes') return SHOE_MATERIALS;
  return BAG_MATERIALS;
}

export function getMaterialGroupsForCategory(
  category: 'shoes' | 'bags'
): readonly MaterialGroupDescriptor[] {
  return category === 'shoes' ? SHOE_MATERIAL_GROUPS : BAG_MATERIAL_GROUPS;
}

export function getProductTypeDescriptor(
  typeId?: ProductTypeId | string
): ProductTypeDescriptor | null {
  if (!typeId) return null;
  return (
    [...HIJAB_TYPES, ...SHOE_TYPES, ...BAG_TYPES].find((item) => item.id === typeId) ?? null
  );
}

export function getMaterialDescriptor(
  materialId?: StructuredMaterialId | string,
  categoryHint?: 'hijabs' | 'shoes' | 'bags'
): MaterialDescriptor | null {
  if (!materialId) return null;
  const pool =
    categoryHint === 'hijabs'
      ? HIJAB_MATERIALS
      : categoryHint === 'shoes'
      ? SHOE_MATERIALS
      : categoryHint === 'bags'
      ? BAG_MATERIALS
      : [...HIJAB_MATERIALS, ...SHOE_MATERIALS, ...BAG_MATERIALS];
  return pool.find((item) => item.id === materialId) ?? null;
}

export function getSoleMaterialDescriptor(
  soleId?: SoleMaterialId | string
): SoleMaterialDescriptor | null {
  if (!soleId) return null;
  return SOLE_MATERIALS.find((item) => item.id === soleId) ?? null;
}

export function supportsProductType(category: string | undefined): category is 'hijabs' | 'shoes' | 'bags' {
  return category === 'hijabs' || category === 'shoes' || category === 'bags';
}

export function requiresSoleMaterial(department: 'womens' | 'accessories', accessoryCategory?: string): boolean {
  return department === 'accessories' && accessoryCategory === 'shoes';
}

export function computeDiscountPercent(price: number, originalPrice?: number): number | null {
  if (!originalPrice || originalPrice <= price || price <= 0) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getLocalizedProductMaterialSummary(
  product: Product,
  lang: Language
): string {
  const categoryHint =
    product.womensCategory === 'hijabs'
      ? 'hijabs'
      : product.accessoryCategory === 'shoes'
      ? 'shoes'
      : product.accessoryCategory === 'bags'
      ? 'bags'
      : undefined;

  if (product.materialIds && product.materialIds.length > 1) {
    const labels = product.materialIds
      .map((id) => getMaterialDescriptor(id, categoryHint)?.label[lang])
      .filter((label): label is string => Boolean(label));
    if (labels.length > 0) {
      return labels.join(' · ');
    }
  }
  if (product.materialId) {
    const desc = getMaterialDescriptor(product.materialId, categoryHint);
    if (desc) return desc.label[lang];
  }
  return product.material[lang];
}

export function productMatchesCategory(
  product: Product,
  category: 'hijabs' | 'shoes' | 'bags'
): boolean {
  if (product.status === 'draft') return false;
  if (category === 'hijabs') {
    return product.department === 'womens' && product.womensCategory === 'hijabs';
  }
  if (category === 'shoes') {
    return product.department === 'accessories' && product.accessoryCategory === 'shoes';
  }
  return product.department === 'accessories' && product.accessoryCategory === 'bags';
}

/**
 * Computes genuine data-driven store recommendations for Hijabs, Shoes, or Bags.
 * Strictly includes published stores with at least one published matching product,
 * and ranks them using verifiable catalog signals (category item count, in-stock
 * availability, product metadata completeness, and store rating).
 */
export function getRecommendedStoresByCategory(
  stores: readonly Store[],
  products: readonly Product[],
  category: 'hijabs' | 'shoes' | 'bags',
  limit = 6
): CategoryStoreRecommendation[] {
  const publishedStores = stores.filter((s) => s.status === 'published');
  const results: CategoryStoreRecommendation[] = [];

  for (const store of publishedStores) {
    const matchingProducts = products.filter(
      (p) => p.storeId === store.id && productMatchesCategory(p, category)
    );
    if (matchingProducts.length === 0) continue;

    const inStockProducts = matchingProducts.filter((p) => p.stock > 0);
    // Pick representative product preferring in-stock, custom image or bestseller/first
    const sortedReps = [...matchingProducts].sort((a, b) => {
      const aStock = a.stock > 0 ? 1 : 0;
      const bStock = b.stock > 0 ? 1 : 0;
      if (bStock !== aStock) return bStock - aStock;
      const aBest = a.isBestseller ? 1 : 0;
      const bBest = b.isBestseller ? 1 : 0;
      if (bBest !== aBest) return bBest - aBest;
      return b.rating - a.rating;
    });

    const representativeProduct = sortedReps[0];

    const completenessScore =
      matchingProducts.reduce((sum, p) => {
        let s = 0;
        if (p.productTypeId) s += 1;
        if (p.materialId || (p.materialIds && p.materialIds.length > 0)) s += 1;
        if (p.description.en.trim().length >= 16) s += 1;
        if (category !== 'shoes' || p.soleMaterialId) s += 1;
        return sum + s / 4;
      }, 0) / matchingProducts.length;

    const inStockRatio = inStockProducts.length / matchingProducts.length;
    const ratingNormalized = Math.max(0, Math.min(5, store.rating)) / 5;
    const score =
      matchingProducts.length * 10 +
      inStockRatio * 6 +
      completenessScore * 4 +
      ratingNormalized * 3;

    results.push({
      store,
      category,
      categoryProductCount: matchingProducts.length,
      inStockProductCount: inStockProducts.length,
      representativeProduct,
      score: Math.round(score * 100) / 100,
    });
  }

  return results
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.categoryProductCount - a.categoryProductCount;
    })
    .slice(0, limit);
}
