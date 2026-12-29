import type { Lang } from "./lang";

// The words of the buttons, headings and scenes. What is about me and my projects is in data.ts and data.id.ts.

const en = {
  language: "Language",
  siteTitle: (name: string) => `${name} | Odoo Developer in Bandung`,

  projects: "Projects",
  contact: "Contact",
  /** "the" gives way on a phone, and then the first word too. */
  openDesktop: ["Open ", "the ", "desktop"],
  copyEmail: "Copy my email address",
  emailCopied: "Email address copied",
  playMusic: "Play music",
  pauseMusic: "Pause music",
  warmingUp: "Warming up",

  readProject: "Read the project",
  liveDemo: "Live demo",
  openDashboard: "Open the dashboard",
  onGitHub: "See it on GitHub",
  linkedIn: "Message me on LinkedIn",
  emailMe: "Email me",
  outsideWork: "Outside work, I love EDM and DJ music.",
  hello: "Hi, I'm Aiko",

  days: "days",
  scenario: "Scenario",
  whatHappened: "What happened",
  threeDayRule: "3-day rule",
  actualMedian: "Actual median lead time",
  simulatedMedian: "Simulated median lead time",

  workWith: "What I work with",
  pickTool: "Pick a tool to see the projects I used it in.",
  usedIn: (names: string) => `Used in ${names}.`,

  paper: "Published paper",
  certificates: "Certificates",
  allCertificates: "See all on LinkedIn",

  list: {
    description: (name: string) =>
      `Every project in the portfolio of ${name}, with what it does and how it was made.`,
    intro: "Everything on my disks so far. Pick one to see what it does and how I made it.",
    atWork: "At work, I build Odoo modules for manufacturing companies.",
    moreWork: "Read more about my work",
    more: "More projects",
    extra: "Paper and certificates",
    shared: (name: string) => `By ${name}`,
    sharedAlt: (name: string) => `Projects by ${name}`,
  },
  project: {
    next: "Next disk",
    shared: (label: string, name: string) => `${label}, by ${name}`,
    sharedAlt: "Project title over four coloured stripes",
  },
  /** On a phone only the second part shows. */
  backToLibrary: ["Back to the ", "library"],
  backToOs: ["Back to ", "AikoOS"],

  lost: {
    title: "No signal",
    body: "There is no page at this address. Turn the dial to find a project, or go back to the desk.",
    back: "Back to the desk",
    open: "Open this project",
    soundOn: "Turn the sound on",
    soundOff: "Turn the sound off",
    tune: "Tune the channel",
  },

  os: {
    toStory: "Back to the story",
    toDesk: "Back to the desk",
    closeAll: "Close all",
    closeAllWindows: "Close all windows",
    close: (name: string) => `Close ${name}`,
    programs: "Programs",
    names: { projects: "Projects", tools: "Tools", about: "About me", music: "Music" },
    onOnePage: "See them on one page",
    portrait: (name: string) => `Portrait of ${name}`,
    toPixels: "Back to pixels",
    toPhoto: "Show the photo",
    openMusic: "Open Music",
    erp: "A web system to manage operations, inventory, and production. It was a four-semester group project at Institut Teknologi Harapan Bangsa, and I built the web application and its connection to Odoo.",
    tonton: [
      "A Windows app for tracking movies and series. It groups titles by country, backs up your list every week, and keeps all of it on your own computer.",
      "I defined the problem, chose the features, and directed the development, with Claude as an AI coding assistant.",
    ],
    leadTime: {
      median: "Median lead time",
      actual: "Actual",
      simulated: "Simulated",
      waiting: "Rolls of fabric, waiting for a yes",
      confirmed: "Every order confirmed within 3 days",
      body: [
        "96.8% of the waiting time before production passed before the sales order was confirmed. And 204 of the 224 late orders were shipped in stages.",
        "The 3-day rule asks what would change if every order were confirmed within three days. It is a simulation, not a production result.",
      ],
    },
    music: {
      title: "Grab the record",
      body: "Drag it back and forth to scratch. The music is made live in your browser, with no audio file.",
      record: "Record. Drag it to scratch.",
      play: "Play",
      pause: "Pause",
      drums: "Drums",
      chords: "Chords",
      mix: "Mix between drums and chords",
    },
  },

  story: {
    loading: "Loading the 3D desk",
    lanes: ["Sergius Aiko Wicaksono", "Odoo Developer", "Information Systems", "Based in Bandung"],
    ask: "Want some music with this?",
    yes: "Play the music",
    no: "Keep it quiet",
    screen: {
      start: "Scroll to start",
      insert: "Insert a disk",
      loading: "Loading Truck ERP",
      look: "Want to look around?",
      open: "Scroll to open AikoOS",
    },
    meter: {
      days: "Days",
      median: "Median lead time, in days",
      simulating: "Simulating the 3-day rule",
      simulated: "Simulated median, in days",
      watching: "Watching",
      stopped: "Stopped here",
      tempo: "Beats per minute",
    },
    truck: "A truck leaves the factory without a body.",
    modules: "Five modules. One system to build it.",
    erp: "An ERP for a truck body manufacturer.",
    erpBody:
      "A four-semester group project at ITHB. I built the web application and its connection to Odoo.",
    order: "An order comes in. Then it waits.",
    wait: "96.8% of the wait came before anyone confirmed the order.",
    waitBody: "Measured on the time before production starts.",
    whatIf: "What if every order were confirmed within three days?",
    cut: "The simulation cuts it to 7.1 days.",
    cutBody:
      "My Business Analytics final project, on 1,295 anonymised sales orders from a textile manufacturer.",
    titles: "So many titles. Where did I stop?",
    sort: "First, sort them by country.",
    countries: ["Korea", "Japan", "China", "Indonesia", "Western"],
    minute: "Then remember the exact minute.",
    minuteBody:
      "Daftar Tonton is a Windows app. I defined the problem, chose the features, and directed the development, with Claude as an AI coding assistant.",
    soundOn: "Turn the sound on",
    soundOff: "Pause the sound",
    toolbox: "This is my toolbox.",
    toolboxBody: "I use these at work and in my projects. Pick one to see where.",
    library: "And this is the whole library.",
    libraryBody: "Every project has its own disk. Pick one to open it.",
    allProjects: "See all projects",
  },
};

