import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

// 1. Load .env variables into process.env without external packages
const envPath = path.join(PROJECT_ROOT, '.env');
if (fs.existsSync(envPath)) {
  const rawEnv = fs.readFileSync(envPath, 'utf8');
  for (const line of rawEnv.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed
      .slice(eqIndex + 1)
      .trim()
      .replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

// 2. Register lightweight in-memory shims for React Native modules so
// `src/services/contracts.js` and `src/services/fonksiyonlar.js` execute natively in Node.
const VIRTUAL_MODULES = new Map([
  [
    'react-native-url-polyfill/auto',
    'export default {};',
  ],
  [
    '@react-native-async-storage/async-storage',
    `
      const store = new Map();
      export default {
        getItem: async (k) => (store.has(k) ? store.get(k) : null),
        setItem: async (k, v) => { store.set(k, String(v)); },
        removeItem: async (k) => { store.delete(k); },
      };
    `,
  ],
  [
    'react-native',
    `
      export const Platform = { OS: 'web' };
      export const AppState = {
        currentState: 'active',
        addEventListener: () => ({ remove: () => {} }),
      };
    `,
  ],
]);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (VIRTUAL_MODULES.has(specifier)) {
      return {
        shortCircuit: true,
        url: `virtual-rn:${encodeURIComponent(specifier)}`,
      };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith('virtual-rn:')) {
      const specifier = decodeURIComponent(url.slice('virtual-rn:'.length));
      return {
        shortCircuit: true,
        format: 'module',
        source: VIRTUAL_MODULES.get(specifier) || 'export default {};',
      };
    }
    return nextLoad(url, context);
  },
});

// 3. Dynamically import production service modules after hooks & env are active
const contracts = await import('../src/services/contracts.js');
const fonksiyonlar = await import('../src/services/fonksiyonlar.js');
const { supabase } = await import('../src/services/supabase.js');

const FORBIDDEN_VIDEO_PATTERNS = [
  /test-videos\.co\.uk/i,
  /commondatastorage\.googleapis\.com/i,
  /Big_Buck_Bunny/i,
  /Jellyfish/i,
  /Sintel/i,
  /yakında/i,
];

const VALID_LEVELS = new Set(['Başlangıç', 'Orta', 'İleri']);

const ALL_MUSCLE_GROUP_PAYLOADS = [
  { label: 'Boyun', payload: { muscleId: 'Neck Flexors', muscleName: 'Neck Flexors', muscleGroup: 'Boyun', dbGroup: 'Boyun' } },
  { label: 'Göğüs', payload: { muscleId: 'Pectoralis Clavicular', muscleName: 'Pectoralis Clavicular', muscleGroup: 'Göğüs', dbGroup: 'Göğüs' } },
  { label: 'Karın', payload: { muscleId: 'Abs', muscleName: 'Abs', muscleGroup: 'Karın', dbGroup: 'Karın' } },
  { label: 'Omuz', payload: { muscleId: 'Anterior Deltoid', muscleName: 'Anterior Deltoid', muscleGroup: 'Omuz', dbGroup: 'Omuz' } },
  { label: 'Biceps', payload: { muscleId: 'Biceps', muscleName: 'Biceps', muscleGroup: 'Biceps', dbGroup: 'Biceps' } },
  { label: 'Triceps', payload: { muscleId: 'Triceps Lateral', muscleName: 'Triceps Lateral', muscleGroup: 'Triceps', dbGroup: 'Triceps' } },
  { label: 'Ön Kol', payload: { muscleId: 'Forearms', muscleName: 'Forearms', muscleGroup: 'Ön Kol', dbGroup: 'Ön Kol' } },
  { label: 'Bacak', payload: { muscleId: 'Quads', muscleName: 'Quads', muscleGroup: 'Bacak', dbGroup: 'Bacak' } },
  { label: 'Kalça', payload: { muscleId: 'Glutes', muscleName: 'Glutes', muscleGroup: 'Kalça', dbGroup: 'Bacak' } },
  { label: 'Baldır', payload: { muscleId: 'Calves', muscleName: 'Calves', muscleGroup: 'Baldır', dbGroup: 'Bacak' } },
  { label: 'Trapez', payload: { muscleId: 'Upper Traps', muscleName: 'Upper Traps', muscleGroup: 'Trapez', dbGroup: 'Trapez' } },
  { label: 'Sırt', payload: { muscleId: 'Lats', muscleName: 'Lats', muscleGroup: 'Sırt', dbGroup: 'Sırt' } },
];

