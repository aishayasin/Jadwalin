/* ============================================================
   Jadwalin - frontend
   Semua data diambil/disimpan lewat API PHP -> database MySQL.
   ============================================================ */

// "." jika file PHP satu folder dengan halaman.html, atau "api" jika di subfolder api/.
const API_URL = ".";

const menus = {
  admin: [
    ["home", "Beranda", "admin-home"],
    ["calendar", "Kelola Agenda", "admin-agenda"],
    ["users", "Kelola Anggota", "admin-anggota"],
    ["tag", "Kategori", "admin-kategori"],
    ["chart", "Laporan", "admin-laporan"],
  ],
  user: [
    ["home", "Beranda", "user-home"],
    ["user", "Profil", "user-profil"],
  ],
};

const menuIcons = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 3h2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1"/>',
  chart: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h8M8 11h8M8 15h2m3 0h3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92z"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
};

const menuIcon = (name) => `<svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${menuIcons[name] || ""}</svg>`;
const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

let currentUser = null;
let isGuest = false;
let role = "admin";
let members = [];
let agendas = [];
let categories = [];
let adminHomePanel = "upcoming";
let userHomePanel = "default";
let selectedAgendaId = null;
let adminParticipantsAgendaId = null;
let editingMemberId = null;
let editingAgendaId = null;
let editingCategoryId = null;

const $ = (s) => document.querySelector(s);
let toastTimer;
function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- Helper ---------- */
async function api(path, { method = "GET", data } = {}) {
  const url = API_URL && API_URL !== "." ? `${API_URL}/${path}` : path;
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Respons server tidak valid. Pastikan aplikasi dibuka lewat server PHP (XAMPP/Laragon).");
  }
  if (!res.ok) throw new Error(json.error || "Terjadi kesalahan pada server");
  return json;
}

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const todayISO = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD
const hhmm = (t) => String(t).slice(0, 5);
const jam = (a) => `${hhmm(a.jam_mulai).replace(":", ".")} - ${hhmm(a.jam_selesai).replace(":", ".")}`;
const tglPanjang = (iso) => { const [y, m, d] = iso.split("-"); return `${+d} ${BULAN[m - 1]} ${y}`; };
const tglParts = (iso) => { const [, m, d] = iso.split("-"); return { d: +d, bln: BULAN[m - 1].slice(0, 3).toUpperCase() }; };
const upcoming = () => agendas.filter((a) => ["Direncanakan", "Berlangsung", "Aktif"].includes(a.status) && a.tanggal >= todayISO());

/* ---------- Navigasi ---------- */
function showSubView(id) {
  document.querySelectorAll(".sub-view").forEach((v) => v.classList.toggle("active", v.id === id));
  document.querySelectorAll("#menu a").forEach((a) => a.classList.toggle("active", a.dataset.go === id));
}

function renderMenu() {
  $("#menu").innerHTML = menus[role]
    .map(([i, t, id]) => `<a href="#" data-go="${id}">${menuIcons[i] ? menuIcon(i) : `<span class="nav-emoji">${i}</span>`} <span>${t}</span></a>`)
    .join("");
  $("#uName").textContent = currentUser.nama;
  $("#uSub").textContent = role === "admin" ? currentUser.email || "" : currentUser.nim || "";
}

/* ---------- Load data dari API ---------- */
async function loadAgendas() {
  const q = role === "user" ? `?user_id=${currentUser.id}` : "";
  agendas = await api(`agenda.php${q}`);
}

async function loadMembers() {
  members = await api("anggota.php");
}

async function loadCategories() {
  categories = await api("kategori.php");
}

async function refreshAll() {
  await loadAgendas();
  if (role === "admin") {
    await Promise.all([loadMembers(), loadCategories()]);
    renderCategoryOptions();
  }
  renderAll();
}

function renderAll() {
  if (role === "admin") {
    renderAdminHome();
    renderAgendaTable($("#qAgenda").value);
    renderMembersTable($("#q").value);
    renderCategoriesTable();
  } else {
    renderUserHome();
    renderProfile();
    renderAgendaDetail();
  }
}

