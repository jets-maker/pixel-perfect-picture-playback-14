import type { AppData, LearningModule, Question, User } from "@/types";
import { makeBadge, makeClaim } from "@/services/learning";

// Demo accounts only. These are NOT real credentials and frontend auth is NOT production-safe.
export const DEMO_CREDENTIALS = {
  student: { email: "student@learntoearn.demo", password: "Student123!", userId: "u-student-1" },
  instructor: { email: "instructor@learntoearn.demo", password: "Instructor123!", userId: "u-instructor-1" },
} as const;

export const USERS: User[] = [
  { id: "u-student-1", name: "Andi Pratama", email: "student@learntoearn.demo", role: "student" },
  { id: "u-instructor-1", name: "Budi Santoso", email: "instructor@learntoearn.demo", role: "instructor" },
  // Fictional demo cohort used for instructor statistics.
  { id: "u-student-2", name: "Peserta Demo 2", email: "peserta2@learntoearn.demo", role: "student" },
  { id: "u-student-3", name: "Peserta Demo 3", email: "peserta3@learntoearn.demo", role: "student" },
];

const q = (id: string, text: string, options: [string, string, string, string], correctIndex: number): Question => ({
  id,
  text,
  options,
  correctIndex,
});

const MODULES: LearningModule[] = [
  {
    id: "mod-01",
    code: "BC101",
    title: "Dasar-Dasar Blockchain",
    description: "Memahami konsep ledger terdistribusi, blok, rantai, dan mekanisme konsensus.",
    category: "Blockchain",
    difficulty: "Pemula",
    durationMinutes: 30,
    passingScore: 80,
    rewardAmount: 10,
    lessons: [
      { id: "mod-01-l1", title: "Apa itu Blockchain?", content: "Blockchain adalah buku besar (ledger) digital yang disimpan secara terdistribusi di banyak node. Setiap node menyimpan salinan data yang sama sehingga tidak ada satu pihak yang memegang kendali penuh. Data dikelompokkan ke dalam blok yang disusun berurutan." },
      { id: "mod-01-l2", title: "Struktur Blok dan Rantai", content: "Setiap blok berisi daftar transaksi, timestamp, dan hash dari blok sebelumnya. Karena setiap blok merujuk hash blok sebelumnya, mengubah satu blok akan mengubah seluruh hash setelahnya. Inilah yang membuat blockchain bersifat tamper-evident." },
      { id: "mod-01-l3", title: "Mekanisme Konsensus", content: "Konsensus adalah cara node menyepakati blok baru. Proof of Work mengandalkan komputasi untuk memecahkan teka-teki, sedangkan Proof of Stake memilih validator berdasarkan aset yang dipertaruhkan. Konsensus mencegah pencatatan ganda tanpa otoritas pusat." },
    ],
    quiz: {
      id: "quiz-01",
      moduleId: "mod-01",
      questions: [
        q("q-01-1", "Apa karakteristik utama blockchain?", ["Disimpan di satu server pusat", "Ledger terdistribusi di banyak node", "Hanya bisa diakses admin", "Data dapat dihapus kapan saja"], 1),
        q("q-01-2", "Apa yang menghubungkan satu blok dengan blok sebelumnya?", ["Nama pengguna", "Alamat IP", "Hash blok sebelumnya", "Nomor telepon"], 2),
        q("q-01-3", "Mengapa blockchain disebut tamper-evident?", ["Perubahan data mengubah hash berikutnya", "Data dienkripsi dengan password", "Ada antivirus bawaan", "Blok dapat diedit bebas"], 0),
        q("q-01-4", "Proof of Stake memilih validator berdasarkan…", ["Kecepatan internet", "Aset yang dipertaruhkan", "Usia akun", "Lokasi geografis"], 1),
        q("q-01-5", "Fungsi utama mekanisme konsensus adalah…", ["Mempercepat download", "Menyepakati blok baru tanpa otoritas pusat", "Menyimpan password", "Mengirim email"], 1),
      ],
    },
  },
  {
    id: "mod-02",
    code: "CR102",
    title: "Kriptografi dan Hash",
    description: "Fungsi hash, kriptografi kunci publik, dan tanda tangan digital sebagai fondasi keamanan.",
    category: "Kriptografi",
    difficulty: "Menengah",
    durationMinutes: 40,
    passingScore: 80,
    rewardAmount: 10,
    lessons: [
      { id: "mod-02-l1", title: "Fungsi Hash Kriptografis", content: "Fungsi hash seperti SHA-256 mengubah input berukuran apa pun menjadi output tetap. Sifat pentingnya: deterministik, sulit dibalik (preimage resistance), dan perubahan kecil pada input menghasilkan output yang sangat berbeda (avalanche effect)." },
      { id: "mod-02-l2", title: "Kriptografi Kunci Publik", content: "Kriptografi asimetris menggunakan pasangan kunci: kunci publik boleh dibagikan, kunci privat wajib dirahasiakan. Data yang dienkripsi dengan kunci publik hanya dapat dibuka dengan kunci privat pasangannya." },
      { id: "mod-02-l3", title: "Tanda Tangan Digital", content: "Tanda tangan digital dibuat dengan kunci privat dan diverifikasi dengan kunci publik. Ini membuktikan keaslian pengirim (autentikasi) dan bahwa pesan tidak diubah (integritas). Jangan pernah membagikan kunci privat atau seed phrase kepada siapa pun." },
    ],
    quiz: {
      id: "quiz-02",
      moduleId: "mod-02",
      questions: [
        q("q-02-1", "Sifat hash di mana input sama selalu menghasilkan output sama disebut…", ["Acak", "Deterministik", "Reversibel", "Kompresi"], 1),
        q("q-02-2", "Avalanche effect berarti…", ["Hash makin panjang", "Perubahan kecil input mengubah output drastis", "Hash bisa dibalik", "Output selalu nol"], 1),
        q("q-02-3", "Kunci mana yang harus dirahasiakan?", ["Kunci publik", "Kunci privat", "Keduanya boleh dibagikan", "Hash"], 1),
        q("q-02-4", "Tanda tangan digital diverifikasi menggunakan…", ["Kunci privat", "Password", "Kunci publik", "Alamat email"], 2),
        q("q-02-5", "Contoh fungsi hash kriptografis adalah…", ["SHA-256", "HTML", "JPEG", "ZIP"], 0),
      ],
    },
  },
  {
    id: "mod-03",
    code: "SEC103",
    title: "Keamanan Data Digital",
    description: "Prinsip CIA, ancaman umum, dan praktik terbaik melindungi data pribadi.",
    category: "Keamanan Data",
    difficulty: "Pemula",
    durationMinutes: 35,
    passingScore: 80,
    rewardAmount: 10,
    lessons: [
      { id: "mod-03-l1", title: "Prinsip CIA Triad", content: "Keamanan informasi berpijak pada tiga prinsip: Confidentiality (kerahasiaan), Integrity (integritas), dan Availability (ketersediaan). Setiap kontrol keamanan bertujuan menjaga minimal satu dari ketiga prinsip ini." },
      { id: "mod-03-l2", title: "Ancaman Umum", content: "Ancaman yang sering terjadi meliputi phishing, malware, SQL injection, dan serangan brute force. Phishing memanfaatkan rekayasa sosial untuk mencuri kredensial, sehingga kewaspadaan pengguna sama pentingnya dengan kontrol teknis." },
      { id: "mod-03-l3", title: "Praktik Terbaik", content: "Gunakan password unik dan panjang, aktifkan autentikasi dua faktor, perbarui perangkat lunak, dan terapkan prinsip least privilege. Data pribadi tidak boleh disimpan di blockchain publik karena data di sana bersifat permanen." },
    ],
    quiz: {
      id: "quiz-03",
      moduleId: "mod-03",
      questions: [
        q("q-03-1", "Huruf 'I' pada CIA Triad berarti…", ["Internet", "Integrity", "Identity", "Interface"], 1),
        q("q-03-2", "Phishing termasuk jenis serangan…", ["Rekayasa sosial", "Hardware", "Fisik", "Jaringan listrik"], 0),
        q("q-03-3", "Prinsip least privilege berarti…", ["Semua user jadi admin", "Akses diberikan seminimal yang dibutuhkan", "Tanpa password", "Akses tak terbatas"], 1),
        q("q-03-4", "Mengapa data pribadi tidak disimpan di blockchain publik?", ["Terlalu murah", "Data bersifat permanen dan terbuka", "Blockchain lambat", "Tidak ada alasan"], 1),
        q("q-03-5", "Langkah yang menambah keamanan akun adalah…", ["Password sama di semua situs", "Autentikasi dua faktor", "Membagikan OTP", "Mematikan update"], 1),
      ],
    },
  },
  {
    id: "mod-04",
    code: "SC104",
    title: "Smart Contract",
    description: "Kontrak terprogram di blockchain: cara kerja, manfaat, dan risiko keamanannya.",
    category: "Blockchain",
    difficulty: "Lanjutan",
    durationMinutes: 45,
    passingScore: 80,
    rewardAmount: 10,
    lessons: [
      { id: "mod-04-l1", title: "Konsep Smart Contract", content: "Smart contract adalah program yang berjalan di blockchain dan dieksekusi otomatis ketika kondisi terpenuhi. Contohnya: memberikan reward secara otomatis ketika mahasiswa lulus kuis, tanpa perantara." },
      { id: "mod-04-l2", title: "Status dan Event", content: "Smart contract menyimpan state (misalnya saldo atau daftar klaim) dan memancarkan event untuk dicatat. Mapping seperti claimed[user][module] dapat mencegah klaim ganda secara on-chain." },
      { id: "mod-04-l3", title: "Risiko Keamanan", content: "Kode smart contract yang sudah di-deploy sulit diubah. Kerentanan seperti reentrancy dan kontrol akses yang lemah dapat dieksploitasi. Karena itu audit dan pengujian menyeluruh wajib dilakukan sebelum deploy." },
    ],
    quiz: {
      id: "quiz-04",
      moduleId: "mod-04",
      questions: [
        q("q-04-1", "Smart contract dieksekusi…", ["Manual oleh admin", "Otomatis saat kondisi terpenuhi", "Hanya di hari kerja", "Lewat email"], 1),
        q("q-04-2", "Cara mencegah klaim ganda on-chain adalah…", ["Mapping status klaim per user dan modul", "Menyembunyikan tombol", "Menghapus blok", "Mematikan node"], 0),
        q("q-04-3", "Contoh kerentanan smart contract adalah…", ["Reentrancy", "Overclocking", "Defragmentasi", "Caching"], 0),
        q("q-04-4", "Mengapa audit penting sebelum deploy?", ["Kode sulit diubah setelah deploy", "Agar lebih mahal", "Agar UI bagus", "Tidak penting"], 0),
        q("q-04-5", "Smart contract dapat memancarkan … untuk pencatatan.", ["Event", "Cookie", "Pixel", "Thread"], 0),
      ],
    },
  },
  {
    id: "mod-05",
    code: "TK105",
    title: "Token dan Digital Badge",
    description: "Perbedaan token fungible, NFT, dan badge non-transferable sebagai kredensial belajar.",
    category: "Web3",
    difficulty: "Menengah",
    durationMinutes: 30,
    passingScore: 80,
    rewardAmount: 10,
    lessons: [
      { id: "mod-05-l1", title: "Token Fungible", content: "Token fungible seperti standar ERC-20 bersifat setara satu sama lain, sehingga cocok untuk poin reward. Dalam penelitian ini token hanya berfungsi sebagai poin apresiasi, bukan aset yang diperjualbelikan." },
      { id: "mod-05-l2", title: "NFT dan Soulbound Token", content: "NFT (ERC-721) bersifat unik. Soulbound Token adalah konsep token yang tidak dapat dipindahtangankan, cocok untuk merepresentasikan sertifikat atau pencapaian pribadi." },
      { id: "mod-05-l3", title: "Verifikasi Kredensial", content: "Digital badge memiliki kode unik yang dapat diverifikasi publik. Dengan blockchain, pihak ketiga dapat memeriksa keaslian badge tanpa menghubungi penerbit, selama data pribadi tidak ikut dipublikasikan." },
    ],
    quiz: {
      id: "quiz-05",
      moduleId: "mod-05",
      questions: [
        q("q-05-1", "Standar token fungible yang umum adalah…", ["ERC-20", "ERC-721", "HTTP", "PDF"], 0),
        q("q-05-2", "Soulbound Token bersifat…", ["Mudah dijual", "Tidak dapat dipindahtangankan", "Selalu bernilai uang", "Bisa diduplikasi"], 1),
        q("q-05-3", "NFT berbeda dengan token fungible karena…", ["Setiap NFT unik", "NFT lebih murah", "NFT tidak memakai blockchain", "Tidak ada bedanya"], 0),
        q("q-05-4", "Verifikasi badge publik sebaiknya tidak menampilkan…", ["Kode badge", "Nama modul", "Data pribadi sensitif", "Status"], 2),
        q("q-05-5", "Dalam prototype ini, token reward berfungsi sebagai…", ["Mata uang kripto", "Poin apresiasi belajar", "Saham", "Pinjaman"], 1),
      ],
    },
  },
];

