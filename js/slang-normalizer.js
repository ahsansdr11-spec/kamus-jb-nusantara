/* Leksikon JB Nusantara V3 — Kamus Normalisasi Singkatan Chat Harian Indonesia (460+ Entri)
 * PENTING: File ini KHUSUS dipakai oleh fitur Analisis Chat untuk menulis ulang kalimat chat
 * menjadi bahasa Indonesia yang bersih & utuh tanpa singkatan, dan TIDAK dimasukkan ke Kamus JB utama.
 */
(function () {
  "use strict";

  // Peta lengkap singkatan chat harian, typo umum, & bahasa pesan singkat Indonesia
  const CHAT_ABBREV_MAP = {
    // Kata ganti orang & sapaan
    ak: "aku", aq: "aku", aqw: "aku", gw: "aku", gue: "aku", gwe: "aku", w: "aku", sy: "saya", sya: "saya",
    kmu: "kamu", km: "kamu", kmuu: "kamu", lu: "kamu", lo: "kamu", loe: "kamu", u: "kamu", uuu: "kamu",
    anda: "Anda", dy: "dia", dya: "dia", mrk: "mereka", mrka: "mereka", kt: "kita", kta: "kita",
    kami: "kami", org: "orang", orng: "orang", orgnya: "orangnya",
    kk: "kakak", ka: "kakak", kak: "kakak", bg: "bang", bng: "bang", abg: "abang",
    ms: "mas", mb: "mbak", mba: "mbak", mbk: "mbak", gn: "juragan", gan: "juragan",
    sis: "kakak", sist: "kakak", bro: "bro", bre: "bro", cuy: "teman",
    min: "admin", adm: "admin", mimin: "admin", om: "om", pak: "bapak", bpk: "bapak", bu: "ibu",

    // Kata kerja & modalitas harian
    mw: "mau", mo: "mau", mauu: "mau", pengen: "ingin", pgn: "ingin", pngn: "ingin",
    bs: "bisa", bsa: "bisa", bisaa: "bisa", gbs: "tidak bisa", gabisa: "tidak bisa", gkbs: "tidak bisa",
    sdh: "sudah", udh: "sudah", udah: "sudah", dh: "sudah", dah: "sudah", sdhla: "sudahlah",
    blm: "belum", blom: "belum", blum: "belum", lom: "belum", blon: "belum",
    lg: "lagi", lgi: "lagi", sdg: "sedang", sdng: "sedang",
    jd: "jadi", jdi: "jadi", gjd: "tidak jadi", gajadi: "tidak jadi", gkjadi: "tidak jadi",
    hrs: "harus", hrus: "harus", mst: "mesti", wjb: "wajib",
    blh: "boleh", bolehla: "bolehlah", bkl: "bakal", bkal: "bakal", akn: "akan",
    dtg: "datang", dtng: "datang", plg: "pulang", prg: "pergi", prgi: "pergi", jln: "jalan",
    krm: "kirim", krmn: "kiriman", dkrm: "dikirim", ngrm: "mengirim",
    trm: "terima", trma: "terima", trima: "terima", dtrm: "diterima",
    byr: "bayar", byar: "bayar", dbyr: "dibayar", mbyr: "membayar",
    bli: "beli", blii: "beli", dbli: "dibeli", mbli: "membeli",
    jl: "jual", jlnan: "jualan", djl: "dijual", mjl: "menjual",
    pke: "pakai", pk: "pakai", pake: "pakai", pakek: "pakai", dpke: "dipakai",
    bwa: "bawa", bwk: "bawa", dbwa: "dibawa",
    liat: "lihat", lht: "lihat", lihatt: "lihat", dliat: "dilihat", ngliat: "melihat",
    cb: "coba", cba: "coba", nyoba: "mencoba", dcb: "dicoba",
    tny: "tanya", tnya: "tanya", nanya: "bertanya", dtny: "ditanya",
    jwb: "jawab", jwab: "jawab", djwb: "dijawab", bls: "balas", dbls: "dibalas",
    ksh: "kasih", ksi: "kasih", kasi: "kasih", dksh: "dikasih", ngasih: "memberi",
    mnt: "minta", mnta: "minta", dminta: "diminta",
    bth: "butuh", btuh: "butuh", pny: "punya", pnya: "punya", punyaa: "punya",
    dpt: "dapat", dpat: "dapat", dpet: "dapat", dptkan: "dapatkan",
    tw: "tahu", tau: "tahu", tauu: "tahu", gtw: "tidak tahu", gatau: "tidak tahu", gktau: "tidak tahu",
    ingt: "ingat", inget: "ingat", lp: "lupa", lpa: "lupa",
    prcy: "percaya", prcya: "percaya", tkt: "takut", tkut: "takut", ykn: "yakin",
    bntu: "bantu", bntuin: "bantu", tlg: "tolong", tlng: "tolong", tlong: "tolong",
    tggu: "tunggu", tgu: "tunggu", tgg: "tunggu", nunggu: "menunggu",
    bka: "buka", bka2: "buka-buka", ttp: "tutup",
    gnt: "ganti", gnti: "ganti", dgnti: "diganti",
    tkr: "tukar", tuker: "tukar", tmbh: "tambah", tmbah: "tambah", nambah: "menambah",
    krg: "kurang", krng: "kurang", kurangi: "kurangi",
    btl: "batal", btal: "batal", cncl: "batal", cancel: "batal",
    ck: "cek", ckk: "cek", ngecek: "mengecek", dcek: "dicek",
    pndh: "pindah", pndah: "pindah", msuk: "masuk", msk: "masuk", klr: "keluar", kluar: "keluar",
    smpe: "sampai", smpai: "sampai", nyampe: "sampai", sampe: "sampai",
    mulai: "mulai", mli: "mulai", sls: "selesai", slsai: "selesai", kelar: "selesai", beres: "selesai",
    bikin: "buat", bknkan: "buatkan", bt: "buat", buat: "buat",
    simpen: "simpan", smpn: "simpan", dsimpan: "disimpan",
    hps: "hapus", hpus: "hapus", dhps: "dihapus",
    baca: "baca", bc: "baca", tulis: "tulis", tls: "tulis", ktk: "ketik",
    dgr: "dengar", dngr: "dengar", blg: "bilang", blng: "bilang", ngomong: "berbicara", ngmg: "berbicara",
    kbr: "kabar", kbri: "kabari", kbrin: "kabari", hub: "hubungi",
    cari: "cari", cri: "cari", nyari: "mencari", ktmu: "ketemu", ktm: "ketemu",
    pke: "pakai", bngkus: "bungkus", angkut: "beli sekarang",

    // Negasi, konjungsi, preposisi, kata tanya
    gk: "tidak", ga: "tidak", gak: "tidak", g: "tidak", tdk: "tidak", tak: "tidak",
    ngga: "tidak", nggak: "tidak", kagak: "tidak", ndak: "tidak", engga: "tidak", enggak: "tidak",
    bkn: "bukan", bukan: "bukan", jgn: "jangan", jngn: "jangan", jgn2: "jangan-jangan",
    yg: "yang", ygg: "yang", dg: "dengan", dgn: "dengan", dngn: "dengan",
    utk: "untuk", untk: "untuk", bwt: "buat", sm: "sama", sma: "sama",
    tp: "tapi", tpi: "tapi", ttp: "tetap", ttpi: "tetapi",
    krn: "karena", krna: "karena", karna: "karena", soalnya: "karena", slnya: "karena",
    jg: "juga", jga: "juga", kl: "kalau", klo: "kalau", klu: "kalau", klw: "kalau", kalo: "kalau",
    dr: "dari", dri: "dari", drpd: "daripada", pd: "pada", pda: "pada",
    dlm: "dalam", dlmnya: "dalamnya", ttg: "tentang", tntg: "tentang",
    shg: "sehingga", sbg: "sebagai", sbgi: "sebagai", sprt: "seperti", spt: "seperti",
    kyk: "seperti", ky: "seperti", kya: "seperti", kayak: "seperti", kek: "seperti",
    atw: "atau", ato: "atau", atau: "atau", dn: "dan", d: "di", k: "ke",
    tsb: "tersebut", dll: "dan lain-lain", dsb: "dan sebagainya", dst: "dan seterusnya",
    gmn: "bagaimana", gmna: "bagaimana", gimana: "bagaimana", bgmn: "bagaimana",
    knp: "kenapa", knpa: "kenapa", npa: "kenapa", ngapa: "kenapa",
    dmn: "di mana", dmna: "di mana", kmn: "ke mana", kmna: "ke mana", drmn: "dari mana",
    kpn: "kapan", kpan: "kapan", brp: "berapa", brpa: "berapa", brapa: "berapa",
    sp: "siapa", spa: "siapa", sapa: "siapa", ap: "apa", apa: "apa", apaan: "apa", apkh: "apakah",
    emg: "memang", emng: "memang", mmg: "memang", mang: "memang",
    aja: "saja", aj: "saja", ajh: "saja", ae: "saja", doang: "saja", dng: "saja",
    dong: "dong", dng: "dong", sih: "sih", kok: "kok", deh: "deh", nih: "ini", ni: "ini", tu: "itu", tuh: "itu",
    sini: "sini", sn: "sana", sna: "sana", situ: "situ",

    // Kata keterangan waktu, jumlah & sifat
    skrg: "sekarang", skg: "sekarang", skrang: "sekarang", skrng: "sekarang",
    bsk: "besok", bsok: "besok", kmrn: "kemarin", kmrin: "kemarin", lusa: "lusa",
    ntr: "nanti", ntar: "nanti", tar: "nanti", nnti: "nanti", td: "tadi", tdi: "tadi",
    dl: "dulu", dlu: "dulu", duluu: "dulu", bntr: "sebentar", bntar: "sebentar", sbntr: "sebentar",
    cpt: "cepat", cepet: "cepat", cpet: "cepat", lma: "lama", lmaa: "lama",
    msh: "masih", msih: "masih", prnh: "pernah", prnah: "pernah",
    slalu: "selalu", sllu: "selalu", srg: "sering", srng: "sering",
    kdng: "kadang", kdg: "kadang", kdg2: "kadang-kadang", jrg: "jarang", jrng: "jarang",
    bgt: "banget", bngt: "banget", bgtz: "banget", bner: "benar", bnr: "benar", bener: "benar",
    beneran: "sungguh", bnran: "sungguh", slh: "salah",
    bnyk: "banyak", byk: "banyak", bnyak: "banyak", sdkt: "sedikit", dikit: "sedikit", dkt: "dekat",
    ckp: "cukup", ckup: "cukup", lbh: "lebih", lbih: "lebih", plng: "paling",
    smua: "semua", smw: "semua", smwa: "semua", stiap: "setiap", tiap: "setiap",
    bbrp: "beberapa", sgl: "segala", sndri: "sendiri", sndiri: "sendiri", brg2: "bersama-sama",
    lsg: "langsung", lgsg: "langsung", lngsg: "langsung", lgsung: "langsung",
    bgs: "bagus", bgus: "bagus", mntp: "mantap", mantul: "mantap betul",
    jlk: "jelek", mrh: "murah", mrah: "murah", mhl: "mahal", mhal: "mahal",
    bru: "baru", kcl: "kecil", bsr: "besar", pjg: "panjang", pnjng: "panjang", pndk: "pendek",
    tgi: "tinggi", tnggi: "tinggi", rndh: "rendah",
    pnh: "penuh", pnuh: "penuh", ksg: "kosong", ksng: "kosong",
    amn: "aman", rsk: "rusak", mls: "mulus", ori: "asli", aslii: "asli",
    srs: "serius", srius: "serius", brcnda: "bercanda", cnda: "bercanda",
    fiks: "pasti", fix: "pasti", pst: "pasti", psti: "pasti", mgkn: "mungkin", mngkn: "mungkin",
    kurng: "kurang", pas: "pas", cocok: "cocok", cck: "cocok", sreg: "cocok",
    jls: "jelas", lngkp: "lengkap", lgkp: "lengkap", rpi: "rapi", brsh: "bersih",
    pns: "panas", dngn: "dingin", berat: "berat", brt: "berat", rgn: "ringan",
    gmpg: "gampang", gmpng: "gampang", mdh: "mudah", ssh: "susah", ribet: "rumit", rbt: "rumit",
    pntg: "penting", pntng: "penting", drrt: "darurat", bgtu: "begitu", bgt: "banget", gtu: "begitu", gt: "begitu", gni: "begini", gn: "begini",

    // Kata benda & transaksi harian (non-istilah khusus JB)
    brg: "barang", brng: "barang", hrg: "harga", hrga: "harga",
    hr: "hari", bln: "bulan", thn: "tahun", mgg: "minggu", mggu: "minggu",
    jm: "jam", mnt: "menit", dtk: "detik", tgl: "tanggal", wkt: "waktu",
    nm: "nama", nma: "nama", almt: "alamat", no: "nomor", nmr: "nomor", nomer: "nomor",
    kec: "kecamatan", kab: "kabupaten", kel: "kelurahan", prov: "provinsi",
    rek: "rekening", norek: "nomor rekening", an: "atas nama",
    pkt: "paket", ongkir: "ongkos kirim", dskn: "diskon", grts: "gratis", ptg: "potongan",
    lns: "lunas", krgnya: "kurangnya", sisa: "sisa", tmbhn: "tambahan",
    fto: "foto", ft: "foto", vid: "video", vdo: "video", bkt: "bukti", bkti: "bukti",
    pw: "kata sandi", pass: "kata sandi", pwd: "kata sandi", usn: "nama pengguna",
    acc: "akun", akn: "akun", eml: "email", gml: "Gmail",
    hp: "ponsel", hape: "ponsel", lptp: "laptop", kmptr: "komputer",
    lvl: "level", btr: "baterai", btre: "baterai", lyr: "layar",
    knds: "kondisi", spk: "spesifikasi", spek: "spesifikasi", klngkpn: "kelengkapan",
    grns: "garansi", grnsi: "garansi", mns: "minus", tnp: "tanpa",

    // Ekspresi sopan santun, persetujuan & singkatan chat internasional
    mksh: "terima kasih", mksih: "terima kasih", makasih: "terima kasih", trmksh: "terima kasih",
    trims: "terima kasih", tks: "terima kasih", thx: "terima kasih", tq: "terima kasih", ty: "terima kasih",
    mf: "maaf", mff: "maaf", sry: "maaf", sorry: "maaf",
    mhn: "mohon", pls: "tolong", plis: "tolong", pliss: "tolong",
    slhkn: "silakan", silahkan: "silakan", smg: "semoga", smga: "semoga",
    gpp: "tidak apa-apa", gapapa: "tidak apa-apa", gppkok: "tidak apa-apa kok",
    ok: "oke", oky: "oke", okee: "oke", sip: "baik", siap: "siap", yoi: "iya", yap: "iya",
    iy: "iya", iyh: "iya", iyah: "iya", y: "ya", yaa: "ya",
    otw: "sedang di jalan", brb: "sebentar ya", btw: "ngomong-ngomong", fyi: "sebagai informasi",
    asap: "secepat mungkin", imo: "menurut saya", imho: "menurut saya", cmiiw: "koreksi jika saya salah",
    oot: "keluar dari topik", tbh: "jujur saja", ngl: "jujur saja", idk: "saya tidak tahu",
    nvm: "tidak jadi", np: "sama-sama", gas: "ayo lanjut", gass: "ayo lanjut", kuy: "ayo", skuy: "ayo",
    pap: "kirim foto sekarang", vc: "panggilan video", vn: "pesan suara", ss: "tangkapan layar",
    sr: "rekam layar", tf: "transfer", trf: "transfer",
    wa: "WhatsApp", ig: "Instagram", fb: "Facebook", tg: "Telegram", yt: "YouTube",
  };

  // Kata dasar untuk pola pengulangan angka 2 (misal: brg2 -> barang-barang, mhl2 -> mahal-mahal)
  function expandReduplication(lowerWord) {
    const m = /^([a-z]+)(2)$/.exec(lowerWord);
    if (!m) return null;
    const stem = m[1];
    // Cek stem di peta singkatan dulu
    const base = CHAT_ABBREV_MAP[stem] || stem;
    if (base.includes(" ")) return null; // hindari pengulangan frasa multi-kata
    // Hanya terima stem >= 2 huruf agar tidak mengubah kode seperti "a2" atau "v2"
    if (stem.length < 2) return null;
    if (["v2", "v3", "ps2", "s2", "f2", "m2", "l2", "g2", "r2", "c2", "d2", "e2", "h2", "j2", "k2", "n2", "p2", "t2", "x2", "z2"].includes(lowerWord)) {
      return null;
    }
    return `${base}-${base}`;
  }

  function matchCasing(original, replacement) {
    if (!original) return replacement;
    if (original === original.toUpperCase() && original.length > 1 && replacement.length <= 4) {
      return replacement.toUpperCase();
    }
    if (original[0] === original[0].toUpperCase() && original[0] !== original[0].toLowerCase()) {
      return replacement[0].toUpperCase() + replacement.slice(1);
    }
    return replacement;
  }

  /**
   * Normalisasi teks chat menjadi kalimat bersih tanpa singkatan chat harian.
   * @param {string} text - Teks asli dari pengguna
   * @param {Array} jbMatches - Span istilah JB yang terdeteksi (agar tidak bentrok saat mode preserveJB)
   * @param {boolean} expandJBToo - Jika true, istilah JB juga dijelaskan dalam kalimat bersih
   */
  function normalizeChat(text, jbMatches, expandJBToo) {
    if (!text || !text.trim()) {
      return { cleanText: "", replacements: [] };
    }

    // Prioritaskan singkatan chat sehari-hari saat bertabrakan dengan kode pendek JB/game (mis. mw -> mau, hrg -> harga, bs -> bisa)
    const CHAT_PRIORITY_TOKENS = new Set([
      "mw", "hrg", "bs", "blm", "sdh", "udh", "lg", "dl", "dlu", "tp", "tpi",
      "yg", "gk", "ga", "gak", "tdk", "jd", "jdi", "jg", "jga", "sm", "sma",
      "dr", "dri", "ak", "aq", "gw", "gue", "kmu", "km", "lu", "lo", "aj", "aja",
      "bgt", "bgtt", "bngt", "skrg", "ntar", "ntr", "mksh", "makasih", "tq", "ty",
      "brg", "sy", "sya", "dtg", "krm", "ok", "oke", "ya"
    ]);
    const hasSkinWearContext = /\b(cs2|csgo|skin|float|stattrak|factory new|minimal wear|field tested|battle scarred)\b/i.test(text);

    // Tandai rentang indeks karakter yang merupakan istilah JB
    const jbSpanAt = new Map();
    const jbOccupied = new Uint8Array(text.length);
    (jbMatches || []).forEach((sp) => {
      const origToken = text.slice(sp.start, sp.end);
      const lowerToken = origToken.toLowerCase();
      if (
        CHAT_PRIORITY_TOKENS.has(lowerToken) &&
        Object.prototype.hasOwnProperty.call(CHAT_ABBREV_MAP, lowerToken) &&
        !(hasSkinWearContext && origToken === origToken.toUpperCase())
      ) {
        return;
      }
      jbSpanAt.set(sp.start, sp);
      for (let i = sp.start; i < sp.end; i++) jbOccupied[i] = 1;
    });

    const replacements = [];
    const seenPairs = new Set();
    let out = "";
    let i = 0;

    while (i < text.length) {
      // Jika posisi i adalah awal span istilah JB
      if (jbSpanAt.has(i)) {
        const sp = jbSpanAt.get(i);
        const orig = text.slice(sp.start, sp.end);
        if (expandJBToo && sp.entry && sp.entry.expansion && sp.entry.expansion.toLowerCase() !== sp.entry.term.toLowerCase()) {
          out += `${sp.entry.expansion}`;
          const key = `${orig.toLowerCase()}->${sp.entry.expansion.toLowerCase()}`;
          if (!seenPairs.has(key)) {
            seenPairs.add(key);
            replacements.push({ from: orig, to: sp.entry.expansion, kind: "jb" });
          }
        } else {
          out += orig;
        }
        i = sp.end;
        continue;
      }

      // Tangkap token kata alfanumerik (termasuk pola kata2)
      const ch = text[i];
      if (/[A-Za-z0-9]/.test(ch)) {
        let j = i;
        while (j < text.length && /[A-Za-z0-9]/.test(text[j]) && !jbOccupied[j]) {
          j++;
        }
        const word = text.slice(i, j);
        const lower = word.toLowerCase();

        // Cek angka nominal seperti 450k -> 450 ribu, 2jt -> 2 juta
        const kMatch = /^(\d+)k$/i.exec(word);
        const jtMatch = /^(\d+(?:[.,]\d+)?)jt$/i.exec(word);
        const rbMatch = /^(\d+)rb$/i.exec(word);

        let repl = null;
        if (kMatch) {
          repl = `${kMatch[1]} ribu`;
        } else if (jtMatch) {
          repl = `${jtMatch[1]} juta`;
        } else if (rbMatch) {
          repl = `${rbMatch[1]} ribu`;
        } else if (Object.prototype.hasOwnProperty.call(CHAT_ABBREV_MAP, lower)) {
          repl = CHAT_ABBREV_MAP[lower];
        } else {
          const redup = expandReduplication(lower);
          if (redup) repl = redup;
        }

        if (repl && repl.toLowerCase() !== lower) {
          const formatted = matchCasing(word, repl);
          out += formatted;
          const key = `${lower}->${repl.toLowerCase()}`;
          if (!seenPairs.has(key)) {
            seenPairs.add(key);
            replacements.push({ from: word, to: repl, kind: "chat" });
          }
        } else {
          out += word;
        }
        i = j;
      } else {
        out += ch;
        i++;
      }
    }

    // Rapikan spasi ganda & kapitalisasi huruf pertama kalimat
    let cleanText = out
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\s+([,.!?])/g, "$1")
      .trim();

    if (cleanText.length > 0) {
      cleanText = cleanText[0].toUpperCase() + cleanText.slice(1);
    }

    return { cleanText, replacements };
  }

  window.JBChatNormalizer = {
    normalizeChat,
    getAbbrevCount: () => Object.keys(CHAT_ABBREV_MAP).length,
  };
})();
