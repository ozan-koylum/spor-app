// src/components/anatomy/musclesData.js

// onYuz2.png (2676x1492) ve arkaYuz.png (2701x1504) görsellerinin en-boy oranıyla birebir eşleşen koordinat uzayı
export const IMAGE_WIDTH = 1200;
export const IMAGE_HEIGHT = 669;
export const VIEWBOX_SIZE = '0 0 1200 669';

// Görsel arayüzde Bacak, Kalça ve Baldır bölgelerini birbirinden ayıran eşleme
// (Arka planda Supabase 'kaslar' tablosundaki kas_adi='Glutes'/'Calves' ve kas_grubu='Bacak' bilgisi korunur)
export const DISPLAY_GROUP_OVERRIDES = {
  Calves: 'Baldır',
  Glutes: 'Kalça',
};

/**
 * Her Türkçe ana kas grubu için TEK, pürüzsüz, iç çizgisiz dış anahat (outline) verisi.
 * onYuz2.png ve arkaYuz.png pikselleriyle birebir hizalanmıştır — bir kas grubu seçildiğinde
 * iç içe geçen çoklu çizgiler yerine yalnızca o kas grubunu çevreleyen tek ve temiz bir kontur çizilir.
 */
export const GROUP_OUTLINES = {
  front: {
    Boyun:
      'M 578,86 C 580,96 584,104 593,108 C 603,111 614,112 622,112 L 623,124 C 630,130 638,136 645,142 C 630,145 616,146 604,145 C 584,144 562,142 547,138 C 559,128 571,118 576,106 C 577,98 577,92 578,86 Z',
    Omuz: [
      'M 560,140 C 544,136 528,138 518,148 C 511,158 509,174 511,188 C 520,185 532,178 542,170 C 550,162 556,152 560,140 Z',
      'M 647,140 C 660,143 672,150 676,162 C 679,172 679,182 677,190 C 672,186 666,178 662,168 C 657,156 652,148 647,140 Z',
    ].join(' '),
    Göğüs: [
      'M 572,145 C 588,144 602,147 610,155 C 615,168 618,184 615,198 C 605,207 584,208 568,200 C 556,192 550,180 552,168 C 556,158 564,150 572,145 Z',
      'M 619,150 C 632,145 646,147 654,155 C 662,166 665,180 660,194 C 655,205 642,208 629,200 C 622,190 618,170 619,150 Z',
    ].join(' '),
    Biceps: [
      'M 538,185 C 544,192 544,206 538,220 C 531,234 521,244 510,245 C 504,238 503,222 508,208 C 514,194 526,186 538,185 Z',
      'M 664,188 C 674,190 682,200 686,216 C 690,228 690,240 685,246 C 676,246 666,238 660,224 C 655,210 656,196 664,188 Z',
    ].join(' '),
    'Ön Kol': [
      'M 498,234 C 508,238 518,246 520,256 C 514,274 500,296 483,315 L 468,308 C 470,284 478,254 490,238 C 493,235 495,234 498,234 Z',
      'M 694,240 C 706,248 716,266 724,284 C 728,294 731,302 730,308 L 716,312 C 702,296 684,278 671,255 C 675,246 685,241 694,240 Z',
    ].join(' '),
    Karın:
      'M 556,201 C 570,208 594,210 616,204 C 630,208 644,209 653,205 C 655,232 654,260 653,286 C 646,304 634,320 618,331 C 602,322 586,306 567,292 C 562,286 560,280 560,272 C 559,248 556,224 556,201 Z',
    Bacak: [
      'M 559,294 C 574,304 590,316 600,334 C 606,352 607,378 602,404 C 599,426 596,444 592,456 C 584,462 569,465 557,460 C 551,446 548,424 547,396 C 546,364 548,326 555,302 Z',
      'M 654,302 C 662,324 667,358 667,392 C 667,422 662,446 651,458 C 641,466 628,471 619,468 C 614,444 613,412 614,382 C 616,356 626,336 640,320 C 646,312 650,307 654,302 Z',
    ].join(' '),
    Baldır: [
      'M 548,487 C 560,489 572,498 577,514 C 577,534 571,556 565,576 C 562,588 558,596 554,598 C 548,585 543,562 539,540 C 536,522 537,504 548,487 Z',
      'M 616,486 C 628,493 640,492 652,486 C 656,506 655,530 649,554 C 645,572 641,584 636,592 C 630,592 625,584 622,568 C 616,546 610,522 612,502 C 613,494 614,489 616,486 Z',
    ].join(' '),
  },

  back: {
    Trapez:
      'M 583,91 C 594,92 606,93 616,96 C 618,108 620,118 626,125 C 632,131 638,135 643,139 C 626,144 615,154 607,174 C 600,192 595,216 587,240 C 577,218 567,196 560,174 C 555,160 551,148 545,140 C 558,131 571,122 578,112 C 581,105 582,98 583,91 Z',
    Omuz: [
      'M 545,141 C 532,143 522,150 518,162 C 516,170 516,178 518,184 C 527,179 538,171 545,162 C 549,156 551,149 545,141 Z',
      'M 644,139 C 660,141 672,148 677,160 C 680,171 680,183 676,192 C 664,187 648,180 636,171 C 629,165 622,157 622,150 C 629,144 637,140 644,139 Z',
    ].join(' '),
    Sırt:
      'M 546,162 C 556,184 570,212 587,240 C 598,212 606,184 617,162 C 619,157 621,154 624,152 C 633,165 642,178 644,196 C 648,220 650,256 651,290 C 636,284 616,286 588,304 C 577,294 569,288 562,284 C 563,262 559,242 551,224 C 544,210 538,196 537,184 C 538,175 542,168 546,162 Z',
    Triceps: [
      'M 518,184 C 528,180 536,184 538,196 C 539,212 535,230 524,244 C 516,248 507,246 503,238 C 501,222 504,202 511,190 C 514,187 516,185 518,184 Z',
      'M 644,182 C 656,185 668,190 678,196 C 686,208 691,224 689,240 C 685,248 676,248 666,242 C 655,232 646,214 643,196 C 643,190 643,186 644,182 Z',
    ].join(' '),
    'Ön Kol': [
      'M 498,244 C 508,244 518,246 521,254 C 518,270 509,290 498,309 L 484,307 C 485,286 488,262 492,248 C 494,245 496,244 498,244 Z',
      'M 692,242 C 702,248 712,262 720,280 C 726,294 731,306 733,316 L 716,318 C 702,302 688,284 676,264 C 677,254 684,246 692,242 Z',
    ].join(' '),
    Kalça: [
      'M 559,288 C 571,292 581,300 586,312 C 585,328 585,344 585,358 C 576,367 560,368 552,360 C 547,348 547,328 552,308 C 554,298 556,292 559,288 Z',
      'M 589,312 C 602,296 624,286 648,290 C 658,308 662,334 659,356 C 652,368 634,372 612,367 C 598,364 590,356 588,346 C 587,334 588,322 589,312 Z',
    ].join(' '),
    Bacak: [
      'M 552,362 C 564,370 580,370 594,364 C 598,386 597,414 593,440 C 590,456 586,466 578,472 C 566,472 556,466 551,452 C 547,428 546,396 549,374 C 550,368 551,364 552,362 Z',
      'M 600,366 C 618,373 640,372 659,362 C 665,382 666,412 661,438 C 657,454 652,466 644,474 C 632,474 620,468 613,456 C 607,434 603,404 600,378 C 600,372 600,368 600,366 Z',
    ].join(' '),
    Baldır: [
      'M 548,476 C 558,478 569,482 576,496 C 578,516 575,538 568,558 C 562,576 558,596 554,614 L 548,614 C 547,590 545,564 541,542 C 536,522 536,500 548,476 Z',
      'M 616,480 C 628,482 640,484 649,498 C 653,518 650,542 644,564 C 638,584 632,606 622,626 L 617,626 C 617,600 615,572 610,546 C 606,524 607,500 616,480 Z',
    ].join(' '),
  },
};

