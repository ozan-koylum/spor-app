// src/components/anatomy/musclesData.js

// Tüm ön/arka ve erkek/kadın PNG görsellerinin ortak en-boy oranıyla birebir eşleşen koordinat uzayı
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
 * Cinsiyet ('male' | 'female') ve görünüm yönüne ('front' | 'back') göre her Türkçe ana kas grubu için
 * TEK, pürüzsüz, iç çizgisiz dış anahat (outline) verisi.
 * PNG pikselleriyle birebir hizalanmıştır.
 */
export const GROUP_OUTLINES_BY_GENDER = {
  male: {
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
  },

  female: {
    front: {
      Boyun:
        'M 583,94 C 587,104 596,112 612,115 L 615,127 C 623,133 631,138 637,143 C 625,147 614,148 604,146 C 588,144 570,142 556,140 C 567,131 577,122 581,112 C 582,105 583,99 583,94 Z',
      Omuz: [
        'M 568,143 C 552,139 536,142 527,152 C 521,162 520,176 521,188 C 531,183 542,175 552,167 C 559,160 564,152 568,143 Z',
        'M 638,143 C 651,146 661,154 666,166 C 668,175 668,184 665,191 C 659,185 654,175 650,165 C 646,156 642,149 638,143 Z',
      ].join(' '),
      Göğüs: [
        'M 573,146 C 588,145 601,148 609,158 C 615,172 618,190 615,204 C 605,213 586,214 571,205 C 560,196 555,182 558,168 C 562,158 567,151 573,146 Z',
        'M 620,151 C 631,147 642,149 648,158 C 656,170 661,186 658,200 C 652,211 639,213 628,205 C 622,194 619,172 620,151 Z',
      ].join(' '),
      Biceps: [
        'M 544,182 C 550,189 548,203 540,218 C 531,232 520,242 509,243 C 504,235 505,220 511,205 C 519,191 532,183 544,182 Z',
        'M 658,195 C 667,196 675,205 680,218 C 685,230 687,240 683,247 C 674,247 665,239 659,226 C 654,214 654,202 658,195 Z',
      ].join(' '),
      'Ön Kol': [
        'M 500,234 C 509,237 516,244 516,254 C 509,272 496,294 480,313 L 467,306 C 472,282 482,254 494,238 C 496,236 498,235 500,234 Z',
        'M 687,241 C 698,250 710,268 719,286 C 724,296 727,304 727,310 L 714,313 C 701,297 685,279 673,256 C 676,248 681,243 687,241 Z',
      ].join(' '),
      Karın:
        'M 560,204 C 574,214 598,214 617,206 C 630,213 644,214 653,209 C 651,226 647,244 646,262 C 648,274 653,284 655,292 C 646,308 634,322 618,332 C 602,322 586,306 567,292 C 564,284 568,274 570,260 C 570,242 563,222 560,204 Z',
      Bacak: [
        'M 558,292 C 574,302 590,316 600,334 C 606,354 606,380 600,406 C 596,428 592,446 588,458 C 580,464 567,466 557,460 C 552,444 550,418 548,388 C 546,356 547,322 554,298 Z',
        'M 656,300 C 665,322 668,354 667,386 C 665,416 659,444 648,458 C 639,466 628,472 620,468 C 615,444 612,412 611,382 C 611,356 624,336 640,318 C 647,310 652,304 656,300 Z',
      ].join(' '),
      Baldır: [
        'M 548,487 C 558,490 570,498 575,514 C 575,534 569,556 564,578 C 561,590 558,598 554,600 C 548,586 544,562 541,540 C 539,522 539,504 548,487 Z',
        'M 617,488 C 628,494 640,494 650,488 C 652,508 650,532 645,556 C 642,572 639,584 635,592 C 629,592 625,582 622,566 C 617,544 613,522 614,504 C 615,496 616,491 617,488 Z',
      ].join(' '),
    },

    back: {
      Trapez:
        'M 584,100 C 594,101 605,102 615,104 C 616,114 618,123 623,129 C 628,134 634,138 640,142 C 626,147 615,157 608,175 C 601,192 596,214 589,236 C 580,214 570,192 563,172 C 558,158 554,148 548,141 C 560,133 572,125 579,116 C 582,110 583,105 584,100 Z',
      Omuz: [
        'M 548,142 C 538,145 530,152 528,164 C 527,171 527,178 529,184 C 537,179 546,172 552,163 C 555,157 555,149 548,142 Z',
        'M 640,142 C 653,144 662,152 666,164 C 668,174 668,184 664,191 C 653,187 639,180 629,171 C 623,165 619,158 621,152 C 627,146 634,143 640,142 Z',
      ].join(' '),
      Sırt:
        'M 552,164 C 562,186 575,212 589,236 C 600,210 608,186 618,164 C 620,160 622,156 625,155 C 633,167 639,180 640,198 C 642,218 642,240 641,258 C 643,270 646,280 648,290 C 633,283 614,286 588,302 C 577,293 569,287 562,284 C 564,268 566,256 564,242 C 558,224 548,206 544,186 C 544,177 548,170 552,164 Z',
      Triceps: [
        'M 530,184 C 538,180 546,185 547,198 C 547,214 542,231 532,244 C 524,248 516,246 512,238 C 512,222 516,202 524,190 C 526,187 528,185 530,184 Z',
        'M 640,184 C 651,186 662,192 670,200 C 677,212 681,227 680,242 C 676,249 667,248 658,242 C 648,232 642,214 639,198 C 639,192 639,188 640,184 Z',
      ].join(' '),
      'Ön Kol': [
        'M 508,244 C 517,244 527,246 530,254 C 526,270 516,292 504,312 L 490,310 C 492,288 498,262 503,248 C 505,245 506,244 508,244 Z',
        'M 679,243 C 689,250 697,264 702,282 C 706,296 708,308 709,316 L 693,316 C 682,300 671,280 662,262 C 664,252 671,246 679,243 Z',
      ].join(' '),
      Kalça: [
        'M 559,286 C 571,291 580,299 585,311 C 584,327 583,344 582,358 C 573,368 554,369 544,360 C 539,348 539,328 545,308 C 548,298 553,291 559,286 Z',
        'M 588,311 C 600,295 622,285 647,289 C 656,307 660,334 657,356 C 650,368 630,372 608,367 C 594,364 586,356 584,346 C 584,334 586,322 588,311 Z',
      ].join(' '),
      Bacak: [
        'M 544,362 C 558,370 576,370 592,364 C 596,386 593,414 588,440 C 585,456 581,466 574,472 C 562,472 553,466 549,452 C 544,428 541,396 542,374 C 542,368 543,364 544,362 Z',
        'M 597,366 C 615,373 638,372 656,362 C 660,382 658,412 652,438 C 648,454 643,464 636,472 C 624,472 613,466 607,454 C 602,432 599,404 597,378 C 597,372 597,368 597,366 Z',
      ].join(' '),
      Baldır: [
        'M 547,474 C 557,476 567,481 573,496 C 574,516 571,538 566,558 C 562,576 558,592 554,606 L 548,604 C 546,580 544,552 539,532 C 535,514 536,494 547,474 Z',
        'M 613,478 C 624,480 635,483 642,498 C 644,518 642,542 637,564 C 633,582 628,598 622,614 L 617,612 C 615,586 611,556 606,534 C 602,516 604,494 613,478 Z',
      ].join(' '),
    },
  },
};

