// src/components/anatomy/musclesData.js

// onYuz2.png görselinin orijinal en-boy oranıyla birebir eşleşen koordinat uzayı
export const IMAGE_WIDTH = 1200;
export const IMAGE_HEIGHT = 669;
export const VIEWBOX_SIZE = '0 0 1200 669';

// Arka görünüm (arka yüz PNG görseli eklenene kadar kullanılan tam vücut SVG taban silüeti)
export const bodySilhouettePath =
  'M605,400c-4.8,12.9-3.6,25.6-7.1,38.3c-3.1,11.6-5.6,23.9-9.2,35.3c-2.6,8.2-7,15.9-8.4,24.4c-2,12.4,.2,25.3-1.4,37.8c-.6,5-3.6,7.1-4.9,11.2c-.9,3.1-.1,8.7,0,12c-2.3,2.3-3.1,12.2-3.6,15.6c-3.6,21.5-2.2,33.6,5.6,54.1c3.2,8.6,7.4,13.6,7,23.3c-4.6,4.6-12,3.4-17.9,3.2c-5.7-.1-14.7-1.5-18.6-6.3c-7-8.6-1.1-53.7-1.4-66.8c-.2-6.5-1.7-13.5-2.1-20.1c-.3-.3-.7-.7-1-1c-.8-9.3-2.6-18-4-27c-.1-.7-1.7-2.4-2-3c-.8-2-.3-7.4-.3-9.7c.2-6.3,3.7-13.2,5.3-19.3c.9-3.6,1.5-10.5,4-13c0-4.3,0-8.7,0-13c.3-.3,.7-.7,1-1c.9-6.6,5.8-29.2,1-34c.1-5.3,.7-11.3,.1-16.6c-.5-4.5-2.2-8.4-2.3-13.1c-.5-13.9-.8-28.8,.1-42.7c.3-4.9,1.9-9.6,2.2-14.4c.6-11,.2-21.2,1.9-32.2c.3-.3,.7-.7,1-1c1.6-12.5,5.7-23.1,8.1-35.2c5.1-25.5-2.5-46.4-14.1-68.8c-1.3,.3-2.6,.7-4,1c-3.9,9.3-9.9,16.9-14.4,25.8c-6.3,12.8-10.3,26.2-17.9,38.2c-5,7.8-21.5,28.6-23.2,36c-.6,3-.6,11.9,1.5,14c1,13,1,13-1,16c-1.6-.7-3.3-1.3-5-2c-.2-.7-.2-.7-1-4c-1.3-.3-2.6-.7-4-1c-6.3,5.5-6.3,11.2-6,19c.3,.3,.7,.7,1,1c.4,8.3,1.7,12.7-4,19c-14-3.5-11.3-34.6-9.5-45.7c1.2-7,3.9-13.1,4.5-20.3c.3-.3,.7-.7,1-1c1.3-22.4,6.7-46.7,17-66.7c4.3-8.3,10.4-14.4,13.9-23.4c2.8-7.1,9.6-32.4,14.1-36.9c.3-4.3,.7-8.7,1-13c.3-.3,.7-.7,1-1c1.8-30.4,21.8-33.8,45.9-43.4c6.4-2.5,11.4-6.7,18.1-8.6c5.5-10.8,9.3-21.6,4.3-33.5c-1.3-3.2-3.7-4.6-4.6-8.3c-2.6-10.1-.1-24.5,4.4-33.8c3.8-8.1,11.1-13,19.6-15.1C629.6,21,638.1,57.4,632,82c-2.6,10.7-.2,19.2-9,28c0,5,0,10,0,15c4.8,1.9,6.8,4.5,11,7c1.4,.9,3.7,1.1,5,2c1.8,1.2,2.5,2.9,4.8,4c7.9,3.8,15.5,3.2,23.2,9c0,.7,0,1.3,0,2c16.8,6.5,8.5,26.1,11,38.4c1.6,7.6,7.7,19.3,11,26.6c3.2,7,2.5,15.2,6.7,22.6c3.8,6.8,10.5,11.7,14.3,18.9c6,11.6,9.5,24.9,15.6,36.7c5.4,10.2,12.9,17.9,19,27.4c4.8,7.5,8.7,21.7,14.4,27.4c.3,8.6,1.9,16.8-4,24c-5.9,.4-8.6-1.4-13.9-3.3c-3.3-1.3-6.5-2.4-8.2-5.7c-2.1-4.1-1.5-10-3.1-14.6c-3.2-9.1-10.4-21.1-15.7-29.2c-3.8-5.6-9.6-12.2-14.1-17.2c-3.2-3.5-8.1-5.5-11.5-9.6c-5-5.8-11.4-13.8-15.1-20.5c-2.7-5.1-4.1-10.7-7.1-15.7c-4.1-6.7-9.8-11.8-9.3-20.2c-1-.3-2-.7-3-1c-7.1,18.8,1.4,40.7,1,60c.3,.3,.7,.7,1,1c.3,4,.7,8,1,12c.3,.3,.7,.7,1,1c.3,4.3,.7,8.7,1,13c.3,.3,.7,.7,1,1c2,22.1,6.9,43.8,8,66c.3,.3,.7,.7,1,1c0,5,0,10,0,15c-.3,.3-.7,.7-1,1c-.6,14.5-4.9,26.8-8,40.7c-1.7,8.1-2.1,16.3-4,24.3c-3.8,15.9-.1,35.9-.7,52.3c-.4,9.2-4.3,17.8-5.4,27c-.7,5.8,.3,15.5-3.9,19.7c-.2,20.3-2.4,32.3,13,47c4.9,4.7,22,13.8,23,20c3.4,20.3-31.8,4.8-38.3-1.3c-5.8-5.5-16.6-1.9-24.7-10.7c-.2-14.8,3.4-28.9,3-44c-.3-.3-.7-.7-1-1c-.3-3.3-.7-6.7-1-10c-1-1-8.6-40.8-9-45c-.3-.3-.7-.7-1-1c0-13,0-13,1-14c.9-8.7,4.7-16.5,5.6-24.9c.7-5.9-.9-10.7-1.4-16.3c-.7-8.5,.3-16.5-1.2-25.1c-1.2-6.8-4.2-12.3-6-18.7c-2.2-7.9,1.5-16.2-3-24Z';

