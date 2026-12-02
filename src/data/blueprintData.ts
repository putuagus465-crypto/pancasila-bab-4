import { Question, QuestionBlueprint, CognitiveLevel, Difficulty } from '../types';

/**
 * Data Acuan Matriks Kisi-Kisi Penulisan Soal Tes Sumatif
 * Kurikulum Merdeka - Fase C (Kelas VI) Mata Pelajaran Pendidikan Pancasila
 * Materi Pokok: Bab 4 — Musyawarah
 *
 * Distribusi:
 * - 30 Soal Pilihan Ganda (PG), Bobot 1 Poin per Soal (30 Poin)
 * - 10 Soal Pilihan Ganda Kompleks (PGK), Bobot 3 Poin per Soal (30 Poin)
 * Total: 40 Butir Soal, Skor Maksimal: 60 Poin
 */

export interface BlueprintDefinition {
  elemen: string;
  tujuanPembelajaran: string;
  indikatorSoal: string;
  levelKognitif: CognitiveLevel;
  bobotSkor: number;
}

export const DEFAULT_BLUEPRINT_MAP: Record<number, BlueprintDefinition> = {
  1: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik memahami pengertian dan tujuan dilakukannya musyawarah.',
    indikatorSoal:
      'Peserta didik dapat mengidentifikasi tujuan utama pelaksanaan musyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  2: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik memahami manfaat bermusyawarah dalam membangun persatuan dan kebersamaan.',
    indikatorSoal:
      'Peserta didik dapat menyebutkan salah satu manfaat positif dari kegiatan musyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  3: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mengenal hak setiap peserta dalam forum musyawarah.',
    indikatorSoal:
      'Peserta didik dapat menentukan hak dasar yang dimiliki setiap peserta saat bermusyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  4: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik menerapkan etika mendengarkan ketika peserta lain menyampaikan pendapat.',
    indikatorSoal:
      'Disajikan situasi teman sedang berbicara dalam musyawarah, peserta didik dapat menentukan sikap yang tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  5: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik memahami kewajiban menerima dan melaksanakan hasil keputusan musyawarah.',
    indikatorSoal:
      'Peserta didik dapat mengidentifikasi sikap yang harus ditunjukkan terhadap keputusan hasil musyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  6: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mengetahui langkah persiapan yang diperlukan sebelum musyawarah dimulai.',
    indikatorSoal:
      'Peserta didik dapat menentukan hal awal yang perlu dipersiapkan sebelum memulai musyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  7: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik mampu menyikapi perbedaan pendapat secara bijak dan menghargai sesama.',
    indikatorSoal:
      'Disajikan kondisi adanya perbedaan pendapat dengan teman, peserta didik dapat memilih sikap yang paling tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  8: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik mampu mengidentifikasi contoh penerapan musyawarah di lingkungan sekolah.',
    indikatorSoal:
      'Peserta didik dapat memilih contoh kegiatan yang merupakan bentuk musyawarah di sekolah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  9: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik mengaitkan praktik musyawarah dengan sila-sila dalam Pancasila.',
    indikatorSoal:
      'Peserta didik dapat menyebutkan sila Pancasila yang secara utama dicerminkan oleh kegiatan musyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  10: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu membedakan sikap yang sesuai dan tidak sesuai dengan nilai musyawarah.',
    indikatorSoal:
      'Disajikan beberapa perilaku dalam diskusi, peserta didik dapat menentukan sikap yang tidak sesuai dengan musyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  11: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mengetahui cara menyikapi diskusi yang belum mencapai kesepakatan.',
    indikatorSoal:
      'Disajikan situasi belum tercapainya kesepakatan dalam musyawarah, peserta didik dapat menentukan langkah yang sebaiknya dilakukan.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  12: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik memahami prinsip-prinsip dasar pelaksanaan musyawarah.',
    indikatorSoal:
      'Peserta didik dapat menentukan salah satu prinsip utama dalam bermusyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  13: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik menunjukkan sikap berjiwa besar dan bertanggung jawab atas keputusan bersama.',
    indikatorSoal:
      'Disajikan keadaan peserta yang berbeda pendapat setelah keputusan disepakati, peserta didik dapat menentukan kewajibannya.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  14: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik memahami peran dan sikap adil pemimpin atau ketua musyawarah.',
    indikatorSoal:
      'Peserta didik dapat menentukan cara ketua musyawarah memberikan kesempatan berbicara kepada peserta.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  15: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik memahami makna dan tujuan utama mencari mufakat dalam musyawarah.',
    indikatorSoal:
      'Peserta didik dapat menjelaskan tujuan utama diupayakannya mufakat dalam musyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  16: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik menerapkan etika bertanya dan meminta klarifikasi secara sopan.',
    indikatorSoal:
      'Disajikan situasi peserta belum memahami usulan teman, peserta didik dapat menentukan tindakan yang santun.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  17: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu menyampaikan usulan disertai alasan yang logis dan relevan.',
    indikatorSoal:
      'Peserta didik dapat menentukan kriteria alasan yang baik saat menyampaikan usul dalam musyawarah.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  18: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik menerapkan nilai keadilan dalam mendengarkan seluruh pendapat peserta.',
    indikatorSoal:
      'Peserta didik dapat mengidentifikasi wujud sikap adil selama kegiatan musyawarah berlangsung.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  19: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik memahami mekanisme pengambilan keputusan alternatif apabila mufakat tidak tercapai.',
    indikatorSoal:
      'Disajikan kondisi mufakat tidak tercapai setelah diskusi, peserta didik dapat menentukan cara pengambilan keputusan yang sah.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  20: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik mampu membedakan kepentingan bersama dengan kepentingan pribadi di kelas.',
    indikatorSoal:
      'Peserta didik dapat memilih contoh nyata yang mencerminkan kepentingan bersama di lingkungan kelas.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  21: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik memahami pentingnya sikap terbuka terhadap saran dan masukan saat bermusyawarah.',
    indikatorSoal:
      'Peserta didik dapat menentukan sikap utama yang dibutuhkan agar musyawarah berjalan dengan baik.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  22: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik memahami manfaat keberagaman pendapat dalam memperkaya kualitas keputusan.',
    indikatorSoal:
      'Peserta didik dapat menjelaskan alasan mengapa pendapat yang berbeda dapat memperkaya jalannya musyawarah.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  23: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu menanggapi pendapat teman yang kurang tepat secara santun dan konstruktif.',
    indikatorSoal:
      'Disajikan situasi pendapat teman dinilai kurang tepat, peserta didik dapat menentukan tanggapan yang baik.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  24: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik mampu mempertimbangkan manfaat dan konsekuensi sebelum mengambil keputusan.',
    indikatorSoal:
      'Peserta didik dapat menentukan hal penting yang perlu dilakukan peserta sebelum menetapkan keputusan musyawarah.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  25: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik memahami kriteria keputusan musyawarah yang berkualitas dan adil.',
    indikatorSoal:
      'Peserta didik dapat menentukan ciri keputusan musyawarah yang baik bagi seluruh peserta.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  26: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu menganalisis solusi pemimpin musyawarah saat menghadapi peserta yang mendominasi.',
    indikatorSoal:
      'Disajikan permasalahan seorang peserta terus mendominasi pembicaraan, peserta didik dapat menentukan tindakan bijak ketua musyawarah.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  27: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik mampu menganalisis peran musyawarah dalam mencegah terjadinya konflik sosial.',
    indikatorSoal:
      'Peserta didik dapat menganalisis alasan mengapa musyawarah efektif mencegah konflik antaranggota.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  28: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik mampu mengevaluasi suatu usulan secara objektif berdasarkan alasan, manfaat, dan dampaknya.',
    indikatorSoal:
      'Peserta didik dapat menentukan dasar objektif dalam mempertimbangkan sebuah usulan musyawarah.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  29: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik memahami prinsip keterwakilan dan partisipasi anggota pada keputusan bersama.',
    indikatorSoal:
      'Disajikan keputusan yang menyangkut seluruh warga kelas, peserta didik dapat menyimpulkan keterlibatan anggota/perwakilan yang tepat.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  30: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu menerapkan etika kritik membangun dengan berfokus pada gagasan.',
    indikatorSoal:
      'Peserta didik dapat menentukan prinsip penyampaian kritik yang tepat agar tetap menjaga kerukunan musyawarah.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  31: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu mengidentifikasi berbagai sikap terpuji yang perlu ditunjukkan saat bermusyawarah.',
    indikatorSoal:
      'Disajikan empat pilihan sikap, peserta didik dapat memilih semua sikap yang perlu ditunjukkan saat bermusyawarah.',
    levelKognitif: 'L1',
    bobotSkor: 3,
  },
  32: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu menentukan langkah-langkah persiapan musyawarah secara sistematis.',
    indikatorSoal:
      'Disajikan empat pernyataan persiapan diskusi, peserta didik dapat memilih seluruh langkah persiapan musyawarah yang tepat.',
    levelKognitif: 'L2',
    bobotSkor: 3,
  },
  33: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu menerapkan tata cara mengutarakan pendapat yang baik dan santun.',
    indikatorSoal:
      'Disajikan empat cara berbicara dalam diskusi, peserta didik dapat memilih semua cara mengutarakan pendapat yang baik.',
    levelKognitif: 'L1',
    bobotSkor: 3,
  },
  34: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik memahami prinsip-prinsip musyawarah yang selaras dengan nilai Pancasila.',
    indikatorSoal:
      'Disajikan empat pernyataan prinsip, peserta didik dapat menentukan semua prinsip musyawarah yang sesuai dengan Pancasila.',
    levelKognitif: 'L2',
    bobotSkor: 3,
  },
  35: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik mampu memilih tindakan konstruktif ketika terjadi perbedaan pendapat.',
    indikatorSoal:
      'Disajikan empat respons saat berbeda pendapat, peserta didik dapat memilih seluruh tindakan yang tepat dilakukan peserta musyawarah.',
    levelKognitif: 'L2',
    bobotSkor: 3,
  },
  36: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik mampu menganalisis strategi kompromi dan titik temu agar mufakat tercapai.',
    indikatorSoal:
      'Disajikan empat langkah diskusi, peserta didik dapat menentukan semua hal yang dapat dilakukan agar mufakat tercapai.',
    levelKognitif: 'L3',
    bobotSkor: 3,
  },
  37: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik memahami bentuk tanggung jawab dan komitmen setelah keputusan bersama disepakati.',
    indikatorSoal:
      'Disajikan empat tindakan pascamusyawarah, peserta didik dapat memilih seluruh sikap yang hendaknya dilakukan setelah keputusan disepakati.',
    levelKognitif: 'L2',
    bobotSkor: 3,
  },
  38: {
    elemen: 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)',
    tujuanPembelajaran:
      'Peserta didik mampu mengidentifikasi contoh penerapan etika bermusyawarah secara tepat.',
    indikatorSoal:
      'Disajikan empat perilaku rapat, peserta didik dapat memilih semua contoh etika bermusyawarah yang baik.',
    levelKognitif: 'L1',
    bobotSkor: 3,
  },
  39: {
    elemen: 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)',
    tujuanPembelajaran:
      'Peserta didik mampu mengidentifikasi contoh keputusan bersama di lingkungan sekolah dan masyarakat.',
    indikatorSoal:
      'Disajikan empat pilihan kegiatan, peserta didik dapat memilih semua contoh keputusan bersama yang perlu dilaksanakan.',
    levelKognitif: 'L1',
    bobotSkor: 3,
  },
  40: {
    elemen: 'Pancasila (Nilai Musyawarah & Sila Ke-4)',
    tujuanPembelajaran:
      'Peserta didik mampu mengambil pertimbangan kritis sebelum menyetujui suatu usulan dalam musyawarah.',
    indikatorSoal:
      'Disajikan empat langkah sebelum menyetujui usulan, peserta didik dapat memilih seluruh tindakan bijak yang sebaiknya dilakukan.',
    levelKognitif: 'L3',
    bobotSkor: 3,
  },
};

