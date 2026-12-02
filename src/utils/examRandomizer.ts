import { OptionItem, Question, ShuffledQuestion, StudentIdentity } from '../types';

const STORAGE_DEVICE_ID_KEY = 'sd3_exam_device_uid_v1';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Mengambil atau membuat pengenal unik persisten untuk perangkat browser saat ini
 * menggunakan entropi kriptografis agar setiap perangkat memiliki benih acakan berbeda.
 */
function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_DEVICE_ID_KEY);
    if (existing && existing.length >= 16) {
      return existing;
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }

  let generated = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    generated = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  } else {
    generated = `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
  }

  try {
    localStorage.setItem(STORAGE_DEVICE_ID_KEY, generated);
  } catch {
    // Abaikan jika storage penuh / mode privat ketat
  }
  return generated;
}

/**
 * Hash FNV-1a 32-bit untuk mengubah string entropi gabungan menjadi seed integer.
 */
function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * PRNG deterministik Mulberry32 dengan distribusi seragam [0, 1).
 */
function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fisher-Yates shuffle berbasis PRNG yang diberikan.
 */
function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Membentuk seed acak unik per perangkat dan sesi pengerjaan siswa.
 */
function buildSessionSeed(student: StudentIdentity): number {
  const deviceId = getOrCreateDeviceId();
  let cryptoNonce = `${Math.random()}-${Math.random()}`;

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(2);
    crypto.getRandomValues(buf);
    cryptoNonce = `${buf[0].toString(16)}-${buf[1].toString(16)}`;
  }

  const highResTime =
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now().toFixed(4)
      : '0';

  const entropySource = [
    deviceId,
    student.nama.trim().toLowerCase(),
    student.noAbsen.trim(),
    `${student.tglLahir?.hari || ''}-${student.tglLahir?.bulan || ''}-${student.tglLahir?.tahun || ''}`,
    String(Date.now()),
    highResTime,
    cryptoNonce,
  ].join('|');

  return fnv1a32(entropySource);
}

/**
 * Menghasilkan Kode Paket Soal 4 karakter yang mudah dibaca (contoh: PPKN-7K4P).
 */
function formatPacketCode(seed: number): string {
  const rng = createMulberry32(seed ^ 0xa5a5a5a5);
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    const idx = Math.floor(rng() * CODE_ALPHABET.length);
    suffix += CODE_ALPHABET[idx];
  }
  return `PPKN-${suffix}`;
}

export interface RandomizedExamPacket {
  packetCode: string;
  shuffledQuestions: ShuffledQuestion[];
}

/**
 * Mengacak urutan soal (mempertahankan pengelompokan PG & non-PG jika ada)
 * sekaligus mengacak urutan opsi jawaban A–D secara unik di tiap perangkat.
 */
export function createRandomizedExamPacket(
  questions: Question[],
  student: StudentIdentity
): RandomizedExamPacket {
  const seed = buildSessionSeed(student);
  const packetCode = formatPacketCode(seed);
  const rng = createMulberry32(seed);

  const romawi1 = shuffleWithRng(
    questions.filter((q) => q.type === 'pg'),
    rng
  );
  const romawi2 = shuffleWithRng(
    questions.filter((q) => q.type !== 'pg'),
    rng
  );
  const orderedQuestions = [...romawi1, ...romawi2];

  const standardLabels = ['A', 'B', 'C', 'D'];

  const shuffledQuestions: ShuffledQuestion[] = orderedQuestions.map((q) => {
    if ((q.type === 'pg' || q.type === 'pgk') && q.options && q.options.length > 0) {
      const shuffledOpts = shuffleWithRng<OptionItem>(q.options, rng);
      const remappedOptions: OptionItem[] = shuffledOpts.map((opt, idx) => ({
        id: standardLabels[idx] || opt.id,
        text: opt.text,
        imageUrl: opt.imageUrl,
      }));

      return {
        ...q,
        originalQuestionId: q.id,
        shuffledOptions: remappedOptions,
      };
    }

    return {
      ...q,
      originalQuestionId: q.id,
    };
  });

  return {
    packetCode,
    shuffledQuestions,
  };
}