/**
 * Helper to validate every item in a `ReelsHareketKaydi[]` list against `contracts.js`.
 * @param {Array<any>} list
 * @param {string} expectedGroup
 */
function assertValidReelsList(list, expectedGroup) {
  assert.ok(Array.isArray(list), `${expectedGroup}: sonuç dizi olmalı`);
  assert.ok(list.length > 0, `${expectedGroup}: sonuç boş olmamalı`);

  const seenExercises = new Set();

  for (let i = 0; i < list.length; i++) {
    const item = list[i];

    assert.equal(typeof item.hareket_adi, 'string');
    assert.ok(item.hareket_adi.trim().length > 0, 'hareket_adi boş olmamalı');
    assert.ok(
      !seenExercises.has(item.hareket_adi),
      `${expectedGroup}: '${item.hareket_adi}' tekilleştirilmiş olmalı (mükerrer kayıt bulundu)`
    );
    seenExercises.add(item.hareket_adi);

    assert.equal(typeof item.video_url, 'string');
    assert.match(item.video_url, /^https:\/\/.+\.mp4(?:[?#].*)?$/i);
    for (const pattern of FORBIDDEN_VIDEO_PATTERNS) {
      assert.doesNotMatch(
        item.video_url,
        pattern,
        `${item.hareket_adi} yasaklı test videosu içeriyor: ${item.video_url}`
      );
    }

    assert.ok(
      VALID_LEVELS.has(item.seviye),
      `${item.hareket_adi}: geçersiz seviye '${item.seviye}'`
    );

    assert.equal(typeof item.etki_seviyesi, 'number');
    assert.ok(
      Number.isInteger(item.etki_seviyesi) &&
        item.etki_seviyesi >= 1 &&
        item.etki_seviyesi <= 100,
      `${item.hareket_adi}: etki_seviyesi 1..100 tam sayı olmalı (${item.etki_seviyesi})`
    );

    assert.equal(
      item.birincil_mi,
      item.etki_seviyesi >= 51,
      `${item.hareket_adi}: birincil_mi (${item.birincil_mi}) etki_seviyesi >= 51 ile uyuşmalı`
    );

    assert.equal(item.kas_grubu, expectedGroup);
    assert.ok(Array.isArray(item.etkilenen_kaslar) && item.etkilenen_kaslar.length > 0);
    assert.equal(item.birincil_alt_kas, item.etkilenen_kaslar[0].kas_adi);

    const maxSubImpact = Math.max(
      ...item.etkilenen_kaslar.map((k) => k.etki_seviyesi)
    );
    assert.equal(
      item.etki_seviyesi,
      maxSubImpact,
      `${item.hareket_adi}: etki_seviyesi alt kasların maksimumuna eşit olmalı`
    );

    // Alt kaslar kendi içinde etki_seviyesi DESC sıralı olmalı
    for (let j = 1; j < item.etkilenen_kaslar.length; j++) {
      const prevSub = item.etkilenen_kaslar[j - 1];
      const currSub = item.etkilenen_kaslar[j];
      assert.ok(
        prevSub.etki_seviyesi >= currSub.etki_seviyesi,
        `${item.hareket_adi}: etkilenen_kaslar DESC sıralı değil`
      );
    }

    // Ana liste etki_seviyesi DESC, eşitlikte hareket_adi ASC ('tr-TR') sıralı olmalı
    if (i > 0) {
      const prev = list[i - 1];
      assert.ok(
        prev.etki_seviyesi >= item.etki_seviyesi,
        `${expectedGroup}: sıralama hatası (${prev.hareket_adi}: ${prev.etki_seviyesi} < ${item.hareket_adi}: ${item.etki_seviyesi})`
      );
      if (prev.etki_seviyesi === item.etki_seviyesi) {
        assert.ok(
          prev.hareket_adi.localeCompare(item.hareket_adi, 'tr-TR') <= 0,
          `${expectedGroup}: eşit etki seviyesinde alfabetik ('tr-TR') sıralama hatası (${prev.hareket_adi} vs ${item.hareket_adi})`
        );
      }
    }
  }
}

test('Kontrat Modülü: src/services/contracts.js beklenen tüm servis fonksiyonlarını dışa aktarır', () => {
  const expectedExports = [
    'kasReelsHareketleriniGetir',
    'tumKaslariGetir',
    'storageVideoUrlGetir',
    'sonServisHatasiGetir',
    'servisHatasiniTemizle',
    'kasGruplariniGetir',
    'hareketDetayGetir',
    'turkceHataMesaji',
  ];

  for (const fnName of expectedExports) {
    assert.equal(
      typeof contracts[fnName],
      'function',
      `contracts.${fnName} bir fonksiyon olarak dışa aktarılmalı`
    );
  }
});

test('storageVideoUrlGetir: tam HTTPS URL, bağıl Storage dosya yolu ve geçersiz girdileri doğru çözümler', () => {
  const { storageVideoUrlGetir } = contracts;

  assert.equal(storageVideoUrlGetir(''), '');
  assert.equal(storageVideoUrlGetir('   '), '');
  assert.equal(storageVideoUrlGetir(/** @type {any} */ (null)), '');
  assert.equal(storageVideoUrlGetir(/** @type {any} */ (undefined)), '');

  const directHttps =
    'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/barbell-back-squat.mp4';
  assert.equal(storageVideoUrlGetir(directHttps), directHttps);

  const fromFilename = storageVideoUrlGetir('ornek-hareket.mp4');
  const fromPrefixed = storageVideoUrlGetir('/videos/ornek-hareket.mp4');
  assert.match(fromFilename, /^https:\/\/.+\/storage\/v1\/object\/public\/videos\/ornek-hareket\.mp4$/);
  assert.equal(fromFilename, fromPrefixed);
});

test('kasReelsHareketleriniGetir: geçersiz, boş ve tanımsız parametrelerde hata fırlatmadan [] döner', async () => {
  const { kasReelsHareketleriniGetir, sonServisHatasiGetir } = contracts;

  const edgeInputs = [
    null,
    undefined,
    '',
    '   ',
    {},
    [],
    { muscleId: '', muscleGroup: '   ' },
    'VarOlmayanKasGrubu_QA_Test',
  ];

  for (const input of edgeInputs) {
    const result = await kasReelsHareketleriniGetir(/** @type {any} */ (input));
    assert.deepEqual(result, []);
    assert.equal(sonServisHatasiGetir(), null);
  }
});

test('kasReelsHareketleriniGetir: 11 kas grubunun tamamında etki_seviyesi DESC sıralı ve şemaya tam uyumlu veri döner', async () => {
  const { kasReelsHareketleriniGetir, sonServisHatasiGetir } = contracts;

  for (const { label, payload } of ALL_MUSCLE_GROUP_PAYLOADS) {
    const resultByObject = await kasReelsHareketleriniGetir(payload);
    assert.equal(sonServisHatasiGetir(), null, `${label} sorgusunda servis hatası oluşmamalı`);
    assertValidReelsList(resultByObject, label);

    const resultByString = await kasReelsHareketleriniGetir(label);
    assert.deepEqual(
      resultByString,
      resultByObject,
      `${label}: string ve SecilenKasBilgisi nesne çağrıları birebir aynı sonucu döndürmeli`
    );
  }
});

test('kasReelsHareketleriniGetir: Triceps grubunda ortak hareketleri (EZ Bar Skull Crusher) MAX(etki_seviyesi)=98 ile tekilleştirir', async () => {
  const { kasReelsHareketleriniGetir } = contracts;

  const tricepsList = await kasReelsHareketleriniGetir({
    muscleId: 'Triceps Long',
    muscleName: 'Triceps Long',
    muscleGroup: 'Triceps',
    dbGroup: 'Triceps',
  });

  const skullCrusherMatches = tricepsList.filter(
    (item) => item.hareket_adi === 'EZ Bar Skull Crusher'
  );
  assert.equal(
    skullCrusherMatches.length,
    1,
    'EZ Bar Skull Crusher Triceps listesinde yalnızca 1 kez yer almalı'
  );

  const skullCrusher = skullCrusherMatches[0];
  assert.equal(skullCrusher.etki_seviyesi, 98);
  assert.equal(skullCrusher.birincil_mi, true);
  assert.equal(skullCrusher.birincil_alt_kas, 'Triceps Lateral');
  assert.deepEqual(skullCrusher.etkilenen_kaslar, [
    { kas_adi: 'Triceps Lateral', etki_seviyesi: 98 },
    { kas_adi: 'Triceps Long', etki_seviyesi: 96 },
  ]);
});

test('kasReelsHareketleriniGetir: Kalça (Glutes), Baldır (Calves) ve Bacak gruplarını sızıntısız olarak birbirinden ayırır', async () => {
  const { kasReelsHareketleriniGetir } = contracts;

  const baldirList = await kasReelsHareketleriniGetir({
    muscleId: 'Calves',
    muscleName: 'Calves',
    muscleGroup: 'Baldır',
    dbGroup: 'Bacak',
  });

  const kalcaList = await kasReelsHareketleriniGetir({
    muscleId: 'Glutes',
    muscleName: 'Glutes',
    muscleGroup: 'Kalça',
    dbGroup: 'Bacak',
  });

  const bacakList = await kasReelsHareketleriniGetir({
    muscleId: 'Quads',
    muscleName: 'Quads',
    muscleGroup: 'Bacak',
    dbGroup: 'Bacak',
  });

  assert.equal(baldirList.length, 4, 'Baldır grubunda 4 Calves egzersizi olmalı');
  for (const item of baldirList) {
    assert.equal(item.kas_grubu, 'Baldır');
    assert.ok(
      item.etkilenen_kaslar.every((k) => k.kas_adi === 'Calves'),
      `Baldır listesine Calves dışı alt kas sızdı: ${JSON.stringify(item.etkilenen_kaslar)}`
    );
  }

  assert.equal(kalcaList.length, 3, 'Kalça grubunda 3 Glutes egzersizi olmalı');
  for (const item of kalcaList) {
    assert.equal(item.kas_grubu, 'Kalça');
    assert.ok(
      item.etkilenen_kaslar.every((k) => k.kas_adi === 'Glutes'),
      `Kalça listesine Glutes dışı alt kas sızdı: ${JSON.stringify(item.etkilenen_kaslar)}`
    );
  }

  assert.ok(bacakList.length >= 13, 'Bacak grubunda en az 13 egzersiz olmalı');
  for (const item of bacakList) {
    assert.equal(item.kas_grubu, 'Bacak');
    assert.ok(
      item.etkilenen_kaslar.every((k) => k.kas_adi !== 'Calves' && k.kas_adi !== 'Glutes'),
      `Bacak listesine Calves veya Glutes egzersizi sızdı: ${item.hareket_adi}`
    );
  }

  const baldirNames = new Set(baldirList.map((i) => i.hareket_adi));
  const kalcaNames = new Set(kalcaList.map((i) => i.hareket_adi));
  for (const item of bacakList) {
    assert.ok(
      !baldirNames.has(item.hareket_adi),
      `Bacak ve Baldır arasında ortak/sızan hareket bulunmamalı: ${item.hareket_adi}`
    );
    assert.ok(
      !kalcaNames.has(item.hareket_adi),
      `Bacak ve Kalça arasında ortak/sızan hareket bulunmamalı: ${item.hareket_adi}`
    );
  }
});

test('Geriye Dönük Uyumluluk: Reels hem birincil (>=51) hem ikincil (<51) hareketleri içerirken grubaGoreHareketleriGetir yalnızca >=51 döndürür', async () => {
  const { kasReelsHareketleriniGetir } = contracts;
  const { grubaGoreHareketleriGetir } = fonksiyonlar;

  const groupsWithSecondary = ['Göğüs', 'Karın', 'Omuz', 'Bacak', 'Trapez', 'Sırt'];

  for (const group of groupsWithSecondary) {
    const reelsItems = await kasReelsHareketleriniGetir(group);
    const hasPrimary = reelsItems.some((i) => i.birincil_mi === true && i.etki_seviyesi >= 51);
    const hasSecondary = reelsItems.some((i) => i.birincil_mi === false && i.etki_seviyesi < 51);

    assert.ok(hasPrimary, `${group} Reels listesinde birincil (>=51) hareket bulunmalı`);
    assert.ok(hasSecondary, `${group} Reels listesinde ikincil (<51) hareket bulunmalı`);
  }

  // TakvimScreen.js geriye dönük uyumluluk testi
  const takvimGogus = await grubaGoreHareketleriGetir('Göğüs');
  assert.ok(Array.isArray(takvimGogus) && takvimGogus.length > 0);

  const flatTakvimImpacts = takvimGogus.flatMap((kas) => kas.hareket_kas_etkisi || []);
  assert.ok(flatTakvimImpacts.length > 0);
  for (const row of flatTakvimImpacts) {
    assert.ok(
      row.etki_seviyesi >= 51,
      `grubaGoreHareketleriGetir <51 hareket döndürmemeli (${row.hareket_adi}: ${row.etki_seviyesi})`
    );
    assert.equal(typeof row.hareketler?.video_url, 'string');
    assert.ok(VALID_LEVELS.has(row.hareketler?.seviye));
  }
});

test('RLS & Misafir Modu Güvenliği: anon istemci katalog tablolarını okuyabilir ancak yazma/silme yapamaz', async () => {
  const { error: insertError } = await supabase.from('hareketler').insert({
    hareket_adi: '__QA_UNAUTHORIZED_WRITE_TEST__',
    video_url: 'https://example.com/test.mp4',
    seviye: 'Orta',
  });

  assert.ok(
    insertError,
    'anon rolünün public.hareketler tablosuna INSERT yapması RLS tarafından engellenmeli'
  );
});

test('Seed & Canlı DB Video Bütünlüğü: 87 hareketin tamamı eski test videolarından arındırılmış ve erişilebilir H.264 MP4 olmalıdır', async () => {
  const seedSql = fs.readFileSync(
    path.join(PROJECT_ROOT, 'supabase', 'seed.sql'),
    'utf8'
  );

  // Yorum satırları hariç SQL gövdesinde hiçbir eski test videosu kalmamalı
  const sqlWithoutComments = seedSql
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  for (const pattern of FORBIDDEN_VIDEO_PATTERNS) {
    assert.doesNotMatch(
      sqlWithoutComments,
      pattern,
      `supabase/seed.sql içerisinde yasaklı video deseni bulundu: ${pattern}`
    );
  }

  const { data: liveExercises, error } = await supabase
    .from('hareketler')
    .select('hareket_adi, video_url, seviye')
    .order('hareket_adi', { ascending: true });

  assert.equal(error, null);
  assert.ok(Array.isArray(liveExercises));
  assert.equal(liveExercises.length, 87, 'Canlı public.hareketler tablosunda 87 hareket olmalı');

  const distinctUrls = new Set();
  for (const row of liveExercises) {
    assert.match(row.video_url, /^https:\/\/.+\.mp4$/i);
    for (const pattern of FORBIDDEN_VIDEO_PATTERNS) {
      assert.doesNotMatch(row.video_url, pattern);
    }
    // Her canlı kayıt seed.sql içerisinde de aynı URL ile bulunmalı
    assert.ok(
      sqlWithoutComments.includes(row.video_url),
      `Canlı DB URL'si seed.sql ile senkronize değil: ${row.hareket_adi} -> ${row.video_url}`
    );
    distinctUrls.add(row.video_url);
  }

  // Tüm tekil MP4 URL'lerinin HTTP 200/206, video/mp4 ve geçerli ISO MP4 'ftyp' imzası döndürdüğünü doğrula
  const urls = Array.from(distinctUrls);
  assert.ok(urls.length >= 50, `Yeterli çeşitlilikte tekil spor videosu olmalı (bulunan: ${urls.length})`);

  const CONCURRENCY = 16;
  let cursor = 0;

  async function worker() {
    while (cursor < urls.length) {
      const idx = cursor++;
      const url = urls[idx];
      const response = await fetch(url, {
        method: 'GET',
        headers: { Range: 'bytes=0-1023' },
      });

      assert.ok(
        response.status === 200 || response.status === 206,
        `Video URL erişilemedi (${response.status}): ${url}`
      );

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      assert.ok(
        contentType.includes('video/mp4'),
        `Beklenmeyen Content-Type (${contentType}): ${url}`
      );

      const buffer = Buffer.from(await response.arrayBuffer());
      await response.body?.cancel?.().catch(() => {});

      assert.ok(buffer.length >= 12, `MP4 başlığı çok kısa: ${url}`);
      const boxType = buffer.subarray(4, 8).toString('ascii');
      assert.equal(
        boxType,
        'ftyp',
        `Geçersiz MP4 ftyp başlığı ('${boxType}'): ${url}`
      );
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
});

/**
 * Strips block (`/* ... *\/`) and single-line (`// ...`, both full-line and trailing inline)
 * comments from JS/JSX source while preserving single-line string literals (such as `https://...`),
 * so static assertions inspect only executable code rather than explanatory comments.
 * @param {string} source
 * @returns {string}
 */
function stripJsComments(source) {
  let result = '';
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') {
          result += '\n';
        }
        i++;
      }
      i += 2;
      continue;
    }

    // Single-line comment // ...
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') {
        i++;
      }
      continue;
    }

    // Single-quoted or double-quoted literal (bounded to current line so JSX apostrophes are safe)
    if (ch === "'" || ch === '"') {
      const quote = ch;
      result += ch;
      i++;
      while (i < len && source[i] !== quote && source[i] !== '\n') {
        if (source[i] === '\\' && i + 1 < len) {
          result += source[i] + source[i + 1];
          i += 2;
          continue;
        }
        result += source[i];
        i++;
      }
      if (i < len && source[i] === quote) {
        result += source[i];
        i++;
      }
      continue;
    }

    // Template literal `...`
    if (ch === '`') {
      result += ch;
      i++;
      while (i < len && source[i] !== '`') {
        if (source[i] === '\\' && i + 1 < len) {
          result += source[i] + source[i + 1];
          i += 2;
          continue;
        }
        result += source[i];
        i++;
      }
      if (i < len) {
        result += source[i];
        i++;
      }
      continue;
    }

    result += ch;
    i++;
  }

  return result;
}