/* ---------- ADMIN: Dashboard ---------- */
function agendaSoonItem(a) {
  const date = tglParts(a.tanggal);
  return `<button type="button" class="soon-item admin-soon-item" data-admin-agenda="${a.id}" aria-label="Buka agenda ${esc(a.nama_kegiatan)}">
    <div class="date">${date.d} <small>${date.bln}</small></div>
    <div class="details">
      <h3>${esc(a.nama_kegiatan)}</h3>
      <p>${menuIcon("clock")} ${jam(a)}</p>
      <p>${menuIcon("pin")} ${esc(a.lokasi)}</p>
    </div>
  </button>`;
}
function renderAdminHome() {
  const month = todayISO().slice(0, 7);
  const today = todayISO();
  const monthAgendas = agendas.filter((a) => a.tanggal.startsWith(month));
  const todayAgendas = agendas.filter((a) => a.tanggal === today);
  $("#stat-agenda").textContent = monthAgendas.length;
  $("#stat-anggota").textContent = members.length;
  $("#stat-hariini").textContent = todayAgendas.length;
  document.querySelectorAll("[data-stat-action]").forEach((card) => {
    card.setAttribute("aria-pressed", String(card.dataset.statAction === adminHomePanel));
  });

  let title = "Agenda Terdekat";
  let content = "";
  if (adminHomePanel === "month") {
    title = "Kegiatan Bulan Ini";
    content = monthAgendas.length ? monthAgendas.map(agendaSoonItem).join("") : '<p class="muted">Belum ada kegiatan bulan ini.</p>';
  } else if (adminHomePanel === "today") {
    title = "Agenda Hari Ini";
    content = todayAgendas.length ? todayAgendas.map(agendaSoonItem).join("") : '<p class="muted">Tidak ada agenda hari ini.</p>';
  } else if (adminHomePanel === "members") {
    title = "Daftar Anggota";
    content = members.length ? members.map((member) => `<div class="soon-member"><div class="member-avatar">${menuIcon("user")}</div><div class="details"><h3>${esc(member.nama)}</h3><p>${esc(member.nim || member.email || "Anggota")}</p><p>${esc([member.jabatan, member.status].filter(Boolean).join(" / ") || "Anggota")}</p></div></div>`).join("") : '<p class="muted">Belum ada anggota.</p>';
  } else {
    const next = upcoming()[0];
    content = next ? agendaSoonItem(next) : '<p class="muted">Belum ada agenda mendatang.</p>';
  }
  $("#adminHomePanelTitle").textContent = title;
  $("#admin-soon").innerHTML = content;
}
/* ---------- ADMIN: Agenda (CRUD) ---------- */
function renderAgendaTable(filter = "") {
  const categoryId = $("#filterKategori")?.value || "";
  const picId = $("#filterPic")?.value || "";
  const status = $("#filterStatus")?.value || "";
  const date = $("#filterTanggal")?.value || "";
  const needle = filter.toLowerCase();
  const rows = agendas.filter((a) => [a.nama_kegiatan, a.nama_kategori, a.nama_pic, a.lokasi].some((v) => String(v || "").toLowerCase().includes(needle)) && (!categoryId || String(a.kategori_id) === categoryId) && (!picId || String(a.pic_id) === picId) && (!status || a.status === status) && (!date || a.tanggal === date));
  $("#agenda-rows").innerHTML = rows.length
    ? rows
        .map(
          (a, i) => `<tr>
        <td><b>${i + 1}.</b></td>
        <td>${esc(a.nama_kegiatan)}</td>
        <td>${tglPanjang(a.tanggal)}</td>
        <td>${esc(a.lokasi)}<small class="table-sub">${esc(a.nama_kategori || "Tanpa kategori")} · Penanggung jawab: ${esc(a.nama_pic || "-")}</small></td>
        <td>${esc(a.status)}</td>
        <td class="act-btns">
          <button class="btn-people" data-participants="${a.id}" title="Kelola peserta">Peserta (${a.jumlah_peserta || 0})</button>
          <button class="btn-edit" data-edit-agenda="${a.id}" title="Ubah">✎</button>
          <button class="btn-cross" data-del-agenda="${a.id}" title="Hapus">✕</button>
        </td>
      </tr>`
        )
        .join("")
    : `<tr><td colspan="6" class="empty-row">Data tidak ditemukan</td></tr>`;
}

function renderCategoryOptions() {
  const options = categories.map((c) => `<option value="${c.id}">${esc(c.nama_kategori)}</option>`).join("");
  ["#agendaKategori", "#filterKategori", "#reportKategori"].forEach((selector) => {
    const el = $(selector);
    if (!el) return;
    const current = el.value;
    const first = selector === "#agendaKategori" ? '<option value="">Pilih kategori</option>' : '<option value="">Semua kategori</option>';
    el.innerHTML = first + options;
    if (current) el.value = current;
  });
  const picOptions = members.filter((m) => m.status === "Aktif").map((m) => `<option value="${m.id}">${esc(m.nama)}</option>`).join("");
  const pic = $("#agendaPic");
  if (pic) pic.innerHTML = '<option value="">Pilih penanggung jawab</option>' + picOptions;
  const filterPic = $("#filterPic");
  if (filterPic) {
    const current = filterPic.value;
    filterPic.innerHTML = '<option value="">Semua penanggung jawab</option>' + picOptions;
    filterPic.value = current;
  }
  const participantSelect = $("#participantMember");
  if (participantSelect) participantSelect.innerHTML = members.filter((m) => m.status === "Aktif").map((m) => `<option value="${m.id}">${esc(m.nama)} (${esc(m.nim)})</option>`).join("");
}

