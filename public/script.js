// ====== variabel ======
var pilihan = "binomial";
var data;            // hasil hitungan sekarang
var riwayat = [];    // dikirim ke AI
var hasilSim = [];
var timerSim = null;
var timerVideo = null;
var waktu = 0;       // posisi video

function ambil(id) {
  return document.getElementById(id);
}

// ====== menu dan input ======
function kotakInput(id, tulisan, nilai) {
  return "<p>" + tulisan + ": <input type='number' step='any' id='" + id + "' value='" + nilai + "'></p>";
}

function pilih(nama) {
  pilihan = nama;
  var d = D[nama];
  ambil("judul").innerText = d.n;
  ambil("keterangan").innerText = d.i;

  var isi = "";
  for (var i = 0; i < d.p.length; i++) {
    isi += kotakInput("p-" + d.p[i][0], d.p[i][1], d.p[i][2]);
  }
  ambil("input").innerHTML = isi;

  if (d.d) {
    ambil("jenis").innerHTML =
      "<option value='eq'>P(X = k)</option>" +
      "<option value='le'>P(X ≤ k)</option>" +
      "<option value='ge'>P(X ≥ k)</option>" +
      "<option value='lt'>P(X &lt; k)</option>" +
      "<option value='bt'>P(a ≤ X ≤ b)</option>";
  } else {
    ambil("jenis").innerHTML =
      "<option value='bt'>P(a &lt; X &lt; b)</option>" +
      "<option value='le'>P(X &lt; x)</option>" +
      "<option value='ge'>P(X &gt; x)</option>";
  }
  buatInputX();
  hitung(false);
}

function buatInputX() {
  var d = D[pilihan];
  if (ambil("jenis").value == "bt") {
    var a = d.d ? d.k : d.x[0];
    var b = d.d ? d.k + 2 : d.x[1];
    ambil("inputX").innerHTML = kotakInput("qa", "a", a) + kotakInput("qb", "b", b);
  } else {
    ambil("inputX").innerHTML = kotakInput("qa", d.d ? "k" : "x", d.d ? d.k : d.x[0]);
  }
}

function angka(id) {
  if (ambil(id).value == "") return NaN;
  return Number(ambil(id).value);
}

// ====== hitung ======
function hitung(dariTombol) {
  var d = D[pilihan];
  var q = ambil("jenis").value;
  var o = {};
  var lengkap = true;
  for (var i = 0; i < d.p.length; i++) {
    var nama = d.p[i][0];
    o[nama] = angka("p-" + nama);
    if (isNaN(o[nama])) lengkap = false;
  }
  var a = angka("qa");
  var b = a;
  if (q == "bt") b = angka("qb");

  // cek input
  var salah = "";
  if (!lengkap || !isFinite(a) || !isFinite(b)) salah = "Isi semua kolom dengan angka.";
  else if (d.ok(o) !== true) salah = d.ok(o);
  else if (b < a) salah = "b tidak boleh lebih kecil dari a.";
  else if (d.d && (a % 1 != 0 || b % 1 != 0 || Math.abs(a) > 5000 || Math.abs(b) > 5000))
    salah = "k, a, b harus bilangan bulat, paling besar 5000.";
  ambil("error").innerText = salah;
  if (salah != "") return;

  var label;
  if (q == "bt" && d.d) label = "P(" + a + " ≤ X ≤ " + b + ")";
  else if (q == "bt") label = "P(" + a + " < X < " + b + ")";
  else if (q == "eq") label = "P(X = " + a + ")";
  else if (q == "lt") label = "P(X < " + a + ")";
  else if (q == "le") label = "P(X " + (d.d ? "≤ " : "< ") + a + ")";
  else label = "P(X " + (d.d ? "≥ " : "> ") + a + ")";

  data = { d: d, o: o, q: q, a: a, b: b, label: label, ans: solve(d, o, q, a, b) };
  data.langkah = buatLangkah();

  ambil("rumus").innerText = d.F;
  ambil("hasil").innerText = label + " = " + f(data.ans) + " (" + f(data.ans * 100) + "%), rata-rata " + f(d.m(o)) + ", varians " + f(d.v(o));

  var daftar = "";
  for (var j = 0; j < data.langkah.length; j++) {
    daftar += "<li></li>";
  }
  ambil("langkah").innerHTML = daftar;
  var li = ambil("langkah").getElementsByTagName("li");
  for (var j = 0; j < data.langkah.length; j++) {
    li[j].innerText = data.langkah[j][0] + "\n" + data.langkah[j][1];
  }

  stopSimulasi();
  hasilSim = [];
  gambarUlang();
  buatTabel();
  ulang();

  if (dariTombol) {
    var teks = d.n + " " + JSON.stringify(o) + ": " + label + " = " + f(data.ans);
    if (riwayat.indexOf(teks) == -1) riwayat.push(teks);
    if (riwayat.length > 12) riwayat.shift();
    putar();
  }
}