/**
 * Extracts top-level argument expressions for every `<fnName>(...)` call in comment-stripped JS code.
 * @param {string} executableCode
 * @param {string} fnName
 * @returns {string[][]}
 */
function extractFunctionCallArguments(executableCode, fnName) {
  const callRegex = new RegExp(`\\b${fnName}\\s*\\(`, 'g');
  /** @type {string[][]} */
  const calls = [];
  let match;

  while ((match = callRegex.exec(executableCode)) !== null) {
    const openParenIndex = match.index + match[0].length - 1;
    let depth = 1;
    let cursor = openParenIndex + 1;
    let argStart = cursor;
    /** @type {string[]} */
    const args = [];

    while (cursor < executableCode.length && depth > 0) {
      const ch = executableCode[cursor];

      if (ch === "'" || ch === '"' || ch === '`') {
        const quote = ch;
        cursor++;
        while (cursor < executableCode.length && executableCode[cursor] !== quote) {
          if (executableCode[cursor] === '\\') {
            cursor += 2;
            continue;
          }
          cursor++;
        }
        cursor++;
        continue;
      }

      if (ch === '(' || ch === '{' || ch === '[') {
        depth++;
      } else if (ch === ')' || ch === '}' || ch === ']') {
        depth--;
        if (depth === 0) {
          const finalSegment = executableCode.slice(argStart, cursor).trim();
          if (finalSegment.length > 0) {
            args.push(finalSegment);
          }
          break;
        }
      } else if (ch === ',' && depth === 1) {
        args.push(executableCode.slice(argStart, cursor).trim());
        argStart = cursor + 1;
      }

      cursor++;
    }

    assert.equal(
      depth,
      0,
      `${fnName}(...) çağrısının kapanış parantezi çözümlenemedi`
    );
    calls.push(args);
  }

  return calls;
}