// Geriye dönük uyumluluk için varsayılan (erkek) anahatlar
export const GROUP_OUTLINES = GROUP_OUTLINES_BY_GENDER.male;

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
 * Cinsiyete özel 23 Alt Kas Dokunma Bölgeleri (Supabase `kaslar` tablosuyla %100 eşleşir)
 * @type {{ male: { front: MuscleShape[], back: MuscleShape[] }, female: { front: MuscleShape[], back: MuscleShape[] } }}
 */
export const MUSCLE_SHAPES_BY_GENDER = {
  male: {
    front: [
      { id: 'Neck Flexors', fallbackGroup: 'Boyun', d: GROUP_OUTLINES_BY_GENDER.male.front.Boyun },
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
      { id: 'Biceps', fallbackGroup: 'Biceps', d: GROUP_OUTLINES_BY_GENDER.male.front.Biceps },
      { id: 'Forearms', fallbackGroup: 'Ön Kol', d: GROUP_OUTLINES_BY_GENDER.male.front['Ön Kol'] },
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
      { id: 'Calves', fallbackGroup: 'Bacak', d: GROUP_OUTLINES_BY_GENDER.male.front.Baldır },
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
      { id: 'Forearms', fallbackGroup: 'Ön Kol', d: GROUP_OUTLINES_BY_GENDER.male.back['Ön Kol'] },
      { id: 'Glutes', fallbackGroup: 'Bacak', d: GROUP_OUTLINES_BY_GENDER.male.back.Kalça },
      { id: 'Hams', fallbackGroup: 'Bacak', d: GROUP_OUTLINES_BY_GENDER.male.back.Bacak },
      { id: 'Calves', fallbackGroup: 'Bacak', d: GROUP_OUTLINES_BY_GENDER.male.back.Baldır },
    ],
  },

  female: {
    front: [
      { id: 'Neck Flexors', fallbackGroup: 'Boyun', d: GROUP_OUTLINES_BY_GENDER.female.front.Boyun },
      {
        id: 'Pectoralis Clavicular',
        fallbackGroup: 'Göğüs',
        d: [
          'M 573,146 C 588,145 601,148 609,158 L 615,178 L 558,176 C 561,164 567,152 573,146 Z',
          'M 620,151 C 631,147 642,149 648,158 L 656,178 L 620,178 Z',
        ].join(' '),
      },
      {
        id: 'Pectoralis Sternal',
        fallbackGroup: 'Göğüs',
        d: [
          'M 558,176 L 615,178 L 615,204 C 605,213 586,214 571,205 C 562,198 557,187 558,176 Z',
          'M 620,178 L 656,178 C 660,188 660,194 658,200 C 652,211 639,213 628,205 C 623,196 620,187 620,178 Z',
        ].join(' '),
      },
      {
        id: 'Anterior Deltoid',
        fallbackGroup: 'Omuz',
        d: [
          'M 568,143 L 546,143 L 534,178 L 552,167 C 559,160 564,152 568,143 Z',
          'M 638,143 L 654,149 L 661,182 L 650,165 C 646,156 642,149 638,143 Z',
        ].join(' '),
      },
      {
        id: 'Middle Deltoid',
        fallbackGroup: 'Omuz',
        d: [
          'M 546,143 C 535,144 527,152 527,152 C 521,162 520,176 521,188 L 534,178 Z',
          'M 654,149 C 661,155 666,166 666,166 C 668,175 668,184 665,191 L 661,182 Z',
        ].join(' '),
      },
      { id: 'Biceps', fallbackGroup: 'Biceps', d: GROUP_OUTLINES_BY_GENDER.female.front.Biceps },
      { id: 'Forearms', fallbackGroup: 'Ön Kol', d: GROUP_OUTLINES_BY_GENDER.female.front['Ön Kol'] },
      {
        id: 'Abs',
        fallbackGroup: 'Karın',
        d: 'M 596,210 L 638,210 L 636,296 L 618,332 L 598,314 L 594,288 Z',
      },
      {
        id: 'Obliques',
        fallbackGroup: 'Karın',
        d: [
          'M 560,204 L 596,210 L 594,288 L 598,314 L 567,292 C 564,284 568,274 570,260 C 570,242 563,222 560,204 Z',
          'M 638,210 L 653,209 C 651,226 647,244 646,262 C 648,274 653,284 655,292 L 636,306 Z',
        ].join(' '),
      },
      {
        id: 'Hip Flexors',
        fallbackGroup: 'Bacak',
        d: [
          'M 558,292 L 584,312 L 570,352 L 548,342 C 548,322 551,306 558,292 Z',
          'M 656,300 C 663,318 666,338 667,356 L 642,358 L 634,326 Z',
        ].join(' '),
      },
      {
        id: 'Adductors',
        fallbackGroup: 'Bacak',
        d: [
          'M 584,312 L 600,334 C 606,354 606,380 600,406 L 588,420 L 578,354 Z',
          'M 634,326 L 615,356 C 611,380 612,406 615,430 L 628,414 L 638,358 Z',
        ].join(' '),
      },
      {
        id: 'Quads',
        fallbackGroup: 'Bacak',
        d: [
          'M 548,342 L 578,354 L 588,420 L 588,458 C 580,464 567,466 557,460 C 552,444 550,418 548,388 Z',
          'M 667,356 C 667,386 663,424 648,458 C 639,466 628,472 620,468 L 615,430 L 636,358 Z',
        ].join(' '),
      },
      { id: 'Calves', fallbackGroup: 'Bacak', d: GROUP_OUTLINES_BY_GENDER.female.front.Baldır },
    ],

    back: [
      {
        id: 'Upper Traps',
        fallbackGroup: 'Trapez',
        d: 'M 584,100 C 594,101 605,102 615,104 C 616,114 618,123 623,129 L 640,142 L 616,156 L 555,152 L 548,141 C 560,133 572,125 579,116 Z',
      },
      {
        id: 'Lower Traps',
        fallbackGroup: 'Trapez',
        d: 'M 555,152 L 616,156 L 608,175 C 601,192 596,214 589,236 C 580,214 570,192 563,172 Z',
      },
      {
        id: 'Posterior Deltoid',
        fallbackGroup: 'Omuz',
        d: [
          'M 548,142 L 536,148 L 535,178 L 552,163 C 555,157 555,149 548,142 Z',
          'M 640,142 L 621,152 C 619,158 623,165 629,171 L 654,187 L 652,154 Z',
        ].join(' '),
      },
      {
        id: 'Middle Deltoid',
        fallbackGroup: 'Omuz',
        d: [
          'M 536,148 C 530,152 528,164 528,164 C 527,171 527,178 529,184 L 535,178 Z',
          'M 640,142 C 653,144 662,152 666,164 C 668,174 668,184 664,191 L 654,187 L 652,154 Z',
        ].join(' '),
      },
      {
        id: 'Rotator Cuff',
        fallbackGroup: 'Sırt',
        d: [
          'M 552,164 L 570,196 L 547,198 L 544,186 C 544,177 548,170 552,164 Z',
          'M 625,155 C 633,167 639,180 640,198 L 606,198 L 618,164 Z',
        ].join(' '),
      },
      {
        id: 'Lats',
        fallbackGroup: 'Sırt',
        d: [
          'M 547,198 L 570,196 L 589,236 L 589,262 L 564,254 L 558,224 Z',
          'M 606,198 L 640,198 C 642,218 642,240 641,258 L 589,262 L 589,236 Z',
        ].join(' '),
      },
      {
        id: 'Spinal Erectors',
        fallbackGroup: 'Sırt',
        d: 'M 564,254 L 641,258 C 643,270 646,280 648,290 C 633,283 614,286 588,302 C 577,293 569,287 562,284 Z',
      },
      {
        id: 'Triceps Long',
        fallbackGroup: 'Triceps',
        d: [
          'M 536,182 L 547,198 C 547,214 542,231 532,244 L 524,244 L 529,196 Z',
          'M 640,184 L 658,190 L 668,244 L 658,242 C 648,232 642,214 639,198 Z',
        ].join(' '),
      },
      {
        id: 'Triceps Lateral',
        fallbackGroup: 'Triceps',
        d: [
          'M 530,184 L 536,182 L 524,244 C 517,246 514,242 512,238 C 512,222 516,202 524,190 Z',
          'M 658,190 L 670,200 C 677,212 681,227 680,242 L 668,244 Z',
        ].join(' '),
      },
      { id: 'Forearms', fallbackGroup: 'Ön Kol', d: GROUP_OUTLINES_BY_GENDER.female.back['Ön Kol'] },
      { id: 'Glutes', fallbackGroup: 'Bacak', d: GROUP_OUTLINES_BY_GENDER.female.back.Kalça },
      { id: 'Hams', fallbackGroup: 'Bacak', d: GROUP_OUTLINES_BY_GENDER.female.back.Bacak },
      { id: 'Calves', fallbackGroup: 'Bacak', d: GROUP_OUTLINES_BY_GENDER.female.back.Baldır },
    ],
  },
};

