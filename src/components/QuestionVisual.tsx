import React, { useState } from 'react';
import { QuestionDiagramId } from '../types';
import { ImageOff, ZoomIn, X } from 'lucide-react';

interface QuestionVisualProps {
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  imageStyle?: 'photo' | 'script';
  diagramId?: QuestionDiagramId;
  compact?: boolean;
}

/**
 * Diagram Vektor Matematika Akurat:
 * Soal 3 — Tepat 5 buah apel merah dan 7 buah jeruk oranye di dalam keranjang.
 */
const DiagramQ3Fruits: React.FC = () => (
  <svg
    viewBox="0 0 640 250"
    role="img"
    aria-label="Diagram keranjang berisi tepat 5 buah apel dan 7 buah jeruk"
    className="w-full h-auto block"
  >
    <rect x="0" y="0" width="640" height="250" rx="14" fill="#F8FAFC" />

    {/* Bingkai Keranjang */}
    <rect x="24" y="20" width="592" height="178" rx="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
    <line x1="300" y1="36" x2="300" y2="182" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="5 5" />

    {/* Judul Kelompok Kiri: 5 Apel */}
    <rect x="44" y="34" width="112" height="26" rx="6" fill="#FEF2F2" stroke="#FECACA" strokeWidth="1" />
    <text x="100" y="51" textAnchor="middle" fill="#B91C1C" fontSize="12.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
      5 Buah Apel
    </text>

    {/* 5 Apel Merah Akurat (Baris 1: 3 apel, Baris 2: 2 apel) */}
    {[
      { cx: 88, cy: 96 },
      { cx: 158, cy: 96 },
      { cx: 228, cy: 96 },
      { cx: 123, cy: 150 },
      { cx: 193, cy: 150 },
    ].map((pos, idx) => (
      <g key={`apple-${idx}`} transform={`translate(${pos.cx}, ${pos.cy})`}>
        {/* Tubuh apel */}
        <path
          d="M 0,-16 C -11,-22 -21,-11 -19,3 C -17,16 -8,21 0,18 C 8,21 17,16 19,3 C 21,-11 11,-22 0,-16 Z"
          fill="#DC2626"
          stroke="#991B1B"
          strokeWidth="1.2"
        />
        {/* Kilau */}
        <ellipse cx="-7" cy="-4" rx="3.5" ry="6" fill="#FCA5A5" opacity="0.55" transform="rotate(-18 -7 -4)" />
        {/* Tangkai */}
        <path d="M 0,-15 Q 2,-22 5,-24" stroke="#78350F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* Daun */}
        <path d="M 2,-19 Q 12,-25 14,-16 Q 7,-13 2,-19 Z" fill="#16A34A" stroke="#15803D" strokeWidth="0.8" />
      </g>
    ))}

    {/* Judul Kelompok Kanan: 7 Jeruk */}
    <rect x="322" y="34" width="120" height="26" rx="6" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1" />
    <text x="382" y="51" textAnchor="middle" fill="#C2410C" fontSize="12.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
      7 Buah Jeruk
    </text>

    {/* 7 Jeruk Oranye Akurat (Baris 1: 4 jeruk, Baris 2: 3 jeruk) */}
    {[
      { cx: 356, cy: 96 },
      { cx: 422, cy: 96 },
      { cx: 488, cy: 96 },
      { cx: 554, cy: 96 },
      { cx: 389, cy: 150 },
      { cx: 455, cy: 150 },
      { cx: 521, cy: 150 },
    ].map((pos, idx) => (
      <g key={`orange-${idx}`} transform={`translate(${pos.cx}, ${pos.cy})`}>
        <circle cx="0" cy="1" r="18" fill="#F97316" stroke="#C2410C" strokeWidth="1.2" />
        <ellipse cx="-6" cy="-5" rx="4" ry="5.5" fill="#FDBA74" opacity="0.55" transform="rotate(-20 -6 -5)" />
        <circle cx="6" cy="5" r="1.1" fill="#C2410C" opacity="0.55" />
        <circle cx="9" cy="-2" r="1.1" fill="#C2410C" opacity="0.55" />
        <circle cx="2" cy="9" r="1.1" fill="#C2410C" opacity="0.55" />
        {/* Pangkal & Daun kecil */}
        <circle cx="0" cy="-16" r="2.2" fill="#15803D" />
        <path d="M 1,-17 Q 10,-24 13,-16 Q 6,-12 1,-17 Z" fill="#22C55E" stroke="#15803D" strokeWidth="0.8" />
      </g>
    ))}

    {/* Catatan Bawah */}
    <text x="320" y="226" textAnchor="middle" fill="#334155" fontSize="12.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
      Isi Keranjang: 5 Apel (kiri) dan 7 Jeruk (kanan)
    </text>
  </svg>
);