function renderCategoriesTable() {
  $("#category-rows").innerHTML = categories.length ? categories.map((c, i) => `<tr><td>${i + 1}</td><td>${esc(c.nama_kategori)}</td><td class="act-btns"><button class="btn-category-action btn-edit" data-edit-category="${c.id}">Ubah</button><button class="btn-category-action btn-cross" data-del-category="${c.id}">Hapus</button></td></tr>`).join("") : '<tr><td colspan="3" class="empty-row">Belum ada kategori</td></tr>';
}

function openAgendaModal(a = null) {
  editingAgendaId = a ? a.id : null;
  const f = $("#agendaForm");
  f.reset();
  $("#agendaError").textContent = "";
  $("#agendaModalTitle").textContent = a ? "Ubah Agenda" : "Tambah Agenda";
  if (a) {
    f.nama_kegiatan.value = a.nama_kegiatan;
    f.tanggal.value = a.tanggal;
    f.jam_mulai.value = hhmm(a.jam_mulai);
    f.jam_selesai.value = hhmm(a.jam_selesai);
    f.lokasi.value = a.lokasi;
    f.kategori_id.value = a.kategori_id || "";
    f.pic_id.value = a.pic_id || "";
    f.deskripsi.value = a.deskripsi || "";
    f.status.value = a.status;
  }
  $("#modal-agenda").classList.add("open");
}

function openCategoryModal(category = null) {
  editingCategoryId = category ? category.id : null;
  const form = $("#categoryForm");
  form.reset();
  $("#categoryError").textContent = "";
  $("#categoryModalTitle").textContent = category ? "Ubah Kategori" : "Tambah Kategori";
  if (category) form.nama_kategori.value = category.nama_kategori;
  $("#modal-kategori").classList.add("open");
}

async function openParticipants(agenda) {
  adminParticipantsAgendaId = agenda.id;
  $("#participantsTitle").textContent = `Peserta: ${agenda.nama_kegiatan}`;
  const list = await api(`pendaftaran.php?agenda_id=${agenda.id}`);
  const registered = new Set(list.map((p) => String(p.user_id)));
  $("#participantMember").innerHTML = members.filter((m) => m.status === "Aktif" && !registered.has(String(m.id))).map((m) => `<option value="${m.id}">${esc(m.nama)} (${esc(m.nim)})</option>`).join("");
  $("#participant-rows").innerHTML = list.length ? list.map((p) => `<tr><td>${esc(p.nama)}</td><td>${esc(p.nim)}</td><td><select data-attendance="${p.id}"><option ${p.kehadiran === "Belum" ? "selected" : ""}>Belum</option><option ${p.kehadiran === "Hadir" ? "selected" : ""}>Hadir</option><option ${p.kehadiran === "Tidak Hadir" ? "selected" : ""}>Tidak Hadir</option></select></td><td><button class="btn-cross" data-remove-participant="${p.id}" title="Hapus peserta">Hapus</button></td></tr>`).join("") : '<tr><td colspan="4" class="empty-row">Belum ada peserta</td></tr>';
  $("#modal-peserta").classList.add("open");
}