/**
 * Format label bentuk soal
 */
export function getBentukSoalLabel(type: string): string {
  switch (type) {
    case 'pg':
      return 'Pilihan Ganda (PG)';
    case 'pgk':
      return 'Pilihan Ganda Kompleks (PGK)';
    case 'pgk_kategori':
      return 'Benar / Salah (PGK Kategori)';
    default:
      return 'Pilihan Ganda';
  }
}

/**
 * Format label level kognitif
 */
export function getCognitiveLevelLabel(level: CognitiveLevel): string {
  switch (level) {
    case 'L1':
      return 'L1 (Pemahaman / Mengingat)';
    case 'L2':
      return 'L2 (Aplikasi / Penerapan)';
    case 'L3':
      return 'L3 (Penalaran / Analisis HOTS)';
    default:
      return 'L2 (Aplikasi)';
  }
}

/**
 * Mendapatkan format string ringkas kunci jawaban
 */
export function formatCorrectAnswer(q: Question): string {
  if (q.type === 'pg') {
    return typeof q.correctAnswer === 'string' ? q.correctAnswer : 'A';
  }
  if (q.type === 'pgk') {
    if (Array.isArray(q.correctAnswer)) {
      return q.correctAnswer.join(', ');
    }
    return String(q.correctAnswer || 'A');
  }
  if (q.type === 'pgk_kategori') {
    if (q.statements && q.statements.length > 0) {
      return q.statements
        .map((st, i) => `${i + 1}:${st.correctAnswer ? 'B' : 'S'}`)
        .join(', ');
    }
    return 'B/S';
  }
  return '-';
}