test('Hotfix 1 Regresyon Testi (Android JSI Thread Güvenliği): ReelVideoItem ve MuscleReelsScreen videoChangeFrameRateStrategy / 3. playerBuilderOptions argümanı kullanmaz', () => {
  const reelVideoItemRaw = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'components', 'reels', 'ReelVideoItem.js'),
    'utf8'
  );
  const muscleReelsRaw = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'screens', 'MuscleReelsScreen.js'),
    'utf8'
  );

  const reelVideoItemExecutable = stripJsComments(reelVideoItemRaw);
  const muscleReelsExecutable = stripJsComments(muscleReelsRaw);

  // 1. Yorumlardan arındırılmış çalıştırılabilir kodda PLAYER_BUILDER_OPTIONS ve videoChangeFrameRateStrategy kesinlikle bulunmamalı
  for (const [fileName, code] of [
    ['src/components/reels/ReelVideoItem.js', reelVideoItemExecutable],
    ['src/screens/MuscleReelsScreen.js', muscleReelsExecutable],
  ]) {
    assert.ok(
      !code.includes('videoChangeFrameRateStrategy'),
      `${fileName} çalıştırılabilir kodunda Android wrong-thread (mqt_v_js vs main) çökmesine yol açan 'videoChangeFrameRateStrategy' bulunmamalı`
    );
    assert.ok(
      !code.includes('PLAYER_BUILDER_OPTIONS'),
      `${fileName} çalıştırılabilir kodunda 'PLAYER_BUILDER_OPTIONS' bulunmamalı`
    );
  }

  // 2. ReelVideoItem.js içindeki useVideoPlayer çağrıları yalnızca (source, setup) olmak üzere en fazla 2 argüman almalı
  const reelUseVideoPlayerCalls = extractFunctionCallArguments(
    reelVideoItemExecutable,
    'useVideoPlayer'
  );
  assert.equal(
    reelUseVideoPlayerCalls.length,
    1,
    'ReelVideoItem.js içinde tam olarak 1 adet useVideoPlayer(...) çağrısı bulunmalı'
  );

  for (const args of reelUseVideoPlayerCalls) {
    assert.equal(
      args.length,
      2,
      `ReelVideoItem.js içindeki useVideoPlayer(source, setup) yalnızca 2 argümanla çağrılmalı (3. playerBuilderOptions argümanı yasaktır); bulunan argüman sayısı: ${args.length}`
    );
  }

  // 3. MuscleReelsScreen.js doğrudan useVideoPlayer çağırmamalı veya çağırırsa 3. argüman geçmemeli
  const screenUseVideoPlayerCalls = extractFunctionCallArguments(
    muscleReelsExecutable,
    'useVideoPlayer'
  );
  for (const args of screenUseVideoPlayerCalls) {
    assert.ok(
      args.length <= 2,
      `MuscleReelsScreen.js içindeki useVideoPlayer çağrısına 3. playerBuilderOptions argümanı geçilmemeli (bulunan: ${args.length})`
    );
  }

  // 4. createVideoPlayer doğrudan çağrılıyorsa bile 2. playerBuilderOptions argümanı geçilmemeli
  for (const [fileName, code] of [
    ['src/components/reels/ReelVideoItem.js', reelVideoItemExecutable],
    ['src/screens/MuscleReelsScreen.js', muscleReelsExecutable],
  ]) {
    const createCalls = extractFunctionCallArguments(code, 'createVideoPlayer');
    for (const args of createCalls) {
      assert.ok(
        args.length <= 1,
        `${fileName} içindeki createVideoPlayer çağrısına 2. playerBuilderOptions argümanı geçilmemeli (bulunan: ${args.length})`
      );
    }
  }
});