const S = "u-student-1";

export function createSeedData(): AppData {
  const modules = structuredClone(MODULES);
  const m1 = modules[0]!;
  const m2 = modules[1]!;
  return {
    version: 1,
    users: USERS,
    modules,
    progress: [
      { userId: S, moduleId: "mod-01", completedLessonIds: m1.lessons.map((l) => l.id) },
      { userId: S, moduleId: "mod-02", completedLessonIds: m2.lessons.map((l) => l.id) },
      { userId: S, moduleId: "mod-03", completedLessonIds: ["mod-03-l1"] },
    ],
    attempts: [
      { id: "att-1", userId: S, moduleId: "mod-01", answers: [1, 2, 0, 1, 1], correct: 5, total: 5, score: 100, passed: true, submittedAt: "2026-10-12T09:15:00.000Z" },
      { id: "att-2", userId: S, moduleId: "mod-02", answers: [1, 1, 1, 0, 0], correct: 3, total: 5, score: 60, passed: false, submittedAt: "2026-10-14T10:02:00.000Z" },
      { id: "att-3", userId: S, moduleId: "mod-02", answers: [1, 1, 1, 2, 1], correct: 4, total: 5, score: 80, passed: true, submittedAt: "2026-10-15T13:40:00.000Z" },
      { id: "att-4", userId: "u-student-2", moduleId: "mod-01", answers: [1, 2, 0, 1, 0], correct: 4, total: 5, score: 80, passed: true, submittedAt: "2026-10-13T08:00:00.000Z" },
      { id: "att-5", userId: "u-student-3", moduleId: "mod-01", answers: [0, 2, 0, 1, 1], correct: 4, total: 5, score: 80, passed: true, submittedAt: "2026-10-13T11:20:00.000Z" },
      { id: "att-6", userId: "u-student-3", moduleId: "mod-03", answers: [1, 0, 0, 1, 0], correct: 3, total: 5, score: 60, passed: false, submittedAt: "2026-10-16T14:10:00.000Z" },
    ],
    claims: [makeClaim(S, m1, "2026-10-12T09:20:00.000Z")],
    badges: [makeBadge(S, m1, "2026-10-12T09:15:00.000Z"), makeBadge(S, m2, "2026-10-15T13:40:00.000Z")],
    activities: [
      { id: "act-1", userId: S, message: "Lulus kuis Dasar-Dasar Blockchain (100)", at: "2026-10-12T09:15:00.000Z" },
      { id: "act-2", userId: S, message: "Klaim 10 token untuk Dasar-Dasar Blockchain (simulasi)", at: "2026-10-12T09:20:00.000Z" },
      { id: "act-3", userId: S, message: "Lulus kuis Kriptografi dan Hash (80)", at: "2026-10-15T13:40:00.000Z" },
      { id: "act-4", userId: S, message: "Mulai mempelajari Keamanan Data Digital", at: "2026-10-16T08:30:00.000Z" },
    ],
  };
}
