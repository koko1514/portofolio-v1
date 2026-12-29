import type { Job, Project, ProjectSlug } from "./data";

// The Indonesian words of data.ts. Colours, pictures, links and names of tools come from there.
// content.ts puts the two together, and stops the build when something is missing here.

export const personId = {
  headline: "Odoo Developer dan mahasiswa Sistem Informasi",
  description:
    "Portofolio Sergius Aiko Wicaksono, mahasiswa Sistem Informasi di Bandung yang membuat modul Odoo untuk perusahaan manufaktur.",
  intro:
    "Nama lengkap saya Sergius Aiko Wicaksono. Saya kuliah Sistem Informasi di Institut Teknologi Harapan Bangsa, Bandung. Di CV. Aplysit, saya membuat modul Odoo untuk perusahaan manufaktur.",
};

export const experienceId: Job[] = [
  {
    role: "Odoo Developer",
    place: "CV. Aplysit, pekerja lepas",
    period: "Mei 2026 sampai sekarang",
    work: [
      "Saya membuat add-on Odoo 16 baru dan menyesuaikan yang sudah ada untuk klien manufaktur.",
      "Di pesanan produksi, saya menambahkan status proses, tombol aksi, dan tanggal selesai.",
      "Saya menyesuaikan ekspor penggajian dengan format yang diminta bank, serta memperbaiki dan mengembangkan cetakan surat jalan.",
    ],
  },
  {
    role: "Asisten Dosen",
    place: "Institut Teknologi Harapan Bangsa",
    period: "Agu 2026 sampai Nov 2026",
    work: [
      "Saya mengajar praktikum Algoritma dan Struktur Data bersama satu asisten dosen lainnya.",
    ],
  },
  {
    role: "Koordinator Pengembangan Web",
    place: "Himpunan Mahasiswa Sistem Informasi ITHB",
    period: "Agu 2025 sampai Agu 2026",
    work: [
      "Saya mengoordinasi tim beranggotakan tiga orang dan meluncurkan website program studi Sistem Informasi.",
    ],
  },
  { role: "Asisten Proyek", place: "CV. Aplysit, magang", period: "Mar 2024 sampai Apr 2026" },
  {
    role: "Asisten Dosen",
    place: "Institut Teknologi Harapan Bangsa",
    period: "Sep 2024 sampai Jan 2025",
  },
  {
    role: "Mahasiswa Sistem Informasi",
    place: "Institut Teknologi Harapan Bangsa",
    period: "2023 sampai 2027 (perkiraan)",
  },
];

/** The labels of the facts on a project page. */
export const factLabels: Record<string, string> = {
  "Made for": "Dibuat untuk",
  When: "Waktu",
  "Built with": "Dibuat dengan",
  Tools: "Tools",
  "Runs on": "Berjalan di",
};

export type ProjectWords = Pick<Project, "name" | "title" | "lede" | "kind" | "sections"> & {
  /** What each picture shows, in the order of data.ts. */
  shots: string[];
  link?: string;
  /** By their English label. Lists of tools are the same in both languages, so they are left out. */
  facts: Record<string, string>;
};

