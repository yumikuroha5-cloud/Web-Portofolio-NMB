/* Extra content: Learning notes (blog) and Testimonials.
   Loaded after config.js and before script.js. Edit THIS file to add content; config.js is not touched.
   Text pairs follow the site convention: [Indonesian, English]. */
(function () {
  const P = window.PORTFOLIO; if (!P) return;

  /* ---------- interface text for the two new sections (never overrides existing keys) ---------- */
  P.ui = Object.assign({
    nav_notes: ["Catatan", "Notes"],
    notes_title: ["Catatan Belajar", "Learning Notes"],
    notes_kicker: ["Catatan", "Note"],
    notes_min: ["menit baca", "min read"],
    greet_title: ["Testimoni", "Testimonials"],
    greet_sample: ["CONTOH, bukan kutipan asli", "SAMPLE, not a real quote"]
  }, P.ui);

  /* ---------- TESTIMONIALS ----------
     Add a quote only if the person agreed to be shown, then set permission: true.
     Entries without permission: true are never displayed. While this list is empty the whole section stays hidden.
     To add one, copy this block into the list:
       { name: "Full name", role: ["Guru pembimbing", "Supervising teacher"],
         quote: ["Kutipan singkat dalam Bahasa Indonesia.", "Short quote in English."], permission: true }
     To preview the layout with sample data, open the site with ?preview at the end of the address. */
  P.testimonials = P.testimonials || [];
  P.testimonialSamples = [
    { name: "Sample Name", role: ["Contoh peran", "Sample role"], quote: ["Ini hanya contoh tampilan.", "This is only a layout sample."], permission: true },
    { name: "Sample Name", role: ["Contoh peran", "Sample role"], quote: ["Kutipan asli akan muncul di sini.", "A real quote will appear here."], permission: true }
  ];

  /* ---------- LEARNING NOTES (blog) ----------
     Each note: id, date (YYYY-MM-DD), tags, title, summary and body. Newest first on the page.
     Body blocks: [id, en] = paragraph · { h: [id, en] } = small heading · { list: [[id, en], ...] } = bullet list */
  P.notes = P.notes || [
    {
      id: "building-voyager-archive", date: "2026-12-02", tags: ["HTML", "CSS", "JavaScript", "three.js"],
      title: ["Bagaimana aku membuat portofolio ini", "How I built this portfolio"],
      summary: ["Ide, alat yang dipakai, yang sempat rusak, dan peran AI.", "The idea, the tools, what broke, and the part AI played."],
      body: [
        ["Aku ingin portofolio yang terasa seperti arsip, jadi aku memakai Voyager Golden Record sebagai tema: pesan dari Bumi yang disimpan dalam bagian-bagian seperti berkas.", "I wanted a portfolio that feels like an archive, so I took the Voyager Golden Record as its theme: a message from Earth, kept in sections like files."],
        { h: ["Bahan yang dipakai", "What it is made of"] },
        ["Situs ini memakai HTML, CSS, dan JavaScript biasa. Pesawat Voyager di latar belakang adalah model 3D yang digambar dengan three.js, ikonnya dari Lucide, dan semuanya di-hosting di GitHub Pages. Semua teks disimpan di satu file konfigurasi, jadi mengubah isi tidak perlu menyentuh kode.", "The site uses plain HTML, CSS and JavaScript. The Voyager probe in the background is a 3D model drawn with three.js, the icons come from Lucide, and everything is hosted on GitHub Pages. All of the text lives in one config file, so changing content does not mean touching the code."],
        { h: ["Yang sempat rusak", "What went wrong"] },
        ["Saat diuji di lebar layar ponsel, formulir kontak lebih lebar dari layar dan halaman bisa digeser ke samping. Situs juga bergantung pada file dari server lain, jadi koneksi yang lambat bisa menunda seluruh halaman. Keduanya sudah diperbaiki: tata letak kini muat di layar kecil dan pustaka disimpan di dalam proyek.", "When I tested it at phone widths, the contact form was wider than the screen and the page scrolled sideways. The site also depended on files from other servers, so a slow connection could delay the whole page. I fixed both: the layout now fits small screens and the libraries are stored in the project."],
        { h: ["Peran AI", "The part AI played"] },
        ["Aku menentukan arah dan tema, lalu memakai Claude, asisten AI, untuk membantu menulis dan menyempurnakan kode, kemudian menguji hasilnya di browser. Aku masih belajar HTML, jadi langkah berikutnya adalah memahami setiap bagian kode ini sampai bisa menjelaskannya.", "I chose the direction and the theme, then used Claude, an AI assistant, to help write and refine the code, and tested the result in a browser. I am still learning HTML, so the next step is to understand every part of this code well enough to explain it."],
        { h: ["Yang kupelajari", "What I learned"] },
        { list: [
          ["Uji di layar seukuran ponsel sejak awal, bukan di akhir.", "Test on a phone-sized screen early, not at the end."],
          ["Simpan pustaka di dalam proyek, bukan memuatnya dari situs lain.", "Keep libraries in the project instead of loading them from other sites."],
          ["Simpan isi di satu file agar perubahan cepat dan aman.", "Keep content in one file so edits are quick and safe."]
        ] }
      ]
    }
  ];
})();