/**
 * @typedef {Object} MuscleShape
 * @property {string} id - Supabase `kaslar.kas_adi` birincil anahtarı ile birebir eşleşen alt kas kimliği
 * @property {string} fallbackGroup - Veritabanı yüklenmeden önce / çevrimdışı modda kullanılan varsayılan grup
 * @property {string} d - Görünmez dokunma alanı (hitbox) SVG Path verisi
 */

/**
 * @typedef {Object} MuscleItem
 * @property {string} id - Supabase `kaslar.kas_adi` (ör. 'Pectoralis Clavicular', 'Glutes', 'Calves')
 * @property {string} name - Alt kasın veritabanındaki adı
 * @property {string} dbGroup - Supabase `kaslar.kas_grubu` değeri (ör. 'Göğüs', 'Bacak')
 * @property {string} group - Ekranda kullanıcıya gösterilen Türkçe ana kas grubu (Glutes -> 'Kalça', Calves -> 'Baldır')
 * @property {'front' | 'back'} view - Kasın bulunduğu görünüm yönü
 * @property {string} d - Dokunma alanı SVG Path verisi
 */

/**
 * 23 Alt Kas Dokunma Bölgeleri (Supabase `kaslar` tablosuyla %100 eşleşir)
 * @type {{ front: MuscleShape[], back: MuscleShape[] }}
 */