/**
 * Diagram Vektor Matematika Akurat:
 * Soal 15 — Persegi panjang dengan rasio panjang : lebar = 7 : 4 dan lebar = 16 cm.
 */
const DiagramQ15Rectangle: React.FC = () => (
  <svg
    viewBox="0 0 640 260"
    role="img"
    aria-label="Diagram persegi panjang dengan lebar 16 cm, panjang ditanyakan, dan rasio panjang banding lebar 7 banding 4"
    className="w-full h-auto block"
  >
    <defs>
      <pattern id="grid-q15" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
      </pattern>
      <marker id="arrow-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0284C7" />
      </marker>
      <marker id="arrow-emerald" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#059669" />
      </marker>
    </defs>

    <rect x="0" y="0" width="640" height="260" rx="14" fill="#F8FAFC" />
    <rect x="16" y="16" width="608" height="228" rx="10" fill="url(#grid-q15)" stroke="#E2E8F0" strokeWidth="1" />

    {/* Persegi panjang proporsi tepat 7 : 4 (280px x 160px) */}
    <rect
      x="148"
      y="62"
      width="280"
      height="160"
      fill="#EFF6FF"
      stroke="#1D4ED8"
      strokeWidth="2.5"
    />

    {/* Tanda siku-siku di sudut kiri bawah & kanan bawah */}
    <path d="M 148 206 L 164 206 L 164 222" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
    <path d="M 412 222 L 412 206 L 428 206" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />

    {/* Garis ukur atas: Panjang = ? */}
    <line
      x1="154"
      y1="44"
      x2="422"
      y2="44"
      stroke="#0284C7"
      strokeWidth="1.8"
      markerStart="url(#arrow-blue)"
      markerEnd="url(#arrow-blue)"
    />
    <rect x="220" y="24" width="136" height="24" rx="6" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.2" />
    <text x="288" y="40" textAnchor="middle" fill="#0369A1" fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
      Panjang = ? cm
    </text>

    {/* Garis ukur kanan: Lebar = 16 cm */}
    <line
      x1="448"
      y1="68"
      x2="448"
      y2="216"
      stroke="#059669"
      strokeWidth="1.8"
      markerStart="url(#arrow-emerald)"
      markerEnd="url(#arrow-emerald)"
    />
    <rect x="462" y="122" width="132" height="40" rx="8" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.2" />
    <text x="528" y="140" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
      Lebar = 16 cm
    </text>
    <text x="528" y="155" textAnchor="middle" fill="#065F46" fontSize="11" fontWeight="600" fontFamily="monospace">
      (4 bagian)
    </text>

    {/* Informasi Rasio di Tengah Bangun */}
    <rect x="198" y="114" width="180" height="56" rx="10" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.5" />
    <text x="288" y="137" textAnchor="middle" fill="#1E3A8A" fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
      Rasio Panjang : Lebar
    </text>
    <text x="288" y="159" textAnchor="middle" fill="#1D4ED8" fontSize="16" fontWeight="800" fontFamily="monospace">
      7 : 4
    </text>
  </svg>
);

/**
 * Diagram Vektor Matematika Akurat:
 * Soal 29 — Campuran cat biru muda: 3 L cat putih + 2 L cat biru → 20 L cat biru muda.
 */
