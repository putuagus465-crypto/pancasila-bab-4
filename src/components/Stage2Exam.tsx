import React, { useState, useMemo, useEffect, useRef } from 'react';
import { CONFIG } from '../config';
import {
  Question,
  ShuffledQuestion,
  StudentIdentity,
  AnswerValue,
  ExamResult,
  OptionItem,
  StudentItemResponse,
  ViolationLog,
} from '../types';
import { gasService } from '../services/gasService';
import { downloadExamQuestionsPDF } from '../utils/pdfGenerator';
import {
  enterFullscreen,
  exitFullscreen,
  isFullscreenActive,
  isFullscreenSupported,
  requestScreenWakeLock,
  releaseScreenWakeLock,
  ScreenWakeLockSentinel,
} from '../utils/fullscreenHelper';
import { createRandomizedExamPacket } from '../utils/examRandomizer';
import { QuestionVisual } from './QuestionVisual';
import {
  ChevronLeft,
  ChevronRight,
  Send,
  Download,
  Shuffle,
  Smartphone,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  User,
  Check,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Maximize2,
  AlertTriangle,
  Lock,
  EyeOff,
} from 'lucide-react';

interface Stage2ExamProps {
  student: StudentIdentity;
  questions: Question[];
  onFinishExam: (result: ExamResult) => void;
  strictSecurityMode?: boolean;
}