/**
 * Menghasilkan metadata blueprint lengkap untuk butir soal tertentu
 */
export function getQuestionBlueprint(q: Question, index: number): QuestionBlueprint {
  const def = DEFAULT_BLUEPRINT_MAP[q.id];

  const elemen = q.elemen || (def ? def.elemen : inferElemenFromTopic(q.topic));

  const levelKognitif: CognitiveLevel =
    q.levelKognitif || (def ? def.levelKognitif : inferLevelFromDifficulty(q.difficulty));

  const tujuanPembelajaran =
    q.tujuanPembelajaran ||
    (def
      ? def.tujuanPembelajaran
      : `Peserta didik mampu memahami dan menerapkan konsep ${q.topic} pada pembelajaran Pendidikan Pancasila Kelas VI.`);

  const indikatorSoal =
    q.indikatorSoal ||
    (def
      ? def.indikatorSoal
      : `Disajikan soal kontekstual tentang ${q.topic}, peserta didik dapat menentukan jawaban yang tepat.`);

  const defaultPgkWeight =
    Array.isArray(q.correctAnswer) && q.correctAnswer.length > 0 ? q.correctAnswer.length : 3;
  const bobotSkor = q.bobot ?? (def ? def.bobotSkor : q.type === 'pgk' ? defaultPgkWeight : 1);

  return {
    questionId: q.id,
    noSoal: index + 1,
    elemen,
    tujuanPembelajaran,
    materiPokok: q.topic,
    indikatorSoal,
    levelKognitif,
    levelKognitifLabel: getCognitiveLevelLabel(levelKognitif),
    bentukSoal: getBentukSoalLabel(q.type),
    kunciJawaban: formatCorrectAnswer(q),
    bobotSkor,
    difficulty: q.difficulty,
  };
}

