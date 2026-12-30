/*
 * GANTI URL_DI_SINI dengan URL Web App Google Apps Script yang berakhiran /exec.
 * Contoh: https://script.google.com/macros/s/AKfycb.../exec
 */
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz_RhL_PH2sS7E0WtNxf3F0iRuotO2XRGPlmOSX5SjmQMBp7hT3GPFeTpJPS20XquUdVg/exec";

const form = document.getElementById("memberForm");
const submitBtn = document.getElementById("submitBtn");
const formMessage = document.getElementById("formMessage");

document.getElementById("year").textContent = new Date().getFullYear();

function showMessage(type, message) {
  formMessage.hidden = false;
  formMessage.className = "form-message " + type;
  formMessage.textContent = message;
}

function setError(id, message) {
  document.getElementById(id).textContent = message || "";
}

function getRadioValue(name) {
  const selected = form.querySelector('input[name="' + name + '"]:checked');
  return selected ? selected.value : "";
}

function validate(data) {
  let valid = true;
  ["nama", "hp", "gender", "domisili", "broadcast"].forEach(id => setError(id + "Error", ""));

  if (!data.nama || data.nama.length < 2) {
    setError("namaError", "Nama minimal 2 karakter.");
    valid = false;
  }
  if (!/^[0-9+() -]{8,20}$/.test(data.hp)) {
    setError("hpError", "Masukkan nomor HP yang valid (8–20 karakter).");
    valid = false;
  }
  if (!data.gender) {
    setError("genderError", "Silakan pilih jenis kelamin.");
    valid = false;
  }
  if (!data.domisili || data.domisili.length < 2) {
    setError("domisiliError", "Domisili wajib diisi.");
    valid = false;
  }
  if (!data.broadcast) {
    setError("broadcastError", "Silakan pilih persetujuan broadcast.");
    valid = false;
  }
  return valid;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  formMessage.hidden = true;

  if (APPS_SCRIPT_URL === "URL_DI_SINI" || !APPS_SCRIPT_URL.endsWith("/exec")) {
    showMessage("error", "URL Google Apps Script belum dipasang. Hubungi administrator.");
    return;
  }

  const data = {
    nama: form.nama.value.trim(),
    hp: form.hp.value.trim().replace(/\s+/g, ""),
    gender: getRadioValue("gender"),
    domisili: form.domisili.value.trim(),
    broadcast: getRadioValue("broadcast")
  };

  if (!validate(data)) return;

  submitBtn.disabled = true;
  submitBtn.querySelector("span:first-child").textContent = "Mengirim pendaftaran...";

  try {
    /*
     * no-cors dipakai karena halaman GitHub Pages dan Apps Script berbeda domain.
     * Browser tidak mengizinkan JavaScript membaca responsnya (opaque response).
     * Karena itu, status di bawah menyatakan permintaan sudah dikirim, bukan
     * konfirmasi bahwa baris sudah tersimpan. Verifikasi data melalui Google Sheets.
     */
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
      redirect: "follow"
    });

    showMessage(
      "info",
      "Permintaan pendaftaran telah dikirim. Karena pembatasan komunikasi lintas domain Google Apps Script, status penyimpanan belum dapat dikonfirmasi di halaman ini. Silakan coba cek kembali atau hubungi petugas Dolphin jika belum ada konfirmasi."
    );
    form.reset();
  } catch (error) {
    showMessage("error", "Pengiriman gagal. Periksa koneksi internet lalu coba kembali.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector("span:first-child").textContent = "Daftar sekarang";
  }
});