export type Text = typeof en;

const id: Text = {
  language: "Bahasa",
  siteTitle: (name) => `${name} | Odoo Developer di Bandung`,

  projects: "Proyek",
  contact: "Kontak",
  openDesktop: ["Buka ", "", "desktop"],
  copyEmail: "Salin alamat email saya",
  emailCopied: "Alamat email tersalin",
  playMusic: "Putar musik",
  pauseMusic: "Jeda musik",
  warmingUp: "Bersiap",

  readProject: "Baca proyeknya",
  liveDemo: "Coba demonya",
  openDashboard: "Buka dashboard",
  onGitHub: "Lihat di GitHub",
  linkedIn: "Hubungi saya di LinkedIn",
  emailMe: "Kirim email",
  outsideWork: "Di luar pekerjaan, saya suka EDM dan musik DJ.",
  hello: "Hai, saya Aiko",

  days: "hari",
  scenario: "Skenario",
  whatHappened: "Kenyataannya",
  threeDayRule: "Aturan 3 hari",
  actualMedian: "Median lead time sebenarnya",
  simulatedMedian: "Median lead time hasil simulasi",

  workWith: "Yang biasa saya pakai",
  pickTool: "Pilih satu untuk melihat proyek yang memakainya.",
  usedIn: (names) => `Dipakai di ${names}.`,

  paper: "Artikel ilmiah",
  certificates: "Sertifikat",
  allCertificates: "Lihat semua di LinkedIn",

  list: {
    description: (name) =>
      `Semua proyek di portofolio ${name}, lengkap dengan kegunaan dan cara pembuatannya.`,
    intro:
      "Semua yang ada di disket saya sejauh ini. Pilih satu untuk melihat kegunaan dan cara saya membuatnya.",
    atWork: "Di pekerjaan, saya membuat modul Odoo untuk perusahaan manufaktur.",
    moreWork: "Baca lebih lanjut tentang pekerjaan saya",
    more: "Proyek lainnya",
    extra: "Artikel dan sertifikat",
    shared: (name) => `Oleh ${name}`,
    sharedAlt: (name) => `Proyek oleh ${name}`,
  },
  project: {
    next: "Disket berikutnya",
    shared: (label, name) => `${label}, oleh ${name}`,
    sharedAlt: "Judul proyek di atas empat garis berwarna",
  },
  backToLibrary: ["Kembali ke ", "koleksi"],
  backToOs: ["Kembali ke ", "AikoOS"],

  lost: {
    title: "Tidak ada sinyal",
    body: "Tidak ada halaman di alamat ini. Putar kenopnya untuk mencari proyek, atau kembali ke meja.",
    back: "Kembali ke meja",
    open: "Buka proyek ini",
    soundOn: "Nyalakan suara",
    soundOff: "Matikan suara",
    tune: "Cari saluran",
  },

  os: {
    toStory: "Kembali ke cerita",
    toDesk: "Kembali ke meja",
    closeAll: "Tutup semua",
    closeAllWindows: "Tutup semua jendela",
    close: (name) => `Tutup ${name}`,
    programs: "Program",
    names: { projects: "Proyek", tools: "Tools", about: "Tentang saya", music: "Musik" },
    onOnePage: "Lihat semua di satu halaman",
    portrait: (name) => `Foto ${name}`,
    toPixels: "Kembali ke piksel",
    toPhoto: "Lihat fotonya",
    openMusic: "Buka Musik",
    erp: "Sistem web untuk mengelola operasional, stok, dan produksi. Ini proyek kelompok selama empat semester di Institut Teknologi Harapan Bangsa. Saya membuat aplikasi web dan sambungannya ke Odoo.",
    tonton: [
      "Aplikasi Windows untuk mencatat film dan serial yang ditonton. Judul dikelompokkan per negara, daftarnya dicadangkan setiap minggu, dan semuanya tersimpan di komputer Anda sendiri.",
      "Saya merumuskan masalahnya, memilih fiturnya, dan mengarahkan pengembangannya, dengan Claude sebagai asisten AI untuk menulis kode.",
    ],
    leadTime: {
      median: "Median lead time",
      actual: "Sebenarnya",
      simulated: "Simulasi",
      waiting: "Gulungan kain yang menunggu kepastian",
      confirmed: "Semua pesanan dikonfirmasi dalam 3 hari",
      body: [
        "96,8% waktu tunggu sebelum produksi habis untuk menanti konfirmasi pesanan. Dari 224 pesanan yang terlambat, 204 dikirim bertahap.",
        "Aturan 3 hari menjawab pertanyaan: apa yang berubah jika setiap pesanan dikonfirmasi dalam tiga hari? Ini simulasi, bukan hasil nyata di produksi.",
      ],
    },
    music: {
      title: "Pegang piringannya",
      body: "Geser maju mundur untuk scratch. Musiknya dibuat langsung di browser Anda, tanpa berkas audio.",
      record: "Piringan hitam. Geser untuk scratch.",
      play: "Putar",
      pause: "Jeda",
      drums: "Drum",
      chords: "Akor",
      mix: "Campuran drum dan akor",
    },
  },

  story: {
    loading: "Memuat meja 3D",
    lanes: ["Sergius Aiko Wicaksono", "Odoo Developer", "Sistem Informasi", "Tinggal di Bandung"],
    ask: "Mau ditemani musik?",
    yes: "Putar musiknya",
    no: "Tanpa musik",
    screen: {
      start: "Scroll untuk mulai",
      insert: "Masukkan disket",
      loading: "Memuat Truck ERP",
      look: "Mau lihat-lihat?",
      open: "Scroll untuk buka AikoOS",
    },
    meter: {
      days: "Hari",
      median: "Median lead time, dalam hari",
      simulating: "Simulasi aturan 3 hari",
      simulated: "Median hasil simulasi, dalam hari",
      watching: "Menonton",
      stopped: "Berhenti di sini",
      tempo: "Ketukan per menit",
    },
    truck: "Truk ini belum punya bak.",
    modules: "Lima modul dalam satu sistem.",
    erp: "ERP untuk pabrik karoseri truk.",
    erpBody:
      "Proyek kelompok selama empat semester di ITHB. Saya membuat aplikasi web dan sambungannya ke Odoo.",
    order: "Pesanan masuk. Lalu menunggu.",
    wait: "96,8% waktu tunggu terjadi sebelum pesanan dikonfirmasi.",
    waitBody: "Diukur dari waktu sebelum produksi dimulai.",
    whatIf: "Bagaimana jika setiap pesanan dikonfirmasi dalam tiga hari?",
    cut: "Simulasi memangkasnya jadi 7,1 hari.",
    cutBody:
      "Proyek akhir mata kuliah Business Analytics, dari 1.295 pesanan sebuah pabrik tekstil yang datanya sudah dianonimkan.",
    titles: "Begitu banyak judul. Sampai mana tadi?",
    sort: "Pertama, pisahkan per negara.",
    countries: ["Korea", "Jepang", "China", "Indonesia", "Barat"],
    minute: "Lalu ingat menitnya.",
    minuteBody:
      "Daftar Tonton adalah aplikasi Windows. Saya merumuskan masalahnya, memilih fiturnya, dan mengarahkan pengembangannya, dengan Claude sebagai asisten AI untuk menulis kode.",
    soundOn: "Nyalakan suara",
    soundOff: "Jeda suara",
    toolbox: "Ini kotak perkakas saya.",
    toolboxBody: "Saya memakainya di pekerjaan dan proyek. Pilih satu untuk melihat di mana.",
    library: "Dan ini seluruh koleksinya.",
    libraryBody: "Setiap proyek punya disketnya sendiri. Pilih satu untuk membukanya.",
    allProjects: "Lihat semua proyek",
  },
};

export const TEXT: Record<Lang, Text> = { en, id };
