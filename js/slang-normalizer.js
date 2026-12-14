/**
 * Leksikon JB Nusantara, Normalizer Singkatan Chat Sehari-hari (V4 Exhaustive)
 * Terpisah 100% dari korpus Kamus JB (kamus-jb-data.js) agar kamus JB tetap murni,
 * sementara fitur Analisis Chat mampu mengubah ratusan singkatan chat sehari-hari
 * (ak, mw, kmu, mn, dmn, gmn, gk, yg, hrgny, mhl2, dll.) menjadi kalimat bersih otomatis.
 */
(function () {
  "use strict";

  const CHAT_ABBREV_MAP = {
    // Kata ganti & sapaan
    ak: "aku", akuu: "aku", aq: "aku", aqw: "aku", q: "aku",
    gw: "aku", gue: "aku", gua: "aku", gwe: "aku", w: "aku", ane: "saya",
    sy: "saya", sya: "saya", saya: "saya",
    km: "kamu", kmu: "kamu", kamu: "kamu", qm: "kamu", qmu: "kamu",
    lu: "kamu", lo: "kamu", loe: "kamu", elu: "kamu", u: "kamu", ente: "kamu",
    dy: "dia", dya: "dia", doi: "dia",
    mrk: "mereka", mrka: "mereka", mreka: "mereka",
    kt: "kita", kta: "kita", kmi: "kami",
    kk: "kakak", kaka: "kakak", kak: "kak",
    bg: "bang", bng: "bang", abg: "abang", ngab: "bang",
    mb: "mbak", mba: "mbak", ms: "mas",
    org: "orang", orng: "orang",
    tmn: "teman", tmen: "teman", temen: "teman",
    shbt: "sahabat", klrg: "keluarga", ortu: "orang tua",
    ank: "anak", adk: "adik", ade: "adik",

    // Kata tanya (termasuk mn, dmn, kmn, gmn, knp, kpn, brp, sp, ap)
    mn: "mana", mna: "mana",
    dmn: "di mana", dmna: "di mana", dimn: "di mana", dimna: "di mana",
    kmn: "ke mana", kmna: "ke mana", kemn: "ke mana", kemna: "ke mana",
    drmn: "dari mana", drmna: "dari mana", drimn: "dari mana",
    gmn: "bagaimana", gmna: "bagaimana", gimn: "bagaimana", gimna: "bagaimana", gimana: "bagaimana", bgmn: "bagaimana", bgmna: "bagaimana",
    knp: "kenapa", knpa: "kenapa", knapa: "kenapa", napa: "kenapa", np: "kenapa", npa: "kenapa", mngp: "mengapa",
    kpn: "kapan", kpan: "kapan", kapn: "kapan",
    brp: "berapa", brpa: "berapa", brapa: "berapa", brap: "berapa",
    sp: "siapa", spa: "siapa", sapa: "siapa",
    ap: "apa", apa: "apa", apaan: "apa", apn: "apa",
    yg: "yang", yag: "yang", yng: "yang",

    // Negasi & penegasan
    ga: "tidak", gk: "tidak", gak: "tidak", g: "tidak",
    ngga: "tidak", nggak: "tidak", nga: "tidak", ngak: "tidak",
    engga: "tidak", enggak: "tidak", enggaak: "tidak",
    tdk: "tidak", tk: "tidak", tak: "tidak",
    ndak: "tidak", nda: "tidak", gakusah: "tidak usah", gausah: "tidak usah",
    kga: "tidak", kgk: "tidak", kagak: "tidak", kaga: "tidak",
    gada: "tidak ada", gda: "tidak ada", gaada: "tidak ada", gakada: "tidak ada", nggada: "tidak ada", tdakada: "tidak ada",
    gpp: "tidak apa-apa", gpapa: "tidak apa-apa", gapapa: "tidak apa-apa", gppkok: "tidak apa-apa kok",
    gjadi: "tidak jadi", gajadi: "tidak jadi", gkjadi: "tidak jadi",
    gtau: "tidak tahu", gktau: "tidak tahu", gatau: "tidak tahu", gtw: "tidak tahu", gktw: "tidak tahu",
    gbisa: "tidak bisa", gkbisa: "tidak bisa", gabisa: "tidak bisa", gbs: "tidak bisa", gkbs: "tidak bisa",
    gmau: "tidak mau", gkmau: "tidak mau", gamau: "tidak mau", gmw: "tidak mau", gkmw: "tidak mau",
    bkn: "bukan", bkan: "bukan", bukn: "bukan",
    jgn: "jangan", jngn: "jangan", jng: "jangan", jgan: "jangan",
    emg: "memang", emng: "memang", emang: "memang", mmg: "memang", mmng: "memang",
    iy: "iya", iyaa: "iya", y: "ya", yoi: "iya", yup: "iya", yups: "iya", hooh: "iya", heem: "iya",
    ywd: "ya sudah", ywdh: "ya sudah", ydh: "ya sudah", yaudah: "ya sudah", ysdh: "ya sudah",
    oke: "oke", ok: "oke", okee: "oke", okey: "oke", sip: "siap", sipp: "siap", siap: "siap",

    // Kata hubung, preposisi & keterangan umum
    tp: "tapi", tpi: "tapi", ttpi: "tetapi",
    kl: "kalau", klo: "kalau", klu: "kalau", klw: "kalau", kalo: "kalau", klau: "kalau",
    jd: "jadi", jdi: "jadi", jdny: "jadinya", jdinya: "jadinya",
    jg: "juga", jga: "juga", jg2: "juga",
    sm: "sama", sma: "sama", ama: "sama",
    smua: "semua", smw: "semua", smwa: "semua", smuanya: "semuanya",
    dg: "dengan", dgn: "dengan", dngn: "dengan",
    utk: "untuk", untk: "untuk", bwt: "buat", bt: "buat",
    krn: "karena", krna: "karena", karna: "karena", soalny: "soalnya",
    dr: "dari", dri: "dari", drpd: "daripada", drpda: "daripada",
    dlm: "dalam", dlmny: "dalamnya",
    sblm: "sebelum", sblmny: "sebelumnya",
    stlh: "setelah", ssdh: "sesudah", hbs: "habis", abis: "habis",
    atw: "atau", ato: "atau",
    pd: "pada", pdhl: "padahal", pdhal: "padahal",
    spya: "supaya", spy: "supaya", biar: "biar", agr: "agar",
    cm: "cuma", cma: "cuma", cman: "cuma", cmn: "cuma", hny: "hanya", hnya: "hanya",
    aj: "saja", aja: "saja", aje: "saja", ae: "saja", sj: "saja", sja: "saja", doang: "saja",
    bgt: "banget", bgtt: "banget", bngt: "banget", bgtz: "banget", bngtt: "banget", bgtu: "begitu",
    sgt: "sangat", sngt: "sangat", bnr: "benar", bner: "benar", bener: "benar", bneran: "benaran", beneran: "benaran",
    bnyk: "banyak", byk: "banyak", bnyak: "banyak",
    dkt: "dekat", sdkt: "sedikit", dikit: "sedikit", dkit: "sedikit",
    skali: "sekali", skli: "sekali", skl: "sekali",
    kyk: "seperti", ky: "seperti", kek: "seperti", kykny: "sepertinya", kyknya: "sepertinya", kyny: "sepertinya", sprt: "seperti", sprti: "seperti",
    gt: "begitu", gtu: "begitu", gitu: "begitu",
    gn: "begini", gni: "begini", gini: "begini", bgni: "begini",
    sn: "sini", sni: "sini", st: "situ", stu: "situ", sna: "sana",
    ni: "ini", tu: "itu", tuh: "itu", nih: "ini",
    dng: "dong", dnk: "dong", dong: "dong",
    msh: "masih", msih: "masih", msi: "masih",
    udh: "sudah", sdh: "sudah", dah: "sudah", da: "sudah", uda: "sudah", udah: "sudah", sdah: "sudah",
    blm: "belum", blom: "belum", blum: "belum", blon: "belum", belom: "belum",
    lg: "lagi", lgi: "lagi",
    trs: "terus", trus: "terus", trsny: "terusnya",
    lgsg: "langsung", lsg: "langsung", lngsg: "langsung", lngsung: "langsung", lgsung: "langsung",
    dl: "dulu", dlu: "dulu", dluan: "duluan", dln: "duluan",
    br: "baru", bru: "baru", brsn: "barusan", brusan: "barusan",
    mgkn: "mungkin", mngkn: "mungkin", mngkin: "mungkin",
    psti: "pasti", pst: "pasti",
    hrus: "harus", hrs: "harus", wjb: "wajib",
    bkl: "bakal", bkal: "bakal", akn: "akan",
    bs: "bisa", bsa: "bisa",
    blh: "boleh", boleh: "boleh",
    mw: "mau", mo: "mau", mauu: "mau",
    pgn: "ingin", pngn: "ingin", pengen: "ingin", pgen: "ingin", ingn: "ingin",
    prlu: "perlu", prl: "perlu", bth: "butuh", btuh: "butuh",
    prnh: "pernah", prnah: "pernah",
    sll: "selalu", sllu: "selalu", slalu: "selalu",
    srg: "sering", srng: "sering",
    jrg: "jarang", jrng: "jarang",
    kdg: "kadang", kdng: "kadang",
    skrg: "sekarang", skg: "sekarang", skr: "sekarang", skrng: "sekarang", skrang: "sekarang",
    bsk: "besok", besk: "besok", bsok: "besok",
    kmrn: "kemarin", kmren: "kemarin", kmarin: "kemarin", kmrin: "kemarin",
    td: "tadi", tdi: "tadi",
    ntr: "nanti", ntar: "nanti", tar: "nanti", nnt: "nanti", nnti: "nanti",
    bntr: "sebentar", bntar: "sebentar", bentar: "sebentar", sbr: "sabar", sbar: "sabar",
    cpt: "cepat", cpet: "cepat", cpat: "cepat", cptn: "cepatan", cepetan: "cepatan",
    lma: "lama", lmbt: "lambat", lmbat: "lambat",
    wkt: "waktu", wktu: "waktu",
    hr: "hari", hri: "hari", mgg: "minggu", mnggu: "minggu", bln: "bulan", thn: "tahun",
    jm: "jam", mnt: "menit", dtk: "detik", tgl: "tanggal",
    pg: "pagi", pgi: "pagi", sg: "siang", sr: "sore", mlm: "malam", malem: "malam",

    // Kata kerja & transaksi sehari-hari
    bli: "beli", bl: "beli", blin: "belikan",
    jl: "jual", jln: "jalan", jlan: "jalan",
    byr: "bayar", byrn: "bayaran",
    hrg: "harga", hrga: "harga", hrgny: "harganya", hrgnya: "harganya",
    brg: "barang", brng: "barang", brgny: "barangnya", brgnya: "barangnya",
    dpt: "dapat", dpet: "dapat", dpat: "dapat",
    cri: "cari", cariin: "carikan",
    pke: "pakai", pk: "pakai", pake: "pakai", pkai: "pakai", pki: "pakai",
    pny: "punya", pnya: "punya",
    tw: "tahu", tau: "tahu", thu: "tahu",
    lht: "lihat", lt: "lihat", liat: "lihat", liatin: "lihat",
    dgr: "dengar", dngr: "dengar", dnger: "dengar",
    blg: "bilang", blng: "bilang",
    tny: "tanya", tnya: "tanya", nanya: "tanya",
    jwb: "jawab", jwab: "jawab",
    ksh: "kasih", ksi: "kasih", kasi: "kasih", kasih: "kasih",
    mnt: "minta", mnta: "minta",
    ambl: "ambil", ambilin: "ambilkan",
    bwa: "bawa", bw: "bawa",
    krm: "kirim", krim: "kirim", krmkn: "kirimkan", kirimin: "kirimkan",
    dtg: "datang", dtng: "datang", dateng: "datang",
    plg: "pulang", plng: "pulang",
    prgi: "pergi", prg: "pergi",
    mkn: "makan", mnm: "minum", tdr: "tidur", bgn: "bangun",
    krj: "kerja", krja: "kerja", sklh: "sekolah", klh: "kuliah",
    rmh: "rumah", kntr: "kantor", tko: "toko", tmpt: "tempat",
    almt: "alamat", nmr: "nomor", nm: "nama", nma: "nama",
    bntu: "bantu", bntuin: "bantu", tlg: "tolong", tlng: "tolong", pls: "tolong", plis: "tolong",
    cb: "coba", cba: "coba", cobain: "coba",
    tgg: "tunggu", tggu: "tunggu", tnggu: "tunggu", tungguin: "tunggu",
    gnt: "ganti", gnti: "ganti",
    ubh: "ubah", tmbh: "tambah", tmbah: "tambah", krng: "kurang", krg: "kurang",
    msk: "masuk", mskn: "masukkan", klr: "keluar", kluar: "keluar",
    bka: "buka", ttp: "tutup",
    smpn: "simpan", smpen: "simpan", hps: "hapus",
    cek: "cek", ckin: "cek", periksa: "periksa",
    psn: "pesan", psen: "pesan",
    trm: "terima", trma: "terima", trima: "terima",
    batalin: "batalkan", btl: "batal",
    bkin: "bikin", bknin: "buatkan", buat: "buat",
    pndh: "pindah", pndah: "pindah",
    slsai: "selesai", slse: "selesai", beres: "beres",
    mshh: "masih", mlai: "mulai",
    tulis: "tulis", tls: "tulis", bca: "baca",
    fkr: "pikir", pkr: "pikir", pkir: "pikir",
    rsa: "rasa", kra: "kira", ykn: "yakin", rgu: "ragu",
    prcy: "percaya", prcya: "percaya", crg: "curiga",
    lpa: "lupa", ingt: "ingat", inget: "ingat",
    phm: "paham", ngrti: "mengerti", grti: "mengerti", ngerti: "mengerti",
    bngung: "bingung", bngg: "bingung",
    sk: "suka", ska: "suka", syg: "sayang", snng: "senang", tkt: "takut",
    cpk: "capek", cape: "capek", skt: "sakit", sht: "sehat",
    slh: "salah", bgs: "bagus", bgus: "bagus", jlk: "jelek",
    mrh: "murah", mhl: "mahal", mhal: "mahal",
    amn: "aman", bhy: "bahaya", ptg: "penting", pntg: "penting",
    srs: "serius", srius: "serius", bhg: "bohong", bhng: "bohong", jjr: "jujur", jls: "jelas",
    rsk: "rusak", lncr: "lancar", brhsl: "berhasil", ggl: "gagal", sks: "sukses",
    bsr: "besar", kcl: "kecil", pnjg: "panjang", pndek: "pendek", tnggi: "tinggi", rndh: "rendah",
    jauh: "jauh", jh: "jauh", dket: "dekat",
    brsih: "bersih", ktr: "kotor", rpi: "rapi",
    bgtu: "begitu", smg: "semoga", smga: "semoga", slmt: "selamat",
    sndri: "sendiri", sndiri: "sendiri", brngan: "barengan",
    mf: "maaf", maap: "maaf", sry: "maaf", sorry: "maaf",
    mksh: "terima kasih", mksih: "terima kasih", mks: "terima kasih", makasih: "terima kasih",
    trmksh: "terima kasih", tq: "terima kasih", ty: "terima kasih", thx: "terima kasih", tks: "terima kasih", trims: "terima kasih",
    sm2: "sama-sama", sama2: "sama-sama",
    otw: "sedang di jalan", brb: "sebentar ya",
    wkwk: "haha", wkwkwk: "haha", kwkw: "haha",
    ktm: "ketemu", ktmu: "ketemu", ktemu: "ketemu", ketmu: "ketemu", ktm2: "ketemu-ketemu", tlp: "telepon", tlpn: "telepon", telp: "telepon", nlpn: "menelepon", chatny: "chatnya", fotony: "fotonya", videony: "videonya", hrgny: "harganya",
    kbr: "kabar", kbar: "kabar", info: "info", infony: "infonya",
    dtl: "detail", spek: "spesifikasi", kndsi: "kondisi", klngkpn: "kelengkapan",
    fotonya: "fotonya", ft: "foto", vid: "video", vd: "video",
    rek: "rekening", nomer: "nomor", nohp: "nomor HP",
    ongkr: "ongkir", pket: "paket", krr: "kurir",
    akn: "akun", akunya: "akunnya", aknnya: "akunnya",
    pw: "password", pass: "password",
    stts: "status", bkt: "bukti", bkti: "bukti",
    grnsi: "garansi", grns: "garansi",
    mns: "minus", mls: "mulus",
    tmbhn: "tambahan", ptngn: "potongan", dskn: "diskon",
    sdkt: "sedikit", stngh: "setengah", sbgian: "sebagian",
    knfrm: "konfirmasi", knfrmsi: "konfirmasi",
    prses: "proses", prss: "proses",
    mntp: "mantap", mantul: "mantap betul", gokil: "keren",
    anjir: "wah", anjay: "wah", woy: "hei", woi: "hei",
    cuy: "kawan", coy: "kawan", bro: "bro", bre: "bro",
    skuy: "ayo", kuy: "ayo", gas: "ayo", gaskeun: "ayo",
    santuy: "santai", sante: "santai", sntai: "santai",
    mager: "malas gerak", gabut: "senggang", baper: "terbawa perasaan",
    kepo: "ingin tahu", julid: "iri", halu: "berkhayal",
    bucin: "budak cinta", gercep: "gerak cepat", satset: "cepat dan cekatan",
    mending: "lebih baik", mndg: "lebih baik", mnding: "lebih baik",
    kdg2: "kadang-kadang", ht2: "hati-hati",
    dmn2: "di mana-mana", mn2: "mana-mana", kmn2: "ke mana-mana",
    gmn2: "bagaimana-bagaimana", knp2: "kenapa-kenapa",
    ap2: "apa-apa", sp2: "siapa-siapa",
    jgn2: "jangan-jangan", kr2: "kira-kira", rt2: "rata-rata",
    gr2: "gara-gara", tb2: "tiba-tiba", lm2: "lama-lama",
    bnr2: "benar-benar", bner2: "benar-benar",
    cm2: "cuma-cuma", sia2: "sia-sia",
    pln2: "pelan-pelan", cpt2: "cepat-cepat",
    dkt2: "sedikit-sedikit", byk2: "banyak-banyak", bnyk2: "banyak-banyak",
    mhl2: "mahal-mahal", mrh2: "murah-murah",
    brg2: "barang-barang", org2: "orang-orang", tmn2: "teman-teman",
    ank2: "anak-anak", jln2: "jalan-jalan",
    tny2: "tanya-tanya", lt2: "lihat-lihat", lht2: "lihat-lihat",
    cr2: "cari-cari", mcm2: "macam-macam",
    awl2: "awal-awal", akhr2: "akhir-akhir", ml2: "mula-mula",
    bgt2: "banget",
  };

  function matchCasing(orig, replacement) {
    if (!orig || !replacement) return replacement;
    if (orig.length > 1 && orig === orig.toUpperCase() && /[A-Z]/.test(orig)) {
      return replacement.toUpperCase();
    }
    if (orig[0] === orig[0].toUpperCase() && orig[0] !== orig[0].toLowerCase()) {
      return replacement[0].toUpperCase() + replacement.slice(1);
    }
    return replacement;
  }

  function lookupBase(word) {
    if (Object.prototype.hasOwnProperty.call(CHAT_ABBREV_MAP, word)) {
      return CHAT_ABBREV_MAP[word];
    }
    return null;
  }

  function expandMorphology(lower) {
    // 1. Cek pola reduplikasi angka 2 (mis. "mhl2", "brg2", "tny2", "hrg2", "akun2")
    const m2 = /^([a-z]{2,})2([a-z]*)$/.exec(lower);
    if (m2) {
      const stem = m2[1];
      const tail = m2[2] || "";
      const base = lookupBase(stem) || stem;
      const tailClean = tail === "ny" ? "nya" : tail;
      return `${base}-${base}${tailClean}`;
    }

    // 2. Cek akhiran umum (-ny -> -nya, -nya, -ku, -mu, -in, -kan)
    const suffixRules = [
      { re: /^([a-z]{2,})ny$/, add: "nya" },
      { re: /^([a-z]{2,})nya$/, add: "nya" },
      { re: /^([a-z]{2,})ku$/, add: "ku" },
      { re: /^([a-z]{2,})mu$/, add: "mu" },
      { re: /^([a-z]{2,})kan$/, add: "kan" },
      { re: /^([a-z]{2,})kn$/, add: "kan" },
    ];
    for (const rule of suffixRules) {
      const m = rule.re.exec(lower);
      if (m) {
        const base = lookupBase(m[1]);
        if (base && !base.includes(" ")) {
          return base + rule.add;
        }
      }
    }

    // 3. Cek awalan di- / ke- / se- yang nempel ke singkatan (mis. dikrm -> dikirim, kmn -> ke mana)
    const prefixRules = [
      { re: /^di([a-z]{2,})$/, pre: "di" },
      { re: /^ke([a-z]{2,})$/, pre: "ke" },
      { re: /^se([a-z]{2,})$/, pre: "se" },
    ];
    for (const rule of prefixRules) {
      const m = rule.re.exec(lower);
      if (m) {
        const base = lookupBase(m[1]);
        if (base && !base.includes(" ")) {
          return rule.pre + base;
        }
      }
    }

    return null;
  }

  // Token singkatan chat harian berfrekuensi tinggi yang selalu diutamakan saat bertabrakan dengan kode 2-3 huruf JB/game
  const CHAT_PRIORITY_TOKENS = new Set([
    "mw", "hrg", "bs", "blm", "sdh", "udh", "lg", "dl", "dlu", "tp", "tpi",
    "yg", "gk", "ga", "gak", "tdk", "jd", "jdi", "jg", "jga", "sm", "sma",
    "dr", "dri", "ak", "aq", "gw", "gue", "kmu", "km", "lu", "lo", "aj", "aja",
    "bgt", "bgtt", "bngt", "skrg", "ntar", "ntr", "mksh", "makasih", "tq", "ty",
    "brg", "sy", "sya", "dtg", "krm", "ok", "oke", "ya", "mn", "dmn", "kmn",
    "gmn", "knp", "kpn", "brp", "sp", "ap", "sg", "sr", "pg", "hr", "bln", "thn",
    "jm", "mnt", "dtk", "tgl", "nm", "bl", "jl", "sk", "kt", "dy", "ni", "tu"
  ]);

  function normalizeChat(rawText, jbMatches, options) {
    const opts = options || {};
    const expandJb = Boolean(opts.expandJbTerms);
    const text = String(rawText || "");
    if (!text.trim()) {
      return { cleanText: "", replacements: [] };
    }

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
      if (jbSpanAt.has(i)) {
        const sp = jbSpanAt.get(i);
        const orig = text.slice(sp.start, sp.end);
        if (expandJb && sp.entry && sp.entry.expansion) {
          const exp = sp.entry.expansion;
          out += exp;
          const key = `${orig.toLowerCase()}->${exp.toLowerCase()}`;
          if (!seenPairs.has(key)) {
            seenPairs.add(key);
            replacements.push({ from: orig, to: exp, kind: "jb" });
          }
        } else {
          out += orig;
        }
        i = sp.end;
        continue;
      }

      const ch = text[i];
      if (/[A-Za-z0-9]/.test(ch)) {
        let j = i;
        while (j < text.length && /[A-Za-z0-9]/.test(text[j]) && !jbOccupied[j]) {
          j++;
        }
        const word = text.slice(i, j);
        const lower = word.toLowerCase();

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
        } else {
          repl = lookupBase(lower) || expandMorphology(lower);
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