export const MUSCLE_SHAPES = {
  front: [
    {
      id: 'Neck Flexors',
      fallbackGroup: 'Boyun',
      d: GROUP_OUTLINES.front.Boyun,
    },
    {
      id: 'Pectoralis Clavicular',
      fallbackGroup: 'Göğüs',
      d: [
        'M 572,145 C 588,144 602,147 610,155 L 615,174 L 552,172 C 556,160 564,150 572,145 Z',
        'M 619,150 C 632,145 646,147 654,155 L 662,174 L 619,174 Z',
      ].join(' '),
    },
    {
      id: 'Pectoralis Sternal',
      fallbackGroup: 'Göğüs',
      d: [
        'M 552,172 L 615,174 L 615,198 C 605,207 584,208 568,200 C 556,192 551,182 552,172 Z',
        'M 619,174 L 662,174 C 664,184 662,190 660,194 C 655,205 642,208 629,200 C 622,192 619,182 619,174 Z',
      ].join(' '),
    },
    {
      id: 'Anterior Deltoid',
      fallbackGroup: 'Omuz',
      d: [
        'M 560,140 L 538,140 L 525,176 L 542,170 C 550,162 556,152 560,140 Z',
        'M 647,140 L 664,146 L 672,182 L 662,168 C 657,156 652,148 647,140 Z',
      ].join(' '),
    },
    {
      id: 'Middle Deltoid',
      fallbackGroup: 'Omuz',
      d: [
        'M 538,140 C 526,140 518,148 518,148 C 511,158 509,174 511,188 L 525,176 Z',
        'M 664,146 C 672,152 676,162 676,162 C 679,172 679,182 677,190 L 672,182 Z',
      ].join(' '),
    },
    {
      id: 'Biceps',
      fallbackGroup: 'Biceps',
      d: GROUP_OUTLINES.front.Biceps,
    },
    {
      id: 'Forearms',
      fallbackGroup: 'Ön Kol',
      d: GROUP_OUTLINES.front['Ön Kol'],
    },
    {
      id: 'Abs',
      fallbackGroup: 'Karın',
      d: 'M 594,207 L 638,207 L 636,294 L 618,331 L 596,314 L 592,286 Z',
    },
    {
      id: 'Obliques',
      fallbackGroup: 'Karın',
      d: [
        'M 556,201 L 594,207 L 592,286 L 596,314 L 567,292 C 562,286 560,280 560,272 C 559,248 556,224 556,201 Z',
        'M 638,207 L 653,205 C 655,232 654,260 653,286 L 636,304 Z',
      ].join(' '),
    },
    {
      id: 'Hip Flexors',
      fallbackGroup: 'Bacak',
      d: [
        'M 559,294 L 584,312 L 570,352 L 548,342 C 549,324 552,308 559,294 Z',
        'M 654,302 C 660,318 664,338 666,356 L 642,360 L 634,328 Z',
      ].join(' '),
    },
    {
      id: 'Adductors',
      fallbackGroup: 'Bacak',
      d: [
        'M 584,312 L 600,334 C 606,352 607,378 602,404 L 590,418 L 578,354 Z',
        'M 634,328 L 616,356 C 613,380 613,404 615,428 L 628,414 L 638,358 Z',
      ].join(' '),
    },
    {
      id: 'Quads',
      fallbackGroup: 'Bacak',
      d: [
        'M 548,342 L 578,354 L 592,418 L 592,456 C 584,462 569,465 557,460 C 551,446 548,424 547,396 Z',
        'M 666,356 C 667,384 667,420 651,458 C 641,466 628,471 619,468 L 615,428 L 636,358 Z',
      ].join(' '),
    },
    {
      id: 'Calves',
      fallbackGroup: 'Bacak',
      d: GROUP_OUTLINES.front.Baldır,
    },
  ],

  back: [
    {
      id: 'Upper Traps',
      fallbackGroup: 'Trapez',
      d: 'M 583,91 C 594,92 606,93 616,96 C 618,108 620,118 626,125 L 643,139 L 616,154 L 552,150 L 545,140 C 558,131 571,122 578,112 Z',
    },
    {
      id: 'Lower Traps',
      fallbackGroup: 'Trapez',
      d: 'M 552,150 L 616,154 L 607,174 C 600,192 595,216 587,240 C 577,218 567,196 560,174 Z',
    },
    {
      id: 'Posterior Deltoid',
      fallbackGroup: 'Omuz',
      d: [
        'M 545,141 L 530,147 L 526,178 L 545,162 C 549,156 551,149 545,141 Z',
        'M 644,139 L 622,150 C 622,157 629,165 636,171 L 664,187 L 660,152 Z',
      ].join(' '),
    },
    {
      id: 'Middle Deltoid',
      fallbackGroup: 'Omuz',
      d: [
        'M 530,147 C 522,151 518,162 518,162 C 516,170 516,178 518,184 L 526,178 Z',
        'M 644,139 C 660,141 672,148 677,160 C 680,171 680,183 676,192 L 664,187 L 660,152 Z',
      ].join(' '),
    },
    {
      id: 'Rotator Cuff',
      fallbackGroup: 'Sırt',
      d: [
        'M 546,162 L 566,196 L 540,198 L 537,184 C 538,175 542,168 546,162 Z',
        'M 624,152 C 633,165 642,178 644,196 L 606,198 L 617,162 Z',
      ].join(' '),
    },
    {
      id: 'Lats',
      fallbackGroup: 'Sırt',
      d: [
        'M 540,198 L 566,196 L 587,240 L 587,264 L 560,256 L 551,224 Z',
        'M 606,198 L 644,196 C 648,220 649,242 650,264 L 587,264 L 587,240 Z',
      ].join(' '),
    },
    {
      id: 'Spinal Erectors',
      fallbackGroup: 'Sırt',
      d: 'M 560,256 L 650,264 L 651,290 C 636,284 616,286 588,304 C 577,294 569,288 562,284 Z',
    },
    {
      id: 'Triceps Long',
      fallbackGroup: 'Triceps',
      d: [
        'M 526,182 L 538,196 C 539,212 535,230 524,244 L 516,244 L 520,196 Z',
        'M 644,182 L 664,188 L 676,244 L 666,242 C 655,232 646,214 643,196 Z',
      ].join(' '),
    },
    {
      id: 'Triceps Lateral',
      fallbackGroup: 'Triceps',
      d: [
        'M 518,184 L 526,182 L 516,244 C 508,246 504,242 503,238 C 501,222 504,202 511,190 Z',
        'M 664,188 L 678,196 C 686,208 691,224 689,240 L 676,244 Z',
      ].join(' '),
    },
    {
      id: 'Forearms',
      fallbackGroup: 'Ön Kol',
      d: GROUP_OUTLINES.back['Ön Kol'],
    },
    {
      id: 'Glutes',
      fallbackGroup: 'Bacak',
      d: GROUP_OUTLINES.back.Kalça,
    },
    {
      id: 'Hams',
      fallbackGroup: 'Bacak',
      d: GROUP_OUTLINES.back.Bacak,
    },
    {
      id: 'Calves',
      fallbackGroup: 'Bacak',
      d: GROUP_OUTLINES.back.Baldır,
    },
  ],
};