export const Stage2Exam: React.FC<Stage2ExamProps> = ({
  student,
  questions,
  onFinishExam,
  strictSecurityMode = true,
}) => {
  // 1. Acak urutan soal & opsi A-D secara unik per perangkat/sesi + hasilkan Kode Paket Soal
  const { packetCode, shuffledQuestions } = useMemo(
    () => createRandomizedExamPacket(questions, student),
    [questions, student]
  );

  // State pengerjaan
  const [currentIndex, setCurrentIndex] = useState(0);
  // Answers state keyed by question index (0 to totalQuestions - 1)
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});
  // Konfirmasi kirim modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  // Status pengiriman
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Anti-Cheat, Wake Lock & Fullscreen States
  const IDLE_SLEEP_THRESHOLD_MS = 12000; // Diam >= 12 detik sebelum layar mati dianggap screen sleep saat membaca soal
  const BLUR_GRACE_MS = 1200; // Jeda singkat untuk menyaring notifikasi sistem HP sesaat

  const [isFullscreenBlocked, setIsFullscreenBlocked] = useState(false);
  const [isIdleSleepRecovery, setIsIdleSleepRecovery] = useState(false);
  const [violationCount, setViolationCount] = useState(0);
  const [violationLogs, setViolationLogs] = useState<ViolationLog[]>([]);
  const [warningModal, setWarningModal] = useState<{
    level: 1 | 2;
    count: number;
    time: string;
    reason?: string;
  } | null>(null);
  const [isAutoSubmitting, setIsAutoSubmitting] = useState(false);
  const [autoSubmitNotice, setAutoSubmitNotice] = useState<string | null>(null);

  // Refs untuk sinkronisasi event listener, Wake Lock & deteksi idle screen-sleep
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const isFinishedRef = useRef(false);
  const isSubmittingRef = useRef(false);
  isSubmittingRef.current = isSubmitting || isAutoSubmitting;
  const lastViolationTimeRef = useRef<number>(0);
  const strictModeRef = useRef(strictSecurityMode);
  strictModeRef.current = strictSecurityMode;
  const violationCountRef = useRef(0);
  violationCountRef.current = violationCount;
  const violationLogsRef = useRef<ViolationLog[]>([]);
  violationLogsRef.current = violationLogs;
  // Ref untuk menandai apakah siswa sudah pernah masuk ke mode fullscreen
  const hasEnteredFullscreenRef = useRef<boolean>(isFullscreenActive());
  const wakeLockRef = useRef<ScreenWakeLockSentinel | null>(null);
  const lastInteractionAtRef = useRef<number>(Date.now());
  const isIdleSleepRecoveryRef = useRef<boolean>(false);
  const idleSleepGraceUntilRef = useRef<number>(0);
  const blurCheckTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const acquireWakeLock = async () => {
    if (isFinishedRef.current) return;
    if (wakeLockRef.current && !wakeLockRef.current.released) return;
    const sentinel = await requestScreenWakeLock();
    if (sentinel) {
      wakeLockRef.current = sentinel;
      sentinel.addEventListener?.('release', () => {
        if (wakeLockRef.current === sentinel) {
          wakeLockRef.current = null;
        }
      });
    }
  };

  const isLikelyIdleScreenSleep = (): boolean => {
    const now = Date.now();
    const idleDuration = now - lastInteractionAtRef.current;
    return (
      idleDuration >= IDLE_SLEEP_THRESHOLD_MS ||
      isIdleSleepRecoveryRef.current ||
      now < idleSleepGraceUntilRef.current
    );
  };

  const currentQ = shuffledQuestions[currentIndex];
  const totalQuestions = shuffledQuestions.length;
  const hasMultipleTypes = shuffledQuestions.some((q) => q.type !== 'pg');
  const pgkSample = shuffledQuestions.find((q) => q.type === 'pgk');
  const pgkDefaultBobot =
    pgkSample?.bobot ??
    (Array.isArray(pgkSample?.correctAnswer) && pgkSample.correctAnswer.length > 0
      ? pgkSample.correctAnswer.length
      : 3);
  const currentPgkMaxSelections =
    currentQ?.type === 'pgk' && Array.isArray(currentQ.correctAnswer) && currentQ.correctAnswer.length > 0
      ? currentQ.correctAnswer.length
      : pgkDefaultBobot;
  const currentPgkBobot = currentQ?.bobot ?? currentPgkMaxSelections;

  // Cek apakah soal nomor tertentu sudah dijawab
  const isQuestionAnswered = (idx: number): boolean => {
    const ans = answers[idx];
    if (!ans) return false;

    const q = shuffledQuestions[idx];
    if (q.type === 'pg') {
      return typeof ans === 'string' && ans.length > 0;
    }
    if (q.type === 'pgk') {
      return Array.isArray(ans) && ans.length > 0;
    }
    if (q.type === 'pgk_kategori') {
      if (typeof ans === 'object' && !Array.isArray(ans)) {
        const statements = q.statements || [];
        return statements.every((st) => ans[st.id] !== undefined);
      }
      return false;
    }
    return false;
  };

  // Hitung jumlah soal yang telah dijawab
  const answeredCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < totalQuestions; i++) {
      if (isQuestionAnswered(i)) count++;
    }
    return count;
  }, [answers, totalQuestions, shuffledQuestions]);

  const allAnswered = answeredCount === totalQuestions;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  // Handler jawaban Pilihan Ganda (PG)
  const handleSelectPG = (optionText: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionText,
    }));
  };

  // Handler jawaban Pilihan Ganda Kompleks (PGK) — batas maksimal sesuai jumlah kunci jawaban
  const handleTogglePGK = (optionText: string) => {
    const maxSelections =
      Array.isArray(currentQ.correctAnswer) && currentQ.correctAnswer.length > 0
        ? currentQ.correctAnswer.length
        : pgkDefaultBobot;

    setAnswers((prev) => {
      const currentList = Array.isArray(prev[currentIndex]) ? (prev[currentIndex] as string[]) : [];
      if (currentList.includes(optionText)) {
        return {
          ...prev,
          [currentIndex]: currentList.filter((item) => item !== optionText),
        };
      } else {
        if (currentList.length >= maxSelections) {
          return prev;
        }
        return {
          ...prev,
          [currentIndex]: [...currentList, optionText],
        };
      }
    });
  };

  // Handler jawaban PGK Kategori (Benar / Salah)
  const handleSetCategoryStatement = (statementId: string, value: boolean) => {
    setAnswers((prev) => {
      const currentMap =
        typeof prev[currentIndex] === 'object' && !Array.isArray(prev[currentIndex])
          ? { ...(prev[currentIndex] as Record<string, boolean>) }
          : {};
      currentMap[statementId] = value;
      return {
        ...prev,
        [currentIndex]: currentMap,
      };
    });
  };

  // Navigasi soal
  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) setCurrentIndex(currentIndex + 1);
  };

  // Hitung Nilai & Validasi
  // Aturan Pembobotan:
  // - Romawi I (PG): Benar = 1 poin, Salah = 0 poin
  // - Romawi II (PGK, 2 jawaban benar & 2 salah): Benar 2 = 2 poin, Benar 1 = 1 poin, Benar 0 = 0 poin
  const calculateResult = (): ExamResult => {
    let totalScore = 0;
    let maxTotalScore = 0;
    let benarCount = 0;
    let sebagianCount = 0;
    const itemResponses: Record<number, StudentItemResponse> = {};
    const currentAnswers = answersRef.current;

    shuffledQuestions.forEach((sq, idx) => {
      const userAns = currentAnswers[idx];
      // Cari soal original untuk periksa kunci jawaban
      const origQ = questions.find((q) => q.id === sq.originalQuestionId) || sq;

      if (sq.type === 'pg') {
        const itemMax = origQ.bobot ?? 1;
        maxTotalScore += itemMax;
        // Cocokkan teks opsi yang dipilih dengan teks opsi dari kunci jawaban original
        const correctOpt = origQ.options?.find((o) => o.id === origQ.correctAnswer);
        const isCorrect = Boolean(correctOpt && userAns === correctOpt.text);
        const earned = isCorrect ? itemMax : 0;
        if (isCorrect) {
          totalScore += earned;
          benarCount += 1;
        }
        itemResponses[origQ.id] = {
          questionId: origQ.id,
          isCorrect,
          score: earned,
          maxScore: itemMax,
          status: isCorrect ? 'benar' : 'salah',
          userAnswerText: typeof userAns === 'string' ? userAns : '-',
        };
      } else if (sq.type === 'pgk') {
        // Romawi II: PG Kompleks -> 1 poin per jawaban benar, maks sesuai bobot/jumlah kunci
        const correctKeys = Array.isArray(origQ.correctAnswer) ? origQ.correctAnswer : [];
        const itemMax = origQ.bobot ?? (correctKeys.length > 0 ? correctKeys.length : 3);
        maxTotalScore += itemMax;
        const correctTexts = (origQ.options || [])
          .filter((o) => correctKeys.includes(o.id))
          .map((o) => o.text);

        const userSelected = Array.isArray(userAns) ? userAns : [];
        const maxSelectable = correctKeys.length > 0 ? correctKeys.length : itemMax;
        const matchCount = userSelected.filter((u) => correctTexts.includes(u)).length;
        // Pengaman jika jumlah pilihan melebihi batas maksimal
        const excess = Math.max(0, userSelected.length - maxSelectable);
        const earnedScore = Math.min(itemMax, Math.max(0, matchCount - excess));

        if (earnedScore >= itemMax && correctTexts.length > 0) {
          totalScore += itemMax;
          benarCount += 1;
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: true,
            score: itemMax,
            maxScore: itemMax,
            status: 'benar',
            userAnswerText: userSelected.join(', '),
          };
        } else if (earnedScore >= 1) {
          totalScore += earnedScore;
          sebagianCount += 1;
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: false,
            score: earnedScore,
            maxScore: itemMax,
            status: 'sebagian',
            userAnswerText: userSelected.join(', '),
          };
        } else {
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: false,
            score: 0,
            maxScore: itemMax,
            status: 'salah',
            userAnswerText: userSelected.length > 0 ? userSelected.join(', ') : 'Kosong',
          };
        }
      } else if (sq.type === 'pgk_kategori') {
        const itemMax = origQ.bobot ?? 2;
        maxTotalScore += itemMax;
        const statements = origQ.statements || [];
        const userMap = (typeof userAns === 'object' && !Array.isArray(userAns) ? userAns : {}) as Record<string, boolean>;

        let statementsCorrect = 0;
        statements.forEach((st) => {
          if (userMap[st.id] === st.correctAnswer) {
            statementsCorrect += 1;
          }
        });

        if (statementsCorrect === statements.length && statements.length > 0) {
          totalScore += itemMax;
          benarCount += 1;
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: true,
            score: itemMax,
            maxScore: itemMax,
            status: 'benar',
            userAnswerText: 'Semua Benar',
          };
        } else if (statementsCorrect > 0) {
          const partial = itemMax >= 2 ? 1 : Math.round((statementsCorrect / statements.length) * 100) / 100;
          totalScore += partial;
          sebagianCount += 1;
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: false,
            score: partial,
            maxScore: itemMax,
            status: 'sebagian',
            userAnswerText: `${statementsCorrect}/${statements.length} Pernyataan Benar`,
          };
        } else {
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: false,
            score: 0,
            maxScore: itemMax,
            status: 'salah',
            userAnswerText: 'Salah Semua',
          };
        }
      }
    });

    // Skala 0 - 100 berdasarkan perbandingan total poin / skor maksimal
    const finalScore = maxTotalScore > 0 ? Math.round((totalScore / maxTotalScore) * 100) : 0;
    const salahCount = Math.max(0, totalQuestions - benarCount - sebagianCount);
    const status: 'Lulus' | 'Belum Lulus' = finalScore >= CONFIG.KKTP ? 'Lulus' : 'Belum Lulus';

    const tglLahirStr = student.tglLahir
      ? `${student.tglLahir.hari} ${student.tglLahir.bulan} ${student.tglLahir.tahun}`
      : '-';

    return {
      id: `res-${Date.now()}`,
      timestamp: new Date().toLocaleString('id-ID'),
      nama: student.nama,
      noAbsen: student.noAbsen,
      kelas: CONFIG.KELAS,
      tglLahir: tglLahirStr,
      benar: benarCount,
      sebagian: sebagianCount,
      salah: salahCount,
      totalSkor: totalScore,
      skorMaksimal: maxTotalScore,
      nilai: finalScore,
      status,
      detailJawaban: currentAnswers,
      itemResponses,
      mataPelajaran: CONFIG.MATA_PELAJARAN,
      paketSoal: packetCode,
      violationsCount: violationCountRef.current,
      violationLogs: violationLogsRef.current,
      submissionReason: 'normal',
    };
  };

  // Fungsi Auto-Submit paksa jika pelanggaran mencapai batas 3x
  const triggerAutoSubmit = async (
    reason: string,
    finalCount: number,
    finalLogs: ViolationLog[]
  ) => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;
    setIsAutoSubmitting(true);
    setAutoSubmitNotice(
      'Ujian dihentikan otomatis karena terdeteksi pelanggaran (Keluar Layar Penuh / Berpindah Tab) sebanyak 3 kali. Jawaban yang telah diisi sedang dikirim ke server...'
    );

    const baseResult = calculateResult();
    const finalResult: ExamResult = {
      ...baseResult,
      violationsCount: finalCount,
      violationLogs: finalLogs,
      submissionReason: 'violation_limit',
      terminationNote:
        reason ||
        'Dihentikan oleh Sistem karena Pelanggaran Keluar Layar Penuh / Berpindah Tab (Mencapai batas 3x)',
    };

    try {
      await gasService.submitExamResult(finalResult);
    } catch (e) {
      console.warn('Gagal submit exam result ke remote saat auto submit:', e);
    } finally {
      await releaseScreenWakeLock(wakeLockRef.current);
      wakeLockRef.current = null;
      await exitFullscreen();
      onFinishExam(finalResult);
    }
  };

  // Fungsi pencatat pelanggaran integritas ujian (Esc, keluar fullscreen, pindah tab, buka aplikasi lain)
  const recordViolation = (reason: string) => {
    if (!strictModeRef.current || isFinishedRef.current || isSubmittingRef.current) return;

    const now = Date.now();
    // Debounce 1.5 detik agar kombinasi Esc + fullscreenchange + blur tidak terhitung berulang kali untuk 1 tindakan
    if (now - lastViolationTimeRef.current < 1500) return;
    lastViolationTimeRef.current = now;

    const prevCount = violationCountRef.current;
    const newCount = prevCount + 1;
    violationCountRef.current = newCount;
    setViolationCount(newCount);

    const timeStr = new Date().toLocaleTimeString('id-ID');
    const newLog: ViolationLog = {
      timestamp: timeStr,
      reason,
    };
    const updatedLogs = [...violationLogsRef.current, newLog];
    violationLogsRef.current = updatedLogs;
    setViolationLogs(updatedLogs);

    if (newCount === 1) {
      setWarningModal({
        level: 1,
        count: 1,
        time: timeStr,
        reason,
      });
    } else if (newCount === 2) {
      setWarningModal({
        level: 2,
        count: 2,
        time: timeStr,
        reason,
      });
    } else if (newCount >= 3) {
      setWarningModal(null);
      setIsFullscreenBlocked(false);
      triggerAutoSubmit(
        'Dihentikan oleh Sistem karena Pelanggaran Keluar Layar Penuh / Berpindah Tab (Mencapai batas 3x)',
        3,
        updatedLogs
      );
    }
  };

  // 0. Effect: Screen Wake Lock (cegah layar HP mati otomatis) & Pelacak Interaksi Terakhir
  useEffect(() => {
    acquireWakeLock();

    const markUserInteraction = () => {
      // Selama overlay pemulihan idle-sleep masih menunggu ketukan tombol lanjutkan,
      // jangan hapus penanda sleep recovery sampai siswa selesai memulihkan layar penuh.
      if (!isIdleSleepRecoveryRef.current) {
        lastInteractionAtRef.current = Date.now();
      }
      if (!wakeLockRef.current || wakeLockRef.current.released) {
        acquireWakeLock();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Pergerakan mouse pada laptop/desktop menandakan siswa sedang aktif (mis. mengarahkan kursor ke tab lain)
      if (e.pointerType === 'mouse' && !isIdleSleepRecoveryRef.current) {
        lastInteractionAtRef.current = Date.now();
      }
    };

    const handleWakeVisibility = () => {
      if (document.visibilityState === 'visible' && !isFinishedRef.current) {
        acquireWakeLock();
      }
    };

    window.addEventListener('pointerdown', markUserInteraction, { passive: true });
    window.addEventListener('touchstart', markUserInteraction, { passive: true });
    window.addEventListener('keydown', markUserInteraction, { passive: true });
    window.addEventListener('scroll', markUserInteraction, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', handleWakeVisibility);

    return () => {
      window.removeEventListener('pointerdown', markUserInteraction);
      window.removeEventListener('touchstart', markUserInteraction);
      window.removeEventListener('keydown', markUserInteraction);
      window.removeEventListener('scroll', markUserInteraction);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleWakeVisibility);
      releaseScreenWakeLock(wakeLockRef.current);
      wakeLockRef.current = null;
    };
  }, []);

  // 1. Effect: Fullscreen Mandatory (HP & Laptop pendukung) & Deteksi Keluar Fullscreen
  useEffect(() => {
    if (!strictSecurityMode) return;

    const fullscreenSupported = isFullscreenSupported();

    // Coba minta masuk fullscreen di awal (khusus perangkat yang mendukung Fullscreen API)
    if (fullscreenSupported) {
      enterFullscreen().then((success) => {
        if (success || isFullscreenActive()) {
          hasEnteredFullscreenRef.current = true;
          setIsFullscreenBlocked(false);
        } else {
          setIsFullscreenBlocked(true);
        }
      });
    } else {
      setIsFullscreenBlocked(false);
    }

    const handleFullscreenChange = () => {
      if (!strictModeRef.current || isFinishedRef.current) return;
      const active = isFullscreenActive();
      if (!active) {
        if (isFullscreenSupported()) {
          setIsFullscreenBlocked(true);
        }
        // Jika keluar layar penuh terjadi karena layar HP padam otomatis saat siswa diam menghitung,
        // bebaskan dari pelanggaran dan tampilkan layar pemulihan ramah.
        if (isLikelyIdleScreenSleep()) {
          isIdleSleepRecoveryRef.current = true;
          setIsIdleSleepRecovery(true);
          return;
        }
        // Jika sebelumnya sudah pernah masuk fullscreen dan siswa sedang aktif, catat sebagai pelanggaran
        if (hasEnteredFullscreenRef.current) {
          recordViolation('Keluar dari mode layar penuh (Menekan tombol Esc / keluar fullscreen)');
        }
      } else {
        hasEnteredFullscreenRef.current = true;
        isIdleSleepRecoveryRef.current = false;
        setIsIdleSleepRecovery(false);
        setIsFullscreenBlocked(false);
        lastInteractionAtRef.current = Date.now();
        acquireWakeLock();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [strictSecurityMode]);

  // 2. Effect: Deteksi Pindah Tab & Blur Aplikasi (Abaikan Screen Sleep saat Diam, Ketat 3x untuk Curang)
  useEffect(() => {
    if (!strictSecurityMode) return;

    const clearBlurTimer = () => {
      if (blurCheckTimeoutRef.current) {
        clearTimeout(blurCheckTimeoutRef.current);
        blurCheckTimeoutRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (isFinishedRef.current || isSubmittingRef.current) return;

      if (document.visibilityState === 'hidden') {
        clearBlurTimer();
        // Jika siswa tidak menyentuh perangkat >= 12 detik (sedang membaca soal dengan saksama),
        // layar HP yang padam otomatis dikenali sebagai sleep, bukan pelanggaran kecurangan.
        if (isLikelyIdleScreenSleep()) {
          isIdleSleepRecoveryRef.current = true;
          setIsIdleSleepRecovery(true);
          return;
        }
        recordViolation('Meninggalkan tab / browser diminimalkan');
      } else if (document.visibilityState === 'visible') {
        clearBlurTimer();
        if (isIdleSleepRecoveryRef.current) {
          // Beri jeda pemulihan singkat (2.5 detik) saat layar menyala kembali agar event fullscreenchange
          // susulan dari sistem HP tetap dikenali sebagai bagian dari screen sleep.
          idleSleepGraceUntilRef.current = Date.now() + 2500;
          if (!isFullscreenActive() && isFullscreenSupported()) {
            setIsFullscreenBlocked(true);
          }
        }
        acquireWakeLock();
      }
    };

    const handleWindowBlur = () => {
      if (isFinishedRef.current || isSubmittingRef.current) return;

      if (isLikelyIdleScreenSleep()) {
        isIdleSleepRecoveryRef.current = true;
        setIsIdleSleepRecovery(true);
        return;
      }

      // Jeda verifikasi singkat (1.2 detik) agar notifikasi sistem HP sesaat tidak langsung dianggap curang,
      // namun tetap cepat menangkap perpindahan ke aplikasi lain / kalkulator / split-screen.
      clearBlurTimer();
      blurCheckTimeoutRef.current = setTimeout(() => {
        blurCheckTimeoutRef.current = null;
        if (!strictModeRef.current || isFinishedRef.current || isSubmittingRef.current) return;
        if (document.hasFocus()) return;
        if (isLikelyIdleScreenSleep()) {
          isIdleSleepRecoveryRef.current = true;
          setIsIdleSleepRecovery(true);
          return;
        }
        recordViolation('Beralih jendela atau membuka aplikasi lain');
      }, BLUR_GRACE_MS);
    };

    const handleWindowFocus = () => {
      clearBlurTimer();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      clearBlurTimer();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [strictSecurityMode]);

  // 3. Effect: Pencegahan Keluar / Refresh / Shortcut Salin-Tempel / Esc & Context Menu
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isFinishedRef.current) {
        e.preventDefault();
        e.returnValue = 'Ujian sedang berlangsung! Jika Anda keluar atau memuat ulang, data Anda dapat terganggu.';
        return e.returnValue;
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (strictModeRef.current) {
        e.preventDefault();
        return false;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!strictModeRef.current) return;
      const key = e.key.toLowerCase();

      // Deteksi penekanan tombol Escape secara langsung (selalu tindakan sengaja, bukan sleep layar)
      if (e.key === 'Escape' || e.key === 'Esc' || e.code === 'Escape') {
        lastInteractionAtRef.current = Date.now();
        isIdleSleepRecoveryRef.current = false;
        setIsIdleSleepRecovery(false);
        if (hasEnteredFullscreenRef.current) {
          recordViolation('Keluar dari mode layar penuh (Menekan tombol Esc)');
          setIsFullscreenBlocked(true);
        }
      }

      // Blokir shortcut salin-tempel dan print/save: Ctrl+C, Ctrl+V, Ctrl+X, Ctrl+U, Ctrl+P, Ctrl+S, Ctrl+R
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'u', 'p', 's', 'r'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Blokir F12, F5, F11
      if (e.key === 'F12' || e.key === 'F5' || e.key === 'F11') {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Blokir Ctrl+Shift+I / J / C (DevTools)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Proses Kirim Jawaban ke Google Apps Script (Normal)
  const handleConfirmSubmit = async () => {
    // Validasi ulang semua soal terjawab
    if (!allAnswered) {
      setSubmitError('Masih ada butir soal yang belum dijawab. Harap jawab seluruh soal terlebih dahulu!');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    isFinishedRef.current = true;

    const calculatedResult = calculateResult();

    try {
      // Kirim data ke Google Apps Script
      await gasService.submitExamResult(calculatedResult);
      await releaseScreenWakeLock(wakeLockRef.current);
      wakeLockRef.current = null;
      await exitFullscreen();
      setIsSubmitting(false);
      setShowConfirmModal(false);
      onFinishExam(calculatedResult);
    } catch (err: any) {
      isFinishedRef.current = false;
      setIsSubmitting(false);
      setSubmitError(
        err.message ||
          'Gagal mengirim data ke server. Periksa koneksi internet atau konfigurasi Google Apps Script.'
      );
    }
  };

  // Opsi aktif untuk soal saat ini
  const currentOptions = currentQ.shuffledOptions || currentQ.options || [];

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 sm:px-6 select-none" onContextMenu={(e) => strictSecurityMode && e.preventDefault()}>
      {/* Header Info Siswa & Progres */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{student.nama}</span>
                <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded">
                  Absen: {student.noAbsen}
                </span>
                <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded">
                  Kelas {CONFIG.KELAS}
                </span>
                <span
                  className="inline-flex items-center gap-1 text-xs font-mono font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 px-2 py-0.5 rounded"
                  title="Kode Paket Soal Acak Unik Per Perangkat"
                >
                  <Shuffle className="w-3 h-3 text-indigo-600" />
                  <span>Paket: {packetCode}</span>
                </span>

                {strictSecurityMode ? (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Anti-Pindah Tab Aktif</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-full">
                    Mode Fleksibel
                  </span>
                )}

                {strictSecurityMode && violationCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-amber-100 text-amber-900 border border-amber-300 font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pelanggaran: {violationCount}/3</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {CONFIG.SEKOLAH} • {CONFIG.MATA_PELAJARAN} ({CONFIG.MATERI})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tombol Unduh Naskah Soal PDF */}
            <button
              id="btn-download-questions-pdf"
              onClick={() => downloadExamQuestionsPDF(questions)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors border border-slate-300 cursor-pointer"
              title="Unduh Lembar Naskah Soal dalam bentuk PDF"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Unduh Soal (PDF)</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
            <span className="text-slate-600">
              Progres Pengerjaan: <span className="text-blue-700 font-bold">{answeredCount}</span> dari {totalQuestions} Soal Terjawab
            </span>
            <span className="text-blue-700 font-bold">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Layout: Konten Soal + Navigasi Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kolom Kiri: Lembar Soal Aktif */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-200 min-h-[420px] flex flex-col justify-between">
            <div>
              {/* Header Nomor & Tipe Soal */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm sm:text-base font-extrabold px-3 py-1 bg-blue-700 text-white rounded-xl shadow-2xs">
                    Soal No. {currentIndex + 1}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                      currentQ.type === 'pg'
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {currentQ.type === 'pg' &&
                      (hasMultipleTypes ? 'Romawi I • Pilihan Ganda (1 Poin)' : 'Pilihan Ganda (1 Poin)')}
                    {currentQ.type === 'pgk' && `Romawi II • PG Kompleks (Maks. ${currentPgkBobot} Poin)`}
                    {currentQ.type === 'pgk_kategori' && 'PGK Kategori (Benar / Salah)'}
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {currentQ.topic}
                </span>
              </div>

              {/* Petunjuk Pengisian Berdasarkan Tipe */}
              <div className="mb-4 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-100 inline-block">
                {currentQ.type === 'pg' && 'Pilihlah satu jawaban yang paling tepat (Benar = 1 poin, Salah = 0 poin).'}
                {currentQ.type === 'pgk' && `Pilih semua jawaban yang benar (${currentPgkMaxSelections} pilihan tepat • 1 poin per jawaban benar, maks. ${currentPgkBobot} poin).`}
                {currentQ.type === 'pgk_kategori' && 'Tentukan pilihan Benar atau Salah untuk setiap pernyataan di bawah ini.'}
              </div>

              {/* Visual Pendukung Soal (Aksara Bali / Ilustrasi) */}
              <QuestionVisual
                imageUrl={currentQ.imageUrl}
                imageAlt={currentQ.imageAlt}
                imageCaption={currentQ.imageCaption}
                imageStyle={currentQ.imageStyle}
                diagramId={currentQ.diagramId}
              />

              {/* Teks Soal */}
              <div className="text-sm sm:text-base text-slate-900 leading-relaxed font-medium whitespace-pre-line mb-6">
                {currentQ.text}
              </div>

              {/* Tampilan Opsi Jawaban: Pilihan Ganda (PG) */}
              {currentQ.type === 'pg' && (
                <div className="space-y-2.5">
                  {currentOptions.map((opt) => {
                    const isSelected = answers[currentIndex] === opt.text;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectPG(opt.text)}
                        className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all flex ${
                          opt.imageUrl ? 'items-center' : 'items-start'
                        } gap-3.5 cursor-pointer ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/70 text-blue-950 font-semibold ring-1 ring-blue-500'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {opt.id}
                        </div>
                        {opt.imageUrl ? (
                          <div className="flex-1 flex items-center">
                            <img
                              src={opt.imageUrl}
                              alt={opt.text}
                              referrerPolicy="no-referrer"
                              className="h-12 sm:h-14 w-auto object-contain bg-white rounded-lg px-2.5 py-1 border border-slate-200"
                            />
                          </div>
                        ) : (
                          <span className="text-xs sm:text-sm mt-0.5 leading-normal flex-1">
                            {opt.text}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Tampilan Opsi Jawaban: Pilihan Ganda Kompleks (PGK) */}
              {currentQ.type === 'pgk' && (() => {
                const maxSelections =
                  Array.isArray(currentQ.correctAnswer) && currentQ.correctAnswer.length > 0
                    ? currentQ.correctAnswer.length
                    : 2;
                const currentList = Array.isArray(answers[currentIndex])
                  ? (answers[currentIndex] as string[])
                  : [];
                const reachedLimit = currentList.length >= maxSelections;

                return (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs pb-1">
                      <span className="font-semibold text-emerald-700">
                        Terpilih: {currentList.length} / {maxSelections} jawaban
                      </span>
                      {reachedLimit && (
                        <span className="text-[11px] text-slate-500">
                          Klik pilihan terpilih untuk mengganti jawaban
                        </span>
                      )}
                    </div>
                    {currentOptions.map((opt) => {
                      const isChecked = currentList.includes(opt.text);
                      const isDisabledOption = !isChecked && reachedLimit;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleTogglePGK(opt.text)}
                          disabled={isDisabledOption}
                          className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                            isChecked
                              ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-semibold ring-1 ring-emerald-500 cursor-pointer'
                              : isDisabledOption
                              ? 'border-slate-200 bg-slate-50/70 text-slate-400 opacity-60 cursor-not-allowed'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 cursor-pointer'
                          }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                              isChecked
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isChecked ? <Check className="w-4 h-4" /> : opt.id}
                          </div>
                          <span className="text-xs sm:text-sm mt-0.5 leading-normal flex-1">
                            {opt.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Tampilan Opsi Jawaban: PGK Kategori (Benar / Salah) */}
              {currentQ.type === 'pgk_kategori' && (
                <div className="space-y-3">
                  {(currentQ.statements || []).map((st, sIdx) => {
                    const ansMap =
                      typeof answers[currentIndex] === 'object' && !Array.isArray(answers[currentIndex])
                        ? (answers[currentIndex] as Record<string, boolean>)
                        : {};
                    const currentVal = ansMap[st.id];

                    return (
                      <div
                        key={st.id}
                        className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/60"
                      >
                        <p className="text-xs sm:text-sm text-slate-800 font-medium mb-3">
                          <span className="font-bold text-blue-700 mr-1.5">
                            {sIdx + 1}.
                          </span>
                          {st.text}
                        </p>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleSetCategoryStatement(st.id, true)}
                            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                              currentVal === true
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>BENAR</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetCategoryStatement(st.id, false)}
                            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                              currentVal === false
                                ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>SALAH</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tombol Aksi Bawah: Sebelumnya & Berikutnya */}
            <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100 gap-3">
              <button
                id="btn-prev-question"
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>

              {currentIndex < totalQuestions - 1 ? (
                <button
                  id="btn-next-question"
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="btn-finish-test-prompt"
                  type="button"
                  onClick={() => setShowConfirmModal(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-md cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Jawaban</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Grid Navigasi Nomor Soal & Ringkasan */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center justify-between">
              <span>Nomor Soal Ujian</span>
              <span className="text-[11px] font-semibold text-slate-500">{totalQuestions} Butir</span>
            </h4>

            {/* Romawi I: Pilihan Ganda */}
            {shuffledQuestions.some((q) => q.type === 'pg') && (
              <div className="mb-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700 mb-1.5">
                  {hasMultipleTypes ? 'Romawi I • Pilihan Ganda (1 Poin)' : 'Pilihan Ganda (1 Poin)'}
                </p>
                <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-1.5">
                  {shuffledQuestions.map((q, i) => {
                    if (q.type !== 'pg') return null;
                    const isCurrent = currentIndex === i;
                    const isAnswered = isQuestionAnswered(i);

                    let btnClass = 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
                    if (isAnswered) {
                      btnClass = 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700';
                    }
                    if (isCurrent) {
                      btnClass = 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300 font-extrabold';
                    }

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCurrentIndex(i)}
                        className={`h-8 rounded-lg font-bold text-xs flex items-center justify-center border transition-all cursor-pointer ${btnClass}`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Romawi II: Pilihan Ganda Kompleks */}
            {shuffledQuestions.some((q) => q.type !== 'pg') && (
              <div className="mb-4 pt-2 border-t border-slate-100">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
                  Romawi II • PG Kompleks ({pgkDefaultBobot} Poin)
                </p>
                <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-1.5">
                  {shuffledQuestions.map((q, i) => {
                    if (q.type === 'pg') return null;
                    const isCurrent = currentIndex === i;
                    const isAnswered = isQuestionAnswered(i);

                    let btnClass = 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
                    if (isAnswered) {
                      btnClass = 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700';
                    }
                    if (isCurrent) {
                      btnClass = 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300 font-extrabold';
                    }

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCurrentIndex(i)}
                        className={`h-8 rounded-lg font-bold text-xs flex items-center justify-center border transition-all cursor-pointer ${btnClass}`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Keterangan Warna */}
            <div className="space-y-1.5 pt-3 border-t border-slate-100 text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-600" />
                <span>Soal Sedang Dikerjakan</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-600" />
                <span>Sudah Dijawab ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-200" />
                <span>Belum Dijawab ({totalQuestions - answeredCount})</span>
              </div>
              <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 flex items-center gap-1">
                  <Shuffle className="w-3 h-3 text-indigo-500" />
                  Kode Paket Unik
                </span>
                <span className="font-mono font-bold text-indigo-700">{packetCode}</span>
              </div>
            </div>

            {/* Tombol Kirim Utama */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <button
                id="btn-sidebar-submit"
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  allAnswered
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>
                  {allAnswered ? 'Selesai & Kirim Jawaban' : 'Kirim Jawaban'}
                </span>
              </button>

              {!allAnswered && (
                <p className="mt-2 text-[11px] text-amber-700 text-center font-medium">
                  Harap jawab seluruh {totalQuestions} soal sebelum mengirim.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Konfirmasi Kirim Jawaban */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Konfirmasi Pengiriman Jawaban
                </h3>
                <p className="text-xs text-slate-500">
                  Periksa kembali kepastian jawaban Anda
                </p>
              </div>
            </div>

            {!allAnswered ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs mb-5">
                <p className="font-bold mb-1">Peringatan: Belum Semua Soal Dijawab!</p>
                <p>
                  Anda baru menjawab <span className="font-bold">{answeredCount}</span> dari {totalQuestions} butir soal. Sesuai ketentuan, Anda tidak dapat mengirim tes sebelum seluruh soal terjawab.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs mb-5 space-y-1">
                <p className="font-bold">Apakah Anda yakin ingin mengirim jawaban?</p>
                <p>
                  Setelah dikirim, nilai akan dihitung dan tersimpan secara permanen ke rekap Google Spreadsheet sekolah.
                </p>
              </div>
            )}

            {submitError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs mb-4">
                <p className="font-bold mb-1 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Gagal Mengirim Data
                </p>
                <p>{submitError}</p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                id="btn-cancel-submit"
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setShowConfirmModal(false);
                  setSubmitError(null);
                }}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal / Kembali ke Soal
              </button>

              {allAnswered && (
                <button
                  id="btn-confirm-submit-answers"
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmSubmit}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengirim ke Server...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Ya, Kirim Jawaban</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1. OVERLAY PEMBLOKIR: MODE LAYAR PENUH (RAMAH PEMULIHAN JIKA LAYAR HP SEMPAT PADAM SAAT MENGHITUNG) */}
      {strictSecurityMode && isFullscreenBlocked && !warningModal && !isFinishedRef.current && !isAutoSubmitting && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 text-center space-y-4 ${
              isIdleSleepRecovery ? 'border-blue-500' : 'border-red-500'
            }`}
          >
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-inner ${
                isIdleSleepRecovery
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-red-100 text-red-600'
              }`}
            >
              {isIdleSleepRecovery ? (
                <Smartphone className="w-9 h-9" />
              ) : (
                <ShieldAlert className="w-9 h-9" />
              )}
            </div>

            <div>
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border mb-2 ${
                  isIdleSleepRecovery
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}
              >
                {isIdleSleepRecovery
                  ? 'Layar Sempat Padam • Tidak Dihitung Pelanggaran'
                  : 'Peringatan Integritas Ujian'}
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                {isIdleSleepRecovery
                  ? 'Lanjutkan Ujian dalam Mode Layar Penuh'
                  : 'Ujian Harus Dikerjakan dalam Mode Layar Penuh!'}
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {isIdleSleepRecovery
                  ? 'Sistem mendeteksi layar perangkat sempat padam otomatis saat Anda sedang membaca soal. Pelanggaran tidak bertambah; silakan aktifkan kembali layar penuh untuk melanjutkan.'
                  : 'Untuk menjaga integritas dan ketertiban evaluasi, tes hanya dapat dikerjakan dalam tampilan layar penuh tanpa gangguan aplikasi lain.'}
              </p>
            </div>

            {isIdleSleepRecovery ? (
              <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-900 text-left flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Status aman: <strong>Tidak ada pelanggaran ditambahkan</strong> (Pelanggaran saat ini: {violationCount}/3). Layar akan dijaga tetap menyala kembali.
                </span>
              </div>
            ) : (
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 text-left flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Menekan tombol <strong>Esc</strong> atau berpindah aplikasi saat aktif terekam oleh sistem pengawasan guru.
                </span>
              </div>
            )}

            <button
              id="btn-resume-fullscreen"
              type="button"
              onClick={async () => {
                lastInteractionAtRef.current = Date.now();
                isIdleSleepRecoveryRef.current = false;
                setIsIdleSleepRecovery(false);
                await acquireWakeLock();
                const success = await enterFullscreen();
                if (success || isFullscreenActive() || !isFullscreenSupported()) {
                  hasEnteredFullscreenRef.current = true;
                  setIsFullscreenBlocked(false);
                }
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Maximize2 className="w-5 h-5" />
              <span>Aktifkan Layar Penuh &amp; Lanjutkan</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. MODAL PERINGATAN DETEKSI PINDAH TAB / ESC KELUAR FULLSCREEN (PELANGGARAN 1 DAN 2) */}
      {warningModal && !isAutoSubmitting && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            className={`bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border-2 text-center space-y-4 ${
              warningModal.level === 2 ? 'border-red-600' : 'border-amber-500'
            }`}
          >
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
                warningModal.level === 2 ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
              }`}
            >
              <AlertTriangle className="w-9 h-9 animate-bounce" />
            </div>

            <div>
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 ${
                  warningModal.level === 2
                    ? 'bg-red-100 text-red-800 border border-red-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {warningModal.level === 1 ? 'Peringatan 1 dari 3' : 'Peringatan Darurat 2 dari 3'}
              </span>

              <h3 className="text-base sm:text-lg font-black text-slate-900">
                {warningModal.level === 1
                  ? 'Anda Terdeteksi Melakukan Pelanggaran!'
                  : 'Segera Kembali ke Soal Ujian!'}
              </h3>

              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {warningModal.level === 1
                  ? 'Aktivitas keluar layar penuh (menekan Esc) atau meninggalkan halaman ujian terekam oleh sistem pengawas (1 dari batas 3 kali). Harap tetap fokus pada lembar soal.'
                  : 'PERINGATAN DARURAT: Anda telah melakukan 2 pelanggaran! Satu kali lagi keluar layar penuh atau meninggalkan ujian, maka lembar soal langsung DIKUNCI dan jawaban dikirim otomatis (Auto-Submit)!'}
              </p>

              {warningModal.reason && (
                <div className="mt-2.5 py-1.5 px-3 bg-red-50 text-red-700 rounded-lg text-xs font-semibold text-center border border-red-200">
                  {warningModal.reason}
                </div>
              )}

              <div className="mt-2 py-1 px-3 bg-slate-100 rounded-lg text-[11px] text-slate-600 font-mono inline-block">
                Waktu Pelanggaran: {warningModal.time}
              </div>
            </div>

            <button
              id="btn-dismiss-warning"
              type="button"
              onClick={async () => {
                setWarningModal(null);
                lastInteractionAtRef.current = Date.now();
                isIdleSleepRecoveryRef.current = false;
                setIsIdleSleepRecovery(false);
                await acquireWakeLock();
                if (strictSecurityMode && isFullscreenSupported()) {
                  const success = await enterFullscreen();
                  if (success || isFullscreenActive()) {
                    hasEnteredFullscreenRef.current = true;
                    setIsFullscreenBlocked(false);
                  }
                }
              }}
              className={`w-full py-3.5 px-5 rounded-2xl font-black text-xs sm:text-sm text-white shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 ${
                warningModal.level === 2
                  ? 'bg-red-600 hover:bg-red-700 shadow-red-600/30'
                  : 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/30'
              }`}
            >
              <Maximize2 className="w-4 h-4" />
              <span>
                {warningModal.level === 1
                  ? 'Aktifkan Layar Penuh & Lanjutkan Ujian'
                  : 'Aktifkan Layar Penuh & Kembali ke Soal Sekarang'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* 3. OVERLAY AUTO-SUBMIT: PELANGGARAN MAKSIMUM (3 DARI 3) */}
      {isAutoSubmitting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border-2 border-red-600 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-red-100 text-red-800 border border-red-300 mb-2">
                Batas Pelanggaran Tercapai (3/3)
              </span>
              <h3 className="text-lg font-black text-slate-900">
                Ujian Dihentikan Otomatis oleh Sistem!
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Anda telah terdeteksi meninggalkan halaman ujian sebanyak <strong>3 kali</strong>. Sesuai ketentuan pengawasan, ujian dikunci dan jawaban yang telah Anda isi otomatis dikirim ke server.
              </p>
            </div>

            <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-800 font-medium">
              Status: <strong>Dihentikan oleh Sistem karena Pelanggaran Berpindah Tab</strong>
            </div>

            <div className="flex items-center justify-center gap-2.5 text-xs font-bold text-slate-600 pt-2">
              <Loader2 className="w-5 h-5 animate-spin text-red-600" />
              <span>Menyimpan hasil ke Google Spreadsheet...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