const DiagramQ29Paint: React.FC = () => (
  <svg
    viewBox="0 0 640 245"
    role="img"
    aria-label="Diagram campuran cat: 3 liter cat putih ditambah 2 liter cat biru menghasilkan takaran warna biru muda untuk target 20 liter"
    className="w-full h-auto block"
  >
    <rect x="0" y="0" width="640" height="245" rx="14" fill="#F8FAFC" />
    <rect x="18" y="16" width="604" height="213" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />

    {/* Kaleng 1: Cat Putih (3 Liter = 3 segmen) */}
    <g transform="translate(52, 46)">
      <rect x="14" y="14" width="96" height="114" rx="8" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
      <rect x="8" y="8" width="108" height="12" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
      {/* 3 segmen liter putih */}
      <rect x="18" y="96" width="88" height="28" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
      <rect x="18" y="66" width="88" height="28" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
      <rect x="18" y="36" width="88" height="28" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
      <text x="62" y="54" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="monospace">1 L</text>
      <text x="62" y="84" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="monospace">1 L</text>
      <text x="62" y="114" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="monospace">1 L</text>
      <text x="62" y="148" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        Cat Putih
      </text>
      <text x="62" y="165" textAnchor="middle" fill="#475569" fontSize="11.5" fontWeight="700" fontFamily="monospace">
        3 Liter
      </text>
    </g>

    {/* Tanda Tambah (+) */}
    <g transform="translate(198, 108)">
      <circle cx="0" cy="0" r="16" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
      <text x="0" y="6" textAnchor="middle" fill="#1D4ED8" fontSize="22" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">+</text>
    </g>

    {/* Kaleng 2: Cat Biru (2 Liter = 2 segmen) */}
    <g transform="translate(232, 46)">
      <rect x="14" y="14" width="96" height="114" rx="8" fill="#F8FAFC" stroke="#1D4ED8" strokeWidth="2" />
      <rect x="8" y="8" width="108" height="12" rx="4" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1.5" />
      {/* 2 segmen liter biru */}
      <rect x="18" y="96" width="88" height="28" fill="#0284C7" stroke="#0369A1" strokeWidth="1" />
      <rect x="18" y="66" width="88" height="28" fill="#0284C7" stroke="#0369A1" strokeWidth="1" />
      <text x="62" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="monospace">1 L</text>
      <text x="62" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="monospace">1 L</text>
      <text x="62" y="148" textAnchor="middle" fill="#0369A1" fontSize="12.5" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        Cat Biru
      </text>
      <text x="62" y="165" textAnchor="middle" fill="#0284C7" fontSize="11.5" fontWeight="700" fontFamily="monospace">
        2 Liter
      </text>
    </g>

    {/* Panah Hasil Campuran */}
    <g transform="translate(384, 108)">
      <line x1="-18" y1="0" x2="22" y2="0" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
      <polyline points="14,-8 24,0 14,8" fill="none" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <text x="4" y="-14" textAnchor="middle" fill="#64748B" fontSize="10.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        Rasio 3 : 2
      </text>
    </g>

    {/* Ember Besar Target: 20 Liter Cat Biru Muda */}
    <g transform="translate(432, 34)">
      <path
        d="M 12,24 L 148,24 L 138,140 Q 137,148 128,148 L 32,148 Q 23,148 22,140 Z"
        fill="#BAE6FD"
        stroke="#0284C7"
        strokeWidth="2.2"
      />
      <rect x="6" y="14" width="148" height="14" rx="5" fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.8" />
      <rect x="30" y="54" width="100" height="62" rx="8" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1.2" />
      <text x="80" y="75" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        Target Total
      </text>
      <text x="80" y="96" textAnchor="middle" fill="#0C4A6E" fontSize="16" fontWeight="800" fontFamily="monospace">
        20 Liter
      </text>
      <text x="80" y="111" textAnchor="middle" fill="#0284C7" fontSize="10.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        Cat Putih = ? L
      </text>
      <text x="80" y="168" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        Cat Biru Muda
      </text>
    </g>
  </svg>
);

/**
 * Diagram Vektor Matematika Akurat:
 * Soal 30 — Perpustakaan: 3/8 buku fiksi, sisanya 5/8 buku nonfiksi, selisih 150 buah.
 */