// ====== langkah penyelesaian ======
function buatLangkah() {
  var d = data.d, o = data.o, q = data.q, a = data.a, b = data.b;
  var akhir = data.label + " = " + f(data.ans);
  var L = [];

  var parameter = "";
  for (var i = 0; i < d.p.length; i++) {
    parameter += d.p[i][1] + " = " + o[d.p[i][0]] + "\n";
  }
  L.push(["Tentukan parameter", parameter.trim()]);
  L.push(["Tulis rumus", d.F]);

  if (d.d) {
    if (q == "eq") {
      if (a < d.lo(o) || a > d.hi(o)) L.push(["Masukkan angka", "k = " + a + " tidak mungkin, peluangnya 0"]);
      else L.push(["Masukkan angka", "P(" + a + ") = " + d.S(a, o) + "\n= " + f(data.ans)]);
    } else {
      var dari = d.lo(o);
      var sampai = a;
      if (q == "lt" || q == "ge") sampai = a - 1;
      if (q == "bt") {
        dari = Math.max(dari, a);
        sampai = b;
      }
      sampai = Math.min(sampai, d.hi(o));

      var suku = "";
      for (var k = dari; k <= sampai; k++) {
        if (sampai - dari > 7 && k == dari + 4) {
          suku += "...\n";
          k = sampai - 2;
        }
        suku += "P(" + k + ") = " + f(d.pm(k, o)) + "\n";
      }
      if (suku != "") {
        L.push(["Contoh satu suku", "P(" + dari + ") = " + d.S(dari, o) + "\n= " + f(d.pm(dari, o))]);
        L.push(["Jumlahkan suku", suku.trim()]);
      }
      if (q == "ge") L.push(["Hasil", data.label + " = 1 - " + f(1 - data.ans) + " = " + f(data.ans)]);
      else L.push(["Hasil", akhir]);
    }
  } else {
    L.push(["Hitung F(" + a + ")", "F(" + a + ") = " + d.S(a, o) + "\n= " + f(d.cdf(a, o))]);
    if (q == "bt") {
      L.push(["Hitung F(" + b + ")", "F(" + b + ") = " + d.S(b, o) + "\n= " + f(d.cdf(b, o))]);
      L.push(["Hasil", data.label + " = F(" + b + ") - F(" + a + ") = " + f(data.ans)]);
    } else if (q == "le") {
      L.push(["Hasil", data.label + " = F(" + a + ") = " + f(data.ans)]);
    } else {
      L.push(["Hasil", data.label + " = 1 - F(" + a + ") = " + f(data.ans)]);
    }
  }
  L.push(["Rata-rata dan varians", d.M + "\nrata-rata = " + f(d.m(o)) + "\nvarians = " + f(d.v(o))]);
  return L;
}

// ====== grafik ======
// apakah nilai v termasuk yang dicari
function kena(v) {
  if (data.q == "eq") return v == data.a;
  if (data.q == "lt") return v < data.a;
  if (data.q == "le") return v <= data.a;
  if (data.q == "ge") return v >= data.a;
  return v >= data.a && v <= data.b;
}

// batas k yang digambar (diskrit)
function batas() {
  var d = data.d, o = data.o;
  var sd = Math.sqrt(d.v(o));
  var lo = Math.max(d.lo(o), Math.floor(d.m(o) - 4 * sd));
  var hi = Math.min(d.hi(o), Math.ceil(d.m(o) + 4 * sd) + 2);
  return [lo, hi];
}