function inferElemenFromTopic(topic: string): string {
  const t = topic.toLowerCase();
  if (
    t.includes('etika') ||
    t.includes('hak') ||
    t.includes('persiapan') ||
    t.includes('pemimpin') ||
    t.includes('kritik') ||
    t.includes('pendapat')
  ) {
    return 'UUD NRI Tahun 1945 (Hak, Kewajiban & Etika Bermusyawarah)';
  }
  if (
    t.includes('kebersamaan') ||
    t.includes('keputusan') ||
    t.includes('konflik') ||
    t.includes('perbedaan') ||
    t.includes('kepentingan')
  ) {
    return 'Bhinneka Tunggal Ika & NKRI (Kebersamaan & Keputusan Bersama)';
  }
  return 'Pancasila (Nilai Musyawarah & Sila Ke-4)';
}

function inferLevelFromDifficulty(diff: Difficulty): CognitiveLevel {
  if (diff === 'Mudah') return 'L1';
  if (diff === 'Sukar') return 'L3';
  return 'L2';
}

/**
 * Menghitung rekapitulasi distribusi kisi-kisi soal
 */
export function getBlueprintStatistics(questions: Question[]) {
  const total = questions.length;
  const blueprints = questions.map((q, idx) => getQuestionBlueprint(q, idx));

  const elemenCountMap: Record<string, number> = {};
  const levelCountMap: Record<CognitiveLevel, number> = { L1: 0, L2: 0, L3: 0 };
  const diffCountMap: Record<Difficulty, number> = { Mudah: 0, Sedang: 0, Sukar: 0 };
  const typeCountMap: Record<string, number> = { pg: 0, pgk: 0, pgk_kategori: 0 };

  blueprints.forEach((bp, idx) => {
    elemenCountMap[bp.elemen] = (elemenCountMap[bp.elemen] || 0) + 1;
    levelCountMap[bp.levelKognitif] = (levelCountMap[bp.levelKognitif] || 0) + 1;
    const q = questions[idx];
    if (q) {
      diffCountMap[q.difficulty] = (diffCountMap[q.difficulty] || 0) + 1;
      typeCountMap[q.type] = (typeCountMap[q.type] || 0) + 1;
    }
  });

  const elemenDistribution = Object.entries(elemenCountMap).map(([elemen, count]) => ({
    elemen,
    count,
    percentage: total > 0 ? Math.round((count / total) * 100) : 0,
  }));

  const levelDistribution = [
    {
      level: 'L1' as const,
      label: 'L1 (Pemahaman / C1-C2)',
      desc: 'Mengingat & Memahami konsep dasar',
      count: levelCountMap.L1,
      percentage: total > 0 ? Math.round((levelCountMap.L1 / total) * 100) : 0,
      color: 'blue',
    },
    {
      level: 'L2' as const,
      label: 'L2 (Aplikasi / C3)',
      desc: 'Menerapkan konsep pada konteks nyata',
      count: levelCountMap.L2,
      percentage: total > 0 ? Math.round((levelCountMap.L2 / total) * 100) : 0,
      color: 'emerald',
    },
    {
      level: 'L3' as const,
      label: 'L3 (Penalaran / C4-C6 HOTS)',
      desc: 'Menganalisis & memecahkan masalah kompleks',
      count: levelCountMap.L3,
      percentage: total > 0 ? Math.round((levelCountMap.L3 / total) * 100) : 0,
      color: 'amber',
    },
  ];

  const difficultyDistribution = [
    {
      difficulty: 'Mudah' as const,
      count: diffCountMap.Mudah,
      percentage: total > 0 ? Math.round((diffCountMap.Mudah / total) * 100) : 0,
      color: 'emerald',
    },
    {
      difficulty: 'Sedang' as const,
      count: diffCountMap.Sedang,
      percentage: total > 0 ? Math.round((diffCountMap.Sedang / total) * 100) : 0,
      color: 'blue',
    },
    {
      difficulty: 'Sukar' as const,
      count: diffCountMap.Sukar,
      percentage: total > 0 ? Math.round((diffCountMap.Sukar / total) * 100) : 0,
      color: 'rose',
    },
  ];

  const pgkSample = questions.find((q) => q.type === 'pgk');
  const pgkBobot =
    pgkSample?.bobot ??
    (Array.isArray(pgkSample?.correctAnswer) && pgkSample.correctAnswer.length > 0
      ? pgkSample.correctAnswer.length
      : 3);

  const hasMultipleTypes = typeCountMap.pgk > 0 || typeCountMap.pgk_kategori > 0;
  const typeDistribution = [
    {
      type: 'pg',
      label: hasMultipleTypes ? 'Romawi I • Pilihan Ganda (1 Poin)' : 'Pilihan Ganda (1 Poin)',
      count: typeCountMap.pg,
      percentage: total > 0 ? Math.round((typeCountMap.pg / total) * 100) : 0,
    },
    ...(typeCountMap.pgk > 0
      ? [
          {
            type: 'pgk',
            label: `Romawi II • PG Kompleks (${pgkBobot} Poin)`,
            count: typeCountMap.pgk,
            percentage: total > 0 ? Math.round((typeCountMap.pgk / total) * 100) : 0,
          },
        ]
      : []),
    ...(typeCountMap.pgk_kategori > 0
      ? [
          {
            type: 'pgk_kategori',
            label: 'Benar / Salah (PGK Kategori)',
            count: typeCountMap.pgk_kategori,
            percentage: total > 0 ? Math.round((typeCountMap.pgk_kategori / total) * 100) : 0,
          },
        ]
      : []),
  ];

  const maxTotalScore = blueprints.reduce((sum, bp) => sum + (bp.bobotSkor || 1), 0);

  return {
    total,
    maxTotalScore,
    blueprints,
    elemenDistribution,
    levelDistribution,
    difficultyDistribution,
    typeDistribution,
  };
}