export const headPath =
  'M606,109c-4.8,1.6-9.2-.1-14-1c-3.5-6.4-9-13.6-9-21c-15.7-4.5-11.5-20.4-9.1-32.7c7.1-36.6,59.8-37.7,59.3,11.2c0,5.8,.2,10.9-1.2,16.5c-3,12.3-.7,20.1-11,30c-5.1,.1-10.1,.6-15-1c0-.7,0-1.3,0-2Z';

// Görsel arayüzde Bacak ve Baldır bölgelerini birbirinden ayıran eşleme
// (Arka planda Supabase 'kaslar' tablosundaki kas_adi='Calves' ve kas_grubu='Bacak' bilgisi korunur)
export const DISPLAY_GROUP_OVERRIDES = {
  Calves: 'Baldır',
};

/**
 * Her Türkçe ana kas grubu için TEK, pürüzsüz, iç çizgisiz dış anahat (outline) verisi.
 * onYuz2.png pikselleriyle birebir hizalanmıştır — bir kas grubu seçildiğinde iç içe geçen
 * çoklu çizgiler yerine yalnızca o kas grubunu çevreleyen tek ve temiz bir kontur çizilir.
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
      'M 580,104 L 624,104 L 654,140 C 642,158 630,178 602,224 C 574,178 562,158 550,140 Z',
    Omuz: [
      'M 552,142 C 534,142 518,150 512,166 C 510,174 511,182 514,187 C 526,186 538,184 548,180 C 553,168 556,154 552,142 Z',
      'M 652,142 C 670,142 686,150 692,166 C 694,174 693,182 690,187 C 678,186 666,184 656,180 C 651,168 648,154 652,142 Z',
    ].join(' '),
    Sırt:
      'M 556,156 C 566,174 584,202 602,226 C 620,202 638,174 648,156 C 658,172 662,190 660,214 C 657,244 649,276 644,314 C 624,318 580,318 560,314 C 555,276 547,244 544,214 C 542,190 546,172 556,156 Z',
    Triceps: [
      'M 512,188 C 524,188 534,190 540,196 C 536,214 530,232 524,244 C 512,244 502,240 498,234 C 500,216 506,200 512,188 Z',
      'M 692,188 C 680,188 670,190 664,196 C 668,214 674,232 680,244 C 692,244 702,240 706,234 C 704,216 698,200 692,188 Z',
    ].join(' '),
    'Ön Kol': [
      'M 496,238 C 508,242 518,246 522,252 C 514,274 500,296 485,316 L 470,304 C 474,280 484,256 496,238 Z',
      'M 708,238 C 718,256 728,282 738,308 L 719,316 C 704,296 690,274 682,252 C 686,246 696,242 708,238 Z',
    ].join(' '),
    Bacak: [
      'M 552,316 C 570,318 588,320 600,322 L 600,388 C 597,418 594,446 590,468 L 548,464 C 544,432 544,394 546,360 C 547,342 549,328 552,316 Z',
      'M 652,316 C 634,318 616,320 604,322 L 604,388 C 607,418 610,446 614,468 L 656,464 C 660,432 660,394 658,360 C 657,342 655,328 652,316 Z',
    ].join(' '),
    Baldır: [
      'M 546,488 C 558,488 570,490 580,496 C 582,526 578,558 571,586 C 562,588 552,586 545,580 C 538,550 536,518 546,488 Z',
      'M 618,496 C 628,490 642,488 654,488 C 660,518 656,550 647,580 C 640,586 632,588 625,586 C 616,558 613,526 618,496 Z',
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
 * @property {string} id - Supabase `kaslar.kas_adi` (ör. 'Pectoralis Clavicular', 'Calves')
 * @property {string} name - Alt kasın veritabanındaki adı
 * @property {string} dbGroup - Supabase `kaslar.kas_grubu` değeri (ör. 'Göğüs', 'Bacak')
 * @property {string} group - Ekranda kullanıcıya gösterilen Türkçe ana kas grubu (Calves için 'Baldır')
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
      d: 'M 580,104 L 624,104 L 654,140 L 602,146 L 550,140 Z',
    },
    {
      id: 'Lower Traps',
      fallbackGroup: 'Trapez',
      d: 'M 556,142 L 602,146 L 648,142 L 628,186 L 602,224 L 576,186 Z',
    },
    {
      id: 'Posterior Deltoid',
      fallbackGroup: 'Omuz',
      d: [
        'M 552,142 L 534,146 L 526,186 L 546,184 L 556,158 Z',
        'M 652,142 L 670,146 L 678,186 L 658,184 L 648,158 Z',
      ].join(' '),
    },
    {
      id: 'Middle Deltoid',
      fallbackGroup: 'Omuz',
      d: [
        'M 534,146 C 520,152 512,164 512,180 L 526,186 Z',
        'M 670,146 C 684,152 692,164 692,180 L 678,186 Z',
      ].join(' '),
    },
    {
      id: 'Rotator Cuff',
      fallbackGroup: 'Sırt',
      d: [
        'M 556,156 L 574,186 L 546,198 L 544,182 Z',
        'M 648,156 L 630,186 L 658,198 L 660,182 Z',
      ].join(' '),
    },
    {
      id: 'Lats',
      fallbackGroup: 'Sırt',
      d: [
        'M 544,198 L 576,190 L 600,226 L 600,276 L 558,268 C 552,246 544,222 544,198 Z',
        'M 660,198 C 660,222 652,246 646,268 L 604,276 L 604,226 L 628,190 Z',
      ].join(' '),
    },
    {
      id: 'Spinal Erectors',
      fallbackGroup: 'Sırt',
      d: [
        'M 560,270 L 600,262 L 600,316 L 560,314 Z',
        'M 604,262 L 644,270 L 644,314 L 604,316 Z',
      ].join(' '),
    },
    {
      id: 'Triceps Long',
      fallbackGroup: 'Triceps',
      d: [
        'M 526,190 L 540,196 L 524,244 L 512,242 Z',
        'M 678,190 L 664,196 L 680,244 L 692,242 Z',
      ].join(' '),
    },
    {
      id: 'Triceps Lateral',
      fallbackGroup: 'Triceps',
      d: [
        'M 512,188 L 526,190 L 512,242 L 498,234 C 500,216 506,200 512,188 Z',
        'M 692,188 C 698,200 704,216 706,234 L 692,242 L 678,190 Z',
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
      d: [
        'M 552,316 L 600,322 L 600,384 C 578,390 554,382 546,364 C 546,346 548,330 552,316 Z',
        'M 604,322 L 652,316 C 656,330 658,346 658,364 C 650,382 626,390 604,384 Z',
      ].join(' '),
    },
    {
      id: 'Hams',
      fallbackGroup: 'Bacak',
      d: [
        'M 546,372 L 600,386 L 590,468 L 548,464 C 544,434 544,402 546,372 Z',
        'M 604,386 L 658,372 C 660,402 660,434 656,464 L 614,468 Z',
      ].join(' '),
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
