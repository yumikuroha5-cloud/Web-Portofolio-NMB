/* ==========================================================================
   VOYAGER ARCHIVE — config.js
   EDIT THIS FILE to change your name, photo, skills, projects, etc.
   Text in two languages is written as an array: ["Bahasa Indonesia", "English"]
   Every "PLACEHOLDER" or "(edit ...)" below is an example. Replace it with your real info.

   QUICK EDIT CHEAT SHEET (search this file for the word EDIT):
   - Your name, links, school, years ........ owner  (below)
   - What you are doing right now ............ owner.now
   - Skills ................................... skills
   - Projects / games ......................... projects   (copy a block, change the text)
   - Experience ............................... timeline   (copy a block)
   - Certificates (done or in progress) ....... certificates (copy a block)
   - All page texts in both languages ......... ui
   - Project DETAILS (the pop-up) ............. projects -> details   (see "PROJECT DETAILS" below)

   PROJECT DETAILS, HOW IT WORKS
   Every project has a  details: { ... }  block. Each line is  key: ["Indonesia", "English"].
   - Write text between the quotes to SHOW that section.
   - Leave  ["", ""]  to HIDE that section for that project (needs the small script.js change).
   - The "Technologies" section fills itself from the project's  tech: [...]  list.
   - The headings and their order are set once, in  detailFields  (further down).
   ========================================================================== */