export const projectWords: Record<ProjectSlug, ProjectWords> = {
  coachbuilding: {
    name: "Sistem Web ERP untuk Pabrik Karoseri Truk",
    title: "ERP untuk pabrik karoseri truk",
    lede: "Sistem web untuk mengelola operasional, stok, dan produksi perusahaan yang membuat kendaraan sesuai pesanan.",
    kind: "Sistem web",
    shots: [
      "Dashboard berisi pendapatan, pesanan, pekerjaan yang berjalan, dan produksi yang selesai",
      "Pesanan satu truk, dengan harga, pajak, dan totalnya",
      "Pesanan produksi karoseri truk, dengan jadwal dan statusnya",
      "Website perusahaan, dengan karoseri truk yang bisa dipesan pelanggan",
    ],
    link: "Coba demonya",
    sections: [
      {
        heading: "Proyeknya",
        body: [
          "Ini proyek kelompok selama empat semester di Institut Teknologi Harapan Bangsa, dari analisis kebutuhan sampai menjadi sistem yang berjalan.",
          "Kami memetakan proses bisnisnya dengan flowchart dan diagram UML sebelum mulai membuatnya.",
        ],
      },
      {
        heading: "Kegunaannya",
        body: [
          "Pelanggan bisa mendaftar, mengonfirmasi penawaran, dan melihat pesanan serta tagihannya.",
          "Staf bisa mengelola penjualan, pembelian, stok, produksi, dan akuntansi.",
        ],
      },
      {
        heading: "Bagian saya",
        body: ["Saya membuat aplikasi web dan sambungannya ke Odoo."],
      },
      {
        heading: "Tentang demonya",
        body: [
          "Anda bisa masuk sebagai pelanggan atau admin dengan satu klik, tanpa akun. Demo ini hanya untuk dilihat: isinya salinan data contoh dari Odoo 18, dan perubahan tidak disimpan.",
          "Pada gambar di halaman ini, nama perusahaan dan pelanggannya sudah diganti.",
        ],
      },
    ],
    facts: {
      "Made for": "Proyek kelompok perkuliahan, ITHB",
      When: "September 2024 sampai Mei 2026",
    },
  },
  "daftar-tonton": {
    name: "Daftar Tonton",
    title: "Ia ingat di menit berapa Anda berhenti",
    lede: "Aplikasi desktop Windows untuk mencatat film dan serial, dengan sampul dan jumlah episode dari TMDB.",
    kind: "Aplikasi Windows",
    shots: [
      "Yang sedang ditonton, dengan menit persis tempat setiap judul berhenti",
      "Daftar judul yang ingin ditonton",
      "Judul dikelompokkan menurut negara asal",
      "Menambah judul dari TMDB",
    ],
    link: "Lihat di GitHub",
    sections: [
      {
        heading: "Kegunaannya",
        body: [
          "Aplikasi ini menyimpan menit persis tempat Anda berhenti, mengelompokkan judul menurut negara asal, dan mencadangkan daftar Anda setiap minggu.",
          "Semua data tetap di komputer Anda sendiri, tanpa perlu akun.",
        ],
      },
      {
        heading: "Cara pembuatannya",
        body: [
          "Saya merumuskan masalahnya, memilih fiturnya, dan mengarahkan pengembangannya, dengan Claude sebagai asisten AI untuk menulis kode.",
        ],
      },
      {
        heading: "Tentang gambarnya",
        body: [
          "Aplikasinya berbahasa Indonesia. Film dan serial di gambar ini rekaan, jadi tidak ada poster asli yang dipakai.",
        ],
      },
    ],
    facts: { "Runs on": "Windows" },
  },
  "lead-time": {
    name: "Analisis Lead Time Pesanan di Pabrik Tekstil",
    title: "Di mana pesanan tekstil menunggu",
    lede: "96,8% waktu tunggu sebelum produksi habis untuk menanti konfirmasi pesanan.",
    kind: "Analisis data",
    shots: [
      "Dashboard berbahasa Indonesia, dengan lima angka utama dan enam grafik tentang lead time pesanan",
    ],
    link: "Buka dashboard",
    sections: [
      {
        heading: "Pertanyaannya",
        body: [
          "Di mana pesanan tekstil kehilangan waktu? Saya mencari jawabannya di data Odoo selama enam bulan dari satu pabrik, yang sudah dianonimkan: 1.295 pesanan penjualan, 5.248 pesanan produksi, dan 8.000 perpindahan stok.",
        ],
      },
      {
        heading: "Yang saya lakukan",
        body: [
          "Saya menganalisis datanya dengan Python, menguji polanya dengan chi-square dan korelasi Spearman, lalu menampilkan hasilnya di dashboard Looker Studio.",
        ],
      },
      {
        heading: "Yang saya temukan",
        body: [
          "Sebagian besar waktu tunggu bukan di lantai pabrik. 96,8% waktu sebelum produksi habis untuk menanti konfirmasi pesanan.",
          "Pesanan yang terlambat juga punya pola: 204 dari 224 dikirim bertahap.",
        ],
      },
      {
        heading: "Yang bisa berubah dengan batas 3 hari",
        body: [
          "Saya menyimulasikan aturan bahwa setiap pesanan harus dikonfirmasi dalam tiga hari. Median lead time turun dari 12,8 menjadi 7,1 hari.",
          "Ini simulasi dengan data yang sudah lewat. Angkanya menunjukkan berapa banyak waktu yang dipertaruhkan, bukan hasil yang sudah dicapai pabrik.",
        ],
      },
    ],
    facts: {
      "Made for": "Proyek akhir mata kuliah Business Analytics, ITHB",
      When: "November sampai Desember 2026",
    },
  },
  "program-website": {
    name: "Website Program Studi Sistem Informasi ITHB",
    title: "Website untuk program studi saya",
    lede: "Website profil program studi Sistem Informasi ITHB, buatan tim mahasiswa beranggotakan tiga orang yang saya koordinasi.",
    kind: "Website",
    shots: [
      "Halaman depan website, dengan koin 3D bergambar logo himpunan mahasiswa",
      "Jalur karier untuk lulusan",
      "Empat alasan memilih program studi ini",
    ],
    link: "Kunjungi websitenya",
    sections: [
      {
        heading: "Isinya",
        body: [
          "Website ini memuat visi program studi, jalur karier, dosen, akreditasi, serta galeri kegiatan dan prestasi mahasiswa.",
          "Di halaman depan ada koin 3D berlogo himpunan yang bisa digeser dan diputar pengunjung.",
        ],
      },
      {
        heading: "Timnya",
        body: [
          "Website ini hasil kerja kami bertiga di himpunan mahasiswa. Saya menjadi Koordinator Pengembangan Web.",
        ],
      },
    ],
    facts: {
      "Made for": "Himpunan Mahasiswa Sistem Informasi ITHB",
      When: "Maret sampai Agustus 2026",
    },
  },
  "smart-attendance": {
    name: "Sistem Presensi Pintar dengan Pemeriksaan Dua Faktor",
    title: "Kartu saja tidak cukup",
    lede: "Prototipe presensi yang meminta dua hal: kartu yang terdaftar, dan HP pemiliknya di dekatnya.",
    kind: "Internet of Things",
    shots: [
      "Prototipenya: ESP32 yang tersambung ke pembaca kartu, buzzer, dan layar warna kecil",
      "Tujuh pesan di layar warna, dari siaga sampai akses ditolak",
    ],
    sections: [
      {
        heading: "Masalahnya",
        body: [
          "Presensi RFID hanya membuktikan bahwa kartunya ada, bukan pemiliknya. Jika seseorang membawa kartu temannya dengan HP miliknya sendiri, prototipe kami menolak presensinya.",
        ],
      },
      {
        heading: "Cara kerjanya",
        body: [
          "ESP32 membaca kartu, mencari HP pasangannya lewat Bluetooth Low Energy, lalu menampilkan hasilnya di layar warna, dengan bunyi berbeda untuk setiap status.",
          "Hasilnya dikirim ke dashboard Blynk. Mode pendaftaran juga bisa dinyalakan dari sana, dari jarak jauh.",
        ],
      },
      {
        heading: "Sejauh mana hasilnya",
        body: [
          "Semua uji lolos: 11 uji fungsi dan 8 uji dashboard.",
          "Ini masih prototipe: HP dikenali dari nama Bluetooth-nya, dan nama itu bisa ditiru.",
        ],
      },
    ],
    facts: {
      "Made for": "Mata kuliah Internet of Things, ITHB, oleh tim dua orang",
      When: "Oktober sampai November 2026",
    },
  },
  lovelle: {
    name: "Lovelle, Aplikasi Belanja Fashion",
    title: "Toko gaun di HP Anda",
    lede: "Prototipe aplikasi belanja untuk konsep merek fashion, dibuat untuk proyek seorang teman berdasarkan desain darinya.",
    kind: "Aplikasi HP",
    shots: [
      "Empat layar aplikasi: sambutan, beranda, sebuah gaun, dan keranjang",
      "Empat layar lagi: semua gaun, pencarian, obrolan bantuan, dan pengaturan dengan dua bahasa",
    ],
    link: "Lihat di GitHub",
    sections: [
      {
        heading: "Bagian saya",
        body: [
          "Saya mengembangkan aplikasinya dan menyambungkan alur belanja dari awal sampai akhir: melihat gaun, memilih ukuran dan warna, keranjang, checkout, dan riwayat pesanan.",
          "Ada juga wishlist, obrolan bantuan, serta pilihan bahasa Inggris dan Indonesia.",
        ],
      },
      {
        heading: "Yang tidak nyata",
        body: [
          "Proses masuk, pembayaran, dan pelacakan pesanan hanya simulasi, dan aplikasinya memakai data contoh.",
        ],
      },
    ],
    facts: { When: "Maret sampai Mei 2026" },
  },
  "genesis-database": {
    name: "Genesis Resto, Website Restoran dengan Oracle Database",
    title: "Restoran yang berjalan di atas Oracle",
    lede: "Website untuk restoran fiktif, dengan database yang mengerjakan sebagian besar tugasnya.",
    kind: "Sistem web",
    shots: [
      "Halaman depan website restoran",
      "Daftar menu dengan harganya",
      "Ruang makan dan teras",
      "Formulir untuk memesan meja",
    ],
    link: "Tonton demonya",
    sections: [
      {
        heading: "Kegunaannya",
        body: [
          "Pengunjung bisa melihat menu, chef, dan fasilitas, lalu memesan meja. Admin mengelola menu, chef, fasilitas, dan pemesanan.",
        ],
      },
      {
        heading: "Database-nya",
        body: [
          "Fokus utamanya adalah database: stored procedure menyimpan data menu dan pemesanan, sedangkan view dan function menyediakan daftar serta angka di dashboard. Kami mengerjakannya bersama sebagai tim empat orang.",
        ],
      },
      {
        heading: "Bagian saya",
        body: ["Saya membuat aplikasi web dan sambungannya ke database Oracle."],
      },
    ],
    facts: {
      "Made for": "Mata kuliah Sistem Basis Data, ITHB, oleh tim empat orang",
      When: "November sampai Desember 2025",
    },
  },
  "genesis-design": {
    name: "Genesis Resto, Desain Website Restoran",
    title: "Diuji ke 10 orang, lalu diuji lagi",
    lede: "Desain yang bisa diklik untuk restoran fiktif. Tim kami terpilih sebagai kelompok terbaik di mata kuliahnya.",
    kind: "Desain UI/UX",
    shots: [
      "Halaman depan desainnya",
      "Daftar menu, dengan pencarian dan kategori",
      "Fasilitas restoran",
      "Formulir untuk memesan meja",
    ],
    link: "Buka prototipenya",
    sections: [
      {
        heading: "Desainnya",
        body: [
          "Prototipe ini mencakup menu, profil dan jadwal chef, fasilitas, dan pemesanan meja. Kami berempat mengerjakannya bersama di satu berkas Figma.",
        ],
      },
      {
        heading: "Hasil pengujiannya",
        body: [
          "Kami mengujinya ke 10 orang. Rata-rata nilai kemudahan pakainya 5,7 dari 7. Mereka juga menyelesaikan tugasnya lebih cepat pada percobaan kedua.",
        ],
      },
    ],
    facts: {
      "Made for": "Mata kuliah Desain UI/UX, ITHB, oleh tim empat orang",
      When: "Oktober sampai November 2025",
    },
  },
  "corporate-website": {
    name: "Website Perusahaan, PT Sumber Hasil Bumi Naga",
    title: "Website perusahaan, dirancang di Figma",
    lede: "Desain antarmuka website perusahaan, dikerjakan bersama seorang web developer.",
    kind: "Desain UI",
    shots: [
      "Halaman depan website perusahaan",
      "Produknya: kelapa utuh, arang kayu, dan minyak kelapa",
      "Peta dunia berisi wilayah pasarnya",
    ],
    sections: [
      {
        heading: "Isinya",
        body: [
          "Website ini memperkenalkan perusahaan, produk dan layanannya, pasar yang dijangkau, serta galeri foto.",
          "Produknya kelapa utuh, arang kayu, dan minyak kelapa.",
        ],
      },
      {
        heading: "Bagian saya",
        body: [
          "Saya merancang antarmukanya di Figma dan bekerja sama dengan seorang web developer.",
          "Gambar di sini menampilkan website yang sudah jadi, bukan berkas Figma-nya.",
        ],
      },
    ],
    facts: { When: "Juni 2025" },
  },
};

/** By the English name. */
export const toolGroupNames: Record<string, string> = {
  ERP: "ERP",
  "Web and apps": "Web dan aplikasi",
  Data: "Data",
  "Design and IoT": "Desain dan IoT",
};
export const toolNotes: Record<string, string> = {
  Odoo: "Odoo 16 di pekerjaan, dan Odoo 18 di Truck ERP.",
  Python: "Dipakai di Lead time, dan untuk modul Odoo di pekerjaan.",
};

export const publicationAbout =
  "Tinjauan tentang audit tata kelola TI berbasis COBIT di perguruan tinggi Indonesia. Kami menyaring 245 data publikasi dan menganalisis 50 artikel. Rata-rata tingkat kematangannya 2,65 dari 5, di bawah target 4. Saya penulis kedua dari lima penulis.";

/** In the order of data.ts. The names of the certificates stay as they are printed. */
export const certificatesId = [
  { from: "SAP", when: "Juni 2026" },
  { from: "SAP University Alliance Program di ITHB Career Resource Center", when: "Oktober 2025" },
  { from: "Alibaba Cloud", when: "Juli 2025, berlaku sampai Juli 2027" },
];