async function renderReport() {
  const params = new URLSearchParams();
  if ($("#reportFrom").value) params.set("dari", $("#reportFrom").value);
  if ($("#reportTo").value) params.set("sampai", $("#reportTo").value);
  if ($("#reportKategori").value) params.set("kategori_id", $("#reportKategori").value);
  if ($("#reportStatus").value) params.set("status", $("#reportStatus").value);
  const rows = await api(`laporan.php?${params}`);
  const totals = rows.reduce((t, r) => ({ events: t.events + 1, people: t.people + +r.jumlah_peserta, attended: t.attended + +r.jumlah_hadir }), { events: 0, people: 0, attended: 0 });
  $("#reportSummary").innerHTML = `<div class="report-stat"><b>${totals.events}</b><span>Jumlah kegiatan</span></div><div class="report-stat"><b>${totals.people}</b><span>Jumlah peserta</span></div><div class="report-stat"><b>${totals.attended}</b><span>Peserta hadir</span></div>`;
  const groupBy = (keyFn) => {
    const groups = new Map();
    rows.forEach((r) => {
      const key = keyFn(r);
      const value = groups.get(key) || { kegiatan: 0, peserta: 0, hadir: 0 };
      value.kegiatan += 1; value.peserta += +r.jumlah_peserta; value.hadir += +r.jumlah_hadir;
      groups.set(key, value);
    });
    return [...groups.entries()];
  };
  const bulan = groupBy((r) => { const [y, m] = r.tanggal.split("-"); return `${BULAN[+m - 1]} ${y}`; });
  const kategori = groupBy((r) => r.nama_kategori);
  const breakdownTable = (title, groups) => `<div class="card-table"><h2>${title}</h2><table><thead><tr><th>Kelompok</th><th>Kegiatan</th><th>Peserta</th><th>Hadir</th></tr></thead><tbody>${groups.length ? groups.map(([name, v]) => `<tr><td>${esc(name)}</td><td>${v.kegiatan}</td><td>${v.peserta}</td><td>${v.hadir}</td></tr>`).join("") : '<tr><td colspan="4" class="empty-row">Data tidak ditemukan</td></tr>'}</tbody></table></div>`;
  $("#reportBreakdown").innerHTML = breakdownTable("Rekap per Bulan", bulan) + breakdownTable("Rekap per Kategori", kategori);
  $("#report-rows").innerHTML = rows.length ? rows.map((r) => `<tr><td>${esc(r.nama_kegiatan)}</td><td>${tglPanjang(r.tanggal)}</td><td>${esc(r.nama_kategori)}</td><td>${esc(r.status)}</td><td>${r.jumlah_peserta}</td><td>${r.jumlah_hadir}</td><td>${r.jumlah_tidak_hadir}</td></tr>`).join("") : '<tr><td colspan="7" class="empty-row">Data tidak ditemukan</td></tr>';
}

$("#agendaForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  try {
    await api(editingAgendaId ? `agenda.php?id=${editingAgendaId}` : "agenda.php", {
      method: editingAgendaId ? "PUT" : "POST",
      data,
    });
    closeModals();
    await refreshAll();
    notify(editingAgendaId ? "Agenda berhasil diperbarui." : "Agenda berhasil ditambahkan.");
  } catch (err) {
    $("#agendaError").textContent = err.message;
  }
});

$("#categoryForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  try {
    await api(editingCategoryId ? `kategori.php?id=${editingCategoryId}` : "kategori.php", { method: editingCategoryId ? "PUT" : "POST", data });
    closeModals();
    await refreshAll();
    notify(editingCategoryId ? "Kategori berhasil diperbarui." : "Kategori berhasil ditambahkan.");
  } catch (err) { $("#categoryError").textContent = err.message; }
});

$("#participantForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!e.target.user_id.value) return;
  try {
    await api("pendaftaran.php", { method: "POST", data: { agenda_id: adminParticipantsAgendaId, user_id: e.target.user_id.value } });
    notify("Peserta berhasil ditambahkan.");
    await refreshAll();
    await openParticipants(agendas.find((a) => a.id == adminParticipantsAgendaId));
  } catch (err) { alert(err.message); }
});

/* ---------- ADMIN: Anggota (CRUD) ---------- */
function renderMembersTable(filter = "") {
  const status = $("#filterMemberStatus")?.value || "";
  const rows = members.filter((m) => [m.nama, m.nim, m.jabatan, m.email].some((v) => String(v || "").toLowerCase().includes(filter.toLowerCase())) && (!status || m.status === status));
  $("#member-rows").innerHTML = rows.length
    ? rows
        .map(
          (m, i) => `<tr>
        <td><b>${i + 1}.</b></td>
        <td>${esc(m.nama)}</td>
        <td>${esc(m.nim)}</td>
        <td>${esc(m.jabatan)}</td>
        <td>${esc(m.status)}</td>
        <td class="act-btns">
          <button class="btn-edit" data-edit-member="${m.id}" title="Ubah">✎</button>
          <button class="btn-cross" data-del-member="${m.id}" title="Hapus">✕</button>
        </td>
      </tr>`
        )
        .join("")
    : `<tr><td colspan="6" class="empty-row">Data tidak ditemukan</td></tr>`;
}

function openMemberModal(m = null) {
  editingMemberId = m ? m.id : null;
  const f = $("#memberForm");
  f.reset();
  $("#memberError").textContent = "";
  $("#memberModalTitle").textContent = m ? "Ubah Anggota" : "Tambah Anggota";
  f.password.placeholder = m ? "(kosong = tidak diubah)" : "(kosong = sama dengan NIM)";
  if (m) {
    f.nama.value = m.nama;
    f.nim.value = m.nim || "";
    f.jabatan.value = m.jabatan || "";
    f.email.value = m.email || "";
    f.telepon.value = m.telepon || "";
    f.username.value = m.username;
    f.status.value = m.status;
  }
  $("#modal-anggota").classList.add("open");
}