/**
 * Supabase `tumKaslariGetir()` sonucunu SVG kas geometrisiyle birleştirir.
 * Veritabanından gelen `kas_adi` ve `kas_grubu` değerleri önceliklidir.
 * @param {Array<{ kas_adi: string, kas_grubu: string }>} [dbMuscles=[]]
 * @returns {{ front: MuscleItem[], back: MuscleItem[] }}
 */
export function buildMusclesData(dbMuscles = []) {
  const dbGroupByMuscleId = new Map();

  if (Array.isArray(dbMuscles)) {
    dbMuscles.forEach((row) => {
      if (row?.kas_adi && row?.kas_grubu) {
        dbGroupByMuscleId.set(row.kas_adi, row.kas_grubu);
      }
    });
  }

  const mapView = (viewKey) =>
    MUSCLE_SHAPES[viewKey].map((shape) => {
      const dbGroup = dbGroupByMuscleId.get(shape.id) || shape.fallbackGroup;
      const displayGroup = DISPLAY_GROUP_OVERRIDES[shape.id] || dbGroup;

      return {
        id: shape.id,
        name: shape.id,
        dbGroup,
        group: displayGroup,
        view: viewKey,
        d: shape.d,
      };
    });

  return {
    front: mapView('front'),
    back: mapView('back'),
  };
}

// İlk render / çevrimdışı durum için varsayılan birleştirilmiş kas haritası
export const musclesData = buildMusclesData([]);