window.PORTFOLIO = {
  owner: {
    name: "Nur Mukti Budiman",
    photo: "assets/images/profile.jpg",          // replace the file or change the path
    logo: "assets/images/smkn2-logo.webp",
    email: "nurmuktib@gmail.com",             // TODO: your real email
    github: "https://github.com/yumikuroha5-cloud",  // TODO
    linkedin: "https://www.linkedin.com/in/your-username", // TODO
    cv: "assets/documents/CV_Nur_Mukti_Budiman.pdf",       // replace the PDF
    location: ["Indonesia", "Indonesia"],
    school: ["SMK Negeri 2 Banjarmasin", "SMK Negeri 2 Banjarmasin"],   // EDIT: add the city / full school name if you want, e.g. ["SMK Negeri 2 Kota ...", "SMK Negeri 2 ... Vocational High School"]
    major: ["PPLG — Pengembangan Perangkat Lunak dan Gim", "PPLG — Software and Game Development"],
    period: ["2026 — Sekarang", "2026 — Present"],   // EDIT: your school years (started 2026, still ongoing)
    now: [" · membuat gim di Scratch", " · building games in Scratch"],   // EDIT: shown as "Currently" on the home section. Delete the line to hide it.
    interest: ["Programming & Game Development", "Programming & Game Development"],
  },

  /* Skills: level is 0-100. These are starting values, be honest and update as you grow. */
  skills: {
    technical: [
      { name: "HTML", level: 37 }, { name: "Scratch", level: 45 /* EDIT: set your own level */ }, { name: "CSS", level: 10 }, { name: "JavaScript", level: 24 },
      { name: "Python", level: 10 }, { name: "PHP", level: 10 }, { name: "Git & GitHub", level: 25 },
      { name: "Database", level: 15 },
    ],
    soft: [
      { name: ["Komunikasi", "Communication"], level: 45 }, { name: ["Kerja Sama Tim", "Teamwork"], level: 55 },
      { name: ["Pemecahan Masalah", "Problem Solving"], level: 50 }, { name: ["Manajemen Waktu", "Time Management"], level: 35 },
    ],
  },

  categories: [
    { id: "web", label: ["Web Development", "Web Development"] },
    { id: "mobile", label: ["Mobile Development", "Mobile Development"] },
    { id: "game", label: ["Game Development", "Game Development"] },
    { id: "uiux", label: ["UI/UX Design", "UI/UX Design"] },
  ],

  /* GAME PROJECT TEMPLATE (copy into `projects` when you have one; its thumbnail is decoded by the record + stylus animation):
     { id: "my-game", cat: "game", title: ["Nama Gim", "Game Name"], desc: ["...", "..."], tech: ["Unity", "C#"],
       thumb: "assets/images/projects/my-game.jpg", live: "#", source: "#" },  */

  /* Projects. Use "#" for demo/source until you have real links.
     To add a GAME project later: copy a block, set cat: "game", add a thumbnail in assets/images/projects/.
     Each project has its own  details: { ... }  block: that is where you write the pop-up text. */
  projects: [
    {
      /* YOUR GAME (real). EDIT the title and desc below, then it is done.
         play = the Scratch embed link: visitors can PLAY it inside your portfolio.
         live = the normal Scratch page. source = same link, so no duplicate button. */
      id: "scratch-game", cat: "game",
      title: ["Gim Scratch Saya Western Shooter", "My Scratch Game Western Shooter"],
      desc: ["Gim yang kubuat di Scratch. Klik Mainkan untuk mencobanya langsung di sini. Game yang menguji Reflex dan pemikiran Pemain", "A game I built in Scratch. Click Play to try it right here. A game that tests the Player's Reflexes and thinking."],
      tech: ["Scratch"],
      thumb: "assets/images/projects/Scratch1.png",   // Scratch's own thumbnail; or put your own image in assets/images/projects/
      play: "https://scratch.mit.edu/projects/1445873585/embed",
      live: "https://scratch.mit.edu/projects/1445873585", source: "https://scratch.mit.edu/projects/1445873585",
      liveLabel: ["Buka di Scratch", "Open on Scratch"],
      /* PROJECT DETAILS: write ["Indonesia", "English"]. Leave ["", ""] to hide a section for this project. */
      details: {
        background: ["Gim bertema Wild West yang kubuat di Scratch sambil belajar membuat gim.", "A Wild West-themed game I made in Scratch while learning how to make games."],   // from your CV: check it
        objectives: ["Membuat gim yang menguji refleks dan cara berpikir pemain.", "Make a game that tests the player's reflexes and thinking."],   // from your card text
        problems:   ["", ""],   // What problem or need did it solve?
        role:       ["", ""],   // What did YOU do? Be honest, including any help from AI or teammates.
        features:   ["", ""],   // The main things it can do.
        process:    ["", ""],   // How you built it, step by step.
        /* tech: automatic from tech: [...] above. Add  tech: ["...", "..."]  here only to override it. */
        challenges: ["", ""],   // What was hard?
        solutions:  ["", ""],   // How you solved it.
        results:    ["", ""],   // What happened, what works now.
        lessons:    ["", ""],   // What you learned.
      },
    },
    {
      id: "web", cat: "web",
      title: ["ExamForgeTest", "ExamForgeTest"],
      desc: ["Platform latihan ujian interaktif yang mengubah kisi-kisi menjadi soal latihan, kapan saja dan di mana saja.", "An interactive exam practice platform that converts syllabi into practice questions, anytime and anywhere."],
      tech: ["HTML"],
      thumb: "assets/images/projects/Exams.png",
      play: "https://yumikuroha5-cloud.github.io/BudiExamTest/",
      live: "https://yumikuroha5-cloud.github.io/BudiExamTest/", source: "https://yumikuroha5-cloud.github.io/BudiExamTest/",
      liveLabel: ["Buka di Github", "Open on Github"],
      /* PROJECT DETAILS: write ["Indonesia", "English"]. Leave ["", ""] to hide a section for this project. */
      details: {
        background: ["Platform latihan ujian untuk membantu siswa menguji pemahaman sebelum ujian.", "An exam practice platform that helps students test their understanding before an exam."],   // from your CV: check it
        objectives: ["Mengubah kisi-kisi menjadi soal latihan yang bisa dikerjakan kapan saja dan di mana saja.", "Turn exam syllabi into practice questions that can be done anytime and anywhere."],   // from your card text
        problems:   ["", ""],   // What problem or need did it solve?
        role:       ["", ""],   // What did YOU do? Be honest, including any help from AI or teammates.
        features:   ["Mengubah kisi-kisi menjadi soal latihan interaktif. Sedang disempurnakan: pengolahan kisi-kisi yang panjang dan tampilan antarmuka.", "Turns exam syllabi into interactive practice questions. Being improved: handling long syllabi and the interface."],   // from your CV: check it
        process:    ["", ""],   // How you built it, step by step.
        /* tech: automatic from tech: [...] above. Add  tech: ["...", "..."]  here only to override it. */
        challenges: ["", ""],   // What was hard?
        solutions:  ["", ""],   // How you solved it.
        results:    ["", ""],   // What happened, what works now.
        lessons:    ["", ""],   // What you learned.
      },
    },
  ],

  /* Golden Record animation used to "decode" each thumbnail. Kinds:
     wave (audio waveform) · record (turntable + stylus) · binary (0 1 digits) · hydrogen (two atoms)
     · frame (image scan lines) · pulsar (pulsar map). Override per item with  anim: "record"  */
  fx: { web: "binary", mobile: "hydrogen", game: "record", uiux: "frame", cert: "wave" },

  /* The headings of the pop-up, written ONCE and shared by every project. Their order here is the order on the page.
     The text under each heading comes from the project's own  details  block (same key name). */
  detailFields: [
    { key: "background", label: ["Latar Belakang", "Background"] },
    { key: "objectives", label: ["Tujuan", "Objectives"] },
    { key: "problems", label: ["Masalah", "Problems"] },
    { key: "role", label: ["Peran Saya", "My Role"] },
    { key: "features", label: ["Fitur Utama", "Main Features"] },
    { key: "process", label: ["Proses Pengembangan", "Development Process"] },
    { key: "tech", label: ["Teknologi", "Technologies"] },
    { key: "challenges", label: ["Tantangan", "Challenges"] },
    { key: "solutions", label: ["Solusi", "Solutions"] },
    { key: "results", label: ["Hasil", "Results"] },
    { key: "lessons", label: ["Pelajaran", "Lessons Learned"] },
  ],
  detailPlaceholder: ["[PLACEHOLDER] Isi bagian ini dengan ceritamu sendiri.", "[PLACEHOLDER] Fill this section with your own story."],

  /* Experience: don't invent achievements. Keep placeholders until real. */
  timeline: [
    { type: ["Pendidikan", "Education"], title: ["SMK Negeri 2 — Program PPLG", "SMK Negeri 2 — PPLG Program"], date: ["2026 — Sekarang", "2026 — Present"], text: ["Memulai program Pengembangan Perangkat Lunak dan Gim. Masih berlangsung.", "Started the Software and Game Development program. Still ongoing."] },
    { type: ["Pelatihan", "Training"], title: ["Sertifikat HTML di CoddyTech", "HTML Certificate at CoddyTech"], date: ["16/11/2026 — 2/12/2026", "16/11/2026 — 2/12/2026 — "], text: ["Belajar HTML dan mendapatkan sertifikat HTML dari CoddyTech.", "Learning HTML and getting Certificate HTML certificate from CoddyTech."] },
     ],

  certificates: [
    /* IN-PROGRESS certificate (real). When you finish it, delete  status: "ongoing"  and  progress,
       then add  img: "assets/images/certificates/your-file.jpg"  and  year: "2026". */
    { title: ["Sertifikat HTML", "HTML Certificate"], issuer: ["CoddyTech", "CoddyTech"], img:"assets/images/Certificate1.pdf", year: ["2026", "2026"], 
      progress: 100 /* EDIT: your real progress, 0 to 100 (or null to hide the bar) */ },
    ],
  awards: [["[PLACEHOLDER] Penghargaan", "[PLACEHOLDER] Award"]],
  trainings: [["[PLACEHOLDER] Pelatihan", "[PLACEHOLDER] Training"]],

  /* Interface text: key: [Indonesia, English] */
  ui: {
    skip: ["Lewati ke konten", "Skip to content"],
    nav_home: ["Beranda", "Home"], nav_about: ["Tentang", "About"], nav_skills: ["Keahlian", "Skills"],
    nav_projects: ["Proyek", "Projects"], nav_experience: ["Pengalaman", "Experience"],
    nav_education: ["Pendidikan", "Education"], nav_contact: ["Kontak", "Contact"],
    hello: ["HALO, PENJELAJAH.", "HELLO, EXPLORER."],
    intro: ["Ini arsip pribadiku: kumpulan siapa aku, apa yang kubuat, dan ke mana aku menuju.", "This is my personal archive: a collection of who I am, what I create, and where I'm heading."],
    f_now: ["Sekarang", "Currently"], cta_play: ["Mainkan gimku", "Play my game"], play: ["Mainkan", "Play"],
    cert_ongoing: ["Sedang berlangsung", "In progress"], progress: ["Progres", "Progress"],
    cert_ongoing_note: ["Sertifikat ini masih dalam proses belajar. Gambar sertifikat akan ditambahkan setelah selesai.", "This certificate is still being earned. The certificate image will be added when it is completed."],
    f_interest: ["Minat", "Interest"], f_location: ["Lokasi", "Location"], f_education: ["Pendidikan", "Education"],
    cta_work: ["Lihat karyaku", "Explore my work"], cta_contact: ["Hubungi aku", "Contact me"],
    about_title: ["Catatan Pribadi", "Personal Record"],
    about_p1: ["Aku siswa jurusan PPLG yang sedang belajar membangun perangkat lunak dan gim. Aku suka mengubah ide menjadi sesuatu yang bisa dicoba orang lain.", "I'm a PPLG student learning to build software and games. I like turning ideas into something other people can try."],
    about_p2: ["Saat ini aku belajar HTML lewat CoddyTech (sertifikat sedang berjalan) dan sudah membuat gim di Scratch. Aku memperdalam dasar web dan logika pemrograman sambil rutin mencoba proyek kecil.", "Right now I'm learning HTML through CoddyTech (certificate in progress) and I've built a game in Scratch. I'm strengthening web fundamentals and programming logic while regularly trying small projects."],
    about_goal_l: ["Tujuan karier", "Career goal"],
    about_goal: ["Menjadi software developer dan game developer.", "To become a software developer and game developer."],
    about_field_l: ["Bidang", "Field"], about_school_l: ["Sekolah", "School"],
    about_h2: ["Satuan waktu dan jarak pada sampul Golden Record diambil dari transisi atom hidrogen.", "The Golden Record's cover defines time and distance using the hydrogen atom's transition."],
    recon_replay: ["Putar ulang transmisi", "Replay transmission"],
    skills_title: ["Keahlian", "Skills"], skills_note: ["Angka adalah penilaian diri dan bisa diubah di config.js.", "Levels are self-assessed and editable in config.js."],
    tech: ["Teknis", "Technical"], soft: ["Soft Skills", "Soft Skills"],
    lv_beginner: ["Pemula", "Beginner"], lv_basic: ["Dasar", "Basic"], lv_inter: ["Menengah", "Intermediate"],
    stat_projects: ["Proyek", "Projects"], stat_skills: ["Skill teknis", "Technical skills"], stat_certs: ["Sertifikat", "Certificates"], stat_acts: ["Kegiatan", "Activities"],
    projects_title: ["Proyek", "Projects"], search_ph: ["Cari proyek...", "Search projects..."], search_l: ["Cari proyek", "Search projects"],
    all: ["Semua", "All"], filter_l: ["Filter kategori", "Category filter"],
    empty_search: ["Proyek tidak ditemukan.", "No projects found."],
    no_mail_app: ["Tidak ada aplikasi email? Pakai alamat ini:", "No email app? Use this address:"], copy_email: ["Salin email", "Copy email"], copied: ["Tersalin", "Copied"],
    empty: ["Belum ada proyek di kategori ini. Tambahkan lewat config.js.", "No projects in this category yet. Add one in config.js."],
    demo_tag: ["DEMO", "DEMO"], details: ["Detail", "Details"], live: ["Live Demo", "Live Demo"], source: ["Kode Sumber", "Source Code"],
    push: ["Dorong kartu", "Push the card"], push_hint: ["Klik kartunya. Di luar angkasa tidak ada angin, jadi ia akan melayang kembali.", "Click the card. There is no wind in space, so it drifts back."],
    accent: ["Warna aksen", "Accent color"], sound: ["Suara", "Sound"], prev: ["Sebelumnya", "Previous"], next: ["Berikutnya", "Next"],
    soon: ["Segera hadir", "Coming soon"], close: ["Tutup", "Close"], report: ["Laporan Misi", "Mission Report"],
    exp_title: ["Pengalaman & Kegiatan", "Experience & Activities"],
    edu_title: ["Pendidikan & Sertifikat", "Education & Certificates"], edu_program: ["Program keahlian", "Program"], edu_period: ["Periode", "Period"],
    certs: ["Sertifikat", "Certificates"], awards: ["Penghargaan", "Awards"], trainings: ["Pelatihan", "Training"],
    contact_title: ["Kirim Sinyal", "Send a Signal"], contact_lead: ["Punya proyek atau pertanyaan? Tulis pesan; emailmu akan terbuka dengan pesan siap kirim.", "Have a project or a question? Write a message; your email app opens with it ready to send."],
    f_name: ["Nama", "Name"], f_email: ["Email kamu", "Your email"], f_msg: ["Pesan", "Message"], send: ["Buka email", "Open email"],
    form_err: ["Lengkapi semua kolom dengan email yang valid.", "Fill in every field with a valid email."], form_ok: ["Email dibuka. Tekan kirim di aplikasi emailmu.", "Email app opened. Press send there."],
    send_email: ["Email langsung", "Email directly"], cv: ["Unduh CV", "Download CV"],
    pulsar_cap: ["Peta pulsar pada sampul menunjukkan posisi Matahari. Di sini: asal sinyal ini.", "The cover's pulsar map locates the Sun. Here it marks where this signal comes from."],
    footer_nav: ["Navigasi", "Navigation"], rights: ["Hak cipta dilindungi.", "All rights reserved."],
    theme: ["Ganti tema", "Toggle theme"], lang: ["Ganti bahasa", "Switch language"], menu: ["Menu", "Menu"], top: ["Kembali ke atas", "Back to top"],
    skip_load: ["Lewati", "Skip"],
  },
};