$("#memberForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  if (!/^[0-9]{10,}$/.test((data.telepon || "").trim())) {
    $("#memberError").textContent = "Nomor telepon harus berupa minimal 10 angka";
    return;
  }
  try {
    await api(editingMemberId ? `anggota.php?id=${editingMemberId}` : "anggota.php", {
      method: editingMemberId ? "PUT" : "POST",
      data,
    });
    closeModals();
    await refreshAll();
    notify(editingMemberId ? "Anggota berhasil diperbarui." : "Anggota berhasil ditambahkan.");
  } catch (err) {
    $("#memberError").textContent = err.message;
  }
});

function closeModals() {
  document.querySelectorAll(".modal-overlay").forEach((m) => m.classList.remove("open"));
}

/* ---------- USER: Dashboard ---------- */
function agendaCard(a, wide = false) {
  const p = tglParts(a.tanggal);
  return `<div class="agenda-card ${wide ? "wide" : ""}">
    <div class="agenda-cal"><span>${p.d}</span><small>${p.bln}</small></div>
    <div class="agenda-info">
      <h3>${esc(a.nama_kegiatan)}</h3>
      <p>${esc(a.nama_kategori || "Tanpa kategori")} · Penanggung jawab: ${esc(a.nama_pic || "-")}</p>
      <p>Status: ${esc(a.status)}</p>
      <p>${menuIcon("clock")} ${jam(a)}</p>
      <p>${menuIcon("pin")} ${esc(a.lokasi)}</p>
    </div>
    <button class="btn-detail" data-agenda-detail="${a.id}">Lihat Detail</button>
  </div>`;
}

function userAgendaSoonItem(a) {
  const date = tglParts(a.tanggal);
  return `<button type="button" class="soon-item user-soon-item" data-agenda-detail="${a.id}" aria-label="Lihat detail ${esc(a.nama_kegiatan)}">
    <div class="date">${date.d} <small>${date.bln}</small></div>
    <div class="details">
      <h3>${esc(a.nama_kegiatan)}</h3>
      <p>${menuIcon("clock")} ${jam(a)}</p>
      <p>${menuIcon("pin")} ${esc(a.lokasi)}</p>
    </div>
  </button>`;
}

function renderUserHome() {
  $("#userGreeting").textContent = isGuest ? "Halo \u{1F44B}" : `Halo, ${currentUser.nama} \u{1F44B}`;
  const list = upcoming();
  const next = list[0];
  const registered = agendas.filter((a) => +a.terdaftar === 1);

  $("#ustat-total").textContent = agendas.length;
  $("#ustat-saya").textContent = registered.length;
  $("#ustat-dekat").textContent = list.length ? 1 : 0;
  document.querySelectorAll("[data-user-stat-action]").forEach((card) => {
    card.setAttribute("aria-pressed", String(card.dataset.userStatAction === userHomePanel));
  });

  const panel = $("#userHomeStatPanel");
  const defaultLists = $("#userHomeAgendaDefault");
  panel.hidden = userHomePanel === "default";
  defaultLists.hidden = userHomePanel !== "default";
  if (userHomePanel !== "default") {
    let title = "";
    let items = [];
    let emptyMessage = "Belum ada agenda.";
    if (userHomePanel === "all") {
      title = "Semua Agenda";
      items = agendas;
    } else if (userHomePanel === "mine") {
      title = "Agenda Saya";
      items = registered;
      emptyMessage = isGuest ? "Mode tamu belum bisa mendaftar agenda." : "Kamu belum mengikuti agenda.";
    } else {
      title = "Agenda Terdekat";
      items = next ? [next] : [];
      emptyMessage = "Belum ada agenda mendatang.";
    }
    $("#userHomeStatTitle").textContent = title;
    $("#userHomeStatResults").innerHTML = items.length ? items.map(userAgendaSoonItem).join("") : `<p class="muted">${emptyMessage}</p>`;
  }

  $("#user-nearest").innerHTML = next ? agendaCard(next, true) : `<p class="muted">Belum ada agenda mendatang.</p>`;
  const others = agendas.filter((a) => ["Aktif", "Direncanakan", "Berlangsung"].includes(a.status) && a.tanggal >= todayISO() && (!next || a.id !== next.id));
  $("#user-others").innerHTML = others.length ? others.map((a) => agendaCard(a)).join("") : `<p class="muted">Tidak ada agenda lain.</p>`;
}
/* ---------- USER: Profil & Detail agenda ---------- */
function renderProfile() {
  $("#pf-nama").textContent = currentUser.nama;
  $("#pf-nim").textContent = currentUser.nim || "-";
  $("#pf-email").textContent = `📧 ${currentUser.email || "-"}`;
  $("#pf-telp").textContent = `📞 ${currentUser.telepon || "-"}`;
}