test('Statik UI & Mimari Kontrat Denetimi: AntrenmanScreen, App, MuscleReelsScreen ve ReelVideoItem kabul kriterlerini karşılar', () => {
  const appJs = stripJsComments(
    fs.readFileSync(path.join(PROJECT_ROOT, 'App.js'), 'utf8')
  );
  const antrenmanJs = stripJsComments(
    fs.readFileSync(
      path.join(PROJECT_ROOT, 'src', 'screens', 'AntrenmanScreen.js'),
      'utf8'
    )
  );
  const muscleReelsJs = stripJsComments(
    fs.readFileSync(
      path.join(PROJECT_ROOT, 'src', 'screens', 'MuscleReelsScreen.js'),
      'utf8'
    )
  );
  const reelVideoItemJs = stripJsComments(
    fs.readFileSync(
      path.join(PROJECT_ROOT, 'src', 'components', 'reels', 'ReelVideoItem.js'),
      'utf8'
    )
  );

  // AC-4: AntrenmanScreen ara butonsuz doğrudan MuscleReels'e geçmeli, eski Modal kaldırılmış olmalı
  assert.ok(
    !antrenmanJs.includes('<Modal'),
    'AntrenmanScreen.js içinde eski <Modal bileşeni kalmamalı'
  );
  assert.ok(
    !antrenmanJs.includes('handleOpenExercises'),
    'AntrenmanScreen.js içinde eski handleOpenExercises fonksiyonu kalmamalı'
  );
  assert.ok(
    !antrenmanJs.includes('Egzersizleri Gör'),
    'AntrenmanScreen.js çalışır kodunda "Egzersizleri Gör" butonu kalmamalı'
  );
  assert.ok(
    antrenmanJs.includes("navigate('MuscleReels'") ||
      antrenmanJs.includes("navigate?.('MuscleReels'"),
    'AntrenmanScreen.js doğrudan MuscleReels rotasına yönlendirmeli'
  );
  assert.ok(
    antrenmanJs.includes("from '../services/contracts'"),
    'AntrenmanScreen.js veriyi src/services/contracts üzerinden almalı'
  );
  assert.ok(
    !antrenmanJs.includes("from '../services/supabase'"),
    'AntrenmanScreen.js doğrudan supabase istemcisini import etmemeli'
  );

  // AC-5: App.js içinde MuscleReels rotası misafir moduna da açık (koşulsuz) tanımlanmalı
  const muscleReelsIndex = appJs.indexOf('name="MuscleReels"');
  const guestBlockIndex = appJs.indexOf('{!session &&');
  const authBlockIndex = appJs.indexOf('{session &&');
  assert.ok(muscleReelsIndex > 0, 'App.js içinde MuscleReels Stack.Screen bulunmalı');
  assert.ok(
    muscleReelsIndex < guestBlockIndex && muscleReelsIndex < authBlockIndex,
    'MuscleReels Stack.Screen hem misafir (!session) hem giriş yapmış (session) kullanıcılara açık olmalı'
  );

  // AC-5: ReelVideoItem SDK 58 expo-video kurallarına uymalı
  assert.ok(reelVideoItemJs.includes("from 'expo-video'"));
  assert.ok(reelVideoItemJs.includes("from 'expo'"));
  assert.ok(
    reelVideoItemJs.includes('surfaceType="textureView"'),
    'ReelVideoItem Android SurfaceView örtüşmesini önlemek için surfaceType="textureView" kullanmalı'
  );
  assert.ok(
    reelVideoItemJs.includes('nativeControls={false}'),
    'ReelVideoItem nativeControls={false} kullanmalı'
  );
  assert.ok(
    reelVideoItemJs.includes('shouldMountPlayer'),
    'ReelVideoItem yalnızca aktif/komşu pencerede player mount etmeli'
  );

  // AC-5: MuscleReelsScreen dinamik onLayout yüksekliği ve viewportHeight > 0 koruması kullanmalı
  assert.ok(
    muscleReelsJs.includes("from '../services/contracts'"),
    'MuscleReelsScreen veriyi src/services/contracts üzerinden almalı'
  );
  assert.ok(
    !muscleReelsJs.includes("from '../services/supabase'"),
    'MuscleReelsScreen doğrudan supabase istemcisini import etmemeli'
  );
  assert.ok(
    !muscleReelsJs.includes('Dimensions.get('),
    'MuscleReelsScreen snap kaymasını önlemek için Dimensions.get(...) yerine onLayout kullanmalı'
  );
  assert.ok(
    muscleReelsJs.includes('onLayout={handleContainerLayout}'),
    'MuscleReelsScreen kapsayıcı yüksekliğini onLayout ile ölçmeli'
  );
  assert.ok(
    muscleReelsJs.includes('viewportHeight > 0'),
    'MuscleReelsScreen viewportHeight === 0 iken FlatList snapToInterval=0 hatasını önlemeli'
  );
  assert.ok(
    muscleReelsJs.includes('useIsFocused') && muscleReelsJs.includes('AppState'),
    'MuscleReelsScreen odak kaybı ve arka plan geçişlerini dinlemeli'
  );
});