// Geriye dönük uyumluluk için varsayılan (erkek) kas dokunma bölgeleri
export const MUSCLE_SHAPES = MUSCLE_SHAPES_BY_GENDER.male;

/**
 * Seçilen cinsiyet, görünüm ve kas grubu için tekil dış anahat path'ini döner.
 * @param {'male' | 'female'} gender
 * @param {'front' | 'back'} view
 * @param {string | null | undefined} group
 * @returns {string | null}
 */
export function getGroupOutline(gender, view, group) {
  if (!group) return null;
  const genderKey = gender === 'female' ? 'female' : 'male';
  const viewKey = view === 'back' ? 'back' : 'front';
  return GROUP_OUTLINES_BY_GENDER[genderKey]?.[viewKey]?.[group] || null;
}

/**
 * Supabase `tumKaslariGetir()` sonucunu seçili cinsiyete uygun SVG kas geometrisiyle birleştirir.
 * Veritabanından gelen `kas_adi` ve `kas_grubu` değerleri önceliklidir.
 * @param {Array<{ kas_adi: string, kas_grubu: string }>} [dbMuscles=[]]
 * @param {'male' | 'female'} [gender='male']
 * @returns {{ front: MuscleItem[], back: MuscleItem[] }}
 */
export function buildMusclesData(dbMuscles = [], gender = 'male') {
  const genderKey = gender === 'female' ? 'female' : 'male';
  const shapesForGender = MUSCLE_SHAPES_BY_GENDER[genderKey] || MUSCLE_SHAPES_BY_GENDER.male;
  const dbGroupByMuscleId = new Map();

  if (Array.isArray(dbMuscles)) {
    dbMuscles.forEach((row) => {
      if (row?.kas_adi && row?.kas_grubu) {
        dbGroupByMuscleId.set(row.kas_adi, row.kas_grubu);
      }
    });
  }

  const mapView = (viewKey) =>
    shapesForGender[viewKey].map((shape) => {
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
export const musclesData = buildMusclesData([], 'male');