function renderAgendaDetail() {
  const a = agendas.find((x) => x.id == selectedAgendaId);
  if (!a) {
    $("#dashboardAgendaDetail").hidden = true;
    $("#dashboard-agenda-detail").innerHTML = "";
    return;
  }
  const done = +a.terdaftar === 1;
  const canJoin = ["Aktif", "Direncanakan", "Berlangsung"].includes(a.status);
  const registrationControl = isGuest
    ? "<p class=\"muted\">Masuk sebagai anggota untuk mendaftar kegiatan.</p>"
    : canJoin
      ? `<button id="daftarBtn" class="btn-submit-action ${done ? "done" : ""}" data-agenda="${a.id}">${done ? "Terdaftar &#10003; (klik untuk batal)" : "Daftar"}</button>`
      : "<p class=\"muted\">Pendaftaran sudah ditutup.</p>";
  $("#dashboardAgendaDetail").hidden = false;
  $("#dashboard-agenda-detail").innerHTML = `
    <div class="agenda-image-placeholder"><p>🖼️ Foto agenda</p></div>
    <h3 class="detail-agenda-title">${esc(a.nama_kegiatan)}</h3>
    <div class="detail-meta-list">
      <p>${menuIcon("calendar")} ${tglPanjang(a.tanggal)}</p>
      <p>${menuIcon("clock")} ${jam(a)}</p>
      <p>${menuIcon("pin")} ${esc(a.lokasi)}</p>
    </div>
    <p>Kategori: ${esc(a.nama_kategori || "Tanpa kategori")}</p>
    <p>Penanggung jawab: ${esc(a.nama_pic || "-")}</p>
    <p>Status: ${esc(a.status)}</p>
    <h4>Deskripsi</h4>
    <p class="detail-desc">${esc(a.deskripsi)}</p>
    ${registrationControl}`;
}

function guestDate(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function enterGuestMode() {
  userHomePanel = "default";
  isGuest = true;
  role = "user";
  currentUser = { id: 0, role: "user", nama: "Tamu", nim: "Mode lihat saja", email: "", telepon: "" };
  selectedAgendaId = null;
  agendas = [
    { id: "guest-1", nama_kegiatan: "Rapat Koordinasi", tanggal: guestDate(2), jam_mulai: "09:00:00", jam_selesai: "11:00:00", lokasi: "Ruang Rapat", deskripsi: "Rapat untuk membahas rencana kegiatan organisasi.", status: "Direncanakan", nama_kategori: "Rapat", nama_pic: "Tim Organisasi", jumlah_peserta: 8, terdaftar: 0 },
    { id: "guest-2", nama_kegiatan: "Pelatihan Organisasi", tanggal: guestDate(5), jam_mulai: "08:00:00", jam_selesai: "12:00:00", lokasi: "Aula", deskripsi: "Pelatihan dasar organisasi untuk seluruh anggota.", status: "Direncanakan", nama_kategori: "Pelatihan", nama_pic: "Tim Acara", jumlah_peserta: 12, terdaftar: 0 },
    { id: "guest-3", nama_kegiatan: "Bakti Sosial", tanggal: guestDate(10), jam_mulai: "08:00:00", jam_selesai: "12:00:00", lokasi: "Kampung Melati", deskripsi: "Kegiatan sosial bersama warga sekitar.", status: "Direncanakan", nama_kategori: "Sosial", nama_pic: "Tim Sosial", jumlah_peserta: 5, terdaftar: 0 },
  ];
  members = [];
  categories = [];
  $("#login-page").style.display = "none";
  $("#main-app").style.display = "flex";
  renderMenu();
  renderAll();
  showSubView("user-home");
}
/* ---------- Login / Logout ---------- */
$("#guestLoginBtn").addEventListener("click", enterGuestMode);

$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#loginError").style.color = "";
  $("#loginError").textContent = "";
  try {
    currentUser = await api("login.php", {
      method: "POST",
      data: { username: $("#username").value, password: $("#password").value },
    });
    isGuest = false;
    userHomePanel = "default";
    role = currentUser.role;
    selectedAgendaId = null;

    $("#login-page").style.display = "none";
    $("#main-app").style.display = "flex";

    renderMenu();
    await refreshAll();
    showSubView(role === "admin" ? "admin-home" : "user-home");
  } catch (err) {
    $("#loginError").textContent = err.message;
  }
});

$("#logoutBtn").innerHTML = `${menuIcon("logout")} <span>Keluar</span>`;
$("#logoutBtn").addEventListener("click", (e) => {
  e.preventDefault();
  currentUser = null;
  isGuest = false;
  members = [];
  agendas = [];
  $("#main-app").style.display = "none";
  $("#login-page").style.display = "flex";
  $("#loginForm").reset();
  showAuth("login");
});