// bawah = posisi dasar, tinggi = tinggi grafik, tumbuh = 0 sampai 1
function gambarGrafik(c, bawah, tinggi, tumbuh, sim) {
  var d = data.d, o = data.o;
  c.font = "12px Arial";
  c.textAlign = "center";

  if (d.d) {
    var lo = batas()[0], hi = batas()[1];
    var w = 600 / (hi - lo + 1);
    var maks = 0;
    var nilai = [], praktek = [];
    for (var k = lo; k <= hi; k++) {
      var jumlah = 0;
      for (var s = 0; s < sim.length; s++) {
        if (sim[s] == k) jumlah++;
      }
      var p = d.pm(k, o);
      var ps = sim.length > 0 ? jumlah / sim.length : 0;
      nilai.push(p);
      praktek.push(ps);
      maks = Math.max(maks, p, ps);
    }
    for (var i = 0; i < nilai.length; i++) {
      var h = nilai[i] / maks * tinggi * tumbuh;
      c.fillStyle = kena(lo + i) ? "blue" : "lightgray";
      c.fillRect(20 + i * w + 1, bawah - h, Math.max(1, w - 2), h);
      if (sim.length > 0) {
        c.fillStyle = "red";
        c.fillRect(20 + i * w, bawah - praktek[i] / maks * tinggi - 2, w, 4);
      }
      c.fillStyle = "black";
      if (i % Math.ceil(nilai.length / 15) == 0) c.fillText(lo + i, 20 + i * w + w / 2, bawah + 14);
    }
  } else {
    var x0 = d.range(o)[0], x1 = d.range(o)[1];
    var lebar = (x1 - x0) / 300;
    var y = [];
    for (var i = 0; i < 300; i++) {
      y.push(d.pdf(x0 + (i + 0.5) * lebar, o));
    }
    // puncak yang terlalu tinggi dipotong
    var urut = y.slice().sort(function (p, r) { return p - r; });
    var maks = urut[299];
    if (urut[299] > urut[294] * 3) maks = urut[294];

    for (var i = 0; i < 300; i++) {
      var h = Math.min(y[i], maks) / maks * tinggi * tumbuh;
      c.fillStyle = kena(x0 + (i + 0.5) * lebar) ? "blue" : "lightgray";
      c.fillRect(20 + i * 2, bawah - h, 2, h);
    }
    if (sim.length > 0) {
      var w = (x1 - x0) / 30;
      c.strokeStyle = "red";
      for (var i = 0; i < 30; i++) {
        var jumlah = 0;
        for (var s = 0; s < sim.length; s++) {
          if (sim[s] >= x0 + i * w && sim[s] < x0 + (i + 1) * w) jumlah++;
        }
        var h = Math.min(jumlah / sim.length / w, maks) / maks * tinggi;
        c.strokeRect(20 + i * 20, bawah - h, 20, h);
      }
    }
    c.fillStyle = "black";
    for (var i = 0; i <= 4; i++) {
      c.fillText((x0 + (x1 - x0) * i / 4).toFixed(2), 30 + i * 145, bawah + 14);
    }
  }
}

// ====== video perhitungan ======
// tiap langkah 30 hitungan (3 detik), terakhir grafik
function panjangVideo() {
  return (data.langkah.length + 1) * 30;
}

function gambarVideo() {
  var c = ambil("video").getContext("2d");
  c.clearRect(0, 0, 640, 360);
  var nomor = Math.min(Math.floor(waktu / 30), data.langkah.length);
  var maju = Math.min(1, (waktu - nomor * 30) / 20);
  c.fillStyle = "black";
  c.textAlign = "left";
  c.font = "20px Arial";

  if (nomor < data.langkah.length) {
    c.fillText("Langkah " + (nomor + 1) + ": " + data.langkah[nomor][0], 20, 35);
    // huruf muncul satu per satu
    var teks = data.langkah[nomor][1];
    teks = teks.substring(0, Math.floor(teks.length * maju));
    c.font = "18px monospace";
    var baris = teks.split("\n");
    var posisi = 75;
    for (var i = 0; i < baris.length; i++) {
      // 54 huruf per baris supaya muat
      for (var j = 0; j < baris[i].length; j += 54) {
        c.fillText(baris[i].substring(j, j + 54), 20, posisi);
        posisi += 26;
      }
    }
  } else {
    c.fillText(data.label + " = " + f(data.ans), 20, 35);
    gambarGrafik(c, 330, 260, maju, []);
  }
  ambil("geser").value = waktu / panjangVideo() * 1000;
}

