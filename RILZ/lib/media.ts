import type { StaticImageData } from 'next/image';
import dressSilkEvening from '@/src/assets/images/dress_silk_evening_1795967965413.jpg';
import abayaChampagneLinen from '@/src/assets/images/abaya_champagne_linen_1795967965318.jpg';
import casualParisianSet from '@/src/assets/images/casual_parisian_set_1795967965745.jpg';
import winterBurgundyCoat from '@/src/assets/images/winter_burgundy_coat_1795967966059.jpg';
import summerCeruleanDress from '@/src/assets/images/summer_cerulean_dress_1795967965252.jpg';
import accessoriesGoldWatchJewelry from '@/src/assets/images/accessories_gold_watch_jewelry_1795967965855.jpg';
import atelierLumiereSilkCraft from '@/src/assets/images/atelier_lumiere_silk_craft_1796206179256.jpg';
import atelierLumiereCoutureAtelier from '@/src/assets/images/atelier_lumiere_couture_atelier_1796206179054.jpg';
import atelierNourPearlCraft from '@/src/assets/images/atelier_nour_pearl_craft_1796206179838.jpg';
import atelierAzurFabricArchive from '@/src/assets/images/atelier_azur_fabric_archive_1796206180100.jpg';
import atelierAureliaHorologyCraft from '@/src/assets/images/atelier_aurelia_horology_craft_1796206180557.jpg';
import atelierAureliaCrownStudio from '@/src/assets/images/atelier_aurelia_crown_studio_1796206181007.jpg';
import hijabModalShayla from '@/src/assets/images/hijab_modal_shayla_1796819879125.jpg';
import hijabSatinKhimar from '@/src/assets/images/hijab_satin_khimar_1796819880071.jpg';
import shoesHeelsFlats from '@/src/assets/images/shoes_heels_flats_1796819880701.jpg';
import shoesWinterBoots from '@/src/assets/images/shoes_winter_boots_1796819881199.jpg';
import bagsEverydayTote from '@/src/assets/images/bags_everyday_tote_1796819881989.jpg';
import bagsEveningClutch from '@/src/assets/images/bags_evening_clutch_1796819881536.jpg';
import type { Product, StoreEditorialMediaKey } from './types';

export const PRODUCT_IMAGES: Record<Product['imageKey'], StaticImageData> = {
  dress_silk_evening: dressSilkEvening,
  abaya_champagne_linen: abayaChampagneLinen,
  casual_parisian_set: casualParisianSet,
  winter_burgundy_coat: winterBurgundyCoat,
  summer_cerulean_dress: summerCeruleanDress,
  accessories_gold_watch_jewelry: accessoriesGoldWatchJewelry,
  hijab_modal_shayla: hijabModalShayla,
  hijab_satin_khimar: hijabSatinKhimar,
  shoes_heels_flats: shoesHeelsFlats,
  shoes_winter_boots: shoesWinterBoots,
  bags_everyday_tote: bagsEverydayTote,
  bags_evening_clutch: bagsEveningClutch,
};

export const STORE_EDITORIAL_IMAGES: Record<StoreEditorialMediaKey, StaticImageData> = {
  ...PRODUCT_IMAGES,
  atelier_lumiere_silk_craft: atelierLumiereSilkCraft,
  atelier_lumiere_couture_atelier: atelierLumiereCoutureAtelier,
  atelier_nour_pearl_craft: atelierNourPearlCraft,
  atelier_azur_fabric_archive: atelierAzurFabricArchive,
  atelier_aurelia_horology_craft: atelierAureliaHorologyCraft,
  atelier_aurelia_crown_studio: atelierAureliaCrownStudio,
};