/* ---------- Daftar akun ---------- */
function showAuth(mode) {
  $("#loginForm").style.display = mode === "login" ? "" : "none";
  $("#registerForm").style.display = mode === "register" ? "" : "none";
  $("#forgotForm").style.display = mode === "forgot" ? "" : "none";
  $("#loginError").textContent = "";
  $("#registerError").textContent = "";
  $("#forgotError").textContent = "";
}
$("#showRegister").addEventListener("click", (e) => { e.preventDefault(); showAuth("register"); });
$("#showForgot").addEventListener("click", (e) => { e.preventDefault(); showAuth("forgot"); });
$("#backToLogin").addEventListener("click", (e) => { e.preventDefault(); showAuth("login"); });
$("#showLogin").addEventListener("click", (e) => { e.preventDefault(); showAuth("login"); });

$("#registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  if (data.nim.trim().length < 10) {
    $("#registerError").textContent = "NIM minimal 10 karakter";
    return;
  }
  if (data.email.trim() && !data.email.includes("@")) {
    $("#registerError").textContent = "Alamat surel harus mengandung tanda @";
    return;
  }
  if (!/^[0-9]{10,}$/.test(data.telepon.trim())) {
    $("#registerError").textContent = "Nomor telepon harus berupa minimal 10 angka";
    return;
  }


  if (data.password !== data.password2) {
    $("#registerError").textContent = "Konfirmasi kata sandi tidak sama";
    return;
  }
  delete data.password2;
  try {
    await api("register.php", { method: "POST", data });
    e.target.reset();
    showAuth("login");
    $("#username").value = data.username;
    $("#loginError").style.color = "#2ecc71";
    $("#loginError").textContent = "Akun berhasil dibuat. Silakan masuk.";
  } catch (err) {
    $("#registerError").textContent = err.message;
  }
});

/* ---------- Lupa password ---------- */
$("#forgotForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  if (!data.verifikasi.includes("@") && data.verifikasi.trim().length < 10) {
    $("#forgotError").textContent = "NIM minimal 10 karakter atau gunakan alamat surel yang mengandung @";
    return;
  }
  if (data.password !== data.password2) {
    $("#forgotError").textContent = "Konfirmasi kata sandi tidak sama";
    return;
  }
  delete data.password2;
  try {
    await api("lupa_password.php", { method: "POST", data });
    const user = data.username;
    e.target.reset();
    showAuth("login");
    $("#username").value = user;
    $("#password").value = "";
    $("#loginError").style.color = "#2ecc71";
    $("#loginError").textContent = "Kata sandi berhasil diubah. Silakan masuk.";
  } catch (err) {
    $("#forgotError").textContent = err.message;
  }
});