function jeda() {
  clearInterval(timerVideo);
  timerVideo = null;
  ambil("tombolPutar").innerText = "Putar";
}

function putar() {
  if (timerVideo != null) {
    jeda();
    return;
  }
  if (waktu >= panjangVideo()) waktu = 0;
  ambil("tombolPutar").innerText = "Jeda";
  timerVideo = setInterval(function () {
    waktu++;
    gambarVideo();
    if (waktu >= panjangVideo()) jeda();
  }, 100);
}

function ulang() {
  jeda();
  waktu = 0;
  gambarVideo();
}

function geserVideo() {
  jeda();
  waktu = Math.round(ambil("geser").value / 1000 * panjangVideo());
  gambarVideo();
}

// ====== diagram, simulasi, tabel ======
function gambarUlang() {
  var c = ambil("grafik").getContext("2d");
  c.clearRect(0, 0, 640, 300);
  gambarGrafik(c, 275, 260, 1, hasilSim);
  if (hasilSim.length == 0) {
    ambil("infoSim").innerText = "Biru = yang dicari, merah = simulasi.";
    return;
  }
  var cocok = 0;
  for (var i = 0; i < hasilSim.length; i++) {
    if (kena(hasilSim[i])) cocok++;
  }
  ambil("infoSim").innerText = "Percobaan: " + hasilSim.length + ", peluang simulasi: " + f(cocok / hasilSim.length) + ", teori: " + f(data.ans);
}

function stopSimulasi() {
  clearInterval(timerSim);
  timerSim = null;
  ambil("tombolSim").innerText = "Jalankan Simulasi";
}

function simulasi() {
  if (timerSim != null) {
    stopSimulasi();
    return;
  }
  hasilSim = [];
  ambil("tombolSim").innerText = "Berhenti";
  timerSim = setInterval(function () {
    for (var i = 0; i < 50; i++) hasilSim.push(data.d.r(data.o));
    gambarUlang();
    if (hasilSim.length >= 5000) stopSimulasi();
  }, 100);
}

function buatTabel() {
  var d = data.d, o = data.o;
  if (!d.d) {
    ambil("tabel").innerHTML = "";
    return;
  }
  var lo = batas()[0], hi = batas()[1];
  var kumulatif = cum(d, o, lo - 1);
  var isi = "<table border='1' cellpadding='4'><tr><th>k</th><th>P(X=k)</th><th>P(X≤k)</th></tr>";
  for (var k = lo; k <= hi; k++) {
    kumulatif = Math.min(1, kumulatif + d.pm(k, o));
    isi += "<tr><td>" + k + "</td><td>" + f(d.pm(k, o)) + "</td><td>" + f(kumulatif) + "</td></tr>";
  }
  ambil("tabel").innerHTML = isi + "</table>";
}

// ====== AI ======
// pakai innerText supaya jawaban AI tidak dibaca sebagai HTML
function tulis(tag, teks) {
  var elemen = document.createElement(tag);
  elemen.innerText = teks;
  ambil("hasilAI").appendChild(elemen);
}

function buatSoal() {
  if (riwayat.length == 0) {
    ambil("hasilAI").innerText = "Tekan Hitung dulu.";
    return;
  }
  ambil("tombolAI").disabled = true;
  ambil("hasilAI").innerText = "Tunggu sebentar...";

  fetch("/api/ai", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ data: riwayat })
  })
    .then(function (res) { return res.json(); })
    .then(function (r) {
      if (r.error) throw new Error(r.error);
      ambil("hasilAI").innerHTML = "";
      tulis("h3", "Rangkuman");
      tulis("p", r.rangkuman);
      for (var i = 0; i < r.soal.length; i++) {
        tulis("h3", "Studi Kasus " + (i + 1));
        tulis("p", r.soal[i].kasus + "\n" + r.soal[i].pertanyaan);
        tulis("p", "Pembahasan: " + r.soal[i].pembahasan);
      }
      ambil("tombolAI").disabled = false;
    })
    .catch(function (e) {
      ambil("hasilAI").innerText = "AI gagal: " + e.message;
      ambil("tombolAI").disabled = false;
    });
}

pilih("binomial");