const DiagramQ30Books: React.FC = () => {
  const blockW = 54;
  const blockH = 38;
  const startX = 148;

  return (
    <svg
      viewBox="0 0 640 250"
      role="img"
      aria-label="Diagram pita pecahan: Buku Fiksi 3 per 8 bagian, Buku Nonfiksi sisanya 5 per 8 bagian, selisih 2 bagian sama dengan 150 buah"
      className="w-full h-auto block"
    >
      <defs>
        <pattern id="hatch-diff-q30" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="#FEF3C7" />
          <line x1="0" y1="0" x2="0" y2="8" stroke="#D97706" strokeWidth="2" opacity="0.35" />
        </pattern>
      </defs>

      <rect x="0" y="0" width="640" height="250" rx="14" fill="#F8FAFC" />
      <rect x="18" y="16" width="604" height="218" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />

      {/* Judul Kecil Diagram */}
      <text x="36" y="42" fill="#334155" fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        Model Pita Bagian Buku Perpustakaan (Total = 8/8 Bagian)
      </text>

      {/* Baris 1: Buku Fiksi (3 bagian dari 8) */}
      <text x="36" y="88" fill="#1E40AF" fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        Buku Fiksi
      </text>
      <text x="36" y="105" fill="#3B82F6" fontSize="11" fontWeight="700" fontFamily="monospace">
        (3/8 bagian = ?)
      </text>

      {[0, 1, 2].map((i) => (
        <g key={`fiksi-${i}`}>
          <rect
            x={startX + i * (blockW + 4)}
            y="66"
            width={blockW}
            height={blockH}
            rx="6"
            fill="#DBEAFE"
            stroke="#2563EB"
            strokeWidth="1.8"
          />
          <text
            x={startX + i * (blockW + 4) + blockW / 2}
            y="89"
            textAnchor="middle"
            fill="#1E3A8A"
            fontSize="12"
            fontWeight="800"
            fontFamily="monospace"
          >
            1/8
          </text>
        </g>
      ))}

      {/* Baris 2: Buku Nonfiksi (5 bagian dari 8) */}
      <text x="36" y="152" fill="#065F46" fontSize="13" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
        Nonfiksi
      </text>
      <text x="36" y="169" fill="#059669" fontSize="11" fontWeight="700" fontFamily="monospace">
        (Sisa bagian)
      </text>

      {[0, 1, 2, 3, 4].map((i) => {
        const isDiff = i >= 3;
        return (
          <g key={`nonfiksi-${i}`}>
            <rect
              x={startX + i * (blockW + 4)}
              y="130"
              width={blockW}
              height={blockH}
              rx="6"
              fill={isDiff ? 'url(#hatch-diff-q30)' : '#D1FAE5'}
              stroke={isDiff ? '#D97706' : '#059669'}
              strokeWidth="1.8"
            />
            <text
              x={startX + i * (blockW + 4) + blockW / 2}
              y="153"
              textAnchor="middle"
              fill={isDiff ? '#92400E' : '#065F46'}
              fontSize="12"
              fontWeight="800"
              fontFamily="monospace"
            >
              1/8
            </text>
          </g>
        );
      })}

      {/* Garis putus-putus batas 3 bagian */}
      <line
        x1={startX + 3 * (blockW + 4) - 2}
        y1="60"
        x2={startX + 3 * (blockW + 4) - 2}
        y2="176"
        stroke="#94A3B8"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      {/* Kurung Selisih 2 bagian = 150 buah */}
      <path
        d={`M ${startX + 3 * (blockW + 4)} 176 L ${startX + 3 * (blockW + 4)} 188 L ${startX + 5 * (blockW + 4) - 4} 188 L ${startX + 5 * (blockW + 4) - 4} 176`}
        fill="none"
        stroke="#D97706"
        strokeWidth="2"
      />
      <rect
        x={startX + 3 * (blockW + 4) - 6}
        y="194"
        width="126"
        height="26"
        rx="6"
        fill="#FFFBEB"
        stroke="#FCD34D"
        strokeWidth="1.2"
      />
      <text
        x={startX + 4 * (blockW + 4) - 1}
        y="211"
        textAnchor="middle"
        fill="#B45309"
        fontSize="11.5"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        Selisih = 150 buah
      </text>

      {/* Legenda Kanan Atas */}
      <g transform="translate(462, 64)">
        <rect x="0" y="0" width="140" height="52" rx="8" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
        <text x="12" y="21" fill="#475569" fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
          Total Keseluruhan:
        </text>
        <text x="12" y="40" fill="#0F172A" fontSize="11.5" fontWeight="800" fontFamily="monospace">
          3/8 + 5/8 = 8/8
        </text>
      </g>
    </svg>
  );
};

const renderDiagram = (diagramId: QuestionDiagramId) => {
  switch (diagramId) {
    case 'q3_fruits':
      return <DiagramQ3Fruits />;
    case 'q15_rectangle':
      return <DiagramQ15Rectangle />;
    case 'q29_paint':
      return <DiagramQ29Paint />;
    case 'q30_books':
      return <DiagramQ30Books />;
    default:
      return null;
  }
};