/* ---------- Klik global (navigasi + tombol aksi) ---------- */
document.addEventListener("click", async (e) => {
  const t = e.target;

  // tutup modal
  if (t.matches("[data-close]") || t.classList.contains("modal-overlay")) return closeModals();

  // navigasi
  const detailButton = t.closest("[data-agenda-detail]");
  if (detailButton) {
    selectedAgendaId = detailButton.dataset.agendaDetail;
    renderAgendaDetail();
    showSubView("user-home");
    $("#dashboardAgendaDetail").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (t.id === "closeAgendaDetailBtn") {
    selectedAgendaId = null;
    $("#dashboardAgendaDetail").hidden = true;
    return;
  }
  const adminAgendaCard = t.closest("[data-admin-agenda]"); if (adminAgendaCard) { showSubView("admin-agenda"); $("#qAgenda").value = ""; $("#filterTanggal").value = ""; renderAgendaTable(); return; }
  const statCard = t.closest("[data-stat-action]");
  if (statCard) {
    e.preventDefault();
    adminHomePanel = adminHomePanel === statCard.dataset.statAction ? "upcoming" : statCard.dataset.statAction;
    renderAdminHome();
    showSubView("admin-home");
    return;
  }
  const userStatCard = t.closest("[data-user-stat-action]");
  if (userStatCard) {
    e.preventDefault();
    userHomePanel = userHomePanel === userStatCard.dataset.userStatAction ? "default" : userStatCard.dataset.userStatAction;
    renderUserHome();
    showSubView("user-home");
    return;
  }
  const nav = t.closest("[data-go]");
  if (nav) {
    e.preventDefault();
    if (nav.dataset.agendaId) {
      selectedAgendaId = nav.dataset.agendaId;
      renderAgendaDetail();
    }
    if (nav.dataset.go === "admin-laporan") {
      try {
        await renderReport();
        $("#reportSummary").hidden = true;
        $("#reportBreakdown").hidden = true;
        $("#reportBackBtn").hidden = true;
      } catch (err) { alert(err.message); }
    }
    return showSubView(nav.dataset.go);
  }

  try {
    // --- Agenda ---
    if (t.id === "addAgendaBtn") return openAgendaModal();
    if (t.id === "addCategoryBtn") return openCategoryModal();
    if (t.dataset.editCategory) return openCategoryModal(categories.find((c) => c.id == t.dataset.editCategory));
    if (t.dataset.delCategory) {
      const c = categories.find((x) => x.id == t.dataset.delCategory);
      if (confirm(`Hapus kategori "${c.nama_kategori}"? Agenda terkait akan menjadi tanpa kategori.`)) {
        await api(`kategori.php?id=${c.id}`, { method: "DELETE" });
        await refreshAll();
        notify("Kategori berhasil dihapus.");
      }
      return;
    }
    if (t.id === "runReportBtn") {
      try {
        await renderReport();
        $("#reportSummary").hidden = false;
        $("#reportBreakdown").hidden = false;
        $("#reportBackBtn").hidden = false;
        $("#admin-laporan").scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (err) { alert(err.message); }
      return;
    }
    if (t.id === "reportBackBtn") {
      $("#reportSummary").hidden = true;
      $("#reportBreakdown").hidden = true;
      t.hidden = true;
      $("#admin-laporan").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (t.dataset.participants) return openParticipants(agendas.find((a) => a.id == t.dataset.participants));
    if (t.dataset.removeParticipant) {
      if (confirm("Hapus peserta dari kegiatan ini?")) {
        await api(`pendaftaran.php?id=${t.dataset.removeParticipant}`, { method: "DELETE" });
        await refreshAll();
        notify("Peserta berhasil dihapus.");
        return openParticipants(agendas.find((a) => a.id == adminParticipantsAgendaId));
      }
      return;
    }
    if (t.dataset.editAgenda) return openAgendaModal(agendas.find((a) => a.id == t.dataset.editAgenda));
    if (t.dataset.delAgenda) {
      const a = agendas.find((x) => x.id == t.dataset.delAgenda);
      if (confirm(`Hapus agenda "${a.nama_kegiatan}"?`)) {
        await api(`agenda.php?id=${a.id}`, { method: "DELETE" });
        await refreshAll();
        notify("Agenda berhasil dihapus.");
      }
      return;
    }

    // --- Anggota ---
    if (t.id === "addMemberBtn") return openMemberModal();
    if (t.dataset.editMember) return openMemberModal(members.find((m) => m.id == t.dataset.editMember));
    if (t.dataset.delMember) {
      const m = members.find((x) => x.id == t.dataset.delMember);
      if (confirm(`Hapus anggota "${m.nama}"?`)) {
        await api(`anggota.php?id=${m.id}`, { method: "DELETE" });
        await refreshAll();
        notify("Anggota berhasil dihapus.");
      }
      return;
    }

    // --- Daftar / batal daftar agenda ---
    if (t.id === "daftarBtn") {
      if (isGuest) { notify("Masuk sebagai anggota untuk mendaftar."); return; }
      const agendaId = t.dataset.agenda;
      const a = agendas.find((x) => x.id == agendaId);
      if (+a.terdaftar === 1) {
        await api(`pendaftaran.php?agenda_id=${agendaId}&user_id=${currentUser.id}`, { method: "DELETE" });
      } else {
        await api("pendaftaran.php", { method: "POST", data: { agenda_id: agendaId, user_id: currentUser.id } });
      }
      await refreshAll();
      notify(+a.terdaftar === 1 ? "Pendaftaran dibatalkan." : "Berhasil mendaftar ke agenda.");
    }
  } catch (err) {
    alert(err.message);
  }
});

document.addEventListener("change", async (e) => {
  const select = e.target.closest("[data-attendance]");
  if (!select) return;
  try {
    await api(`pendaftaran.php?id=${select.dataset.attendance}`, { method: "PUT", data: { kehadiran: select.value } });
    await refreshAll();
    notify("Kehadiran berhasil diperbarui.");
  } catch (err) { alert(err.message); }
});

/* ---------- Pencarian ---------- */
$("#q").addEventListener("input", (e) => renderMembersTable(e.target.value));
$("#filterMemberStatus").addEventListener("change", () => renderMembersTable($("#q").value));
$("#qAgenda").addEventListener("input", (e) => renderAgendaTable(e.target.value));
$("#filterKategori").addEventListener("change", () => renderAgendaTable($("#qAgenda").value));
$("#filterPic").addEventListener("change", () => renderAgendaTable($("#qAgenda").value));
$("#filterStatus").addEventListener("change", () => renderAgendaTable($("#qAgenda").value));
$("#filterTanggal").addEventListener("change", () => renderAgendaTable($("#qAgenda").value));
