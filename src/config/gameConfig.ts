/**
 * ============================================================================
 * KONFIGURASI UTAMA MEDIA PEMBELAJARAN (MUDAH DIEDIT GURU)
 * ============================================================================
 * Guru dapat mengubah identitas sekolah, aturan poin/nyawa/ambang lulus,
 * daftar lencana, bank soal per level, kunci jawaban, petunjuk (hint),
 * dan penjelasan ilmiah langsung di file ini.
 */

export type ChallengeType =
  | 'mcq'
  | 'boolean'
  | 'match'
  | 'sort_order'
  | 'short_answer'
  | 'slider_predict'
  | 'filtration_sim';

export type VisualId =
  | 'particles_compare'
  | 'seawater_beaker'
  | 'river_suspension'
  | 'atom_gold'
  | 'conductivity_test'
  | 'mercury_thermometer'
  | 'iron_sand'
  | 'periodic_map'
  | 'gold_karat'
  | 'water_reaction'
  | 'water_molecule'
  | 'salt_reaction'
  | 'rusting_nail'
  | 'electrolysis'
  | 'three_mixtures'
  | 'filtration_funnel'
  | 'filtration_residue'
  | 'distillation_kit'
  | 'ethanol_water'
  | 'salt_evaporation'
  | 'gold_steps'
  | 'magnet_gold'
  | 'sieve_pores'
  | 'gold_panning'
  | 'clear_water_microscope';

export interface BaseChallenge {
  id: string;
  type: ChallengeType;
  conceptCode: 'TP-5.1' | 'TP-5.2' | 'TP-5.3' | 'TP-5.4';
  conceptLabel: string;
  bloomLevel: 'C1 Mengingat' | 'C2 Memahami' | 'C3 Menerapkan' | 'C4 Menganalisis';
  prompt: string;
  visual?: VisualId;
  hints: [string, string];
  explanation: string;
}

export interface McqChallenge extends BaseChallenge {
  type: 'mcq';
  options: { id: string; label: string; sublabel?: string }[];
  correctOptionId: string;
}

export interface BooleanChallenge extends BaseChallenge {
  type: 'boolean';
  statement: string;
  correctAnswer: boolean;
}

export interface MatchChallenge extends BaseChallenge {
  type: 'match';
  instruction: string;
  categories: { id: string; label: string; cue: string }[];
  items: { id: string; label: string; formula?: string; correctCategoryId: string }[];
}

export interface SortOrderChallenge extends BaseChallenge {
  type: 'sort_order';
  instruction: string;
  steps: { id: string; label: string; detail: string }[];
  /** Urutan id yang benar dari langkah pertama ke terakhir */
  correctOrder: string[];
}

export interface ShortAnswerChallenge extends BaseChallenge {
  type: 'short_answer';
  placeholder: string;
  unit?: string;
  quickChips?: string[];
  acceptedAnswers: string[];
  displayAnswer: string;
}

export interface SliderPredictChallenge extends BaseChallenge {
  type: 'slider_predict';
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initialValue: number;
  correctMin: number;
  correctMax: number;
  idealValue: number;
  scaleMarks: { value: number; label: string }[];
  scenario: 'karat' | 'distillation' | 'sieve';
}

export interface FiltrationSimChallenge extends BaseChallenge {
  type: 'filtration_sim';
  instruction: string;
  /** Urutan id lapisan dari paling ATAS (air masuk) ke paling BAWAH (air keluar) */
  correctLayers: ('gravel' | 'sand' | 'charcoal' | 'cotton')[];
}

export type Challenge =
  | McqChallenge
  | BooleanChallenge
  | MatchChallenge
  | SortOrderChallenge
  | ShortAnswerChallenge
  | SliderPredictChallenge
  | FiltrationSimChallenge;

export interface LevelConfig {
  id: number;
  title: string;
  zoneName: string;
  tpCode: 'TP-5.1' | 'TP-5.2' | 'TP-5.3' | 'TP-5.4';
  tpSummary: string;
  durationMinutes: number;
  difficultyLabel: string;
  mascotIntro: string;
  mechanicsSummary: string;
  accentHex: string;
  challenges: Challenge[];
}

export interface BadgeConfig {
  id: 'first_victory' | 'metal_scout' | 'streak_5' | 'flawless_level' | 'master_chemist';
  title: string;
  description: string;
  symbol: string;
}

export interface PeriodicElement {
  number: number;
  symbol: string;
  name: string;
  category: 'logam' | 'nonlogam' | 'metaloid';
  state25C: 'Padat' | 'Cair' | 'Gas';
  note: string;
}

export interface FilterLayerDef {
  id: 'gravel' | 'sand' | 'charcoal' | 'cotton';
  name: string;
  poreLabel: string;
  traps: string;
  colorClass: string;
  fillHex: string;
  detailHex: string;
}

export const FILTER_LAYERS: Record<FilterLayerDef['id'], FilterLayerDef> = {
  gravel: {
    id: 'gravel',
    name: 'Kerikil Kasar',
    poreLabel: 'Pori besar (2–10 mm)',
    traps: 'Menahan batu kecil, ranting, dan serpihan kasar agar lapisan bawah tidak cepat tersumbat.',
    colorClass: 'bg-stone-300 text-stone-900',
    fillHex: '#A8A29E',
    detailHex: '#57534E',
  },
  sand: {
    id: 'sand',
    name: 'Pasir Kuarsa',
    poreLabel: 'Pori sedang (0,1–1 mm)',
    traps: 'Menyaring pasir halus, serpihan bijih kecil, dan gumpalan lumpur sedang.',
    colorClass: 'bg-amber-200 text-amber-950',
    fillHex: '#FCD34D',
    detailHex: '#B45309',
  },
  charcoal: {
    id: 'charcoal',
    name: 'Arang Aktif',
    poreLabel: 'Pori mikro adsorptif',
    traps: 'Menyerap bau, warna keruh organik, dan sebagian pengotor kimia terlarut.',
    colorClass: 'bg-slate-700 text-white',
    fillHex: '#334155',
    detailHex: '#0F172A',
  },
  cotton: {
    id: 'cotton',
    name: 'Kapas / Kain Halus',
    poreLabel: 'Serat sangat rapat',
    traps: 'Penahan akhir partikel lumpur sangat halus serta menjaga arang tidak ikut jatuh ke filtrat.',
    colorClass: 'bg-sky-50 text-slate-900',
    fillHex: '#F1F5F9',
    detailHex: '#94A3B8',
  },
};

