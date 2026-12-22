// Catalogue-level media attributions. Additional photos for the six Figma examples live in garage-photos.ts.
export type CatalogPhoto =
 | {kind:'photo';src:string;source:string;author:string;license:string;licenseUrl:string;title:string;detail:string;cropped?:true}
 | {kind:'generated';src:string;detail:string;reference:string}
export const catalogPhotos:Partial<Record<string,CatalogPhoto>> = {
  "brilliance-v5": {
    "src": "./assets/catalog-photos/brilliance-v5.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Brilliance_V5_facelift_001.jpg",
    "author": "Jengtingchen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Brilliance V5 facelift 001.jpg",
    "detail": "Brilliance V5 после рестайлинга."
  },
  "citroen-c4": {
    "src": "./assets/catalog-photos/citroen-c4.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Citroen_C4_Sedan_(Russia).jpg",
    "author": "Milhouse35",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Citroen C4 Sedan (Russia).jpg",
    "detail": "Citroën C4 Sedan, российская версия после рестайлинга."
  },
  "ford-focus": {
    "src": "./assets/catalog-photos/ford-focus.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2017_Ford_Focus_ST-Line_Automatic_Estate_1.5_Front.jpg",
    "author": "Vauxford",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "2017 Ford Focus ST-Line Automatic Estate 1.5 Front.jpg",
    "detail": "Ford Focus III универсал, британская версия ST-Line."
  },
  "haima-7": {
    "src": "./assets/catalog-photos/haima-7.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Haima_7_001.jpg",
    "author": "Jengtingchen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Haima 7 001.jpg",
    "detail": "Haima 7."
  },
  "lifan-x60": {
    "src": "./assets/catalog-photos/lifan-x60.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Lifan_X60_01.jpg",
    "author": "Jengtingchen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Lifan X60 01.jpg",
    "detail": "Lifan X60."
  },
  "peugeot-408": {
    "src": "./assets/catalog-photos/peugeot-408.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2018_Peugeot_408_1.6_Feline.jpg",
    "author": "Maxi-Napo-99",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "title": "2018 Peugeot 408 1.6 Feline.jpg",
    "detail": "Peugeot 408 первого поколения, седан после рестайлинга для рынка Аргентины."
  },
  "uaz-patriot": {
    "src": "./assets/catalog-photos/uaz-patriot.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2021_UAZ_Patriot_white_front.jpg",
    "author": "Throwawayacc222",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "title": "2021 UAZ Patriot white front.jpg",
    "detail": "UAZ Patriot 2021 года."
  },
  "hyundai-solaris": {
    "src": "./assets/catalog-photos/hyundai-solaris.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2021_Hyundai_Solaris_white_front.jpg",
    "author": "gleb",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "title": "2021 Hyundai Solaris white front.jpg",
    "detail": "Hyundai Solaris 2021 года."
  },
  "changan-cs35-plus": {
    "src": "./assets/catalog-photos/changan-cs35-plus.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Changan_CS35_Plus_facelift_001.jpg",
    "author": "JustAnotherCarDesigner",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Changan CS35 Plus facelift 001.jpg",
    "detail": "Changan CS35 Plus после рестайлинга."
  },
  "datsun-mi-do": {
    "src": "./assets/catalog-photos/datsun-mi-do.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2017_Datsun_mi-Do_silver_front.jpg",
    "author": "Throwawayacc222",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "title": "2017 Datsun mi-Do silver front.jpg",
    "detail": "Хэтчбек Datsun mi-DO 2017 года."
  },
  "foton-tunland": {
    "src": "./assets/catalog-photos/foton-tunland.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2018_Beiqi-Foton_Tunland_(%E6%8B%93%E9%99%86%E8%80%85)_E5_(2),_front_8.7.18.jpg",
    "author": "Kevauto",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "2018 Beiqi-Foton Tunland (拓陆者) E5 (2), front 8.7.18.jpg",
    "detail": "Пикап Foton Tunland E5, Китай."
  },
  "haval-jolion": {
    "src": "./assets/catalog-photos/haval-jolion.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Haval_Jolion_1.5T_Active_2022.jpg",
    "author": "RL GNZLZ",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "title": "Haval Jolion 1.5T Active 2022.jpg",
    "detail": "Haval Jolion 1.5T Active, 2022 год."
  },
  "ravon-nexia-r3": {
    "src": "./assets/catalog-photos/ravon-nexia-r3.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2017_Ravon_Nexia_R3_white_front.jpg",
    "author": "Throwawayacc222",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "title": "2017 Ravon Nexia R3 white front.jpg",
    "detail": "Ravon Nexia R3 2017 года, вид спереди."
  },
  "zotye-t600": {
    "src": "./assets/catalog-photos/zotye-t600.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2014_Zotye_T600_(front).jpg",
    "author": "User3204",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "2014 Zotye T600 (front).jpg",
    "detail": "Zotye T600 первого поколения."
  },
  "chery-tiggo-4-pro": {
    "src": "./assets/catalog-photos/chery-tiggo-4-pro.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Chery_Tiggo_4_Pro_1.5T_Elite_(2022)_(52722359155).jpg",
    "author": "Charles",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "title": "Chery Tiggo 4 Pro 1.5T Elite (2022) (52722359155).jpg",
    "detail": "Chery Tiggo 4 Pro 1.5T Elite, 2022 год.",
    "cropped": true
  },
  "dongfeng-ax7": {
    "src": "./assets/catalog-photos/dongfeng-ax7.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2019_DongFeng_AX7_black_rear.jpg",
    "author": "gleb",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "title": "2019 DongFeng AX7 black rear.jpg",
    "detail": "Dongfeng AX7 2019 года, вид сзади."
  },
  "gac-gs8": {
    "src": "./assets/catalog-photos/gac-gs8.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:GAC_GS8_2.0T_GS_2023_(53117016339).jpg",
    "author": "RL GNZLZ",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "title": "GAC GS8 2.0T GS 2023 (53117016339).jpg",
    "detail": "GAC GS8 второго поколения, 2.0T GS 2023 года."
  },
  "honda-cr-v": {
    "src": "./assets/catalog-photos/honda-cr-v.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2020_Honda_CR-V_EX-L_AWD_(facelift),_front_3.2.20.jpg",
    "author": "Kevauto",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "2020 Honda CR-V EX-L AWD (facelift), front 3.2.20.jpg",
    "detail": "Honda CR-V пятого поколения после рестайлинга, EX-L AWD для США."
  },
  "mitsubishi-outlander": {
    "src": "./assets/catalog-photos/mitsubishi-outlander.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2020_Mitsubishi_Outlander_ES_AWD_front_01.jpg",
    "author": "LuvsMG481",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "2020 Mitsubishi Outlander ES AWD front 01.jpg",
    "detail": "Mitsubishi Outlander третьего поколения после рестайлинга, ES AWD для Австралии."
  },
  "renault-duster": {
    "src": "./assets/catalog-photos/renault-duster.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Renault_Duster_2020_(Russia).jpg",
    "author": "Milhouse35",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Renault Duster 2020 (Russia).jpg",
    "detail": "Renault Duster II, российская версия."
  },
  "volkswagen-polo": {
    "src": "./assets/catalog-photos/volkswagen-polo.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Moscow,_VW_Polo_sedan_bright-blue,_Sept_2025_01.jpg",
    "author": "Retired electrician",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "title": "Moscow, VW Polo sedan bright-blue, Sept 2025 01.jpg",
    "detail": "Российский Volkswagen Polo, лифтбек поколения с 2020 года."
  },
  "cheryexeed-txl": {
    "src": "./assets/catalog-photos/cheryexeed-txl.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Exeed_TXL_001.jpg",
    "author": "Jengtingchen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Exeed TXL 001.jpg",
    "detail": "Chery Exeed TXL ранней серии, китайская версия."
  },
  "dw-hower-h3": {
    "src": "./assets/catalog-photos/dw-hower-h3.webp",
    "kind": "generated",
    "detail": "Серебристый DW Hower H3: визуализация по референсу модели.",
    "reference": "https://car-smart.ru/collection/dw-hower-h3"
  },
  "geely-coolray": {
    "src": "./assets/catalog-photos/geely-coolray.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Geely_Coolray_1.5T_GL_2023.jpg",
    "author": "RL GNZLZ",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "title": "Geely Coolray 1.5T GL 2023.jpg",
    "detail": "Geely Coolray 1.5T GL, 2023 год."
  },
  "jac-s3": {
    "src": "./assets/catalog-photos/jac-s3.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:JAC_S3_1.6_2018_(40868443421).jpg",
    "author": "RL GNZLZ",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "title": "JAC S3 1.6 2018 (40868443421).jpg",
    "detail": "JAC S3 1.6, 2018 год, чилийская версия."
  },
  "nissan-qashqai": {
    "src": "./assets/catalog-photos/nissan-qashqai.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Moscow,_Nissan_Qashqai_(J11)_bright-blue,_Sept_2025_01.jpg",
    "author": "Retired electrician",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "title": "Moscow, Nissan Qashqai (J11) bright-blue, Sept 2025 01.jpg",
    "detail": "Nissan Qashqai J11, российская версия."
  },
  "ssangyong-actyon": {
    "src": "./assets/catalog-photos/ssangyong-actyon.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Moscow,_Ssangyong_New_Actyon,_Sept_2025_01.jpg",
    "author": "Retired electrician",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "title": "Moscow, Ssangyong New Actyon, Sept 2025 01.jpg",
    "detail": "SsangYong New Actyon, российская версия."
  },
  "chevrolet-cobalt": {
    "src": "./assets/catalog-photos/chevrolet-cobalt.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Chevrolet_Cobalt,_Toshkent.jpg",
    "author": "Raf24~commonswiki",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "title": "Chevrolet Cobalt, Toshkent.jpg",
    "detail": "Chevrolet Cobalt, седан для Узбекистана."
  },
  "faw-besturn-x80": {
    "src": "./assets/catalog-photos/faw-besturn-x80.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Besturn_X80_facelift_001.jpg",
    "author": "Jengtingchen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Besturn X80 facelift 001.jpg",
    "detail": "FAW Besturn X80 после рестайлинга."
  },
  "great-wall-hover-h5": {
    "src": "./assets/catalog-photos/great-wall-hover-h5.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Great_Wall_Great_Wall_H5_in_Russia.jpg",
    "author": "Spacekid",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "title": "Great Wall Great Wall H5 in Russia.jpg",
    "detail": "Great Wall Hover H5 в России, фото 2014 года."
  },
  "lada-vesta-sw": {
    "src": "./assets/catalog-photos/lada-vesta-sw.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2024_Lada_Vesta_SW_Comfort_white_front.jpg",
    "author": "trolleyfan",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "title": "2024 Lada Vesta SW Comfort white front.jpg",
    "detail": "Lada Vesta SW NG 2024 года, не SW Cross."
  },
  "opel-zafira": {
    "src": "./assets/catalog-photos/opel-zafira.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:Opel_Zafira_C_2016_facelift_at_Schaffen_Diest_(2017).jpg",
    "author": "Charles01",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "Opel Zafira C 2016 facelift at Schaffen Diest (2017).jpg",
    "detail": "Opel Zafira C после рестайлинга 2016 года."
  },
  "suzuki-swift": {
    "src": "./assets/catalog-photos/suzuki-swift.webp",
    "kind": "photo",
    "source": "https://commons.wikimedia.org/wiki/File:2020_Suzuki_Swift_Facelift_IMG_1884.jpg",
    "author": "Alexander Migl",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "title": "2020 Suzuki Swift Facelift IMG 1884.jpg",
    "detail": "Suzuki Swift 2020 года после рестайлинга, гибрид."
  }
}