export const QuestionVisual: React.FC<QuestionVisualProps> = ({
  imageUrl,
  imageAlt,
  imageCaption,
  imageStyle = 'photo',
  diagramId,
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  if (!imageUrl && !diagramId) {
    return null;
  }

  const isDiagram = Boolean(diagramId);
  const isScript = imageStyle === 'script';
  const labelText =
    imageCaption ||
    imageAlt ||
    (isDiagram
      ? 'Diagram Pendukung Soal'
      : isScript
      ? 'Sesuratan Aksara Bali'
      : 'Ilustrasi Pendukung Soal');

  return (
    <>
      <figure
        className={`rounded-2xl border border-slate-200 bg-slate-50/90 overflow-hidden ${
          compact ? 'max-w-md my-2.5' : 'max-w-lg mx-auto mb-5'
        }`}
      >
        {/* Area Media (Klik untuk memperbesar) */}
        <button
          type="button"
          onClick={() => setIsZoomOpen(true)}
          className="group relative block w-full text-left focus:outline-none cursor-zoom-in"
          title="Klik untuk memperbesar gambar"
        >
          {isDiagram && diagramId ? (
            <div className={compact ? 'p-2.5 bg-white' : 'p-3 sm:p-4 bg-white'}>
              {renderDiagram(diagramId)}
            </div>
          ) : !imgError && imageUrl ? (
            isScript ? (
              <div
                className={`relative bg-white flex items-center justify-center ${
                  compact ? 'px-4 py-3' : 'px-6 py-5 sm:py-6'
                }`}
              >
                <img
                  src={imageUrl}
                  alt={imageAlt || labelText}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setImgError(true)}
                  className={`w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] ${
                    compact ? 'h-16 sm:h-20' : 'h-20 sm:h-28'
                  }`}
                />
              </div>
            ) : (
              <div className="relative bg-white overflow-hidden">
                <img
                  src={imageUrl}
                  alt={imageAlt || labelText}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setImgError(true)}
                  className={`w-full object-cover transition-transform duration-300 group-hover:scale-[1.015] ${
                    compact ? 'max-h-52' : 'max-h-72 sm:max-h-80'
                  }`}
                />
              </div>
            )
          ) : (
            <div className="py-10 px-6 bg-slate-100 flex flex-col items-center justify-center text-slate-500 gap-2 text-center">
              <ImageOff className="w-7 h-7 text-slate-400" />
              <span className="text-xs font-semibold text-slate-600">{labelText}</span>
              <span className="text-[11px] text-slate-400">
                Visual gambar tidak tersedia saat ini.
              </span>
            </div>
          )}

          {/* Ikon Perbesar Halus di Pojok Kanan Atas */}
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-[11px] font-semibold opacity-90 group-hover:opacity-100 transition-opacity backdrop-blur-xs">
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Perbesar</span>
          </span>
        </button>

        {/* Caption & Tag Jenis Visual */}
        <figcaption className="px-3.5 py-2 border-t border-slate-200/80 bg-slate-50 flex items-center justify-between gap-2 text-[11px] text-slate-600">
          <span className="font-medium leading-snug">{labelText}</span>
          <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-blue-700">
            {isDiagram ? 'Diagram' : isScript ? 'Aksara Bali' : 'Ilustrasi'}
          </span>
        </figcaption>
      </figure>

      {/* Lightbox Modal Perbesar Visual */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={labelText}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
              <div className="min-w-0">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700 block">
                  {isDiagram
                    ? 'Diagram Pendukung Soal'
                    : isScript
                    ? 'Sesuratan Aksara Bali'
                    : 'Ilustrasi Pendukung Soal'}
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{labelText}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                className="p-2 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-700 transition-colors cursor-pointer shrink-0"
                aria-label="Tutup pratinjau gambar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 bg-white flex items-center justify-center max-h-[78vh] overflow-auto">
              {isDiagram && diagramId ? (
                <div className="w-full max-w-2xl">{renderDiagram(diagramId)}</div>
              ) : !imgError && imageUrl ? (
                <img
                  src={imageUrl}
                  alt={imageAlt || labelText}
                  referrerPolicy="no-referrer"
                  className={
                    isScript
                      ? 'h-36 sm:h-48 w-auto max-w-full object-contain'
                      : 'max-w-full max-h-[68vh] rounded-xl object-contain'
                  }
                />
              ) : (
                <div className="py-12 px-6 text-center text-slate-500">
                  <ImageOff className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                  <p className="text-sm font-semibold">{labelText}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