export const GAME_CONFIG = {
  appName: 'Tambang Aurum',
  subtitle: 'Simulasi Filtrasi Tambang Emas',
  school: 'SMP Negeri 10 Jember',
  grade: 'SMP / Kelas 8 / Fase D',
  subject: 'IPA',
  topic: 'Unsur, Senyawa, dan Campuran',
  topicFileSlug: 'UnsurSenyawaCampuran',
  estimatedDuration: '± 120 menit',
  mascotName: 'Prof. Aurum',

  /** Pengaturan aturan gamifikasi (ubah sesuai kebutuhan kelas) */
  rules: {
    basePoints: 10,
    maxSpeedBonus: 5,
    relaxedTargetSeconds: 45,
    passThresholdRatio: 0.6, // Minimal 60% benar (4 dari 6 soal) untuk membuka level berikutnya
    maxLives: 3,
    leaderboardSize: 5,
    streakMultiplierTwo: 3, // Streak >= 3 -> pengali bonus x2
    streakMultiplierThree: 5, // Streak >= 5 -> pengali bonus x3
    starThresholds: {
      one: 0.6,
      two: 0.75,
      three: 0.95,
    },
  },

  learningObjectives: [
    { code: 'TP-5.1', text: 'Membedakan unsur, senyawa, dan campuran berdasarkan komposisi partikel serta sifatnya.' },
    { code: 'TP-5.2', text: 'Mengklasifikasikan unsur logam dan nonlogam serta membaca informasi dasar tabel periodik.' },
    { code: 'TP-5.3', text: 'Menjelaskan bahwa sifat senyawa berbeda dari sifat unsur-unsur penyusunnya.' },
    { code: 'TP-5.4', text: 'Merancang metode pemisahan campuran yang tepat, khususnya simulasi filtrasi tambang emas.' },
  ] as const,

  stepZeroSummary: {
    conceptual:
      'Memahami perbedaan mendasar unsur (tersusun atas satu jenis atom), senyawa (gabungan kimia dua atau lebih jenis unsur dengan perbandingan tetap dan sifat baru), serta campuran (gabungan fisik tanpa perbandingan tetap: larutan, koloid, dan suspensi).',
    procedural:
      'Mengklasifikasikan zat dari kehidupan sehari-hari dan konteks tambang emas, membaca lambang serta letak unsur pada tabel periodik dasar, memprediksi hasil pengujian sifat fisika, dan menyusun tahapan pemisahan campuran secara logis.',
    misconceptions: [
      {
        myth: 'Gas diatomik seperti O₂ dianggap senyawa karena memiliki dua atom.',
        fact: 'O₂ tetap unsur karena tersusun atas satu jenis atom yang sama (atom oksigen).',
      },
      {
        myth: 'Air laut atau udara dianggap zat tunggal karena terlihat seragam.',
        fact: 'Keduanya adalah campuran homogen (larutan) karena komposisinya bisa berubah dan dapat dipisahkan secara fisika.',
      },
      {
        myth: 'Semua unsur logam berwujud padat dan keras pada suhu ruang.',
        fact: 'Sebagian besar memang padat, tetapi raksa (Hg) berwujud cair pada suhu ruang (25°C) dan natrium (Na) bersifat lunak.',
      },
      {
        myth: 'Sifat senyawa adalah rata-rata dari sifat unsur penyusunnya.',
        fact: 'Sifat senyawa berbeda total. Misalnya H₂ mudah terbakar dan O₂ membantu pembakaran, sedangkan H₂O cair dan memadamkan api.',
      },
      {
        myth: 'Penyaringan (filtrasi) dapat memisahkan garam dapur dari air laut.',
        fact: 'Partikel garam terlarut sangat kecil sehingga lolos kertas saring. Pemisahannya membutuhkan evaporasi atau destilasi.',
      },
      {
        myth: 'Air tambang yang sudah tampak jernih setelah difiltrasi pasti langsung aman diminum.',
        fact: 'Filtrasi sederhana hanya menahan padatan tersuspensi; ion logam terlarut dan mikroba dapat tetap lolos sehingga perlu pengujian dan disinfeksi.',
      },
    ],
  },

  badges: [
    {
      id: 'first_victory',
      title: 'Penjelajah Pemula',
      description: 'Menyelesaikan dan lulus Level 1 di Gerbang Lembah Emas.',
      symbol: 'L1',
    },
    {
      id: 'metal_scout',
      title: 'Detektif Logam',
      description: 'Menuntaskan Level 1 dan Level 2 tentang unsur logam & nonlogam.',
      symbol: 'Fe',
    },
    {
      id: 'streak_5',
      title: 'Beruntun 5 Kali',
      description: 'Menjawab 5 tantangan benar berturut-turut tanpa salah.',
      symbol: 'x5',
    },
    {
      id: 'flawless_level',
      title: 'Akurasi Sempurna',
      description: 'Menuntaskan satu level dengan 100% benar tanpa kehilangan hati.',
      symbol: '100',
    },
    {
      id: 'master_chemist',
      title: 'Ahli Filtrasi Emas',
      description: 'Menyelesaikan seluruh 5 level Simulasi Filtrasi Tambang Emas.',
      symbol: 'Au',
    },
  ] as BadgeConfig[],

  periodicTable: [
    { number: 1, symbol: 'H', name: 'Hidrogen', category: 'nonlogam', state25C: 'Gas', note: 'Gas ringan, sangat mudah terbakar; penyusun air (H₂O).' },
    { number: 2, symbol: 'He', name: 'Helium', category: 'nonlogam', state25C: 'Gas', note: 'Gas mulia ringan untuk pengisi balon udara.' },
    { number: 6, symbol: 'C', name: 'Karbon', category: 'nonlogam', state25C: 'Padat', note: 'Terdapat pada arang aktif penyerap warna & bau di filter air.' },
    { number: 7, symbol: 'N', name: 'Nitrogen', category: 'nonlogam', state25C: 'Gas', note: 'Menyusun sekitar 78% campuran udara di atmosfer.' },
    { number: 8, symbol: 'O', name: 'Oksigen', category: 'nonlogam', state25C: 'Gas', note: 'Gas O₂ diperlukan untuk bernapas dan membantu pembakaran.' },
    { number: 11, symbol: 'Na', name: 'Natrium', category: 'logam', state25C: 'Padat', note: 'Logam lunak yang sangat reaktif dengan air; penyusun NaCl.' },
    { number: 12, symbol: 'Mg', name: 'Magnesium', category: 'logam', state25C: 'Padat', note: 'Logam ringan; menyala putih terang saat dibakar.' },
    { number: 13, symbol: 'Al', name: 'Aluminium', category: 'logam', state25C: 'Padat', note: 'Logam ringan, tahan karat, penghantar panas yang baik.' },
    { number: 14, symbol: 'Si', name: 'Silikon', category: 'metaloid', state25C: 'Padat', note: 'Bersifat semikonduktor; bersama oksigen membentuk pasir kuarsa (SiO₂).' },
    { number: 16, symbol: 'S', name: 'Belerang', category: 'nonlogam', state25C: 'Padat', note: 'Padatan kuning rapuh, tidak menghantarkan listrik.' },
    { number: 17, symbol: 'Cl', name: 'Klorin', category: 'nonlogam', state25C: 'Gas', note: 'Gas kuning-kehijauan beracun; bergabung dengan Na menjadi garam dapur.' },
    { number: 20, symbol: 'Ca', name: 'Kalsium', category: 'logam', state25C: 'Padat', note: 'Logam penyusun mineral kapur dan penting bagi tulang.' },
    { number: 26, symbol: 'Fe', name: 'Besi', category: 'logam', state25C: 'Padat', note: 'Dari Latin Ferrum. Kuat, ditarik magnet; sering ada di pasir besi sungai.' },
    { number: 29, symbol: 'Cu', name: 'Tembaga', category: 'logam', state25C: 'Padat', note: 'Logam kemerahan, sangat baik untuk kabel listrik dan campuran aloi emas.' },
    { number: 30, symbol: 'Zn', name: 'Seng', category: 'logam', state25C: 'Padat', note: 'Logam pelapis baja untuk mencegah karat.' },
    { number: 47, symbol: 'Ag', name: 'Perak', category: 'logam', state25C: 'Padat', note: 'Dari Latin Argentum. Penghantar listrik sangat baik dan berkilau putih.' },
    { number: 79, symbol: 'Au', name: 'Emas', category: 'logam', state25C: 'Padat', note: 'Dari Latin Aurum. Tidak mudah berkarat, tidak ditarik magnet, massa jenis 19,3 g/cm³.' },
    { number: 80, symbol: 'Hg', name: 'Raksa', category: 'logam', state25C: 'Cair', note: 'Satu-satunya logam umum yang berwujud cair pada suhu ruang 25°C. Berbahaya bagi lingkungan!' },
  ] as PeriodicElement[],

  levels: [
    {
      id: 1,
      title: 'Gerbang Lembah Emas',
      zoneName: 'Pos 1 · Unsur, Senyawa & Campuran',
      tpCode: 'TP-5.1',
      tpSummary: 'Membedakan unsur, senyawa, dan campuran berdasarkan partikel dan sifatnya.',
      durationMinutes: 20,
      difficultyLabel: 'Dasar',
      mascotIntro:
        'Halo peneliti muda SMP Negeri 10 Jember! Sebelum menyaring bijih emas, mari bedakan dulu mana unsur, senyawa, dan campuran di alam.',
      mechanicsSummary: 'Pilihan ganda SVG, Benar/Salah, Klasifikasi seret-lepas, Isian singkat',
      accentHex: '#059669',
      challenges: [
        {
          id: 'L1-Q1',
          type: 'mcq',
          conceptCode: 'TP-5.1',
          conceptLabel: 'Partikel Unsur vs Senyawa',
          bloomLevel: 'C2 Memahami',
          prompt:
            'Amati model partikel pada empat wadah berikut. Wadah manakah yang menggambarkan UNSUR berbentuk molekul diatomik (seperti gas oksigen O₂)?',
          visual: 'particles_compare',
          options: [
            { id: 'A', label: 'Wadah A', sublabel: 'Dua bulatan biru identik berpasangan' },
            { id: 'B', label: 'Wadah B', sublabel: 'Satu bulatan merah terikat dua putih' },
            { id: 'C', label: 'Wadah C', sublabel: 'Bulatan kuning terpisah bercampur merah' },
            { id: 'D', label: 'Wadah D', sublabel: 'Pasangan merah-putih bercampur biru-biru' },
          ],
          correctOptionId: 'A',
          hints: [
            'Perhatikan jumlah JENIS warna atom di dalam satu pasangan, bukan hanya banyak bulatannya.',
            'Gas O₂ tersusun atas 2 atom yang SAMA jenisnya sehingga warnanya identik dan saling berikatan.',
          ],
          explanation:
            'Wadah A adalah unsur karena seluruh partikelnya tersusun dari SATU jenis atom saja (sama warna), meskipun berpasangan (molekul unsur O₂). Wadah B adalah senyawa, sedangkan C dan D adalah campuran.',
        },
        {
          id: 'L1-Q2',
          type: 'boolean',
          conceptCode: 'TP-5.1',
          conceptLabel: 'Campuran Homogen vs Senyawa',
          bloomLevel: 'C2 Memahami',
          prompt: 'Tentukan apakah pernyataan ilmiah berikut BENAR atau SALAH:',
          statement:
            'Air laut yang tampak jernih dan terasa asin merata termasuk SENYAWA karena setiap bagiannya terlihat seragam.',
          visual: 'seawater_beaker',
          correctAnswer: false,
          hints: [
            'Apakah kadar asin air laut selalu tetap di semua tempat? Bisakah garam dipisahkan dengan menguapkan airnya?',
            'Air laut terbentuk dari air (H₂O) dan garam (NaCl) yang bercampur secara fisik tanpa reaksi kimia baru.',
          ],
          explanation:
            'SALAH. Meskipun tampak seragam, air laut adalah CAMPURAN HOMOGEN (larutan). Perbandingan air dan garam dapat berubah-ubah dan dapat dipisahkan kembali secara fisika melalui penguapan.',
        },
        {
          id: 'L1-Q3',
          type: 'match',
          conceptCode: 'TP-5.1',
          conceptLabel: 'Klasifikasi Zat di Alam',
          bloomLevel: 'C2 Memahami',
          prompt: 'Kelompokkan enam sampel dari sekitar tambang berikut ke kategori yang tepat!',
          instruction: 'Seret kartu zat ke kotak kategori, atau klik kartu lalu klik kotak tujuannya.',
          categories: [
            { id: 'unsur', label: 'Unsur', cue: '1 jenis atom' },
            { id: 'senyawa', label: 'Senyawa', cue: '≥2 jenis atom terikat kimia' },
            { id: 'campuran', label: 'Campuran', cue: 'Gabungan fisik beberapa zat' },
          ],
          items: [
            { id: 'au', label: 'Emas murni', formula: 'Au', correctCategoryId: 'unsur' },
            { id: 'h2o', label: 'Air murni', formula: 'H₂O', correctCategoryId: 'senyawa' },
            { id: 'mud', label: 'Air lumpur tambang', correctCategoryId: 'campuran' },
            { id: 'o2', label: 'Gas oksigen', formula: 'O₂', correctCategoryId: 'unsur' },
            { id: 'nacl', label: 'Garam dapur murni', formula: 'NaCl', correctCategoryId: 'senyawa' },
            { id: 'air', label: 'Udara pegunungan', correctCategoryId: 'campuran' },
          ],
          hints: [
            'Ingat: gas oksigen (O₂) hanya punya satu jenis huruf kapital pada rumusnya sehingga tetap termasuk unsur.',
            'Rumus dengan dua jenis huruf kapital (H₂O, NaCl) adalah senyawa, sedangkan lumpur dan udara berisi banyak zat berbeda.',
          ],
          explanation:
            'Emas (Au) dan oksigen (O₂) adalah unsur karena terdiri dari satu jenis atom. Air (H₂O) dan garam dapur (NaCl) adalah senyawa. Air lumpur dan udara adalah campuran fisik.',
        },
        {
          id: 'L1-Q4',
          type: 'short_answer',
          conceptCode: 'TP-5.1',
          conceptLabel: 'Lambang Unsur Kimia',
          bloomLevel: 'C1 Mengingat',
          prompt:
            'Dalam sistem penamaan IUPAC, apa lambang kimia untuk unsur EMAS (berasal dari bahasa Latin "Aurum")?',
          visual: 'atom_gold',
          placeholder: 'Ketik 2 huruf, contoh: Na',
          quickChips: ['Au', 'Ag', 'Fe', 'Cu', 'Em'],
          acceptedAnswers: ['au'],
          displayAnswer: 'Au',
          hints: [
            'Gunakan dua huruf pertama dari nama Latinnya, yaitu "Aurum". Kamu juga boleh membuka Tabel Periodik di atas.',
            'Huruf pertama kapital "A", diikuti huruf kecil "u".',
          ],
          explanation:
            'Lambang unsur emas adalah Au (dari Latin: Aurum, berarti fajar bersinar). Adapun Ag adalah perak (Argentum), Fe adalah besi (Ferrum), dan Cu adalah tembaga (Cuprum).',
        },
        {
          id: 'L1-Q5',
          type: 'mcq',
          conceptCode: 'TP-5.1',
          conceptLabel: 'Identifikasi Campuran Heterogen',
          bloomLevel: 'C2 Memahami',
          prompt:
            'Di aliran sungai dekat tambang terdapat air yang bercampur kerikil, pasir, dan serpihan emas. Jika didiamkan, padatan tersebut tampak jelas mengendap di dasar. Contoh ini tergolong...',
          visual: 'river_suspension',
          options: [
            { id: 'A', label: 'Unsur logam campuran' },
            { id: 'B', label: 'Senyawa mineral alami' },
            { id: 'C', label: 'Campuran homogen (larutan)' },
            { id: 'D', label: 'Campuran heterogen (suspensi)' },
          ],
          correctOptionId: 'D',
          hints: [
            'Apakah komponen-komponennya masih dapat dibedakan dengan mata telanjang?',
            'Campuran keruh yang komponennya terlihat jelas dan membentuk endapan saat didiamkan disebut heterogen (suspensi).',
          ],
          explanation:
            'Air sungai yang bercampur kerikil, pasir, dan serpihan emas adalah campuran heterogen (suspensi) karena komponennya tidak larut merata, masih terlihat batasnya, dan mengendap saat didiamkan.',
        },
        {
          id: 'L1-Q6',
          type: 'boolean',
          conceptCode: 'TP-5.1',
          conceptLabel: 'Konsep Dasar Atom',
          bloomLevel: 'C1 Mengingat',
          prompt: 'Tentukan apakah pernyataan berikut BENAR atau SALAH:',
          statement:
            'Bagian terkecil dari suatu unsur yang masih memiliki sifat kimia unsur tersebut disebut atom.',
          correctAnswer: true,
          hints: [
            'Ingat kembali definisi penyusun paling dasar dari unsur (misalnya emas Au tersusun atas jutaan partikel emas).',
            'Atom adalah penyusun unsur, sedangkan molekul adalah gabungan dua atom atau lebih yang saling berikatan.',
          ],
          explanation:
            'BENAR. Atom merupakan unit terkecil penyusun suatu unsur yang masih mempertahankan sifat khas unsur tersebut.',
        },
      ],
    },

    {
      id: 2,
      title: 'Galeri Bijih Logam',
      zoneName: 'Pos 2 · Logam, Nonlogam & Tabel Periodik',
      tpCode: 'TP-5.2',
      tpSummary: 'Mengklasifikasikan unsur logam dan nonlogam serta membaca informasi tabel periodik.',
      durationMinutes: 20,
      difficultyLabel: 'Dasar – Menengah',
      mascotIntro:
        'Hebat! Sekarang kita masuk ke galeri batuan. Ayo uji mana unsur logam penghantar listrik dan mana unsur nonlogam dengan bantuan Tabel Periodik.',
      mechanicsSummary: 'Pilihan ganda uji lab, Klasifikasi seret-lepas, Benar/Salah, Isian singkat, Slider prediksi',
      accentHex: '#D97706',
      challenges: [
        {
          id: 'L2-Q1',
          type: 'mcq',
          conceptCode: 'TP-5.2',
          conceptLabel: 'Sifat Fisika Logam',
          bloomLevel: 'C2 Memahami',
          prompt:
            'Batang unsur X dari tambang diuji menggunakan rangkaian baterai-lampu sederhana. Hasilnya: lampu menyala terang, permukaannya berkilau, dan tidak pecah saat ditempa tipis. Unsur X termasuk...',
          visual: 'conductivity_test',
          options: [
            { id: 'A', label: 'Unsur logam', sublabel: 'Konduktor, berkilau, dapat ditempa' },
            { id: 'B', label: 'Unsur nonlogam', sublabel: 'Isolator dan rapuh' },
            { id: 'C', label: 'Gas mulia', sublabel: 'Tidak bereaksi dan berbentuk gas' },
            { id: 'D', label: 'Campuran koloid', sublabel: 'Keruh dan menyebarkan cahaya' },
          ],
          correctOptionId: 'A',
          hints: [
            'Lampu yang menyala terang menandakan unsur X merupakan konduktor (penghantar) listrik yang baik.',
            'Konduktor listrik, berkilau, dan dapat ditempa (maleabel) adalah tiga ciri utama unsur logam.',
          ],
          explanation:
            'Unsur logam umumnya bersifat berkilau, dapat menghantarkan listrik dan panas dengan baik (konduktor), serta dapat ditempa menjadi lembaran atau ditarik menjadi kawat.',
        },
        {
          id: 'L2-Q2',
          type: 'match',
          conceptCode: 'TP-5.2',
          conceptLabel: 'Klasifikasi Logam vs Nonlogam',
          bloomLevel: 'C2 Memahami',
          prompt: 'Pisahkan enam unsur berikut ke peti LOGAM dan peti NONLOGAM!',
          instruction: 'Seret kartu atau klik kartu lalu klik peti tujuan. Boleh intip Tabel Periodik.',
          categories: [
            { id: 'logam', label: 'Unsur Logam', cue: 'Umumnya berkilau & konduktor' },
            { id: 'nonlogam', label: 'Unsur Nonlogam', cue: 'Umumnya isolator / rapuh / gas' },
          ],
          items: [
            { id: 'fe', label: 'Besi', formula: 'Fe', correctCategoryId: 'logam' },
            { id: 's', label: 'Belerang', formula: 'S', correctCategoryId: 'nonlogam' },
            { id: 'cu', label: 'Tembaga', formula: 'Cu', correctCategoryId: 'logam' },
            { id: 'c', label: 'Karbon (Arang)', formula: 'C', correctCategoryId: 'nonlogam' },
            { id: 'al', label: 'Aluminium', formula: 'Al', correctCategoryId: 'logam' },
            { id: 'o2', label: 'Oksigen', formula: 'O', correctCategoryId: 'nonlogam' },
          ],
          hints: [
            'Unsur yang biasa dipakai untuk kabel, panci, atau paku termasuk kelompok logam.',
            'Belerang (padatan kuning rapuh), karbon/arang, dan gas oksigen berada di sisi kanan tabel periodik (nonlogam).',
          ],
          explanation:
            'Besi (Fe), tembaga (Cu), dan aluminium (Al) adalah unsur logam. Belerang (S), karbon (C), dan oksigen (O) adalah unsur nonlogam.',
        },
        {
          id: 'L2-Q3',
          type: 'boolean',
          conceptCode: 'TP-5.2',
          conceptLabel: 'Pengecualian Wujud Logam',
          bloomLevel: 'C2 Memahami',
          prompt: 'Hati-hati dengan pengecualian ilmiah! Benar atau salah pernyataan ini?',
          statement: 'Semua unsur logam tanpa terkecuali berwujud PADAT pada suhu ruang (sekitar 25°C).',
          visual: 'mercury_thermometer',
          correctAnswer: false,
          hints: [
            'Ingat cairan perak mengilap yang pernah digunakan pada termometer tradisional (dan sangat beracun jika dibuang ke sungai tambang).',
            'Raksa / merkuri (Hg) adalah unsur logam yang titik lelehnya sekitar −39°C.',
          ],
          explanation:
            'SALAH. Hampir semua logam padat pada suhu ruang, TETAPI raksa/merkuri (Hg) adalah logam yang berwujud CAIR pada suhu 25°C. Pada penambangan modern ramah lingkungan, raksa dihindari karena sangat beracun.',
        },
        {
          id: 'L2-Q4',
          type: 'short_answer',
          conceptCode: 'TP-5.2',
          conceptLabel: 'Membaca Lambang Tabel Periodik',
          bloomLevel: 'C1 Mengingat',
          prompt:
            'Pasir hitam yang sering ikut tertampung bersama bijih emas mengandung banyak unsur logam berlambang "Fe" (nomor atom 26). Apa nama bahasa Indonesia unsur tersebut?',
          visual: 'iron_sand',
          placeholder: 'Tulis nama unsur dalam bahasa Indonesia...',
          quickChips: ['Besi', 'Perak', 'Tembaga', 'Timah', 'Seng'],
          acceptedAnswers: ['besi', 'ferrum'],
          displayAnswer: 'Besi',
          hints: [
            'Unsur ini sangat kuat ditarik magnet dan dapat berkarat bila terkena air dan udara.',
            'Buka tombol Tabel Periodik di bagian atas lalu cari kotak nomor atom 26 (Fe).',
          ],
          explanation:
            'Fe (dari bahasa Latin: Ferrum) adalah lambang unsur BESI. Pasir besi bersifat magnetik sehingga kelak mudah dipisahkan dari serpihan emas.',
        },
        {
          id: 'L2-Q5',
          type: 'mcq',
          conceptCode: 'TP-5.2',
          conceptLabel: 'Letak Unsur di Tabel Periodik',
          bloomLevel: 'C1 Mengingat',
          prompt:
            'Perhatikan peta warna Tabel Periodik Unsur berikut. Sebagian besar kelompok UNSUR LOGAM menempati bagian...',
          visual: 'periodic_map',
          options: [
            { id: 'A', label: 'Hanya di kolom paling kanan' },
            { id: 'B', label: 'Sisi kiri dan bagian tengah tabel' },
            { id: 'C', label: 'Sisi kanan atas saja' },
            { id: 'D', label: 'Di garis tangga diagonal saja' },
          ],
          correctOptionId: 'B',
          hints: [
            'Garis tangga diagonal ditempati metaloid (semilogam) seperti silikon (Si).',
            'Wilayah terbesar berwarna kuning-emas pada peta tabel periodik berada di kiri hingga tengah (kecuali Hidrogen di pojok kiri atas).',
          ],
          explanation:
            'Pada tabel periodik modern, unsur logam menempati sebagian besar sisi kiri dan tengah tabel (kecuali Hidrogen). Nonlogam berada di kanan atas, dan metaloid di sepanjang garis tangga pemisah.',
        },
        {
          id: 'L2-Q6',
          type: 'slider_predict',
          conceptCode: 'TP-5.2',
          conceptLabel: 'Kadar Emas & Aloi Logam',
          bloomLevel: 'C3 Menerapkan',
          prompt:
            'Emas murni adalah 24 karat (100% Au). Agar lebih kuat dibuat perhiasan, emas dicampur tembaga menjadi emas 18 karat (aloi). Geser slider untuk memprediksi persentase (%) emas murni dalam emas 18 karat!',
          visual: 'gold_karat',
          label: 'Kandungan emas murni (Au)',
          unit: '%',
          min: 0,
          max: 100,
          step: 5,
          initialValue: 50,
          correctMin: 75,
          correctMax: 75,
          idealValue: 75,
          scaleMarks: [
            { value: 0, label: '0%' },
            { value: 25, label: '25%' },
            { value: 50, label: '50%' },
            { value: 75, label: '75%' },
            { value: 100, label: '100%' },
          ],
          scenario: 'karat',
          hints: [
            'Gunakan rumus perbandingan: (karat perhiasan ÷ 24) × 100%.',
            'Sederhanakan pecahan 18/24 menjadi 3/4, lalu ubah menjadi persen!',
          ],
          explanation:
            'Emas 18 karat mengandung (18 ÷ 24) × 100% = 75% emas murni (Au), sedangkan 25% sisanya adalah logam campuran seperti tembaga (Cu) atau perak (Ag). Karena hanya dilebur campur secara fisik, emas 18 karat termasuk campuran homogen (aloi).',
        },
      ],
    },

    {
      id: 3,
      title: 'Bengkel Reaksi Kimia',
      zoneName: 'Pos 3 · Sifat Senyawa vs Penyusunnya',
      tpCode: 'TP-5.3',
      tpSummary: 'Menjelaskan bahwa sifat senyawa berbeda dari sifat unsur-unsur penyusunnya.',
      durationMinutes: 25,
      difficultyLabel: 'Menengah',
      mascotIntro:
        'Unik sekali dunia kimia! Dua unsur yang berbahaya bisa berubah menjadi zat aman saat bereaksi membentuk senyawa. Yuk buktikan di bengkel ini!',
      mechanicsSummary: 'Pilihan ganda reaksi SVG, Isian jumlah atom, Benar/Salah, Pencocokan senyawa',
      accentHex: '#0284C7',
      challenges: [
        {
          id: 'L3-Q1',
          type: 'mcq',
          conceptCode: 'TP-5.3',
          conceptLabel: 'Perubahan Sifat pada Air (H₂O)',
          bloomLevel: 'C2 Memahami',
          prompt:
            'Gas hidrogen (H₂) sangat mudah terbakar, sedangkan gas oksigen (O₂) membantu pembakaran. Saat keduanya bergabung secara kimia membentuk senyawa AIR (H₂O), sifat air yang terbentuk adalah...',
          visual: 'water_reaction',
          options: [
            { id: 'A', label: 'Menjadi gas yang jauh lebih mudah meledak' },
            { id: 'B', label: 'Berwujud cair pada suhu ruang dan dapat memadamkan api' },
            { id: 'C', label: 'Separuh mudah terbakar dan separuh membantu api' },
            { id: 'D', label: 'Tetap berupa gas tak berwarna yang mudah disaring' },
          ],
          correctOptionId: 'B',
          hints: [
            'Bayangkan sifat air sehari-hari yang keluar dari keran saat kamu menyiram bara api.',
            'Sifat senyawa baru TIDAK sama dengan sifat unsur pembentuknya.',
          ],
          explanation:
            'Sifat senyawa berbeda sama sekali dari unsur penyusunnya. Meskipun H₂ mudah terbakar dan O₂ mendukung pembakaran, senyawa H₂O berwujud cair pada suhu ruang dan justru dipakai memadamkan kebakaran.',
        },
        {
          id: 'L3-Q2',
          type: 'short_answer',
          conceptCode: 'TP-5.3',
          conceptLabel: 'Komposisi Atom Molekul',
          bloomLevel: 'C2 Memahami',
          prompt:
            'Perhatikan rumus kimia satu molekul air: H₂O. Berapakah JUMLAH TOTAL ATOM yang menyusun satu molekul air tersebut?',
          visual: 'water_molecule',
          placeholder: 'Masukkan angka, contoh: 2',
          unit: 'atom',
          quickChips: ['1', '2', '3', '4', '5'],
          acceptedAnswers: ['3', 'tiga', '3 atom'],
          displayAnswer: '3 atom',
          hints: [
            'Angka indeks kecil di kanan huruf menunjukkan jumlah atom unsur di depannya. Jika tidak ditulis angka, artinya 1.',
            'H₂ berarti 2 atom Hidrogen, dan O berarti 1 atom Oksigen. Jumlahkan keduanya!',
          ],
          explanation:
            'Satu molekul H₂O tersusun atas 2 atom hidrogen (H) dan 1 atom oksigen (O), sehingga totalnya ada 3 atom (dari 2 jenis unsur).',
        },
        {
          id: 'L3-Q3',
          type: 'boolean',
          conceptCode: 'TP-5.3',
          conceptLabel: 'Sifat Garam Dapur (NaCl)',
          bloomLevel: 'C2 Memahami',
          prompt: 'Evaluasi pernyataan miskonsepsi berikut — BENAR atau SALAH?',
          statement:
            'Garam dapur (NaCl) beracun jika dimakan dalam takaran bumbu masakan karena tersusun atas logam natrium (Na) yang sangat reaktif dan gas klorin (Cl₂) yang beracun.',
          visual: 'salt_reaction',
          correctAnswer: false,
          hints: [
            'Apakah garam dapur di rumahmu meledak saat dimasukkan ke dalam kuah sup?',
            'Reaksi kimia antara Na dan Cl₂ membentuk ikatan baru sehingga sifat berbahaya keduanya hilang.',
          ],
          explanation:
            'SALAH. Setelah Na dan Cl₂ bereaksi kimia membentuk senyawa natrium klorida (NaCl), terbentuk kristal putih asin yang sifatnya berbeda total dan aman dikonsumsi dalam jumlah wajar.',
        },
        {
          id: 'L3-Q4',
          type: 'match',
          conceptCode: 'TP-5.3',
          conceptLabel: 'Identifikasi Sifat Senyawa Umum',
          bloomLevel: 'C3 Menerapkan',
          prompt: 'Cocokkan masing-masing rumus senyawa dengan ciri khas sifat barunya!',
          instruction: 'Seret kartu senyawa atau klik kartu lalu klik deskripsi yang sesuai.',
          categories: [
            { id: 'c_h2o', label: 'Cair & memadamkan api', cue: 'Dari gas H₂ + gas O₂' },
            { id: 'c_nacl', label: 'Kristal putih asin', cue: 'Dari logam Na + gas Cl₂' },
            { id: 'c_co2', label: 'Gas tidak berwarna', cue: 'Dari karbon padat C + gas O₂' },
            { id: 'c_fe2o3', label: 'Rapuh & cokelat kemerahan', cue: 'Dari besi kuat Fe + gas O₂' },
          ],
          items: [
            { id: 'm_h2o', label: 'Air', formula: 'H₂O', correctCategoryId: 'c_h2o' },
            { id: 'm_nacl', label: 'Garam dapur', formula: 'NaCl', correctCategoryId: 'c_nacl' },
            { id: 'm_co2', label: 'Karbon dioksida', formula: 'CO₂', correctCategoryId: 'c_co2' },
            { id: 'm_fe2o3', label: 'Karat besi', formula: 'Fe₂O₃', correctCategoryId: 'c_fe2o3' },
          ],
          hints: [
            'Lihat petunjuk huruf unsur penyusun di bawah setiap kotak (mis. C = karbon, Fe = besi).',
            'Fe₂O₃ mengandung besi (Fe) dan oksigen (O) — itulah karat berwarna cokelat kemerahan!',
          ],
          explanation:
            'Keempat pasangan membuktikan aturan utama senyawa: ikatan kimia menghasilkan zat baru dengan wujud, warna, dan perilaku berbeda dari unsur asalnya.',
        },
        {
          id: 'L3-Q5',
          type: 'mcq',
          conceptCode: 'TP-5.3',
          conceptLabel: 'Analisis Karat pada Alat Tambang',
          bloomLevel: 'C3 Menerapkan',
          prompt:
            'Sekop besi (Fe) yang awalnya kuat, abu-abu mengilap, dan ditarik magnet lama-kelamaan terlapisi karat (Fe₂O₃) yang rapuh, cokelat kemerahan, dan tidak ditarik magnet. Kesimpulan yang paling tepat adalah...',
          visual: 'rusting_nail',
          options: [
            { id: 'A', label: 'Besi hanya berubah warna karena kotoran lumpur' },
            { id: 'B', label: 'Terbentuk campuran fisik antara besi dan air sungai' },
            { id: 'C', label: 'Terbentuk senyawa baru yang sifatnya berbeda dari unsur besi' },
            { id: 'D', label: 'Unsur besi berubah menjadi unsur tembaga' },
          ],
          correctOptionId: 'C',
          hints: [
            'Hilangnya sifat magnetik dan berubahnya besi kuat menjadi serbuk rapuh menunjukkan perubahan kimia.',
            'Fe bereaksi dengan oksigen (dibantu kelembapan) membentuk senyawa oksida besi (Fe₂O₃).',
          ],
          explanation:
            'Perkaratan adalah reaksi kimia antara besi (Fe) dan oksigen (O₂) di lingkungan lembap membentuk senyawa besi(III) oksida (Fe₂O₃). Karena menjadi senyawa baru, sifat fisika dan kimianya berubah drastis.',
        },
        {
          id: 'L3-Q6',
          type: 'boolean',
          conceptCode: 'TP-5.3',
          conceptLabel: 'Cara Menguraikan Senyawa',
          bloomLevel: 'C2 Memahami',
          prompt: 'Benar atau salah pernyataan tentang pemisahan senyawa berikut?',
          statement:
            'Unsur hidrogen dan oksigen di dalam air (H₂O) dapat dipisahkan kembali cukup dengan menyaringnya memakai kertas saring sangat halus.',
          visual: 'electrolysis',
          correctAnswer: false,
          hints: [
            'Apakah penyaringan (filtrasi) memutus ikatan kimia di dalam molekul?',
            'Air hanya bisa diuraikan menjadi gas H₂ dan O₂ melalui proses kimia, misalnya elektrolisis dengan arus listrik.',
          ],
          explanation:
            'SALAH. Penyaringan adalah pemisahan FISIKA yang hanya berlaku untuk campuran. Unsur penyusun senyawa terikat secara kimia sehingga hanya dapat dipisahkan melalui reaksi kimia seperti elektrolisis.',
        },
      ],
    },

    {
      id: 4,
      title: 'Sungai Tiga Campuran',
      zoneName: 'Pos 4 · Jenis Campuran & Dasar Pemisahan',
      tpCode: 'TP-5.4',
      tpSummary: 'Membedakan larutan, koloid, dan suspensi serta memahami prinsip filtrasi, evaporasi, dan destilasi.',
      durationMinutes: 25,
      difficultyLabel: 'Menengah – Lanjut',
      mascotIntro:
        'Sebelum mengoperasikan menara filtrasi emas, kuasai dulu perbedaan larutan, koloid, suspensi, serta alat pemisahan dasar di laboratorium!',
      mechanicsSummary: 'Klasifikasi campuran, Pilihan ganda alat SVG, Isian istilah ilmiah, Slider suhu destilasi, Benar/Salah',
      accentHex: '#0D9488',
      challenges: [
        {
          id: 'L4-Q1',
          type: 'match',
          conceptCode: 'TP-5.1',
          conceptLabel: 'Larutan, Koloid & Suspensi',
          bloomLevel: 'C2 Memahami',
          prompt: 'Klasifikasikan enam contoh campuran berikut ke kelompok Larutan, Koloid, atau Suspensi!',
          instruction: 'Larutan tampak jernih 1 fase, koloid tampak keruh stabil tidak cepat mengendap, suspensi kasar dan mengendap.',
          categories: [
            { id: 'larutan', label: 'Larutan', cue: 'Jernih, sangat halus, stabil' },
            { id: 'koloid', label: 'Koloid', cue: 'Keruh/berkabut, tampak stabil' },
            { id: 'suspensi', label: 'Suspensi', cue: 'Kasar, keruh, cepat mengendap' },
          ],
          items: [
            { id: 'garam', label: 'Air garam jernih', correctCategoryId: 'larutan' },
            { id: 'susu', label: 'Air susu cair', correctCategoryId: 'koloid' },
            { id: 'lumpur', label: 'Air lumpur tambang', correctCategoryId: 'suspensi' },
            { id: 'sirup', label: 'Larutan gula', correctCategoryId: 'larutan' },
            { id: 'kabut', label: 'Kabut pagi gunung', correctCategoryId: 'koloid' },
            { id: 'pasir', label: 'Air + pasir kuarsa', correctCategoryId: 'suspensi' },
          ],
          hints: [
            'Air garam dan larutan gula tembus cahaya dan tidak meninggalkan endapan → larutan.',
            'Susu dan kabut memiliki ukuran partikel menengah (koloid) sehingga tidak langsung mengendap seperti pasir atau lumpur.',
          ],
          explanation:
            'Larutan (air garam, larutan gula) bersifat homogen jernih. Koloid (susu, kabut) tampak seragam namun partikelnya lebih besar dan menghamburkan cahaya. Suspensi (air lumpur, air pasir) bersifat heterogen dan mengendap.',
        },
        {
          id: 'L4-Q2',
          type: 'mcq',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Istilah Hasil Filtrasi',
          bloomLevel: 'C1 Mengingat',
          prompt:
            'Perhatikan gambar corong penyaring di atas. Cairan JERNIH yang berhasil menembus kertas saring dan tertampung di dalam gelas kimia bawah (label B) disebut...',
          visual: 'filtration_funnel',
          options: [
            { id: 'A', label: 'Residu' },
            { id: 'B', label: 'Filtrat' },
            { id: 'C', label: 'Sublimat' },
            { id: 'D', label: 'Endapan kasar' },
          ],
          correctOptionId: 'B',
          hints: [
            'Ingat asal katanya dari "filtrasi" (penyaringan).',
            'Padatan yang tertahan di atas kertas disebut residu, sedangkan cairan yang lolos menetes ke bawah disebut...',
          ],
          explanation:
            'Cairan yang lolos melewati media penyaring disebut FILTRAT. Residu adalah ampas/padatan yang tertahan di atas kertas saring.',
        },
        {
          id: 'L4-Q3',
          type: 'short_answer',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Istilah Ampas Filtrasi',
          bloomLevel: 'C1 Mengingat',
          prompt:
            'Pada proses filtrasi air tambang keruh, lumpur dan pasir halus yang TERTAHAN di atas kertas saring (label A) disebut...',
          visual: 'filtration_residue',
          placeholder: 'Ketik satu kata istilah ilmiah...',
          quickChips: ['Residu', 'Filtrat', 'Destilat', 'Katalis'],
          acceptedAnswers: ['residu', 'ampas', 'endapan'],
          displayAnswer: 'Residu',
          hints: [
            'Kata ini terdiri dari 6 huruf dan diawali huruf "R".',
            'Dalam bahasa Inggris disebut "residue", yaitu sisa padatan yang tertinggal di atas penyaring.',
          ],
          explanation:
            'Padatan yang tertahan pada media saring disebut RESIDU. Dalam simulasi tambang emas, penyaringan dimanfaatkan untuk memisahkan partikel padat dari air limbah.',
        },
        {
          id: 'L4-Q4',
          type: 'mcq',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Prinsip Kerja Destilasi',
          bloomLevel: 'C2 Memahami',
          prompt:
            'Metode DESTILASI (penyulingan) dipakai untuk memisahkan campuran dua cairan yang saling larut sempurna, seperti air dan etanol. Sifat fisika apa yang menjadi dasar pemisahan ini?',
          visual: 'distillation_kit',
          options: [
            { id: 'A', label: 'Perbedaan ukuran partikel' },
            { id: 'B', label: 'Perbedaan sifat kemagnetan' },
            { id: 'C', label: 'Perbedaan titik didih' },
            { id: 'D', label: 'Perbedaan warna cairan' },
          ],
          correctOptionId: 'C',
          hints: [
            'Perhatikan alat destilasi: terdapat pembakar (pemanas) di bawah labu dan pendingin (kondensor) untuk mengembunkan uap.',
            'Zat cair yang lebih cepat mendidih akan menguap lebih dulu lalu didinginkan kembali menjadi cairan.',
          ],
          explanation:
            'Destilasi memanfaatkan perbedaan TITIK DIDIH. Cairan bertitik didih lebih rendah akan menguap terlebih dahulu, mengalir melalui kondensor dingin, lalu menetes sebagai destilat murni.',
        },
        {
          id: 'L4-Q5',
          type: 'slider_predict',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Menentukan Suhu Destilasi',
          bloomLevel: 'C3 Menerapkan',
          prompt:
            'Labu destilasi berisi campuran etanol (titik didih 78°C) dan air (titik didih 100°C). Atur suhu pemanas agar ETANOL mendidih dan menguap terlebih dahulu, sementara air tetap cair!',
          visual: 'ethanol_water',
          label: 'Suhu pemanas destilasi',
          unit: '°C',
          min: 50,
          max: 120,
          step: 2,
          initialValue: 60,
          correctMin: 78,
          correctMax: 92,
          idealValue: 82,
          scaleMarks: [
            { value: 50, label: '50°C' },
            { value: 78, label: '78°C (Etanol)' },
            { value: 100, label: '100°C (Air)' },
            { value: 120, label: '120°C' },
          ],
          scenario: 'distillation',
          hints: [
            'Suhu harus sudah mencapai atau sedikit di atas titik didih etanol (78°C).',
            'Jaga agar suhu tetap jauh di bawah titik didih air (100°C), idealnya antara 78°C hingga 92°C.',
          ],
          explanation:
            'Rentang suhu efektif adalah 78°C–92°C (paling optimal sekitar 80–82°C). Di bawah 78°C etanol belum mendidih; mendekati atau di atas 100°C air ikut mendidih sehingga destilat kembali tercampur.',
        },
        {
          id: 'L4-Q6',
          type: 'boolean',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Memilih Metode Pemisahan Garam',
          bloomLevel: 'C3 Menerapkan',
          prompt: 'Tentukan apakah rancangan percobaan berikut BENAR atau SALAH:',
          statement:
            'Menyaring air laut memakai kertas saring biasa adalah metode yang tepat untuk memisahkan dan mendapatkan kristal garam dapur murni.',
          visual: 'salt_evaporation',
          correctAnswer: false,
          hints: [
            'Apakah air garam akan terasa tawar setelah disaring menggunakan kain atau kertas saring?',
            'Ion garam terlarut jauh lebih kecil daripada pori kertas saring; petani garam memanfaatkan panas matahari.',
          ],
          explanation:
            'SALAH. Garam terlarut sempurna membentuk larutan sehingga partikelnya lolos melewati kertas saring. Metode yang tepat untuk memisahkan garam dari air adalah EVAPORASI (penguapan / kristalisasi).',
        },
      ],
    },

    {
      id: 5,
      title: 'Ekspedisi Filtrasi Tambang Emas',
      zoneName: 'Pos 5 · Merancang Pemisahan Campuran',
      tpCode: 'TP-5.4',
      tpSummary: 'Merancang susunan filtrasi bertingkat dan urutan pemisahan campuran bijih emas ramah lingkungan.',
      durationMinutes: 30,
      difficultyLabel: 'Tantangan Puncak',
      mascotIntro:
        'Inilah misi utama kita! Rancang menara filtrasi bertingkat dan tahapan pemisahan bijih emas yang akurat, ilmiah, serta ramah lingkungan tanpa raksa.',
      mechanicsSummary: 'Simulasi Menara Filtrasi 3D, Urutkan proses, Pilihan ganda, Slider pori mikrometer, Isian singkat',
      accentHex: '#B45309',
      challenges: [
        {
          id: 'L5-Q1',
          type: 'filtration_sim',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Desain Menara Filtrasi Bertingkat',
          bloomLevel: 'C4 Menganalisis',
          prompt:
            'MISI SIMULASI: Susun 4 lapisan media filtrasi penjernih air limbah tambang emas dari PALING ATAS (air keruh masuk) hingga PALING BAWAH (sebelum air jernih menetes keluar), lalu jalankan simulasi!',
          instruction:
            'Gunakan tombol naik/turun untuk mengatur urutan dari pori TERBESAR di atas hingga serat TERHALUS di bawah.',
          correctLayers: ['gravel', 'sand', 'charcoal', 'cotton'],
          hints: [
            'Lapisan paling atas harus memiliki celah/pori paling besar agar menahan kerikil & tidak cepat mampat.',
            'Urutannya: Kerikil Kasar (1) → Pasir Kuarsa (2) → Arang Aktif penyerap bau/warna (3) → Kapas/Kain Halus penahan akhir (4).',
          ],
          explanation:
            'Susunan tepat dari atas ke bawah adalah Kerikil Kasar → Pasir Kuarsa → Arang Aktif → Kapas/Kain Halus. Jika kapas ditaruh paling atas, porinya langsung tersumbat lumpur kasar sehingga aliran macet.',
        },
        {
          id: 'L5-Q2',
          type: 'sort_order',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Alur Pemisahan Bijih Emas',
          bloomLevel: 'C4 Menganalisis',
          prompt:
            'Urutkan 5 tahap ramah lingkungan untuk memisahkan sampel sungai yang berisi: batu kerikil, pasir besi (Fe), pasir kuarsa, serpihan emas (Au), lumpur halus, dan air bergaram!',
          instruction: 'Susun dari langkah ke-1 (awal) hingga langkah ke-5 (akhir).',
          steps: [
            { id: 'sieve', label: '1. Pengayakan kasar', detail: 'Memisahkan batu dan kerikil berukuran besar' },
            { id: 'magnet', label: '2. Pemisahan magnetik', detail: 'Menarik pasir besi (Fe) dengan magnet' },
            { id: 'panning', label: '3. Pendulangan / Dekantasi', detail: 'Memisahkan emas berat (Au) dari pasir ringan' },
            { id: 'filter', label: '4. Filtrasi bertingkat', detail: 'Menyaring lumpur halus agar air kembali jernih' },
            { id: 'evap', label: '5. Evaporasi (Penguapan)', detail: 'Memisahkan garam terlarut dari filtrat air' },
          ].map((s) => ({
            ...s,
            label: s.label.replace(/^\d+\.\s*/, ''),
          })),
          correctOrder: ['sieve', 'magnet', 'panning', 'filter', 'evap'],
          hints: [
            'Mulailah dengan membuang padatan berukuran paling besar (pengayakan), lalu tarik logam magnetik (pasir besi).',
            'Dua langkah terakhir menangani air sisa: saring dulu lumpurnya (filtrasi), barulah uapkan airnya jika ingin mengambil garam terlarut (evaporasi).',
          ],
          explanation:
            'Urutan pemisahan campuran yang efisien dimulai dari partikel terbesar & sifat khas fisika (pengayakan → magnetik → pendulangan berdasarkan massa jenis → filtrasi lumpur → evaporasi zat terlarut).',
        },
        {
          id: 'L5-Q3',
          type: 'mcq',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Pemisahan Magnetik Emas & Besi',
          bloomLevel: 'C3 Menerapkan',
          prompt:
            'Di dasar dulang masih tercampur serpihan emas (Au) dan serbuk pasir besi hitam (Fe) yang UKURANNYA SAMA PERSIS. Metode pemisahan mana yang paling cepat dan tepat?',
          visual: 'magnet_gold',
          options: [
            { id: 'A', label: 'Pengayakan dengan kawat kasa' },
            { id: 'B', label: 'Pemisahan magnetik menggunakan batang magnet' },
            { id: 'C', label: 'Filtrasi menggunakan kertas saring' },
            { id: 'D', label: 'Evaporasi dengan panas matahari' },
          ],
          correctOptionId: 'B',
          hints: [
            'Karena ukuran keduanya sama persis, ayakan dan kertas saring tidak bisa membedakannya.',
            'Ingat sifat khas unsur besi (Fe) dibanding emas (Au) saat didekatkan dengan magnet!',
          ],
          explanation:
            'Pemisahan magnetik paling tepat karena besi (Fe) bersifat feromagnetik (ditarik kuat oleh magnet), sedangkan emas murni (Au) tidak ditarik magnet.',
        },
        {
          id: 'L5-Q4',
          type: 'slider_predict',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Analisis Ukuran Pori Saringan',
          bloomLevel: 'C4 Menganalisis',
          prompt:
            'Campuran tersisa berisi lumpur halus (ukuran 5 µm) dan butiran emas halus (ukuran 150 µm). Pilih ukuran pori saringan (µm) agar LUMPUR LOLOS terbilas, sedangkan EMAS TERTAHAN di atas saringan!',
          visual: 'sieve_pores',
          label: 'Ukuran pori saringan',
          unit: 'µm',
          min: 0,
          max: 300,
          step: 10,
          initialValue: 220,
          correctMin: 20,
          correctMax: 140,
          idealValue: 80,
          scaleMarks: [
            { value: 0, label: '0 µm' },
            { value: 80, label: '80 µm' },
            { value: 150, label: '150 µm (Emas)' },
            { value: 300, label: '300 µm' },
          ],
          scenario: 'sieve',
          hints: [
            'Agar lumpur (5 µm) lolos, pori harus LEBIH BESAR dari 5 µm.',
            'Agar emas (150 µm) tertahan sebagai residu, pori harus LEBIH KECIL dari 150 µm (pilih antara 20–140 µm).',
          ],
          explanation:
            'Ukuran pori antara 20 µm hingga 140 µm memungkinkan partikel lumpur (5 µm) lolos keluar bersama air, namun tetap menahan butiran emas (150 µm) di atas saringan.',
        },
        {
          id: 'L5-Q5',
          type: 'short_answer',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Prinsip Pendulangan Emas',
          bloomLevel: 'C3 Menerapkan',
          prompt:
            'Saat mendulang di sungai, emas (19,3 g/cm³) mengendap di dasar dulang sedangkan pasir kuarsa (2,65 g/cm³) hanyut bersama air. Pendulangan ini memanfaatkan perbedaan "massa ..."',
          visual: 'gold_panning',
          placeholder: 'Lengkapi 1 kata setelah "massa"...',
          quickChips: ['jenis', 'atom', 'molekul', 'total'],
          acceptedAnswers: ['jenis', 'massa jenis', 'densitas'],
          displayAnswer: 'jenis (massa jenis)',
          hints: [
            'Perhatikan satuan yang tertulis pada soal: g/cm³ (gram per sentimeter kubik).',
            'Besaran fisika ρ = m / V disebut massa ...',
          ],
          explanation:
            'Satuan g/cm³ adalah satuan MASSA JENIS (densitas). Emas memiliki massa jenis jauh lebih besar (~19,3 g/cm³) dibanding pasir kuarsa (~2,65 g/cm³), sehingga cepat tenggelam di dasar dulang.',
        },
        {
          id: 'L5-Q6',
          type: 'mcq',
          conceptCode: 'TP-5.4',
          conceptLabel: 'Literasi Lingkungan & Air Bersih',
          bloomLevel: 'C4 Menganalisis',
          prompt:
            'Setelah melewati alat filtrasi sederhana (kerikil–pasir–arang–kapas), air sungai tambang tampak SANGAT JERNIH. Apakah air tersebut sudah dijamin 100% aman diminum langsung?',
          visual: 'clear_water_microscope',
          options: [
            { id: 'A', label: 'Ya, karena air yang jernih pasti sudah berupa senyawa H₂O murni' },
            { id: 'B', label: 'Ya, asalkan sudah melewati dua lapis kapas halus' },
            {
              id: 'C',
              label: 'Belum, karena zat kimia terlarut (mis. garam/logam berat) dan mikroba masih bisa lolos',
            },
            { id: 'D', label: 'Belum, karena pasir kuarsa selalu membuat air menjadi beracun' },
          ],
          correctOptionId: 'C',
          hints: [
            'Ingat ukuran pori kapas dan pasir dibanding ukuran bakteri atau ion logam yang terlarut dalam air.',
            'Jernih secara fisik hanya berarti padatan tersuspensi sudah berkurang drastis, bukan berarti steril.',
          ],
          explanation:
            'BELUM. Filtrasi fisik sederhana efektif menjernihkan kekeruhan (suspensi), tetapi tidak menjamin hilangnya zat kimia/logam berat terlarut maupun bakteri dan virus. Air minum memerlukan uji laboratorium, pengolahan lanjutan, dan perebusan/disinfeksi.',
        },
      ],
    },
  ] as LevelConfig[],
};
