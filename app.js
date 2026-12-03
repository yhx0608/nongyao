// 炳丰农资静态应用状态
const state = {
  snapshot: null,
  page: location.hash.replace("#", "") || "dashboard",
  loading: true,
  records: [],
  filterResults: null,
  filters: {
    from: "",
    to: "",
    type: "",
    keyword: "",
    debtOnly: false
  },
  ocr: {
    images: [],
    text: "",
    rows: [],
    debtRows: [],
    jsonResult: null,
    warning: "",
    processing: false,
    date: "",
    party: "",
    documentType: "purchase",
    highAccuracy: false
  }
};

// 图标统一使用 Lucide 风格的线性图标
const ICON_PATHS = {
  sprout: '<path d="M7 20h10"/><path d="M12 20v-8"/><path d="M12 12C9.5 9.6 6.7 9 4 10c.4 3.2 2.8 5.4 6 5.5"/><path d="M12 9c2.5-2.4 5.3-3 8-2-.4 3.2-2.8 5.4-6 5.5"/>',
  home: '<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
  cart: '<circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/><path d="M3 4h2l2.4 10.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/>',
  arrowDown: '<path d="M12 3v14"/><path d="m7 12 5 5 5-5"/><path d="M5 21h14"/>',
  arrowUp: '<path d="M12 21V7"/><path d="m17 12-5-5-5 5"/><path d="M5 3h14"/>',
  wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15v14H5a2 2 0 0 1-2-2V5"/><path d="M16 13h2"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  tag: '<path d="M12.6 2.6a2 2 0 0 0-1.4-.6H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.6 8.6a2 2 0 0 0 2.8 0l7.2-7.2a2 2 0 0 0 0-2.8Z"/><circle cx="7" cy="7" r="1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"/><circle cx="12" cy="12" r="3"/>',
  store: '<path d="M3 9 5 3h14l2 6"/><path d="M5 13v8h14v-8"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M9 21v-6h6v6"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  x: '<path d="m18 6-12 12"/><path d="m6 6 12 12"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  trend: '<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
  receipt: '<path d="M5 22V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18l-4-2-3 2-3-2Z"/><path d="M9 7h6"/><path d="M9 11h6"/><path d="M9 15h4"/>',
  box: '<path d="m21 8-9-5-9 5 9 5Z"/><path d="m3 8 9 5 9-5"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  dollar: '<circle cx="12" cy="12" r="10"/><path d="M16 8h-4.5a2.5 2.5 0 0 0 0 5H13a2.5 2.5 0 0 1 0 5H8"/><path d="M12 6v12"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7 12.8 12.8 0 0 0 .7 2.8 2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5 12.8 12.8 0 0 0 2.8.7 2 2 0 0 1 1.7 2.1Z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"/><circle cx="12" cy="13" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  sparkles: '<path d="m12 3-1.9 4.6L5.5 9.5l4.6 1.9L12 16l1.9-4.6 4.6-1.9-4.6-1.9Z"/><path d="m19 15-.8 2.2L16 18l2.2.8L19 21l.8-2.2L22 18l-2.2-.8Z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01"/><path d="M18 12h.01"/>',
  creditCard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5Z"/>',
  phoneCall: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7 12.8 12.8 0 0 0 .7 2.8 2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5 12.8 12.8 0 0 0 2.8.7 2 2 0 0 1 1.7 2.1Z"/>',
  move: '<path d="M5 9 2 12l3 3"/><path d="m9 5 3-3 3 3"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="M12 2v20"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'
};

const PAGE_META = {
  dashboard: { title: "经营概览", subtitle: "今日经营、库存风险与客户欠款一屏掌握。", icon: "home", nav: "经营概览" },
  purchase: { title: "进货登记", subtitle: "登记供货单，系统自动规整品牌并计入实时库存。", icon: "arrowDown", nav: "进货登记" },
  sale: { title: "销售出货", subtitle: "现金或赊账一次录入，客户欠款与库存自动更新。", icon: "arrowUp", nav: "销售出货" },
  debts: { title: "欠款与还款", subtitle: "按客户查看累计赊账、已还金额与剩余欠款。", icon: "wallet", nav: "欠款管理" },
  ocr: { title: "拍照识单录入", subtitle: "可一次上传多张进货单、出货单或手写票据，识别后合并核对。", icon: "scan", nav: "识单录入" },
  customers: { title: "客户台账", subtitle: "客户姓名、电话与历史账目自动归集。", icon: "users", nav: "客户台账" },
  regions: { title: "地区分组", subtitle: "按村庄、乡镇或社区查看客户分布、销售与欠款。", icon: "pin", nav: "地区分组" },
  brands: { title: "品牌与库存", subtitle: "同一品牌多写法自动合并，实时查看进销存。", icon: "tag", nav: "品牌台账" },
  records: { title: "流水查询", subtitle: "按日期、客户、品牌和结算方式检索全部经营记录。", icon: "search", nav: "记录查询" },
  export: { title: "Word 导出中心", subtitle: "生成可打印、可存档的完整进销存 Word 台账。", icon: "fileText", nav: "台账导出" }
};

const NAV_GROUPS = [
  { label: "业务办理", pages: ["dashboard", "purchase", "sale", "debts"] },
  { label: "台账管理", pages: ["ocr", "customers", "regions", "brands", "records"] },
  { label: "数据中心", pages: ["export"] }
];

function icon(name, size = 17) {
  const paths = ICON_PATHS[name] || ICON_PATHS.fileText;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const escapeHtml = value => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#039;");

const formatMoney = value => `¥${Number(value || 0).toLocaleString("zh-CN", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
})}`;

const formatDate = value => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

const today = () => {
  const date = new Date();
  const pad = number => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const avatarClass = id => ["", "amber", "rust", "sky"][Number(id || 0) % 4];
const initialOf = name => String(name || "客").trim().charAt(0);
const debounce = (fn, delay = 250) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

// 与服务端通信
async function api(path, options = {}) {
  if (!window.StaticLedgerAPI) {
    throw new Error("本地数据组件尚未加载");
  }
  return window.StaticLedgerAPI.request(path, options);
}

async function loadSnapshot({ quiet = false } = {}) {
  if (!quiet) state.loading = true;
  try {
    const response = await api("/api/snapshot");
    state.snapshot = response.data;
    state.records = response.data.records || [];
    state.loading = false;
    renderAll();
  } catch (error) {
    state.loading = false;
    document.getElementById("mainContent").innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${icon("alert", 22)}</div>
        <strong>无法读取经营数据</strong>
        <p>${escapeHtml(error.message)}。请确认浏览器允许本地存储后重试。</p>
        <button class="button primary" data-action="reload">重新连接</button>
      </div>
    `;
  }
}

// 全局提示与弹窗
function toast(message, type = "success", action = null) {
  const root = document.getElementById("toastRoot");
  const node = document.createElement("div");
  node.className = `toast ${type}`;
  node.innerHTML = `
    ${icon(type === "error" ? "alert" : "checkCircle", 17)}
    <div class="toast-copy">${escapeHtml(message)}</div>
    ${action ? `<button class="toast-action" type="button">${escapeHtml(action.label)}</button>` : ""}
  `;
  if (action) {
    node.querySelector(".toast-action").addEventListener("click", async () => {
      try {
        await action.onClick();
        node.remove();
      } catch (error) {
        toast(error.message, "error");
      }
    });
  }
  root.appendChild(node);
  setTimeout(() => node.remove(), action ? 8000 : 3600);
}

function openModal(content, { wide = false, drawer = false } = {}) {
  const root = document.getElementById("modalRoot");
  root.innerHTML = `
    <div class="modal-backdrop" data-close-modal>
      <section class="modal ${wide ? "wide" : ""} ${drawer ? "drawer" : ""}" role="dialog" aria-modal="true">
        ${content}
      </section>
    </div>
  `;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("modalRoot").innerHTML = "";
  document.body.style.overflow = "";
}

function confirmAction({ title, message, confirmText = "确认删除", danger = true, onConfirm }) {
  openModal(`
    <div class="modal-body">
      <div class="confirm-icon">${icon(danger ? "trash" : "checkCircle", 21)}</div>
      <h2 class="modal-title">${escapeHtml(title)}</h2>
      <p class="confirm-copy">${escapeHtml(message)}</p>
    </div>
    <div class="modal-footer">
      <button class="button" data-close-modal>取消</button>
      <button class="button ${danger ? "danger" : "primary"}" id="confirmActionButton">${escapeHtml(confirmText)}</button>
    </div>
  `);
  document.getElementById("confirmActionButton").addEventListener("click", async () => {
    const button = document.getElementById("confirmActionButton");
    button.disabled = true;
    button.textContent = "处理中...";
    try {
      await onConfirm();
      closeModal();
    } catch (error) {
      button.disabled = false;
      button.textContent = confirmText;
      toast(error.message, "error");
    }
  });
}

function openLightbox(url) {
  const lightbox = document.getElementById("lightbox");
  document.getElementById("lightboxImage").src = url;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  lightbox.hidden = true;
  document.getElementById("lightboxImage").src = "";
  document.body.style.overflow = "";
}

// 页面外壳
function initShell() {
  document.getElementById("brandMark").innerHTML = icon("sprout", 22);
  document.getElementById("storeChipIcon").innerHTML = icon("store", 17);
  document.getElementById("mobileMenu").innerHTML = icon("menu", 20);
  document.getElementById("sidebarClose").innerHTML = icon("x", 19);
  document.getElementById("globalSearchIcon").innerHTML = icon("search", 16);
  document.getElementById("notificationBtn").querySelector(".notification-icon").innerHTML = icon("bell", 18);
  document.getElementById("profileButton").querySelector(".profile-chevron").innerHTML = icon("chevronDown", 13);
  document.querySelector(".settings-icon").innerHTML = icon("settings", 17);
  document.querySelector(".settings-arrow").innerHTML = icon("chevronRight", 14);
  document.getElementById("lightboxClose").innerHTML = icon("x", 21);

  const now = new Date();
  document.getElementById("dateChip").innerHTML = `${icon("calendar", 14)}<span>${now.getMonth() + 1}月${now.getDate()}日 周${"日一二三四五六"[now.getDay()]}</span>`;
  renderNavigation();
}

function renderNavigation() {
  const lowStockCount = state.snapshot?.stats?.lowStock?.length || 0;
  document.getElementById("mainNav").innerHTML = NAV_GROUPS.map(group => `
    <div class="nav-label">${group.label}</div>
    ${group.pages.map(page => `
      <button class="nav-item ${state.page === page ? "active" : ""}" data-page="${page}">
        <span class="nav-icon">${icon(PAGE_META[page].icon, 17)}</span>
        <span>${PAGE_META[page].nav}</span>
        ${page === "brands" && lowStockCount ? `<span class="nav-badge">${lowStockCount}</span>` : ""}
      </button>
    `).join("")}
  `).join("");
  document.querySelector(".settings-entry").classList.toggle("active", state.page === "settings");
  document.getElementById("breadcrumbCurrent").textContent = state.page === "settings" ? "系统设置" : PAGE_META[state.page]?.title || "经营概览";
  const badge = document.getElementById("notificationBadge");
  badge.textContent = lowStockCount;
  badge.hidden = lowStockCount === 0;
  document.getElementById("storageText").textContent = state.snapshot
    ? `IndexedDB · 本机保存 · ${state.snapshot.customers.length} 位客户`
    : "正在打开 IndexedDB";
}

function renderAll() {
  renderNavigation();
  renderCurrentPage();
}

function navigate(page) {
  state.page = page;
  location.hash = page;
  document.body.classList.remove("sidebar-open");
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderPageHeader(kicker, title, subtitle, actions = "") {
  return `
    <header class="page-header">
      <div>
        <div class="page-kicker">${escapeHtml(kicker)}</div>
        <h1 class="page-title">${escapeHtml(title)}</h1>
        <p class="page-subtitle">${escapeHtml(subtitle)}</p>
      </div>
      ${actions ? `<div class="page-actions">${actions}</div>` : ""}
    </header>
  `;
}

function renderCurrentPage() {
  const main = document.getElementById("mainContent");
  if (state.loading || !state.snapshot) return;
  const renderers = {
    dashboard: renderDashboard,
    purchase: renderPurchasePage,
    sale: renderSalePage,
    debts: renderDebtsPage,
    ocr: renderOcrPage,
    customers: renderCustomersPage,
    regions: renderRegionsPage,
    brands: renderBrandsPage,
    records: renderRecordsPage,
    export: renderExportPage,
    settings: renderSettingsPage
  };
  main.innerHTML = (renderers[state.page] || renderDashboard)();
  bindPageEvents(state.page);
}

// 首页
function renderDashboard() {
  const { stats, recent } = state.snapshot;
  const todayRecords = state.records.filter(record => record.date === today());
  const todaySaleCount = todayRecords.filter(record => record.recordType === "sale").length;
  const todayPurchaseCount = todayRecords.filter(record => record.recordType === "purchase").length;
  const topDebts = [...stats.customerBalances]
    .filter(customer => customer.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 4);
  const maxTrend = Math.max(1, ...stats.trend.flatMap(item => [item.sales, item.purchases]));
  const lowStock = stats.lowStock.slice(0, 4);
  const todayLabel = new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" });

  return `
    ${renderPageHeader(
      "今日经营",
      "李老板，今天生意怎么样？",
      `${todayLabel}。系统已自动汇总今日进销与客户往来。`,
      `<button class="button" data-page="ocr">${icon("scan", 15)}拍照识单</button>
       <button class="button primary" data-page="sale">${icon("plus", 15)}登记销售</button>`
    )}

    <div class="quick-actions">
      <button class="quick-action" data-page="purchase">
        <span class="quick-icon">${icon("arrowDown", 18)}</span>
        <span class="quick-copy"><strong>进货登记</strong><small>录入供货单并增加库存</small></span>
      </button>
      <button class="quick-action" data-page="sale">
        <span class="quick-icon">${icon("arrowUp", 18)}</span>
        <span class="quick-copy"><strong>销售出货</strong><small>现金、赊账同时记账</small></span>
      </button>
      <button class="quick-action" data-page="ocr">
        <span class="quick-icon">${icon("camera", 18)}</span>
        <span class="quick-copy"><strong>拍照识单</strong><small>单据内容自动填入</small></span>
      </button>
      <button class="quick-action" data-action="open-repayment">
        <span class="quick-icon">${icon("banknote", 18)}</span>
        <span class="quick-copy"><strong>登记还款</strong><small>自动抵扣客户欠款</small></span>
      </button>
    </div>

    <section class="metric-grid" aria-label="经营指标">
      ${renderMetric("今日销售额", formatMoney(stats.todaySales), `今日 ${todaySaleCount} 笔销售`, "trend", "var(--forest-700)")}
      ${renderMetric("今日进货额", formatMoney(stats.todayPurchases), `今日 ${todayPurchaseCount} 笔进货`, "arrowDown", "var(--amber-600)")}
      ${renderMetric("今日新增欠款", formatMoney(stats.todayNewDebt), "赊账销售自动累计", "creditCard", "var(--sky-600)")}
      ${renderMetric("客户总欠款", formatMoney(stats.totalDebt), `${stats.customerBalances.filter(item => item.balance > 0).length} 位客户待结清`, "wallet", "var(--rust-600)")}
    </section>

    <div class="dashboard-grid">
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">近 7 日进销趋势</h2>
            <p class="card-subtitle">按每日实际登记金额汇总</p>
          </div>
          <div class="chart-legend">
            <span class="legend-item"><i class="legend-swatch" style="--swatch:var(--forest-700)"></i>销售</span>
            <span class="legend-item"><i class="legend-swatch" style="--swatch:var(--amber-500)"></i>进货</span>
          </div>
        </div>
        <div class="chart-body">
          <div class="bar-chart">
            ${stats.trend.map(item => `
              <div class="bar-day" title="${item.label} 销售 ${formatMoney(item.sales)}，进货 ${formatMoney(item.purchases)}">
                <div class="bar-pair">
                  <span class="bar sales" style="height:${Math.max(2, (item.sales / maxTrend) * 150)}px"></span>
                  <span class="bar purchases" style="height:${Math.max(2, (item.purchases / maxTrend) * 150)}px"></span>
                </div>
                <span class="bar-label">${item.label}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <div class="overview-side">
        <section class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title with-icon">${icon("wallet", 16)}欠款客户</h2>
              <p class="card-subtitle">欠款较多的客户</p>
            </div>
            <button class="button ghost small" data-page="debts">查看全部 ${icon("arrowRight", 13)}</button>
          </div>
          <div class="debt-list">
            ${topDebts.length ? topDebts.map(customer => `
              <button class="debt-row" data-customer-detail="${customer.id}">
                <span class="avatar ${avatarClass(customer.id)}">${escapeHtml(initialOf(customer.name))}</span>
                <span class="row-main">
                  <span class="row-title">${escapeHtml(customer.name)}</span>
                  <span class="row-meta">${escapeHtml(customer.phone || "未登记电话")} · 已还 ${formatMoney(customer.paidTotal)}</span>
                </span>
                <span class="row-value">${formatMoney(customer.balance)}</span>
              </button>
            `).join("") : `<div class="empty-state" style="min-height:160px"><div class="empty-icon">${icon("checkCircle", 21)}</div><strong>暂时没有欠款</strong><p>所有客户账目均已结清。</p></div>`}
          </div>
        </section>
      </div>
    </div>

    <div class="dashboard-grid">
      <section class="card recent-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">最近流水</h2>
            <p class="card-subtitle">最新完成的进货、销售与还款记录</p>
          </div>
          <button class="button ghost small" data-page="records">全部记录 ${icon("arrowRight", 13)}</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>日期</th><th>类型</th><th>往来对象</th><th>货品 / 说明</th><th>金额</th><th></th></tr>
            </thead>
            <tbody>
              ${recent.length ? recent.map(record => `
                <tr>
                  <td class="no-wrap">${formatDate(record.date)}</td>
                  <td><span class="type-pill ${record.recordType}">${escapeHtml(record.typeLabel)}</span></td>
                  <td class="strong">${escapeHtml(record.party)}</td>
                  <td>${escapeHtml(record.product || "—")}</td>
                  <td class="money ${record.recordType === "repayment" ? "text-green" : ""}">${record.recordType === "repayment" ? "−" : ""}${formatMoney(record.amount)}</td>
                  <td class="actions">
                    <button class="icon-button" data-record-detail="${record.recordType}:${record.id}" aria-label="查看记录">${icon("eye", 14)}</button>
                  </td>
                </tr>
              `).join("") : `<tr><td colspan="6">暂无流水</td></tr>`}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title with-icon">${icon("alert", 16)}库存预警</h2>
            <p class="card-subtitle">低于安全库存的货品</p>
          </div>
          <button class="button ghost small" data-page="brands">库存台账 ${icon("arrowRight", 13)}</button>
        </div>
        <div class="alert-list">
          ${lowStock.length ? lowStock.map(item => `
            <button class="alert-row" data-page="brands">
              <span class="alert-icon">${icon("box", 15)}</span>
              <span class="row-main">
                <span class="row-title">${escapeHtml(item.productName)}</span>
                <span class="row-meta">${escapeHtml(item.brandName)} · ${escapeHtml(item.spec || "无规格")}</span>
              </span>
              <span class="alert-value">剩 ${item.stock} ${escapeHtml(item.unit)}</span>
            </button>
          `).join("") : `<div class="empty-state" style="min-height:130px"><div class="empty-icon">${icon("check", 21)}</div><strong>库存状态正常</strong><p>暂无低于安全线的货品。</p></div>`}
        </div>
      </section>
    </div>
  `;
}

function renderMetric(label, value, foot, iconName, accent) {
  return `
    <article class="metric-card" style="--metric-accent:${accent}">
      <div class="metric-top"><span>${label}</span><span class="metric-icon">${icon(iconName, 16)}</span></div>
      <div class="metric-value">${value}</div>
      <div class="metric-foot"><strong>${foot}</strong></div>
    </article>
  `;
}

function brandOptions() {
  return [...new Set([
    ...state.snapshot.brands.map(brand => brand.name),
    ...state.snapshot.products.map(product => product.brandName)
  ])].sort().map(name => `<option value="${escapeHtml(name)}"></option>`).join("");
}

function productOptions() {
  return state.snapshot.products.map(product => {
    const cached = getCachedPrice(product.productName);
    return `<option value="${escapeHtml(product.productName)}" label="${escapeHtml(product.brandName)} · ${escapeHtml(product.spec || "无规格")} · 库存 ${product.stock}${cached ? ` · 缓存单价 ¥${cached.price}` : ""}"></option>`;
  }).join("");
}

function getCachedPrice(productName) {
  const key = normalizeCatalogText(productName);
  if (!key) return null;
  const cache = state.snapshot.priceCache || [];
  const exact = cache.find(item => item.key === key);
  if (exact) return exact;
  const sourceVariants = [key];
  for (const brand of state.snapshot.brands || []) {
    const brandKey = normalizeCatalogText(brand.name);
    if (brandKey && key.startsWith(brandKey) && key.length > brandKey.length) {
      sourceVariants.push(key.slice(brandKey.length));
    }
  }
  const candidates = cache.map(item => ({
    item,
    score: Math.max(...sourceVariants.map(source =>
      catalogSimilarity(source, normalizeCatalogText(item.productName))
    ))
  })).sort((a, b) => b.score - a.score);
  return candidates[0]?.score >= 0.58 ? candidates[0].item : null;
}

async function updateProductPriceCache(productName, price) {
  if (!productName || !(Number(price) > 0)) return;
  try {
    const response = await api("/api/price-cache", {
      method: "POST",
      body: JSON.stringify({ productName, price: Number(price) })
    });
    if (response.data && state.snapshot) {
      state.snapshot.priceCache = state.snapshot.priceCache || [];
      const index = state.snapshot.priceCache.findIndex(item => item.key === response.data.key);
      if (index >= 0) state.snapshot.priceCache[index] = response.data;
      else state.snapshot.priceCache.push(response.data);
    }
  } catch {
    // 价格缓存失败不阻断当前录单。
  }
}

function supplierOptions() {
  const suppliers = [...new Set(state.records
    .filter(record => record.recordType === "purchase")
    .map(record => record.party)
    .filter(name => name && name !== "未填写供货商"))];
  return suppliers.map(name => `<option value="${escapeHtml(name)}"></option>`).join("");
}

function customerOptions() {
  return state.snapshot.customers.map(customer =>
    `<option value="${escapeHtml(customer.name)}" label="${escapeHtml(customer.region || "未分组")} · ${escapeHtml(customer.phone || "无电话")} ${customer.balance ? `· 欠款 ${formatMoney(customer.balance)}` : ""}"></option>`
  ).join("");
}

function regionOptions() {
  return [...new Set([
    ...(state.snapshot.regions || []).map(group => group.region),
    ...state.snapshot.customers.map(customer => customer.region).filter(Boolean)
  ])].sort((a, b) => a.localeCompare(b, "zh-CN"))
    .map(region => `<option value="${escapeHtml(region)}"></option>`)
    .join("");
}

function renderUploader(id, label = "上传单据或送货照片") {
  return `
    <div class="upload-box" data-upload-box="${id}">
      <input type="file" accept="image/*" multiple data-upload-input="${id}" />
      <div>
        <span class="upload-icon">${icon("camera", 18)}</span>
        <strong>${escapeHtml(label)}</strong>
        <small>支持拍照或多张图片，自动压缩并保存到本机</small>
      </div>
    </div>
    <div class="upload-previews" data-upload-previews="${id}"></div>
  `;
}

function renderPurchasePage() {
  const todayValue = today();
  const purchases = state.records.filter(record => record.recordType === "purchase").slice(0, 5);
  return `
    ${renderPageHeader(
      "业务办理",
      PAGE_META.purchase.title,
      PAGE_META.purchase.subtitle,
      `<button class="button" data-page="ocr">${icon("scan", 15)}从单据识别</button>
       <button class="button primary" data-action="focus-purchase">${icon("plus", 15)}新登记</button>`
    )}
    <div class="section-grid">
      <section class="card form-card">
        <div class="card-header">
          <div>
            <h2 class="card-title with-icon">${icon("arrowDown", 17)}进货单信息</h2>
            <p class="card-subtitle">保存后自动生成进货流水，并计入对应货品库存</p>
          </div>
          <span class="tag">${icon("checkCircle", 11)}自动归档</span>
        </div>
        <form class="card-body" id="purchaseForm">
          <div class="form-section">
            <div class="form-section-heading">
              <div class="section-heading-copy"><span class="section-number">01</span>单据基本信息</div>
              <span class="section-hint">日期、供货商与联系电话</span>
            </div>
            <div class="form-grid three">
              <label class="field">
                <span class="field-label">进货日期 <span class="required">*</span></span>
                <input class="input" type="date" name="date" value="${todayValue}" required />
              </label>
              <label class="field">
                <span class="field-label">供货商</span>
                <input class="input" name="supplier" list="supplierList" placeholder="例如：金正大临沂经销处" />
                <datalist id="supplierList">${supplierOptions()}</datalist>
              </label>
              <label class="field">
                <span class="field-label">供货商电话 <span class="field-extra">选填</span></span>
                <input class="input" name="supplierPhone" inputmode="tel" placeholder="用于后续联系" />
              </label>
            </div>
          </div>

          <div class="form-section">
            <div class="form-section-heading">
              <div class="section-heading-copy"><span class="section-number">02</span>货品明细</div>
              <span class="section-hint">品牌名称会自动规整合并</span>
            </div>
            <div class="form-grid four">
              <label class="field">
                <span class="field-label">货品名称 <span class="required">*</span></span>
                <input class="input" name="productName" list="productList" placeholder="例如：控释肥 26-10-12" required />
                <datalist id="productList">${productOptions()}</datalist>
              </label>
              <label class="field">
                <span class="field-label">品牌</span>
                <input class="input" name="brandName" list="brandList" placeholder="例如：金正大" />
                <datalist id="brandList">${brandOptions()}</datalist>
              </label>
              <label class="field">
                <span class="field-label">规格</span>
                <input class="input" name="spec" placeholder="例如：40kg/袋" />
              </label>
              <label class="field">
                <span class="field-label">单位</span>
                <select class="select" name="unit">
                  <option>袋</option><option>瓶</option><option>箱</option><option>件</option><option>包</option><option>桶</option><option>kg</option>
                </select>
              </label>
            </div>
            <div class="form-grid three mt-8">
              <label class="field">
                <span class="field-label">进货数量 <span class="required">*</span></span>
                <div class="input-affix">
                  <input class="input" type="number" name="quantity" min="0.01" step="0.01" placeholder="0" required />
                  <span class="input-unit">数量</span>
                </div>
              </label>
              <label class="field">
                <span class="field-label">进货单价 <span class="required">*</span></span>
                <div class="input-affix">
                  <input class="input" type="number" name="unitPrice" min="0" step="0.01" placeholder="0.00" required />
                  <span class="input-unit">元</span>
                </div>
              </label>
              <label class="field">
                <span class="field-label">进货总价 <span class="field-extra">自动计算</span></span>
                <div class="input-affix">
                  <input class="input" type="number" name="total" min="0" step="0.01" placeholder="0.00" readonly />
                  <span class="input-unit">元</span>
                </div>
              </label>
            </div>
          </div>

          <div class="form-section">
            <div class="form-section-heading">
              <div class="section-heading-copy"><span class="section-number">03</span>凭证与备注</div>
              <span class="section-hint">图片会随进货记录永久留存</span>
            </div>
            ${renderUploader("purchaseUpload", "上传进货单、货单或付款凭证")}
            <label class="field mt-8">
              <span class="field-label">备注</span>
              <textarea class="textarea" name="note" placeholder="例如：本月第二批到货，运费另算"></textarea>
            </label>
          </div>
          <div class="form-actions">
            <button class="button" type="reset">清空</button>
            <button class="button primary" type="submit">${icon("check", 15)}保存进货记录</button>
          </div>
        </form>
      </section>

      <aside>
        <section class="card helper-panel">
          <h2 class="helper-title">${icon("sparkles", 16)}系统自动处理</h2>
          <p class="helper-copy">不需要手动维护品牌名录。保存时会自动归并同品牌写法、建立货品档案并同步库存。</p>
          <div class="helper-list">
            <div class="helper-item">${icon("tag", 14)}<span><strong>品牌规整：</strong>“鲁西化肥”“鲁西化工”归为“鲁西”。</span></div>
            <div class="helper-item">${icon("box", 14)}<span><strong>库存增加：</strong>进货数量自动加入实时库存。</span></div>
            <div class="helper-item">${icon("receipt", 14)}<span><strong>流水留痕：</strong>记录可查、可改、可删除或撤回。</span></div>
          </div>
          <div class="tag-cloud">
            ${state.snapshot.brands.slice(0, 6).map(brand => `<span class="tag ${brand.aliases.length > 1 ? "amber" : ""}">${escapeHtml(brand.name)}${brand.aliases.length > 1 ? ` +${brand.aliases.length - 1}` : ""}</span>`).join("")}
          </div>
        </section>

        <section class="card mt-16">
          <div class="card-header">
            <div><h2 class="card-title">最近进货</h2><p class="card-subtitle">最新 5 笔记录</p></div>
            <button class="button ghost small" data-page="records">查看全部</button>
          </div>
          <div class="debt-list">
            ${purchases.length ? purchases.map(record => `
              <button class="debt-row" data-record-detail="purchase:${record.id}">
                <span class="avatar amber">${escapeHtml(initialOf(record.product))}</span>
                <span class="row-main">
                  <span class="row-title">${escapeHtml(record.product)}</span>
                  <span class="row-meta">${escapeHtml(record.party)} · ${formatDate(record.date)}</span>
                </span>
                <span class="row-value" style="color:var(--ink)">${formatMoney(record.amount)}</span>
              </button>
            `).join("") : `<div class="empty-state" style="min-height:150px"><p>还没有进货记录</p></div>`}
          </div>
        </section>
      </aside>
    </div>
  `;
}

function renderSaleItemRow(index, item = {}) {
  return `
    <div class="sale-item-row" data-sale-item>
      <label class="field">
        <span class="field-label">货品 <span class="required">*</span></span>
        <input class="input" name="itemProduct" list="productListSale" value="${escapeHtml(item.productName || "")}" placeholder="货品名称" required />
      </label>
      <label class="field">
        <span class="field-label">品牌</span>
        <input class="input" name="itemBrand" list="brandListSale" value="${escapeHtml(item.brandName || "")}" placeholder="品牌" />
      </label>
      <label class="field">
        <span class="field-label">规格</span>
        <input class="input" name="itemSpec" value="${escapeHtml(item.spec || "")}" placeholder="规格" />
      </label>
      <label class="field">
        <span class="field-label">数量</span>
        <input class="input" name="itemQuantity" type="number" min="0.01" step="0.01" value="${item.quantity || 1}" required />
      </label>
      <label class="field">
        <span class="field-label">单价</span>
        <input class="input" name="itemPrice" type="number" min="0" step="0.01" value="${item.unitPrice ?? ""}" placeholder="0.00" required />
      </label>
      <label class="field">
        <span class="field-label">金额</span>
        <span class="item-total" data-item-total>¥0</span>
      </label>
      <button class="icon-button danger remove-item" type="button" data-remove-sale-item aria-label="移除货品">${icon("trash", 14)}</button>
    </div>
  `;
}

function renderSalePage() {
  return `
    ${renderPageHeader(
      "业务办理",
      PAGE_META.sale.title,
      PAGE_META.sale.subtitle,
      `<button class="button" data-page="ocr">${icon("scan", 15)}从单据识别</button>
       <button class="button primary" data-action="focus-sale">${icon("plus", 15)}新开销售单</button>`
    )}
    <div class="section-grid">
      <section class="card form-card">
        <div class="card-header">
          <div>
            <h2 class="card-title with-icon">${icon("arrowUp", 17)}销售出货单</h2>
            <p class="card-subtitle">一单可登记多件货品，赊账自动计入客户欠款</p>
          </div>
          <span class="tag amber">${icon("creditCard", 11)}现金 / 赊账</span>
        </div>
        <form class="card-body" id="saleForm">
          <div class="form-section">
            <div class="form-section-heading">
              <div class="section-heading-copy"><span class="section-number">01</span>客户信息</div>
              <span class="section-hint">优先按手机号自动匹配客户</span>
            </div>
            <div class="form-grid three">
              <label class="field">
                <span class="field-label">客户姓名 <span class="required">*</span></span>
                <input class="input" name="customerName" list="customerList" placeholder="输入姓名" autocomplete="off" required />
                <datalist id="customerList">${customerOptions()}</datalist>
              </label>
              <label class="field">
                <span class="field-label">联系电话</span>
                <input class="input" name="customerPhone" inputmode="tel" placeholder="用于自动合并客户" />
              </label>
              <label class="field">
                <span class="field-label">销售日期 <span class="required">*</span></span>
                <input class="input" name="date" type="date" value="${today()}" required />
              </label>
            </div>
            <div class="form-grid mt-8">
              <label class="field">
                <span class="field-label">地区分组 <span class="field-extra">留空自动识别</span></span>
                <input class="input" name="customerRegion" list="regionList" placeholder="例如：王庄村、刘楼村" />
                <datalist id="regionList">${regionOptions()}</datalist>
              </label>
              <label class="field">
                <span class="field-label">客户地址 / 备注称呼 <span class="field-extra">选填</span></span>
                <input class="input" name="customerAddress" placeholder="例如：王庄村东头、陈庄家庭农场" />
              </label>
            </div>
          </div>

          <div class="form-section">
            <div class="form-section-heading">
              <div class="section-heading-copy"><span class="section-number">02</span>销售货品</div>
              <button class="button small" type="button" data-add-sale-item>${icon("plus", 13)}添加货品</button>
            </div>
            <datalist id="productListSale">${productOptions()}</datalist>
            <datalist id="brandListSale">${brandOptions()}</datalist>
            <div class="sale-items" id="saleItems">
              ${renderSaleItemRow(0)}
            </div>
          </div>

          <div class="form-section">
            <div class="form-section-heading">
              <div class="section-heading-copy"><span class="section-number">03</span>结算与凭证</div>
              <span class="section-hint">赊账将自动记入客户名下</span>
            </div>
            <div class="form-grid">
              <div class="field">
                <span class="field-label">结算方式 <span class="required">*</span></span>
                <div class="payment-toggle">
                  <label class="payment-option"><input type="radio" name="paymentType" value="cash" checked /><span>${icon("banknote", 14)}现金结账</span></label>
                  <label class="payment-option"><input type="radio" name="paymentType" value="credit" /><span>${icon("creditCard", 14)}赊账欠款</span></label>
                </div>
              </div>
              <label class="field">
                <span class="field-label">销售备注</span>
                <input class="input" name="note" placeholder="例如：月底结清、送到地头" />
              </label>
            </div>
            <div class="mt-8">${renderUploader("saleUpload", "上传销售单、送货照片或收款凭证")}</div>
          </div>

          <div class="form-actions">
            <button class="button" type="reset">清空</button>
            <button class="button primary" type="submit">${icon("check", 15)}保存销售记录</button>
          </div>
        </form>
      </section>

      <aside class="summary-card card">
        <div class="card-header">
          <div><h2 class="card-title">本单汇总</h2><p class="card-subtitle">保存前请核对客户与金额</p></div>
          <span class="tag">${icon("receipt", 11)}销售单</span>
        </div>
        <div class="summary-body">
          <span class="summary-label">销售总金额</span>
          <div class="summary-total" id="saleTotal"><small>¥</small>0</div>
          <div class="summary-lines">
            <div class="summary-line"><span>货品数量</span><strong id="saleItemCount">1 项</strong></div>
            <div class="summary-line"><span>客户匹配</span><strong id="matchedCustomer">新客户 / 自动匹配</strong></div>
            <div class="summary-line"><span>结算方式</span><strong id="paymentSummary">现金结账</strong></div>
            <div class="summary-line accent"><span>本次新增欠款</span><strong id="saleDebt">¥0</strong></div>
          </div>
          <div class="summary-note">
            ${icon("shield", 15)}
            <span>保存后会同步更新库存和客户台账。赊账金额可在“欠款与还款”中随时登记还款。</span>
          </div>
          <button class="button primary mt-16" type="submit" form="saleForm" style="width:100%">${icon("check", 15)}确认并保存</button>
        </div>
      </aside>
    </div>
  `;
}

// 图片选择与压缩
function bindUploader(id, imageStore) {
  const box = document.querySelector(`[data-upload-box="${id}"]`);
  const input = document.querySelector(`[data-upload-input="${id}"]`);
  const previews = document.querySelector(`[data-upload-previews="${id}"]`);
  if (!box || !input || !previews) return;

  const draw = () => {
    previews.innerHTML = imageStore.map((item, index) => `
      <div class="upload-preview">
        <img src="${item.preview}" alt="${escapeHtml(item.file.name)}" />
        <button type="button" data-remove-upload="${index}" aria-label="移除图片">${icon("x", 12)}</button>
      </div>
    `).join("");
  };

  const addFiles = files => {
    [...files].filter(file => file.type.startsWith("image/")).slice(0, Math.max(0, 5 - imageStore.length)).forEach(file => {
      imageStore.push({ file, preview: URL.createObjectURL(file), url: "" });
    });
    draw();
  };

  input.addEventListener("change", () => addFiles(input.files));
  box.addEventListener("dragover", event => {
    event.preventDefault();
    box.classList.add("dragover");
  });
  box.addEventListener("dragleave", () => box.classList.remove("dragover"));
  box.addEventListener("drop", event => {
    event.preventDefault();
    box.classList.remove("dragover");
    addFiles(event.dataTransfer.files);
  });
  previews.addEventListener("click", event => {
    const button = event.target.closest("[data-remove-upload]");
    if (!button) return;
    const index = Number(button.dataset.removeUpload);
    URL.revokeObjectURL(imageStore[index].preview);
    imageStore.splice(index, 1);
    draw();
  });
}

function compressImage(file, maxDimension = 1500, quality = 0.76) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("图片读取失败"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("图片解析失败"));
      image.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadImages(imageStore) {
  const result = [];
  for (const item of imageStore) {
    if (item.url) {
      result.push({ url: item.url, name: item.file.name });
      continue;
    }
    const dataUrl = await compressImage(item.file);
    const response = await api("/api/uploads", {
      method: "POST",
      body: JSON.stringify({ dataUrl, name: item.file.name })
    });
    item.url = response.url;
    result.push({ url: response.url, name: item.file.name });
  }
  return result;
}

function renderDebtsPage() {
  const balances = state.snapshot.customers;
  const debtCustomers = balances.filter(customer => customer.balance > 0);
  const totalDebt = debtCustomers.reduce((sum, customer) => sum + customer.balance, 0);
  const totalCredit = balances.reduce((sum, customer) => sum + customer.creditTotal, 0);
  const totalPaid = balances.reduce((sum, customer) => sum + customer.paidTotal, 0);
  return `
    ${renderPageHeader(
      "业务办理",
      PAGE_META.debts.title,
      PAGE_META.debts.subtitle,
      `<button class="button" data-action="open-repayment">${icon("banknote", 15)}登记还款</button>
       <button class="button primary" data-page="sale">${icon("plus", 15)}新增赊账销售</button>`
    )}
    <div class="stat-strip">
      <div class="mini-stat"><span>当前未结欠款</span><strong class="text-danger">${formatMoney(totalDebt)}</strong></div>
      <div class="mini-stat"><span>累计赊账金额</span><strong>${formatMoney(totalCredit)}</strong></div>
      <div class="mini-stat"><span>累计已还金额</span><strong class="text-green">${formatMoney(totalPaid)}</strong></div>
    </div>
    <div class="toolbar">
      <label class="toolbar-search">
        <span class="toolbar-search-icon">${icon("search", 15)}</span>
        <input class="input" id="debtSearch" type="search" placeholder="搜索客户姓名、电话或地址" />
      </label>
      <button class="button" data-action="export-quick">${icon("download", 14)}导出欠款台账</button>
    </div>
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">客户欠款余额</h2>
          <p class="card-subtitle">还款会按最新余额自动抵扣，历史明细永久留存</p>
        </div>
        <span class="tag amber">${debtCustomers.length} 位待结清</span>
      </div>
      <div class="table-wrap">
        <table class="data-table" id="debtTable">
          <thead>
            <tr><th>客户</th><th>联系电话</th><th>累计消费</th><th>赊账总额</th><th>已还金额</th><th>剩余欠款</th><th>操作</th></tr>
          </thead>
          <tbody>
            ${balances.map(customer => `
              <tr data-debt-row data-search="${escapeHtml(`${customer.name} ${customer.phone} ${customer.address}`.toLowerCase())}">
                <td>
                  <div style="display:flex;align-items:center;gap:9px">
                    <span class="avatar ${avatarClass(customer.id)}">${escapeHtml(initialOf(customer.name))}</span>
                    <span><span class="strong" style="display:block">${escapeHtml(customer.name)}</span><small class="text-muted">${escapeHtml(customer.address || "未登记地址")}</small></span>
                  </div>
                </td>
                <td>${escapeHtml(customer.phone || "—")}</td>
                <td>${formatMoney(customer.totalSpent)}</td>
                <td>${formatMoney(customer.creditTotal)}</td>
                <td class="text-green">${formatMoney(customer.paidTotal)}</td>
                <td class="money ${customer.balance > 0 ? "danger-text" : ""}">${formatMoney(customer.balance)}</td>
                <td class="actions">
                  <button class="button small" data-customer-detail="${customer.id}">查看台账</button>
                  ${customer.balance > 0 ? `<button class="button small primary" data-repayment-customer="${customer.id}">还款</button>` : ""}
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
    <section class="card mt-16">
      <div class="card-header">
        <div><h2 class="card-title">最近还款</h2><p class="card-subtitle">可删除误录还款，欠款余额会自动回滚</p></div>
        <button class="button ghost small" data-page="records">查看全部</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>日期</th><th>客户</th><th>还款方式</th><th>备注</th><th>还款金额</th><th></th></tr></thead>
          <tbody>
            ${state.records.filter(record => record.recordType === "repayment").slice(0, 6).map(record => `
              <tr>
                <td>${formatDate(record.date)}</td>
                <td class="strong">${escapeHtml(record.party)}</td>
                <td>${escapeHtml(record.product)}</td>
                <td>${escapeHtml(record.note || "—")}</td>
                <td class="money text-green">${formatMoney(record.amount)}</td>
                <td class="actions"><button class="icon-button danger" data-delete-record="repayment:${record.id}" aria-label="撤销还款">${icon("trash", 14)}</button></td>
              </tr>
            `).join("") || `<tr><td colspan="6">暂无还款记录</td></tr>`}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

async function openCustomerDetail(customerId) {
  openModal(`
    <div class="modal-body">
      <div class="page-loading" style="min-height:260px"><span class="loading-ring"></span><p>正在读取客户台账...</p></div>
    </div>
  `, { drawer: true });
  try {
    const response = await api(`/api/customers/${customerId}`);
    const customer = response.data;
    const combined = [
      ...customer.sales.map(item => ({
        type: "sale",
        date: item.date,
        title: item.payment_type === "credit" ? "赊账销售" : "现金销售",
        copy: item.products || "销售出货",
        amount: item.total,
        id: item.id
      })),
      ...customer.repayments.map(item => ({
        type: "repayment",
        date: item.date,
        title: `还款 · ${item.method || "现金"}`,
        copy: item.note || "客户还款",
        amount: item.amount,
        id: item.id
      }))
    ].sort((a, b) => `${b.date}-${b.id}`.localeCompare(`${a.date}-${a.id}`));
    document.getElementById("modalRoot").querySelector(".modal").innerHTML = `
      <div class="modal-header">
        <div style="display:flex;gap:11px;align-items:center">
          <span class="avatar ${avatarClass(customer.id)}" style="width:42px;height:42px">${escapeHtml(initialOf(customer.name))}</span>
          <div>
            <h2 class="modal-title">${escapeHtml(customer.name)}</h2>
            <p class="modal-subtitle">${escapeHtml(customer.region || "未分组")} · ${escapeHtml(customer.phone || "未登记电话")} · ${escapeHtml(customer.address || "未登记地址")}</p>
          </div>
        </div>
        <button class="icon-button" data-close-modal aria-label="关闭">${icon("x", 18)}</button>
      </div>
      <div class="modal-body">
        <div class="detail-summary">
          <div class="detail-stat"><span>累计消费</span><strong>${formatMoney(customer.totalSpent)}</strong></div>
          <div class="detail-stat"><span>剩余欠款</span><strong class="${customer.balance > 0 ? "danger" : ""}">${formatMoney(customer.balance)}</strong></div>
          <div class="detail-stat"><span>赊账总额</span><strong>${formatMoney(customer.creditTotal)}</strong></div>
          <div class="detail-stat"><span>累计已还</span><strong>${formatMoney(customer.paidTotal)}</strong></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:14px">
          <button class="button" style="flex:1" data-edit-region="${customer.id}">${icon("pin", 14)}调整地区</button>
          <button class="button" style="flex:1" data-sale-customer="${customer.id}">${icon("arrowUp", 14)}记一笔销售</button>
          ${customer.balance > 0 ? `<button class="button primary" style="flex:1" data-repayment-customer="${customer.id}">${icon("banknote", 14)}登记还款</button>` : ""}
        </div>
        <div class="detail-section-title"><span>往来记录</span><span class="text-muted">${combined.length} 笔</span></div>
        <div class="timeline">
          ${combined.length ? combined.map(item => `
            <div class="timeline-item ${item.type}">
              <span class="timeline-date">${formatDate(item.date)}</span>
              <span class="timeline-dot"></span>
              <span class="timeline-main"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.copy)}</span></span>
              <span class="timeline-amount">${item.type === "repayment" ? "−" : ""}${formatMoney(item.amount)}</span>
            </div>
          `).join("") : `<div class="empty-state"><p>该客户暂无往来记录</p></div>`}
        </div>
      </div>
    `;
  } catch (error) {
    closeModal();
    toast(error.message, "error");
  }
}

function openRepaymentModal(customerId = null) {
  const customers = state.snapshot.customers;
  const selected = customerId ? customers.find(item => item.id === Number(customerId)) : null;
  openModal(`
    <div class="modal-header">
      <div><h2 class="modal-title">登记还款</h2><p class="modal-subtitle">保存后自动抵扣客户当前欠款</p></div>
      <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
    </div>
    <form id="repaymentForm">
      <div class="modal-body">
        <div class="form-grid">
          <label class="field full">
            <span class="field-label">客户 <span class="required">*</span></span>
            <select class="select" name="customerId" required>
              <option value="">请选择客户</option>
              ${customers.filter(item => item.balance > 0 || selected?.id === item.id).map(item => `
                <option value="${item.id}" ${selected?.id === item.id ? "selected" : ""}>${escapeHtml(item.name)} · 欠款 ${formatMoney(item.balance)}</option>
              `).join("")}
            </select>
          </label>
          <label class="field">
            <span class="field-label">还款日期 <span class="required">*</span></span>
            <input class="input" type="date" name="date" value="${today()}" required />
          </label>
          <label class="field">
            <span class="field-label">还款金额 <span class="required">*</span></span>
            <div class="input-affix"><input class="input" type="number" min="0.01" step="0.01" name="amount" placeholder="0.00" required /><span class="input-unit">元</span></div>
          </label>
          <label class="field">
            <span class="field-label">还款方式</span>
            <select class="select" name="method"><option>现金</option><option>微信</option><option>支付宝</option><option>银行转账</option><option>其他</option></select>
          </label>
          <label class="field">
            <span class="field-label">备注</span>
            <input class="input" name="note" placeholder="例如：本次先还 500 元" />
          </label>
        </div>
      </div>
      <div class="modal-footer">
        <button class="button" type="button" data-close-modal>取消</button>
        <button class="button primary" type="submit">${icon("check", 14)}确认还款</button>
      </div>
    </form>
  `);
  document.getElementById("repaymentForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "保存中...";
    try {
      await api("/api/repayments", {
        method: "POST",
        body: JSON.stringify({
          customerId: form.get("customerId"),
          date: form.get("date"),
          amount: form.get("amount"),
          method: form.get("method"),
          note: form.get("note")
        })
      });
      closeModal();
      toast("还款已登记，欠款余额已更新");
      await loadSnapshot({ quiet: true });
    } catch (error) {
      submit.disabled = false;
      submit.innerHTML = `${icon("check", 14)}确认还款`;
      toast(error.message, "error");
    }
  });
}

function renderCustomersPage() {
  const customers = state.snapshot.customers;
  return `
    ${renderPageHeader(
      "台账管理",
      PAGE_META.customers.title,
      PAGE_META.customers.subtitle,
      `<button class="button" data-action="merge-customer">${icon("move", 15)}合并重复客户</button>
       <button class="button primary" data-page="sale">${icon("plus", 15)}新增销售</button>`
    )}
    <div class="stat-strip">
      <div class="mini-stat"><span>全部客户</span><strong>${customers.length}</strong></div>
      <div class="mini-stat"><span>有欠款客户</span><strong class="text-danger">${customers.filter(item => item.balance > 0).length}</strong></div>
      <div class="mini-stat"><span>累计客户消费</span><strong>${formatMoney(customers.reduce((sum, item) => sum + item.totalSpent, 0))}</strong></div>
    </div>
    <div class="toolbar">
      <label class="toolbar-search">
        <span class="toolbar-search-icon">${icon("search", 15)}</span>
        <input class="input" id="customerSearch" type="search" placeholder="搜索客户姓名、电话或地址" />
      </label>
      <span class="tag">${icon("sparkles", 11)}同名、同电话自动规整</span>
    </div>
    <div class="customer-grid" id="customerGrid">
      ${customers.map(customer => `
        <article class="customer-card" data-customer-detail="${customer.id}" data-search="${escapeHtml(`${customer.name} ${customer.phone} ${customer.address} ${customer.region}`.toLowerCase())}">
          <div class="customer-card-head">
            <span class="avatar ${avatarClass(customer.id)}">${escapeHtml(initialOf(customer.name))}</span>
            <span class="row-main">
              <span class="customer-name">${escapeHtml(customer.name)}</span>
              <span class="customer-meta">${escapeHtml(customer.region || "未分组")} · ${escapeHtml(customer.phone || "未登记电话")} · ${escapeHtml(customer.address || "未登记地址")}</span>
            </span>
            <span class="icon-button" style="pointer-events:none">${icon("chevronRight", 15)}</span>
            <button class="icon-button danger" type="button" data-delete-customer="${customer.id}" title="删除客户信息">${icon("trash", 14)}</button>
          </div>
          <div class="customer-balance">
            <span>剩余欠款</span>
            <strong class="${customer.balance === 0 ? "zero" : ""}">${formatMoney(customer.balance)}</strong>
          </div>
          <div class="customer-card-foot">
            <span>累计消费 ${formatMoney(customer.totalSpent)}</span>
            <span>${customer.saleCount} 笔销售</span>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

function renderRegionsPage() {
  const regions = state.snapshot.regions || [];
  const totalCustomers = state.snapshot.customers.length;
  const totalDebt = state.snapshot.stats.totalDebt;
  return `
    ${renderPageHeader(
      "台账管理",
      PAGE_META.regions.title,
      PAGE_META.regions.subtitle,
      `<button class="button" data-page="customers">${icon("users", 15)}查看客户台账</button>
       <button class="button primary" data-page="sale">${icon("plus", 15)}新增销售</button>`
    )}
    <div class="stat-strip">
      <div class="mini-stat"><span>地区分组</span><strong>${regions.length}</strong></div>
      <div class="mini-stat"><span>已归档客户</span><strong>${totalCustomers}</strong></div>
      <div class="mini-stat"><span>全部地区欠款</span><strong class="text-danger">${formatMoney(totalDebt)}</strong></div>
    </div>
    <div class="toolbar">
      <label class="toolbar-search">
        <span class="toolbar-search-icon">${icon("search", 15)}</span>
        <input class="input" id="regionSearch" type="search" placeholder="搜索地区、客户姓名或电话" />
      </label>
      <span class="tag">${icon("pin", 11)}客户地区自动从地址识别</span>
    </div>
    <div class="brand-grid" id="regionGrid">
      ${regions.length ? regions.map(group => `
        <article class="brand-card" data-region-card data-search="${escapeHtml(`${group.region} ${group.customers.map(customer => `${customer.name} ${customer.phone}`).join(" ")}`.toLowerCase())}">
          <div class="brand-card-head">
            <span class="brand-symbol">${icon("pin", 18)}</span>
            <span class="row-main">
              <span class="brand-name-lg">${escapeHtml(group.region)}</span>
              <span class="brand-alias">${group.customerCount} 位客户 · 欠款 ${formatMoney(group.balance)}</span>
            </span>
            <span class="tag ${group.balance > 0 ? "amber" : ""}">${group.balance > 0 ? "有待结清" : "已结清"}</span>
          </div>
          <div class="brand-card-body">
            <div class="brand-stat"><span>累计销售</span><strong>${formatMoney(group.totalSpent)}</strong></div>
            <div class="brand-stat"><span>累计赊账</span><strong>${formatMoney(group.creditTotal)}</strong></div>
            <div class="brand-stat"><span>已还金额</span><strong class="text-green">${formatMoney(group.paidTotal)}</strong></div>
            <div class="brand-stat"><span>剩余欠款</span><strong class="${group.balance > 0 ? "amber" : ""}">${formatMoney(group.balance)}</strong></div>
          </div>
          <div class="region-customer-list">
            ${group.customers.map(customer => `
              <div class="region-customer-row">
                <button type="button" class="region-customer-main" data-customer-detail="${customer.id}">
                  <span class="avatar ${avatarClass(customer.id)}">${escapeHtml(initialOf(customer.name))}</span>
                  <span class="row-main">
                    <span class="row-title">${escapeHtml(customer.name)}</span>
                    <span class="row-meta">${escapeHtml(customer.phone || "未登记电话")} · ${customer.saleCount} 笔销售</span>
                  </span>
                  <span class="row-value ${customer.balance === 0 ? "text-green" : ""}">${formatMoney(customer.balance)}</span>
                </button>
                <button type="button" class="icon-button" data-edit-region="${customer.id}" title="调整客户地区">${icon("edit", 13)}</button>
              </div>
            `).join("")}
          </div>
        </article>
      `).join("") : `
        <div class="card" style="grid-column:1/-1">
          <div class="empty-state">
            <div class="empty-icon">${icon("pin", 22)}</div>
            <strong>还没有地区分组</strong>
            <p>新增销售时填写客户地址，系统会自动按村庄、乡镇或社区分组。</p>
            <button class="button primary" data-page="sale">${icon("plus", 14)}新增销售</button>
          </div>
        </div>
      `}
    </div>
    <section class="helper-item mt-16">
      ${icon("sparkles", 14)}
      <span>系统优先使用现成地址中的“村、社区、街道、镇、乡”等关键词自动识别地区；如果地址不够明确，可在客户右侧点击编辑按钮手动调整。</span>
    </section>
  `;
}

function openRegionEditor(customerId) {
  const customer = state.snapshot.customers.find(item => item.id === Number(customerId));
  if (!customer) {
    toast("客户不存在", "error");
    return;
  }
  const regions = [...new Set((state.snapshot.regions || []).map(item => item.region))];
  openModal(`
    <div class="modal-header">
      <div><h2 class="modal-title">调整客户地区</h2><p class="modal-subtitle">${escapeHtml(customer.name)} · ${escapeHtml(customer.address || "未登记地址")}</p></div>
      <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
    </div>
    <form id="regionEditForm">
      <div class="modal-body">
        <label class="field">
          <span class="field-label">地区名称 <span class="required">*</span></span>
          <input class="input" name="region" list="regionList" value="${escapeHtml(customer.region || "")}" placeholder="例如：王庄村、刘楼村、城关镇" required />
          <datalist id="regionList">${regions.map(region => `<option value="${escapeHtml(region)}"></option>`).join("")}</datalist>
        </label>
        <div class="helper-item mt-8">${icon("pin", 14)}<span>手动调整后，客户会立即移动到对应地区分组。留空时系统会根据地址重新识别。</span></div>
      </div>
      <div class="modal-footer">
        <button class="button" type="button" data-close-modal>取消</button>
        <button class="button primary" type="submit">${icon("check", 14)}保存地区</button>
      </div>
    </form>
  `);
  document.getElementById("regionEditForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      await api(`/api/customers/${customer.id}`, {
        method: "PUT",
        body: JSON.stringify({ region: form.get("region") })
      });
      closeModal();
      await loadSnapshot({ quiet: true });
      toast("客户地区已更新");
    } catch (error) {
      submit.disabled = false;
      toast(error.message, "error");
    }
  });
}

function openMergeModal(type) {
  const items = type === "customer" ? state.snapshot.customers : state.snapshot.brands;
  const title = type === "customer" ? "合并重复客户" : "合并重复品牌";
  const description = type === "customer"
    ? "选择要保留的主客户，另一个客户的销售和还款记录会全部转入主客户。"
    : "选择要保留的主品牌，另一个品牌的货品、进货与销售记录会全部转入主品牌。";
  openModal(`
    <div class="modal-header">
      <div><h2 class="modal-title">${title}</h2><p class="modal-subtitle">${description}</p></div>
      <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
    </div>
    <form id="mergeForm">
      <div class="modal-body">
        <div class="form-grid">
          <label class="field">
            <span class="field-label">保留的主${type === "customer" ? "客户" : "品牌"} <span class="required">*</span></span>
            <select class="select" name="primaryId" required>
              <option value="">请选择</option>
              ${items.map(item => `<option value="${item.id}">${escapeHtml(item.name)}${item.phone ? ` · ${escapeHtml(item.phone)}` : ""}</option>`).join("")}
            </select>
          </label>
          <label class="field">
            <span class="field-label">合并到主档案的重复项 <span class="required">*</span></span>
            <select class="select" name="secondaryId" required>
              <option value="">请选择</option>
              ${items.map(item => `<option value="${item.id}">${escapeHtml(item.name)}${item.phone ? ` · ${escapeHtml(item.phone)}` : ""}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="helper-item mt-16">${icon("alert", 14)}<span>合并后不可在当前页面直接撤销，建议先在本机设置中下载完整数据备份。</span></div>
      </div>
      <div class="modal-footer">
        <button class="button" type="button" data-close-modal>取消</button>
        <button class="button primary" type="submit">${icon("move", 14)}确认合并</button>
      </div>
    </form>
  `);
  document.getElementById("mergeForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const primaryId = form.get("primaryId");
    const secondaryId = form.get("secondaryId");
    if (primaryId === secondaryId) {
      toast("主档案与重复项不能相同", "error");
      return;
    }
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      await api(`/api/${type === "customer" ? "customers" : "brands"}/merge`, {
        method: "POST",
        body: JSON.stringify({ primaryId, secondaryId })
      });
      closeModal();
      toast(`${type === "customer" ? "客户" : "品牌"}已合并归档`);
      await loadSnapshot({ quiet: true });
    } catch (error) {
      submit.disabled = false;
      toast(error.message, "error");
    }
  });
}

function renderBrandsPage() {
  const brands = state.snapshot.brands;
  const products = state.snapshot.products;
  const lowStock = products.filter(item => item.stock <= item.safetyStock);
  return `
    ${renderPageHeader(
      "台账管理",
      PAGE_META.brands.title,
      PAGE_META.brands.subtitle,
      `<button class="button" data-action="merge-brand">${icon("move", 15)}合并重复品牌</button>
       <button class="button primary" data-page="purchase">${icon("plus", 15)}新增进货</button>`
    )}
    <div class="stat-strip">
      <div class="mini-stat"><span>品牌数量</span><strong>${brands.length}</strong></div>
      <div class="mini-stat"><span>货品数量</span><strong>${products.length}</strong></div>
      <div class="mini-stat"><span>库存预警</span><strong class="text-amber">${lowStock.length}</strong></div>
    </div>
    <div class="toolbar">
      <label class="toolbar-search">
        <span class="toolbar-search-icon">${icon("search", 15)}</span>
        <input class="input" id="brandSearch" type="search" placeholder="搜索品牌、货品或规格" />
      </label>
      <span class="tag">${icon("tag", 11)}同品牌多种写法已自动合并</span>
    </div>
    <div class="brand-grid" id="brandGrid">
      ${brands.map(brand => {
        const brandProducts = products.filter(item => item.brandId === brand.id);
        const warning = brandProducts.filter(item => item.stock <= item.safetyStock).length;
        return `
          <article class="brand-card" data-search="${escapeHtml(`${brand.name} ${brand.aliases.join(" ")} ${brandProducts.map(item => item.productName).join(" ")}`.toLowerCase())}">
            <div class="brand-card-head">
              <span class="brand-symbol">${escapeHtml(initialOf(brand.name))}</span>
              <span class="row-main">
                <span class="brand-name-lg">${escapeHtml(brand.name)}</span>
                <span class="brand-alias" title="${escapeHtml(brand.aliases.join("、"))}">${brand.aliases.length > 1 ? `已归并：${escapeHtml(brand.aliases.join("、"))}` : "品牌档案"}</span>
              </span>
              ${warning ? `<span class="icon-button text-amber">${icon("alert", 15)}</span>` : ""}
            </div>
            <div class="brand-card-body">
              <div class="brand-stat"><span>累计进货额</span><strong>${formatMoney(brand.purchaseAmount)}</strong></div>
              <div class="brand-stat"><span>累计销售额</span><strong>${formatMoney(brand.saleAmount)}</strong></div>
              <div class="brand-stat"><span>当前库存</span><strong>${brand.stock}</strong></div>
              <div class="brand-stat"><span>毛利参考</span><strong class="${brand.grossProfit >= 0 ? "amber" : "text-danger"}">${formatMoney(brand.grossProfit)}</strong></div>
            </div>
            <div class="brand-card-actions">
              ${warning ? `<span class="inventory-warning">${icon("alert", 12)}${warning} 个货品低库存</span>` : `<span class="tag muted">库存正常</span>`}
            <span style="display:flex;align-items:center;gap:5px">
              <span class="text-muted" style="font-size:9px">${brandProducts.length} 个货品</span>
              <button class="icon-button danger" type="button" data-delete-brand="${brand.id}" title="删除品牌信息">${icon("trash", 13)}</button>
            </span>
            </div>
          </article>
        `;
      }).join("")}
    </div>
    <section class="card">
      <div class="card-header">
        <div><h2 class="card-title">货品实时库存明细</h2><p class="card-subtitle">进货数量 − 出货数量 = 当前剩余库存</p></div>
        <button class="button ghost small" data-page="records">查看进货 / 出货</button>
      </div>
      <div class="table-wrap">
        <table class="data-table" id="inventoryTable">
          <thead><tr><th>品牌</th><th>货品</th><th>规格</th><th>累计进货</th><th>累计出货</th><th>实时库存</th><th>安全库存</th><th>状态</th></tr></thead>
          <tbody>
            ${products.map(item => {
              const low = item.stock <= item.safetyStock;
              return `
                <tr data-inventory-row data-search="${escapeHtml(`${item.brandName} ${item.productName} ${item.spec}`.toLowerCase())}">
                  <td class="strong">${escapeHtml(item.brandName)}</td>
                  <td>${escapeHtml(item.productName)}</td>
                  <td>${escapeHtml(item.spec || "—")}</td>
                  <td>${item.purchased} ${escapeHtml(item.unit)}</td>
                  <td>${item.sold} ${escapeHtml(item.unit)}</td>
                  <td class="money ${low ? "text-amber" : "text-green"}">${item.stock} ${escapeHtml(item.unit)}</td>
                  <td>${item.safetyStock} ${escapeHtml(item.unit)}</td>
                  <td><span class="status-pill ${low ? "low" : "ok"}">${low ? "库存偏低" : "库存正常"}</span></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderRecordsPage() {
  const records = state.filterResults || state.records;
  return `
    ${renderPageHeader(
      "台账管理",
      PAGE_META.records.title,
      PAGE_META.records.subtitle,
      `<button class="button" data-action="export-quick">${icon("download", 15)}导出当前查询</button>
       <button class="button primary" data-action="focus-record-search">${icon("search", 15)}查询流水</button>`
    )}
    <form class="toolbar" id="recordFilterForm">
      <label class="toolbar-search">
        <span class="toolbar-search-icon">${icon("search", 15)}</span>
        <input class="input" name="keyword" type="search" value="${escapeHtml(state.filters.keyword)}" placeholder="客户、电话、货品或品牌" />
      </label>
      <input class="input" type="date" name="from" value="${state.filters.from}" title="起始日期" />
      <span class="text-muted">至</span>
      <input class="input" type="date" name="to" value="${state.filters.to}" title="结束日期" />
      <select class="select" name="type">
        <option value="">全部类型</option>
        <option value="purchase" ${state.filters.type === "purchase" ? "selected" : ""}>进货</option>
        <option value="sale" ${state.filters.type === "sale" ? "selected" : ""}>销售出货</option>
        <option value="repayment" ${state.filters.type === "repayment" ? "selected" : ""}>还款</option>
      </select>
      <label class="check-option" style="padding:0 4px">
        <input type="checkbox" name="debtOnly" ${state.filters.debtOnly ? "checked" : ""} />
        <span><strong style="font-size:10px">只看赊账</strong></span>
      </label>
      <button class="button primary" type="submit">查询</button>
      <button class="button" type="button" data-action="clear-record-filter">重置</button>
    </form>
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">经营流水明细</h2>
          <p class="card-subtitle">共找到 ${records.length} 条记录，点击行尾按钮可编辑或删除</p>
        </div>
        <span class="tag">${icon("database", 11)}IndexedDB 本机数据</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>日期</th><th>类型</th><th>客户 / 供货商</th><th>品牌</th><th>货品</th><th>数量</th><th>金额</th><th>备注</th><th>操作</th></tr>
          </thead>
          <tbody>
            ${records.length ? records.map(record => `
              <tr>
                <td class="no-wrap">${formatDate(record.date)}</td>
                <td><span class="type-pill ${record.recordType}">${escapeHtml(record.typeLabel)}</span></td>
                <td class="strong">${escapeHtml(record.party)}${record.phone ? `<small class="text-muted" style="display:block">${escapeHtml(record.phone)}</small>` : ""}</td>
                <td>${escapeHtml(record.brand || "—")}</td>
                <td>${escapeHtml(record.product || "—")}</td>
                <td>${escapeHtml(record.quantity || "—")}</td>
                <td class="money ${record.recordType === "repayment" ? "text-green" : ""}">${record.recordType === "repayment" ? "−" : ""}${formatMoney(record.amount)}</td>
                <td class="text-muted">${escapeHtml(record.note || "—")}</td>
                <td class="actions">
                  <button class="icon-button" data-record-detail="${record.recordType}:${record.id}" aria-label="查看">${icon("eye", 14)}</button>
                  <button class="icon-button" data-edit-record="${record.recordType}:${record.id}" aria-label="修改">${icon("edit", 14)}</button>
                  <button class="icon-button danger" data-delete-record="${record.recordType}:${record.id}" aria-label="删除">${icon("trash", 14)}</button>
                </td>
              </tr>
            `).join("") : `
              <tr><td colspan="9"><div class="empty-state"><div class="empty-icon">${icon("search", 21)}</div><strong>没有找到符合条件的流水</strong><p>调整日期范围或关键词后再查询。</p></div></td></tr>
            `}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderOcrPage() {
  const ocr = state.ocr;
  const imageCount = ocr.images.length;
  const jsonText = JSON.stringify(ocr.jsonResult || { typeA: [], typeB: [] }, null, 2);
  return `
    ${renderPageHeader(
      "台账管理",
      PAGE_META.ocr.title,
      PAGE_META.ocr.subtitle,
      `<button class="button" data-action="reset-ocr">${icon("rotate", 15)}重新上传</button>
       <button class="button primary" data-action="start-ocr" ${!imageCount || ocr.processing ? "disabled" : ""}>${icon("scan", 15)}${ocr.processing ? "识别中..." : `开始识别${imageCount ? ` ${imageCount} 张` : ""}`}</button>`
    )}
    <div class="ocr-layout">
      <section class="card">
        <div class="card-header">
          <div><h2 class="card-title with-icon">${icon("camera", 17)}单据照片</h2><p class="card-subtitle">一次可选择多张，系统会逐张识别并合并明细</p></div>
          <span class="tag">${icon("shield", 11)}${imageCount ? `已选 ${imageCount} 张` : "本机识别"}</span>
        </div>
        <div class="card-body">
          ${imageCount ? `
            <div class="ocr-photo-grid">
              ${ocr.images.map((image, index) => `
                <div class="ocr-photo-item">
                  <img src="${image.dataUrl}" alt="第 ${index + 1} 张单据" />
                  <span class="ocr-photo-index">${index + 1}</span>
                  <button class="ocr-photo-remove" type="button" data-remove-ocr-image="${index}" aria-label="移除第 ${index + 1} 张">${icon("x", 12)}</button>
                </div>
              `).join("")}
              <label class="ocr-add-tile">
                <input type="file" accept="image/*" id="ocrFileInput" multiple />
                <span>${icon("plus", 20)}</span>
                <strong>继续添加</strong>
                <small>最多 9 张</small>
              </label>
            </div>
          ` : `
            <label class="ocr-dropzone" data-ocr-drop>
              <input type="file" accept="image/*" id="ocrFileInput" multiple />
              <div>
                <span class="ocr-drop-icon">${icon("scan", 26)}</span>
                <h3>选择多张单据或拖入这里</h3>
                <p>支持一次选择多张进货单、销售单、手写账单和付款票据。照片仅在本机识别，不会上传第三方。</p>
                <span class="button amber">${icon("camera", 15)}选择照片或拍照</span>
              </div>
            </label>
          `}
          ${imageCount || ocr.text ? `
            <div class="form-grid three mt-16">
              <label class="field">
                <span class="field-label">识别单据类型</span>
                <select class="select" id="ocrDocumentType">
                  <option value="purchase" ${state.ocr.documentType !== "sale" && state.ocr.documentType !== "debt" ? "selected" : ""}>进货单</option>
                  <option value="sale" ${state.ocr.documentType === "sale" ? "selected" : ""}>销售出货单</option>
                  <option value="debt" ${state.ocr.documentType === "debt" ? "selected" : ""}>手写欠款账本</option>
                </select>
              </label>
              <label class="field">
                <span class="field-label">单据日期</span>
                <input class="input" type="date" id="ocrDate" value="${state.ocr.date || today()}" />
              </label>
              <label class="field">
                <span class="field-label">客户 / 供货商</span>
                <input class="input" id="ocrParty" value="${escapeHtml(state.ocr.party || "")}" placeholder="识别后自动填写" />
              </label>
            </div>
          ` : ""}
          <label class="check-option mt-16" style="border:1px solid var(--line);background:var(--sage-50)">
            <input type="checkbox" id="ocrHighAccuracy" ${ocr.highAccuracy ? "checked" : ""} />
            <span>
              <strong>高精度识别模式</strong>
              <small>提高图片分辨率并加载更完整的中文模型。识别更准确，但首次使用和每张处理时间会更长。</small>
            </span>
          </label>
          <div class="helper-item mt-16">
            ${icon("shield", 14)}
            <span>照片在本机识别且不会上传。首次使用约需 10–30 秒加载中文模型，之后同一浏览器会缓存，连续识别多张明显更快。</span>
            <button class="button small" type="button" data-action="manual-ocr">${icon("fileText", 13)}粘贴文字识别</button>
          </div>
        </div>
      </section>

      <aside>
        <section class="card">
          <div class="card-header">
            <div><h2 class="card-title">识别结果</h2><p class="card-subtitle">可在保存前逐项修改</p></div>
            <span class="recognition-badge">${icon("sparkles", 11)}${ocr.jsonResult ? "JSON 已生成" : "等待单据"}</span>
          </div>
          <div class="card-body">
            ${ocr.processing ? `
              <div class="empty-state"><div class="empty-icon"><span class="loading-ring"></span></div><strong>正在识别单据</strong><p id="ocrProgressText">正在加载本地中文识别组件...</p></div>
            ` : ocr.text ? `
              ${ocr.warning ? `<div class="helper-item" style="margin-bottom:10px">${icon("alert", 13)}<span>${escapeHtml(ocr.warning)}</span></div>` : ""}
              <label class="field">
                <span class="field-label">纯净 JSON <span class="field-extra">typeA 欠款 / typeB 销货进货</span></span>
                <textarea class="recognition-text ocr-json-output" id="ocrJsonOutput" readonly>${escapeHtml(jsonText)}</textarea>
              </label>
              <button class="button small mt-8" data-action="copy-ocr-json">${icon("fileText", 13)}复制 JSON</button>
              <details class="ocr-raw-editor">
                <summary>查看或修改 OCR 原始文字</summary>
                <textarea class="recognition-text mt-8" id="ocrRawText">${escapeHtml(ocr.text)}</textarea>
                <button class="button small mt-8" data-action="reparse-ocr">${icon("rotate", 13)}重新解析文字</button>
              </details>
              ${ocr.rows.length ? `
                <div class="form-section-heading mt-16">
                  <div class="section-heading-copy"><span class="section-number">B</span>销货/进货明细校正</div>
                  <button class="button small" data-action="add-ocr-row">${icon("plus", 13)}添加一行</button>
                </div>
                <div class="recognized-lines" id="recognizedLines">
                  ${ocr.rows.map((row, index) => `
                    <div class="recognized-line" data-ocr-row="${index}">
                      <input class="input" data-field="productName" value="${escapeHtml(row.productName)}" placeholder="产品名称" />
                      <input class="input" data-field="brandName" value="${escapeHtml(row.brandName)}" placeholder="品牌" />
                      <input class="input" data-field="quantity" type="number" min="0" step="0.01" value="${row.quantity}" placeholder="数量" />
                      <input class="input" data-field="price" type="number" min="0" step="0.01" value="${row.unitPrice}" placeholder="单价" />
                      <input class="input" data-field="amount" type="number" min="0" step="0.01" value="${row.amount}" placeholder="总价" />
                    </div>
                  `).join("")}
                </div>
                <div class="form-actions" style="justify-content:stretch">
                  <button class="button" style="flex:1" data-action="save-ocr-purchase">${icon("arrowDown", 14)}保存为进货</button>
                  <button class="button primary" style="flex:1" data-action="save-ocr-sale">${icon("arrowUp", 14)}保存为销售</button>
                </div>
              ` : ""}
            ` : `
              <div class="empty-state">
                <div class="empty-icon">${icon("scan", 22)}</div>
                <strong>等待识别</strong>
                <p>上传单据照片后，本机中文 OCR 会自动提取日期、往来单位、货品和金额。</p>
              </div>
            `}
          </div>
        </section>
        <section class="card helper-panel mt-16">
          <h2 class="helper-title">${icon("sparkles", 16)}识别后自动整理</h2>
          <div class="helper-list">
            <div class="helper-item">${icon("tag", 14)}<span>品牌名称自动归并，避免同名多写法。</span></div>
            <div class="helper-item">${icon("users", 14)}<span>客户按手机号、姓名自动匹配已有台账。</span></div>
            <div class="helper-item">${icon("box", 14)}<span>保存后同步更新库存、欠款和经营流水。</span></div>
          </div>
        </section>
      </aside>
    </div>
  `;
}

function parseOcrText(text) {
  const normalized = String(text || "")
    .replace(/\r/g, "")
    .replace(/([\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g, "$1")
    .replace(/(\d)[ \t]*([年月日])/g, "$1$2")
    .replace(/([年月日])[ \t]*(\d)/g, "$1$2")
    .replace(/[ \t]+:/g, ":");
  const lines = normalized.split("\n").map(line => line.trim()).filter(Boolean);
  const knownBrandNames = [...new Set(state.snapshot.brands.flatMap(brand => [brand.name, ...brand.aliases]))];
  const dateMatch = normalized.match(/(20\d{2})[年\/\-.](\d{1,2})[月\/\-.](\d{1,2})/);
  const phoneMatch = normalized.match(/1[3-9]\d{9}/);
  const partyMatch = normalized.match(/(?:客户|姓名|收货人|供货商|供应商)[：:．.\s]*([^\s，,。．]{2,12})/);
  let rows = [];
  const ignored = /(合计|总计|小计|金额大写|合计金额)/;
  const partyLine = /^(客户|供货商|供应商|姓名|收货人|联系电话|电话|日期|地址)[：:\s]/;
  const receiptHeader = /^(销货清单|销售单|进货单|送货单|出货单|单据编号)/;

  // 表格型单据按“货品、数量、单价、金额”列区分别解析，适配 OCR 逐列返回文字。
  const productHeader = lines.findIndex(line => /^(货品|商品|品名|名称)$/.test(line.replace(/\s/g, "")));
  const quantityHeader = lines.findIndex(line => /^(数量|件数)$/.test(line.replace(/\s/g, "")));
  const priceHeader = lines.findIndex(line => /^(单价|售价)$/.test(line.replace(/\s/g, "")));
  const amountHeader = lines.findIndex(line => /^(金额|小计)$/.test(line.replace(/\s/g, "")));
  if ([productHeader, quantityHeader, priceHeader, amountHeader].every(index => index >= 0)) {
    const productLines = lines.slice(productHeader + 1, quantityHeader).filter(line => !ignored.test(line) && !partyLine.test(line) && !receiptHeader.test(line));
    const quantityPart = lines.slice(quantityHeader + 1, priceHeader);
    const pricePart = lines.slice(priceHeader + 1, amountHeader);
    const amountPart = lines.slice(amountHeader + 1).filter(line => !ignored.test(line) && !/(合计|总计)/.test(line));
    const parsePartNumbers = part => part.map(line => {
      const match = line.match(/(\d+(?:\.\d+)?)/);
      return match ? Number(match[1]) : null;
    }).filter(value => value !== null);
    const quantities = quantityPart.map(line => {
      const match = line.match(/(\d+(?:\.\d+)?)\s*(袋|瓶|箱|件|包|桶|盒|只|挂|撼|扯|kg|公斤)/i);
      return match ? { value: Number(match[1]), unit: match[2] } : null;
    }).filter(Boolean);
    const prices = parsePartNumbers(pricePart);
    const amounts = parsePartNumbers(amountPart);
    const count = Math.max(productLines.length, prices.length, amounts.length);
    for (let index = 0; index < count; index += 1) {
      const sourceName = productLines[index] || "";
      if (!sourceName) continue;
      const brandName = knownBrandNames.find(name => sourceName.includes(name)) || "";
      const unitPrice = prices[index] || 0;
      const amount = amounts[index] || 0;
      const quantityInfo = quantities[index] || null;
      const quantityFromAmount = unitPrice > 0 && amount > 0
        ? Math.round((amount / unitPrice) * 100) / 100
        : null;
      const quantity = quantities.length >= count
        ? (quantityInfo?.value || quantityFromAmount || 1)
        : (quantityFromAmount || quantityInfo?.value || 1);
      const productName = sourceName.replace(brandName, "").trim() || sourceName;
      rows.push({
        productName,
        brandName,
        quantity,
        unit: quantityInfo?.unit || "件",
        unitPrice: unitPrice || (quantity ? Math.round((amount / quantity) * 100) / 100 : 0),
        amount,
        sourceLine: index + 1
      });
    }
  }

  const parsedTableRows = rows.length > 0;
  lines.forEach((line, index) => {
    if (ignored.test(line) || partyLine.test(line) || receiptHeader.test(line) || line.length < 3) return;
    if (parsedTableRows && ![productHeader, quantityHeader, priceHeader, amountHeader].includes(index)) return;
    const brandName = knownBrandNames.find(name => line.includes(name)) || "";
    const unitMatch = line.match(/(\d+(?:\.\d+)?)\s*(袋|瓶|箱|件|包|桶|盒|只|挂|撼|扯|kg|公斤)/i);
    const numbers = [...line.matchAll(/(?<![\d.])(\d+(?:\.\d{1,2})?)(?![\d.])/g)].map(match => Number(match[1]));
    if (!brandName && !/肥|药|种|剂|唑|醇|丹|磷|钾|菌|素|膜|醚|环|霉|虫|螨|草|净|灵|清|津|菊|除草|杀虫|杀菌/.test(line)) return;
    let quantity = unitMatch ? Number(unitMatch[1]) : numbers.find(value => value > 0 && value < 1000 && Number.isInteger(value)) || 1;
    const amounts = numbers.filter(value => value >= 5);
    let amount = amounts.length ? amounts[amounts.length - 1] : 0;
    let unitPrice = quantity > 0 && amount > 0 ? Math.round((amount / quantity) * 100) / 100 : 0;
    const yuanValues = [...line.matchAll(/(\d+(?:\.\d+)?)\s*元/g)].map(match => Number(match[1]));
    if (yuanValues.length >= 2) {
      unitPrice = yuanValues[0];
      amount = yuanValues[yuanValues.length - 1];
      if (quantity > 1 && amount <= unitPrice) {
        amount = Math.round(quantity * unitPrice * 100) / 100;
      }
    }
    const unitPriceMatch = line.match(/单价[：:\s]*(\d+(?:\.\d+)?)/);
    if (unitPriceMatch) {
      unitPrice = Number(unitPriceMatch[1]);
      amount = Math.round(quantity * unitPrice * 100) / 100;
    }
    let productName = line
      .replace(/20\d{2}[年\/\-.]\d{1,2}[月\/\-.]\d{1,2}日?/g, "")
      .replace(/1[3-9]\d{9}/g, "")
      .replace(/(?:单价|金额|数量|合计|小计)[：:\s]*\d+(?:\.\d+)?\s*(?:元|袋|瓶|箱|件|包|桶|盒|只|挂|撼|扯|kg|公斤)?/g, "")
      .replace(/\d+(?:\.\d+)?\s*(?:元|袋|瓶|箱|件|包|桶|盒|只|挂|撼|扯|kg|公斤)/gi, "")
      .replace(brandName, "")
      .replace(/[x×*]\s*\d+(?:\.\d+)?/gi, "")
      .replace(/[：:，,|]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!productName) productName = line.slice(0, 30);
    if (productName.length > 28) productName = productName.slice(0, 28);
    rows.push({
      productName,
      brandName,
      quantity,
      unit: unitMatch?.[2] || "件",
      unitPrice,
      amount,
      sourceLine: index + 1
    });
  });
  if (!rows.length && normalized.trim()) {
    rows.push({ productName: normalized.trim().slice(0, 30), brandName: "", quantity: 1, unit: "件", unitPrice: 0, amount: 0 });
  }
  return {
    rows: correctOcrRowsAgainstCatalog(rows),
    date: dateMatch ? `${dateMatch[1]}-${pad2(dateMatch[2])}-${pad2(dateMatch[3])}` : today(),
    phone: phoneMatch?.[0] || "",
    party: partyMatch?.[1] || "",
    documentType: /销售|客户|送货/.test(normalized) ? "sale" : "purchase",
    text: normalized
  };
}

function detectOcrDocumentType(text) {
  const value = String(text || "");
  if (/(销货清单|销售单|进货单|送货单|品\s*名.*数\s*量.*单\s*价|数\s*量.*单\s*价.*金\s*额)/.test(value)) {
    return "B";
  }
  if (/(欠款|欠账|欠条|应收|客户账本|农资账本)/.test(value)) {
    return "A";
  }
  const calculationLines = value.split("\n").filter(line =>
    /^[\u4e00-\u9fa5]{2,6}\s*[:：]?\s*\d+(?:\.\d+)?\s*[×xX*]\s*\d+(?:\.\d+)?\s*[=＝]\s*\d+(?:\.\d+)?/.test(line.trim())
  ).length;
  return calculationLines >= 2 ? "A" : "B";
}

function parseDebtLedgerText(text) {
  const normalized = String(text || "")
    .replace(/\r/g, "")
    .replace(/([\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g, "$1");
  const lines = normalized.split("\n").map(line => line.trim()).filter(Boolean);
  const grouped = new Map();
  let currentName = "";
  for (const line of lines) {
    if (/(合计|总计|总额)/.test(line)) continue;
    const fullMatch = line.match(/^([\u4e00-\u9fa5]{2,6})\s*[:：]?\s*(\d+(?:\.\d+)?)\s*[×xX*]\s*(\d+(?:\.\d+)?)\s*[=＝]\s*(\d+(?:\.\d+)?)/);
    const calcOnly = line.match(/^(\d+(?:\.\d+)?)\s*[×xX*]\s*(\d+(?:\.\d+)?)\s*[=＝]\s*(\d+(?:\.\d+)?)/);
    let name = "";
    let quantity = 0;
    let price = 0;
    let printedTotal = 0;
    if (fullMatch) {
      name = fullMatch[1];
      quantity = Number(fullMatch[2]);
      price = Number(fullMatch[3]);
      printedTotal = Number(fullMatch[4]);
      currentName = name;
    } else if (calcOnly && currentName) {
      name = currentName;
      quantity = Number(calcOnly[1]);
      price = Number(calcOnly[2]);
      printedTotal = Number(calcOnly[3]);
    } else {
      const nameOnly = line.replace(/[:：]/g, "").trim();
      if (/^[\u4e00-\u9fa5]{2,6}$/.test(nameOnly) && !/(姓名|客户|合计|总计)/.test(nameOnly)) {
        currentName = nameOnly;
      }
      continue;
    }
    const computed = quantity * price;
    const value = Math.abs(computed - printedTotal) <= 1 ? printedTotal : "【存疑】";
    if (!grouped.has(name)) grouped.set(name, { name, debt: 0, uncertain: false });
    const item = grouped.get(name);
    if (value === "【存疑】") {
      item.uncertain = true;
    } else {
      item.debt = Math.round((item.debt + value) * 100) / 100;
    }
  }
  return [...grouped.values()].map(item => ({
    name: item.name || "【存疑】",
    debt: item.uncertain ? "【存疑】" : item.debt
  }));
}

function mergeDebtRows(rows) {
  const merged = new Map();
  rows.forEach(row => {
    const key = normalizeNameForDebt(row.name);
    if (!merged.has(key)) merged.set(key, { name: row.name, debt: 0, uncertain: false });
    const item = merged.get(key);
    if (typeof row.debt === "number") {
      item.debt += row.debt;
    } else {
      item.uncertain = true;
    }
  });
  return [...merged.values()].map(item => ({
    name: item.name,
    debt: item.uncertain ? "【存疑】" : Math.round(item.debt * 100) / 100
  }));
}

function normalizeNameForDebt(value) {
  return String(value || "").replace(/\s/g, "").toLowerCase();
}

function buildTypeBJson(rows, fallbackCustomerName = "") {
  return rows.map(row => {
    const qty = Number(row.quantity);
    const price = Number(row.unitPrice);
    const total = Number(row.amount);
    const numericValid = qty > 0 && price > 0 && total > 0 && Math.abs(qty * price - total) <= 1;
    return {
      customerName: fallbackCustomerName || "【存疑】",
      product: row.productName || "【存疑】",
      qty: qty > 0 ? qty : "【存疑】",
      price: price > 0 ? price : "【存疑】",
      total: numericValid ? total : "【存疑】"
    };
  });
}

function parseOcrDocument(text) {
  const type = detectOcrDocumentType(text);
  if (type === "A") {
    const debtRows = parseDebtLedgerText(text);
    return {
      type,
      debtRows,
      productRows: [],
      json: { typeA: debtRows, typeB: [] },
      text
    };
  }
  const parsed = parseOcrText(text);
  const typeB = buildTypeBJson(parsed.rows, parsed.party);
  return {
    type,
    debtRows: [],
    productRows: parsed.rows,
    json: { typeA: [], typeB },
    date: parsed.date,
    party: parsed.party || parsed.phone || "",
    documentType: parsed.documentType,
    text: parsed.text
  };
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function normalizeCatalogText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\s\-—_·,，。.()（）[\]【】]/g, "");
}

function catalogDistance(left, right) {
  const a = [...left];
  const b = [...right];
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let last = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const old = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        last + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      last = old;
    }
  }
  return row[b.length];
}

function catalogSimilarity(left, right) {
  if (!left || !right) return 0;
  if (left === right) return 1;
  if (right.includes(left) || left.includes(right)) return 0.95;
  const minLength = Math.min(left.length, right.length);
  let best = 0;
  for (let start = 0; start <= right.length - minLength; start += 1) {
    for (const length of [minLength, Math.min(right.length, minLength + 1)]) {
      const part = right.slice(start, start + length);
      const score = 1 - catalogDistance(left, part) / Math.max(left.length, part.length);
      best = Math.max(best, score);
    }
  }
  return best;
}

function correctOcrRowsAgainstCatalog(rows) {
  const products = state.snapshot?.products || [];
  if (!products.length) return rows;
  return rows.map(row => {
    const sourceName = normalizeCatalogText(row.productName);
    if (!sourceName) return row;
    const sourceBrand = normalizeCatalogText(row.brandName);
    const candidates = products.map(product => {
      const targetName = normalizeCatalogText(product.productName);
      const targetBrand = normalizeCatalogText(product.brandName);
      let score = catalogSimilarity(sourceName, targetName);
      const brandMatch = sourceBrand && (
        sourceBrand === targetBrand ||
        sourceBrand.includes(targetBrand) ||
        targetBrand.includes(sourceBrand)
      );
      if (brandMatch) score += 0.08;
      return { product, score, brandMatch };
    }).sort((a, b) => b.score - a.score);
    const top = candidates[0];
    const second = candidates[1];
    if (!top || top.score < 0.58) return row;
    if (!top.brandMatch && second && top.score - second.score < 0.08) return row;
    return {
      ...row,
      productName: top.product.productName,
      brandName: row.brandName || top.product.brandName,
      spec: row.spec || top.product.spec,
      unit: row.unit === "件" ? top.product.unit : row.unit,
      autoCorrected: top.product.productName !== row.productName
    };
  });
}

function fillOcrPreviewFromParsed(parsed) {
  state.ocr.text = parsed.text;
  state.ocr.rows = parsed.productRows || parsed.rows || [];
  state.ocr.debtRows = parsed.debtRows || [];
  state.ocr.jsonResult = parsed.json || null;
  state.ocr.date = parsed.date || today();
  state.ocr.party = parsed.party || parsed.phone || "";
  state.ocr.documentType = parsed.type === "A" ? "debt" : (parsed.documentType || "purchase");
}

function collectOcrRows() {
  return [...document.querySelectorAll("[data-ocr-row]")].map(row => ({
    productName: row.querySelector('[data-field="productName"]').value.trim(),
    brandName: row.querySelector('[data-field="brandName"]').value.trim(),
    spec: "",
    quantity: Number(row.querySelector('[data-field="quantity"]').value || 0),
    unit: "件",
    unitPrice: Number(row.querySelector('[data-field="price"]')?.value || 0) ||
      (Number(row.querySelector('[data-field="quantity"]').value) > 0
        ? Math.round((Number(row.querySelector('[data-field="amount"]').value || 0) / Number(row.querySelector('[data-field="quantity"]').value) * 100) / 100)
        : 0),
    amount: Number(row.querySelector('[data-field="amount"]').value || 0)
  })).filter(row => row.productName);
}

function syncOcrJsonFromEditor() {
  if (!state.ocr.jsonResult) return [];
  const rows = collectOcrRows();
  state.ocr.rows = rows;
  state.ocr.jsonResult.typeB = buildTypeBJson(rows, state.ocr.party);
  const output = document.getElementById("ocrJsonOutput");
  if (output) output.value = JSON.stringify(state.ocr.jsonResult, null, 2);
  for (const row of rows) {
    if (row.unitPrice > 0) updateProductPriceCache(row.productName, row.unitPrice);
  }
  return rows;
}

async function saveOcrRecord(type) {
  const rows = collectOcrRows();
  if (!rows.length) {
    toast("请至少保留一条识别出的货品", "error");
    return;
  }
  const documentType = document.getElementById("ocrDocumentType")?.value || type;
  const effectiveType = type || documentType;
  const date = document.getElementById("ocrDate")?.value || today();
  const party = document.getElementById("ocrParty")?.value.trim() || "识单录入";
  try {
    const attachments = [];
    for (let index = 0; index < state.ocr.images.length; index += 1) {
      const image = state.ocr.images[index];
      const name = image.name || `识单-${index + 1}.jpg`;
      const upload = await api("/api/uploads", {
        method: "POST",
        body: JSON.stringify({ dataUrl: image.dataUrl, name })
      });
      attachments.push({ url: upload.url, name });
    }
    if (effectiveType === "purchase") {
      for (const row of rows) {
        await api("/api/purchases", {
          method: "POST",
          body: JSON.stringify({
            date,
            supplier: party,
            brandName: row.brandName,
            productName: row.productName,
            spec: row.spec,
            unit: row.unit,
            quantity: row.quantity,
            unitPrice: row.unitPrice,
            total: row.amount,
            note: "通过单据识别录入",
            attachments
          })
        });
      }
      toast(`已保存 ${rows.length} 条进货明细`);
    } else {
      await api("/api/sales", {
        method: "POST",
        body: JSON.stringify({
          date,
          customer: { name: party, phone: /^1[3-9]\d{9}$/.test(party) ? party : "", address: "" },
          paymentType: "cash",
          items: rows.map(row => ({
            brandName: row.brandName,
            productName: row.productName,
            spec: row.spec,
            unit: row.unit,
            quantity: row.quantity,
            unitPrice: row.unitPrice,
            amount: row.amount
          })),
          note: "通过单据识别录入",
          attachments
        })
      });
      toast("销售单已保存，可在记录查询中修改结算方式");
    }
    state.ocr = { images: [], text: "", rows: [], debtRows: [], jsonResult: null, warning: "", processing: false, date: "", party: "", documentType: "purchase", highAccuracy: false };
    await loadSnapshot({ quiet: true });
  } catch (error) {
    toast(error.message, "error");
  }
}

function renderExportPage() {
  const records = state.records;
  const purchases = records.filter(record => record.recordType === "purchase");
  const sales = records.filter(record => record.recordType === "sale");
  const totalSales = sales.reduce((sum, record) => sum + record.amount, 0);
  const totalDebt = state.snapshot.stats.totalDebt;
  return `
    ${renderPageHeader(
      "数据中心",
      PAGE_META.export.title,
      PAGE_META.export.subtitle,
      `<button class="button" data-action="import-backup">${icon("upload", 15)}导入备份恢复</button>
       <button class="button" data-action="backup-database">${icon("database", 15)}下载数据备份</button>
       <button class="button primary" data-action="download-docx">${icon("download", 15)}一键导出 Word</button>`
    )}
    <div class="export-layout">
      <section class="card export-options">
        <div class="card-header">
          <div><h2 class="card-title">导出内容</h2><p class="card-subtitle">按需要勾选台账章节</p></div>
          <span class="tag">DOCX</span>
        </div>
        <form id="exportForm">
          <div class="card-body" style="padding-bottom:12px">
            <div class="form-grid">
              <label class="field">
                <span class="field-label">起始日期</span>
                <input class="input" type="date" name="from" value="" />
              </label>
              <label class="field">
                <span class="field-label">结束日期</span>
                <input class="input" type="date" name="to" value="${today()}" />
              </label>
            </div>
          </div>
          <div class="option-list">
            ${renderExportOption("purchase", "全部进货明细台账", `当前共 ${purchases.length} 笔进货记录`, true)}
            ${renderExportOption("sale", "全部销售出货台账", `当前共 ${sales.length} 笔销售记录`, true)}
            ${renderExportOption("debt", "客户欠款汇总表", `当前欠款 ${formatMoney(totalDebt)}`, true)}
            ${renderExportOption("customer", "每个客户独立欠款清单", "包含赊账与还款明细", true)}
            ${renderExportOption("region", "地区客户分组汇总", `共 ${state.snapshot.regions?.length || 0} 个地区分组`, true)}
            ${renderExportOption("brand", "品牌进销存与库存汇总", `共 ${state.snapshot.brands.length} 个品牌`, true)}
            ${renderExportOption("attachment", "图片凭证附件清单", "包含单据日期、业务编号与文件路径", true)}
          </div>
        </form>
        <div class="card-body" style="padding-top:8px">
          <button class="button primary" data-action="download-docx" style="width:100%">${icon("fileText", 15)}生成并下载 Word 台账</button>
          <p class="card-subtitle" style="text-align:center;margin-top:8px">标准 Office Open XML 文档，可直接打印或存档</p>
        </div>
      </section>

      <section>
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">台账预览</h2><p class="card-subtitle">文档结构预览，实际导出自动分页排版</p></div>
            <span class="recognition-badge">${icon("checkCircle", 11)}格式已就绪</span>
          </div>
          <div class="document-preview-wrap">
            <div class="document-paper">
              <div class="paper-brand">BINGFENG AGRICULTURAL SUPPLY</div>
              <h2 class="paper-title">农资进销存完整台账</h2>
              <p class="paper-subtitle">炳丰农资经营部 · 自动生成于 ${new Date().toLocaleDateString("zh-CN")}</p>
              <div class="paper-summary-grid">
                <div class="paper-summary-item"><span>销售总额</span><strong>${formatMoney(totalSales)}</strong></div>
                <div class="paper-summary-item"><span>进货记录</span><strong>${purchases.length} 笔</strong></div>
                <div class="paper-summary-item"><span>未结欠款</span><strong>${formatMoney(totalDebt)}</strong></div>
              </div>
              <div class="paper-section">
                <h3>一、进货明细台账 <span>${purchases.length} 条记录</span></h3>
                <div class="paper-lines">
                  ${purchases.slice(0, 4).map(record => `<div class="paper-line"><span>${formatDate(record.date)} · ${escapeHtml(record.brand)}</span><span>${escapeHtml(record.product)} · ${formatMoney(record.amount)}</span></div>`).join("")}
                </div>
              </div>
              <div class="paper-section">
                <h3>二、销售出货台账 <span>${sales.length} 条记录</span></h3>
                <div class="paper-lines">
                  ${sales.slice(0, 4).map(record => `<div class="paper-line"><span>${formatDate(record.date)} · ${escapeHtml(record.party)}</span><span>${escapeHtml(record.product)} · ${formatMoney(record.amount)}</span></div>`).join("")}
                </div>
              </div>
              <div class="paper-section">
                <h3>三、客户欠款汇总 <span>${state.snapshot.customers.filter(item => item.balance > 0).length} 位待结清</span></h3>
                <div class="paper-lines">
                  ${state.snapshot.customers.filter(item => item.balance > 0).slice(0, 4).map(customer => `<div class="paper-line"><span>${escapeHtml(customer.name)} · ${escapeHtml(customer.phone || "无电话")}</span><span>剩余 ${formatMoney(customer.balance)}</span></div>`).join("")}
                </div>
              </div>
              <div class="paper-section">
                <h3>四、地区客户分组汇总 <span>${state.snapshot.regions?.length || 0} 个地区</span></h3>
                <div class="paper-lines">
                  ${(state.snapshot.regions || []).slice(0, 4).map(group => `<div class="paper-line"><span>${escapeHtml(group.region)} · ${group.customerCount} 位客户</span><span>欠款 ${formatMoney(group.balance)}</span></div>`).join("")}
                </div>
              </div>
              <div class="paper-section">
                <h3>五、品牌进销存汇总 <span>${state.snapshot.brands.length} 个品牌</span></h3>
                <div class="paper-lines">
                  ${state.snapshot.brands.slice(0, 4).map(brand => `<div class="paper-line"><span>${escapeHtml(brand.name)}</span><span>销售 ${formatMoney(brand.saleAmount)} · 库存 ${brand.stock}</span></div>`).join("")}
                </div>
              </div>
              <div class="paper-note">本台账由炳丰农资进销存系统在浏览器内生成，原始数据与图片保存在当前设备 IndexedDB。</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderExportOption(value, title, description, checked) {
  return `
    <label class="check-option">
      <input type="checkbox" name="sections" value="${value}" ${checked ? "checked" : ""} />
      <span><strong>${title}</strong><small>${description}</small></span>
    </label>
  `;
}

function renderSettingsPage() {
  return `
    ${renderPageHeader(
      "系统",
      "系统设置",
      "本机数据、备份与运行信息。所有账目均保存在当前电脑，不上传第三方服务器。",
      `<button class="button" data-action="import-backup">${icon("upload", 15)}导入备份恢复</button>
       <button class="button primary" data-action="backup-database">${icon("download", 15)}下载数据备份</button>`
    )}
    <div class="section-grid">
      <section class="card">
        <div class="card-header"><div><h2 class="card-title">本机存储</h2><p class="card-subtitle">浏览器 IndexedDB 本地数据库</p></div><span class="status-pill ok">运行正常</span></div>
        <div class="card-body">
          <div class="form-grid">
            <div class="detail-stat"><span>数据库</span><strong style="font-size:12px">浏览器 IndexedDB</strong></div>
            <div class="detail-stat"><span>图片凭证</span><strong style="font-size:12px">随账目本地保存</strong></div>
            <div class="detail-stat"><span>客户总数</span><strong>${state.snapshot.customers.length}</strong></div>
            <div class="detail-stat"><span>流水总数</span><strong>${state.records.length}</strong></div>
          </div>
          <div class="helper-list mt-16">
            <div class="helper-item">${icon("shield", 14)}<span><strong>数据安全：</strong>建议每周下载一次数据库备份，并将备份文件放到其他磁盘。</span></div>
            <div class="helper-item">${icon("database", 14)}<span><strong>图片留存：</strong>图片与单据保存在同一 IndexedDB 记录中，删除记录会同步移除关联图片。</span></div>
            <div class="helper-item">${icon("checkCircle", 14)}<span><strong>自动归类：</strong>品牌按别名规则合并，客户按手机号、姓名及相似度匹配。</span></div>
          </div>
        </div>
      </section>
      <section class="card">
        <div class="card-header"><div><h2 class="card-title">识别与导出</h2><p class="card-subtitle">本机 OCR 与 Word 台账设置</p></div></div>
        <div class="card-body">
          <div class="helper-list">
            <div class="helper-item">${icon("scan", 14)}<span><strong>中文 OCR：</strong>在浏览器本机识别图片，单据照片不会上传到业务服务器。</span></div>
            <div class="helper-item">${icon("fileText", 14)}<span><strong>Word 台账：</strong>标准 DOCX，包含明细表、客户欠款、品牌库存与凭证附件清单。</span></div>
            <div class="helper-item">${icon("tag", 14)}<span><strong>品牌规则：</strong>“鲁西化肥”“鲁西化工”等常见别名自动归为“鲁西”。</span></div>
          </div>
          <div class="tag-cloud">
            <span class="tag">模块化前端</span>
            <span class="tag">纯静态网页</span>
            <span class="tag">IndexedDB 持久化</span>
            <span class="tag amber">MIT 开源</span>
          </div>
        </div>
      </section>
    </div>
    <section class="card mt-16" style="border-color:#e6c9bd">
      <div class="card-header" style="border-color:#eed8cf">
        <div>
          <h2 class="card-title with-icon" style="color:var(--rust-600)">${icon("alert", 16)}测试数据清理</h2>
          <p class="card-subtitle">新部署或正式启用前，可一次清空全部演示数据</p>
        </div>
      </div>
      <div class="card-body" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">
        <div class="helper-item" style="flex:1;min-width:260px;background:var(--rust-100);color:var(--rust-600)">
          ${icon("alert", 14)}
          <span>此操作会删除全部客户、品牌、货品、进货、销售、还款和图片数据。需要连续完成两步确认，清空后演示数据不会自动恢复。</span>
        </div>
        <button class="button danger" data-action="clear-all-data">${icon("trash", 14)}清空全部测试数据</button>
      </div>
    </section>
  `;
}

function bindPurchasePage() {
  const form = document.getElementById("purchaseForm");
  if (!form) return;
  const images = [];
  bindUploader("purchaseUpload", images);

  const calculate = () => {
    const quantity = Number(form.quantity.value || 0);
    const unitPrice = Number(form.unitPrice.value || 0);
    form.total.value = quantity && unitPrice ? (quantity * unitPrice).toFixed(2) : "";
  };
  form.quantity.addEventListener("input", calculate);
  form.unitPrice.addEventListener("input", calculate);
  form.productName.addEventListener("change", () => {
    const product = state.snapshot.products.find(item =>
      item.productName === form.productName.value.trim()
    );
    const cached = getCachedPrice(form.productName.value);
    if (cached) form.unitPrice.value = cached.price;
    if (!product) return;
    if (!form.brandName.value) form.brandName.value = product.brandName;
    if (!form.spec.value) form.spec.value = product.spec;
    if (!form.unit.value) form.unit.value = product.unit;
  });
  form.addEventListener("reset", () => {
    images.length = 0;
    setTimeout(renderCurrentPage, 0);
  });
  form.unitPrice.addEventListener("change", () => {
    updateProductPriceCache(form.productName.value, form.unitPrice.value);
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "正在保存...";
    try {
      const attachments = await uploadImages(images);
      const data = Object.fromEntries(new FormData(form).entries());
      data.supplier = data.supplierPhone
        ? `${data.supplier}（电话：${data.supplierPhone}）`
        : data.supplier;
      data.attachments = attachments;
      await api("/api/purchases", { method: "POST", body: JSON.stringify(data) });
      toast("进货已保存，品牌已规整并计入库存");
      images.length = 0;
      await loadSnapshot({ quiet: true });
    } catch (error) {
      submit.disabled = false;
      submit.innerHTML = `${icon("check", 15)}保存进货记录`;
      toast(error.message, "error");
    }
  });
}

function calculateSaleSummary() {
  const form = document.getElementById("saleForm");
  if (!form) return;
  let total = 0;
  const rows = [...form.querySelectorAll("[data-sale-item]")];
  rows.forEach(row => {
    const quantity = Number(row.querySelector('[name="itemQuantity"]').value || 0);
    const price = Number(row.querySelector('[name="itemPrice"]').value || 0);
    const amount = quantity * price;
    row.querySelector("[data-item-total]").textContent = formatMoney(amount);
    total += amount;
  });
  const paymentType = form.querySelector('[name="paymentType"]:checked')?.value || "cash";
  const totalElement = document.getElementById("saleTotal");
  if (totalElement) totalElement.innerHTML = `<small>¥</small>${Number(total).toLocaleString("zh-CN", { maximumFractionDigits: 2 })}`;
  document.getElementById("saleItemCount").textContent = `${rows.length} 项`;
  document.getElementById("paymentSummary").textContent = paymentType === "credit" ? "赊账欠款" : "现金结账";
  document.getElementById("saleDebt").textContent = paymentType === "credit" ? formatMoney(total) : "¥0";
}

function updateCustomerMatch() {
  const form = document.getElementById("saleForm");
  if (!form) return;
  const name = form.customerName.value.trim();
  const phone = form.customerPhone.value.trim();
  const match = state.snapshot.customers.find(customer =>
    (phone && customer.phone === phone) || (!phone && customer.name === name)
  );
  const label = document.getElementById("matchedCustomer");
  if (match) {
    label.textContent = `${match.name}${match.balance ? ` · 欠款 ${formatMoney(match.balance)}` : ""}`;
    label.classList.add("text-green");
  } else {
    label.textContent = name ? "将建立新客户档案" : "新客户 / 自动匹配";
    label.classList.remove("text-green");
  }
}

function attachSaleItemEvents(row) {
  row.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", calculateSaleSummary);
  });
  row.querySelector('[name="itemProduct"]').addEventListener("change", event => {
    const product = state.snapshot.products.find(item => item.productName === event.target.value.trim());
    const cached = getCachedPrice(event.target.value);
    if (cached) row.querySelector('[name="itemPrice"]').value = cached.price;
    if (!product) return;
    const brand = row.querySelector('[name="itemBrand"]');
    const spec = row.querySelector('[name="itemSpec"]');
    if (!brand.value) brand.value = product.brandName;
    if (!spec.value) spec.value = product.spec;
  });
  row.querySelector('[name="itemPrice"]').addEventListener("change", () => {
    updateProductPriceCache(
      row.querySelector('[name="itemProduct"]').value,
      row.querySelector('[name="itemPrice"]').value
    );
  });
  row.querySelector("[data-remove-sale-item]").addEventListener("click", () => {
    const container = document.getElementById("saleItems");
    if (container.querySelectorAll("[data-sale-item]").length <= 1) {
      toast("销售单至少保留一条货品", "error");
      return;
    }
    row.remove();
    calculateSaleSummary();
  });
  calculateSaleSummary();
}

function bindSalePage() {
  const form = document.getElementById("saleForm");
  if (!form) return;
  const images = [];
  bindUploader("saleUpload", images);
  form.querySelectorAll("[data-sale-item]").forEach(attachSaleItemEvents);
  form.querySelector("[data-add-sale-item]").addEventListener("click", () => {
    document.getElementById("saleItems").insertAdjacentHTML("beforeend", renderSaleItemRow(0));
    attachSaleItemEvents(document.getElementById("saleItems").lastElementChild);
    calculateSaleSummary();
  });
  form.customerName.addEventListener("input", updateCustomerMatch);
  form.customerPhone.addEventListener("input", () => {
    const phone = form.customerPhone.value.trim();
    const match = state.snapshot.customers.find(customer => customer.phone === phone);
    if (match) {
      form.customerName.value = match.name;
      form.customerAddress.value = form.customerAddress.value || match.address;
      form.customerRegion.value = form.customerRegion.value || match.region;
    }
    updateCustomerMatch();
  });
  form.querySelectorAll('[name="paymentType"]').forEach(input => input.addEventListener("change", calculateSaleSummary));
  form.addEventListener("reset", () => {
    images.length = 0;
    setTimeout(renderCurrentPage, 0);
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const submit = form.querySelector('[type="submit"]');
    const itemRows = [...form.querySelectorAll("[data-sale-item]")];
    const items = itemRows.map(row => ({
      productName: row.querySelector('[name="itemProduct"]').value.trim(),
      brandName: row.querySelector('[name="itemBrand"]').value.trim(),
      spec: row.querySelector('[name="itemSpec"]').value.trim(),
      unit: "件",
      quantity: Number(row.querySelector('[name="itemQuantity"]').value || 0),
      unitPrice: Number(row.querySelector('[name="itemPrice"]').value || 0)
    })).filter(item => item.productName && item.quantity > 0);
    if (!items.length) {
      toast("请完整填写至少一条销售货品", "error");
      return;
    }
    submit.disabled = true;
    submit.textContent = "正在保存...";
    try {
      const attachments = await uploadImages(images);
      await api("/api/sales", {
        method: "POST",
        body: JSON.stringify({
          date: form.date.value,
          customer: {
            name: form.customerName.value,
            phone: form.customerPhone.value,
            address: form.customerAddress.value,
            region: form.customerRegion.value
          },
          paymentType: form.querySelector('[name="paymentType"]:checked').value,
          items,
          note: form.note.value,
          attachments
        })
      });
      toast("销售已保存，库存与客户台账已同步");
      images.length = 0;
      await loadSnapshot({ quiet: true });
    } catch (error) {
      submit.disabled = false;
      submit.innerHTML = `${icon("check", 15)}保存销售记录`;
      toast(error.message, "error");
    }
  });
  calculateSaleSummary();
  updateCustomerMatch();
}

function bindDebtsPage() {
  const input = document.getElementById("debtSearch");
  if (!input) return;
  const filterRows = () => {
    const keyword = input.value.trim().toLowerCase();
    document.querySelectorAll("[data-debt-row]").forEach(row => {
      row.hidden = keyword && !row.dataset.search.includes(keyword);
    });
  };
  input.addEventListener("input", debounce(filterRows, 120));
}

function bindCustomersPage() {
  const input = document.getElementById("customerSearch");
  if (!input) return;
  input.addEventListener("input", debounce(() => {
    const keyword = input.value.trim().toLowerCase();
    document.querySelectorAll("[data-search]").forEach(card => {
      card.hidden = keyword && !card.dataset.search.includes(keyword);
    });
  }, 120));
}

function bindRegionsPage() {
  const input = document.getElementById("regionSearch");
  if (!input) return;
  input.addEventListener("input", debounce(() => {
    const keyword = input.value.trim().toLowerCase();
    document.querySelectorAll("[data-region-card]").forEach(card => {
      card.hidden = keyword && !card.dataset.search.includes(keyword);
    });
  }, 120));
}

function bindBrandsPage() {
  const input = document.getElementById("brandSearch");
  if (!input) return;
  input.addEventListener("input", debounce(() => {
    const keyword = input.value.trim().toLowerCase();
    document.querySelectorAll("[data-search]").forEach(card => {
      card.hidden = keyword && !card.dataset.search.includes(keyword);
    });
  }, 120));
}

function bindRecordsPage() {
  const form = document.getElementById("recordFilterForm");
  if (!form) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(form);
    state.filters = {
      from: data.get("from") || "",
      to: data.get("to") || "",
      type: data.get("type") || "",
      keyword: data.get("keyword") || "",
      debtOnly: Boolean(data.get("debtOnly"))
    };
    const params = new URLSearchParams({
      from: state.filters.from,
      to: state.filters.to,
      type: state.filters.type,
      keyword: state.filters.keyword,
      debtOnly: state.filters.debtOnly ? "true" : ""
    });
    try {
      const response = await api(`/api/records?${params}`);
      state.filterResults = response.data;
      renderCurrentPage();
    } catch (error) {
      toast(error.message, "error");
    }
  });
}

async function recognizeOcr() {
  if (!state.ocr.images.length) {
    toast("请先上传单据照片", "error");
    return;
  }
  state.ocr.processing = true;
  renderCurrentPage();
  let currentImage = 1;
  const totalImages = state.ocr.images.length;
  const progressListener = event => {
    const text = document.getElementById("ocrProgressText");
    if (!text) return;
    const percent = Math.round((event.detail?.progress || 0) * 100);
    text.textContent = `第 ${currentImage}/${totalImages} 张 · ${event.detail?.status || "正在识别"}${percent ? ` · ${percent}%` : ""}`;
  };
  window.addEventListener("ocr-progress", progressListener);
  try {
    const statusText = document.getElementById("ocrProgressText");
    if (statusText) statusText.textContent = "正在准备本地中文识别引擎...";
    await window.StaticLedgerAPI.prepareOcr(state.ocr.highAccuracy);
    const textBlocks = [];
    const combinedRows = [];
    const combinedDebtRows = [];
    const warnings = [];
    let detectedDate = "";
    let detectedParty = "";
    let detectedType = "purchase";
    let failedCount = 0;
    let autoCorrectedCount = 0;
    for (let index = 0; index < totalImages; index += 1) {
      currentImage = index + 1;
      const image = state.ocr.images[index];
      const progressText = document.getElementById("ocrProgressText");
      if (progressText) progressText.textContent = `正在处理第 ${currentImage}/${totalImages} 张照片...`;
      try {
        const response = await api("/api/ocr", {
          method: "POST",
          body: JSON.stringify({
            dataUrl: image.dataUrl,
            highAccuracy: state.ocr.highAccuracy
          })
        });
        const parsed = parseOcrDocument(response.text);
        textBlocks.push(`【第 ${currentImage} 张】\n${response.text}`);
        if (parsed.type === "A") {
          combinedDebtRows.push(...parsed.debtRows);
          detectedType = "debt";
        } else {
          combinedRows.push(...parsed.productRows);
          autoCorrectedCount += parsed.productRows.filter(row => row.autoCorrected).length;
          if (!detectedDate && parsed.date) detectedDate = parsed.date;
          if (!detectedParty && parsed.party) detectedParty = parsed.party;
          if (parsed.documentType === "sale") detectedType = "sale";
        }
        if (response.warning) warnings.push(`第 ${currentImage} 张：${response.warning}`);
        if (response.confidence && response.confidence < 65) {
          warnings.push(`第 ${currentImage} 张识别置信度约 ${Math.round(response.confidence)}%，建议核对文字${state.ocr.highAccuracy ? "" : "，可尝试高精度模式"}`);
        }
      } catch (error) {
        failedCount += 1;
        warnings.push(`第 ${currentImage} 张识别失败：${error.message}`);
      }
    }
    const uniqueRows = [];
    const seen = new Set();
    combinedRows.forEach(row => {
      const key = `${row.productName}|${row.brandName}|${row.quantity}|${row.amount}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueRows.push(row);
      }
    });
    const mergedDebtRows = mergeDebtRows(combinedDebtRows);
    const typeBJson = buildTypeBJson(uniqueRows, detectedParty);
    state.ocr.processing = false;
    state.ocr.text = textBlocks.join("\n\n");
    state.ocr.rows = uniqueRows;
    state.ocr.debtRows = mergedDebtRows;
    state.ocr.jsonResult = { typeA: mergedDebtRows, typeB: typeBJson };
    state.ocr.date = detectedDate || today();
    state.ocr.party = detectedParty;
    state.ocr.documentType = detectedType;
    if (autoCorrectedCount) {
      warnings.push(`已根据货品台账自动纠正 ${autoCorrectedCount} 条名称或品牌`);
    }
    for (const row of uniqueRows) {
      if (row.productName && Number(row.unitPrice) > 0) {
        await updateProductPriceCache(row.productName, row.unitPrice);
      }
    }
    state.ocr.warning = warnings.join("；");
    renderCurrentPage();
    const totalExtracted = mergedDebtRows.length + typeBJson.length;
    if (!totalExtracted) {
      toast("未提取到有效明细，请提高照片清晰度后重试", "error");
    } else if (failedCount) {
      toast(`已识别 ${totalImages - failedCount}/${totalImages} 张，提取 ${totalExtracted} 条记录`, "success");
    } else {
      toast(`已完成 ${totalImages} 张照片识别，提取 ${totalExtracted} 条记录`);
    }
  } catch (error) {
    state.ocr.processing = false;
    renderCurrentPage();
    toast(error.message, "error");
  } finally {
    window.removeEventListener("ocr-progress", progressListener);
  }
}

function bindOcrPage() {
  const input = document.getElementById("ocrFileInput");
  const drop = document.querySelector("[data-ocr-drop]");
  const highAccuracyInput = document.getElementById("ocrHighAccuracy");
  highAccuracyInput?.addEventListener("change", () => {
    state.ocr.highAccuracy = highAccuracyInput.checked;
    window.StaticLedgerAPI.prepareOcr(state.ocr.highAccuracy).catch(() => {
      // 开始识别时再显示具体错误。
    });
  });
  const documentTypeSelect = document.getElementById("ocrDocumentType");
  documentTypeSelect?.addEventListener("change", () => {
    if (!state.ocr.text) return;
    if (documentTypeSelect.value === "debt") {
      const debtRows = parseDebtLedgerText(state.ocr.text);
      state.ocr.debtRows = debtRows;
      state.ocr.rows = [];
      state.ocr.jsonResult = { typeA: debtRows, typeB: [] };
      state.ocr.documentType = "debt";
    } else {
      const parsed = parseOcrText(state.ocr.text);
      state.ocr.rows = parsed.rows;
      state.ocr.debtRows = [];
      state.ocr.jsonResult = {
        typeA: [],
        typeB: buildTypeBJson(parsed.rows, state.ocr.party)
      };
      state.ocr.documentType = documentTypeSelect.value;
    }
    renderCurrentPage();
  });
  const readFile = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("照片读取失败"));
    reader.onload = () => resolve({
      dataUrl: reader.result,
      name: file.name || `识单-${Date.now()}.jpg`
    });
    reader.readAsDataURL(file);
  });
  const acceptFiles = async fileList => {
    const files = [...(fileList || [])].filter(file => file.type.startsWith("image/"));
    if (!files.length) return;
    const remaining = Math.max(0, 9 - state.ocr.images.length);
    if (!remaining) {
      toast("一次最多添加 9 张单据照片", "error");
      return;
    }
    const selected = files.slice(0, remaining);
    if (files.length > remaining) toast(`最多保留 9 张，本次只添加前 ${remaining} 张`, "error");
    const images = [];
    for (const file of selected) {
      try {
        images.push(await readFile(file));
      } catch {
        // 单张读取失败时继续处理其他照片。
      }
    }
    state.ocr.images.push(...images);
    state.ocr.text = "";
    state.ocr.rows = [];
    state.ocr.warning = "";
    state.ocr.date = "";
    state.ocr.party = "";
    renderCurrentPage();
    window.StaticLedgerAPI.prepareOcr(state.ocr.highAccuracy).catch(() => {
      // 真正开始识别时会再次提示具体加载错误。
    });
  };
  input?.addEventListener("change", () => acceptFiles(input.files));
  if (drop) {
    drop.addEventListener("dragover", event => {
      event.preventDefault();
      drop.classList.add("dragover");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("dragover"));
    drop.addEventListener("drop", event => {
      event.preventDefault();
      drop.classList.remove("dragover");
      acceptFiles(event.dataTransfer.files);
    });
  }
  const syncEditor = debounce(syncOcrJsonFromEditor, 250);
  document.querySelectorAll("[data-ocr-row]").forEach(row => {
    row.querySelectorAll("input").forEach(input => input.addEventListener("input", syncEditor));
    row.querySelector('[data-field="productName"]')?.addEventListener("change", event => {
      const cached = getCachedPrice(event.target.value);
      const priceInput = row.querySelector('[data-field="price"]');
      if (cached && priceInput) {
        priceInput.value = cached.price;
        syncEditor();
      }
    });
  });
  if (!state.ocr.processing) {
    setTimeout(() => {
      if (state.page === "ocr") {
        window.StaticLedgerAPI.prepareOcr(state.ocr.highAccuracy).catch(() => {
          // 真正开始识别时会再次提示具体加载错误。
        });
      }
    }, 250);
  }
}

function openManualOcrModal() {
  openModal(`
    <div class="modal-header">
      <div><h2 class="modal-title">粘贴单据文字</h2><p class="modal-subtitle">无需图片也可自动整理货品、数量、金额和客户</p></div>
      <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
    </div>
    <form id="manualOcrForm">
      <div class="modal-body">
        <label class="field">
          <span class="field-label">单据文字 <span class="required">*</span></span>
          <textarea class="textarea" name="text" style="min-height:240px" placeholder="例如：&#10;客户：陈小梅&#10;日期：2026年12月3日&#10;金正大控释肥 5袋 单价130元 金额650元" required></textarea>
        </label>
        <div class="helper-item mt-8">${icon("sparkles", 14)}<span>系统会自动识别日期、客户、品牌、货品、数量和金额，识别后仍可逐项修改。</span></div>
      </div>
      <div class="modal-footer">
        <button class="button" type="button" data-close-modal>取消</button>
        <button class="button primary" type="submit">${icon("sparkles", 14)}开始整理</button>
      </div>
    </form>
  `);
  document.getElementById("manualOcrForm").addEventListener("submit", async event => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("text");
    const parsed = parseOcrDocument(text);
    fillOcrPreviewFromParsed(parsed);
    const corrected = (parsed.productRows || []).filter(row => row.autoCorrected).length;
    for (const row of parsed.productRows || []) {
      if (row.productName && Number(row.unitPrice) > 0) {
        await updateProductPriceCache(row.productName, row.unitPrice);
      }
    }
    state.ocr.warning = `当前为手动文字识别，请核对自动整理结果。${corrected ? `已按货品台账纠正 ${corrected} 条名称或品牌。` : ""}`;
    closeModal();
    renderCurrentPage();
    toast(`已整理 ${(parsed.debtRows || []).length + (parsed.productRows || []).length} 条记录`);
  });
}

function getExportParams(sectionsOverride = null) {
  const form = document.getElementById("exportForm");
  const params = new URLSearchParams();
  if (form) {
    params.set("from", form.querySelector('[name="from"]')?.value || "");
    params.set("to", form.querySelector('[name="to"]')?.value || "");
    const checked = [...form.querySelectorAll('[name="sections"]:checked')].map(input => input.value);
    params.set("sections", checked.join(","));
  } else {
    params.set("from", "");
    params.set("to", today());
    params.set("sections", sectionsOverride || "purchase,sale,debt,customer,region,brand,attachment");
  }
  if (state.page === "records") {
    params.set("keyword", state.filters.keyword || "");
    params.set("type", state.filters.type || "");
    params.set("debtOnly", state.filters.debtOnly ? "true" : "");
  }
  return params;
}

async function downloadDocx(sectionsOverride = null) {
  const params = getExportParams(sectionsOverride);
  if (!params.get("sections")) {
    toast("请至少选择一个导出章节", "error");
    return;
  }
  try {
    toast("正在浏览器内生成 Word 台账");
    const filters = Object.fromEntries(params.entries());
    await window.StaticLedgerAPI.downloadWord(filters);
    toast("Word 台账已生成并下载");
  } catch (error) {
    toast(error.message, "error");
  }
}

function bindPageEvents(page) {
  if (page === "purchase") bindPurchasePage();
  if (page === "sale") bindSalePage();
  if (page === "debts") bindDebtsPage();
  if (page === "customers") bindCustomersPage();
  if (page === "regions") bindRegionsPage();
  if (page === "brands") bindBrandsPage();
  if (page === "records") bindRecordsPage();
  if (page === "ocr") bindOcrPage();
}

async function fetchRecordDetail(type, id) {
  const response = await api(`/api/records/${type}/${id}`);
  return response.data;
}

async function openRecordDetail(type, id) {
  openModal(`
    <div class="modal-body">
      <div class="page-loading" style="min-height:240px"><span class="loading-ring"></span><p>正在读取流水详情...</p></div>
    </div>
  `, { wide: true });
  try {
    const detail = await fetchRecordDetail(type, id);
    const typeLabels = { purchase: "进货记录", sale: "销售记录", repayment: "还款记录" };
    const isSale = type === "sale";
    const isPurchase = type === "purchase";
    const record = detail.record;
    const attachments = detail.attachments || [];
    document.getElementById("modalRoot").querySelector(".modal").innerHTML = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">${typeLabels[type]}详情</h2>
          <p class="modal-subtitle">单据编号 #${id} · ${record.date || today()}</p>
        </div>
        <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
      </div>
      <div class="modal-body">
        ${isSale ? `
          <div class="detail-summary">
            <div class="detail-stat"><span>客户</span><strong style="font-size:14px">${escapeHtml(record.customer_name)}</strong></div>
            <div class="detail-stat"><span>结算方式</span><strong style="font-size:14px">${record.payment_type === "credit" ? "赊账欠款" : "现金结账"}</strong></div>
            <div class="detail-stat"><span>销售金额</span><strong>${formatMoney(record.total)}</strong></div>
            <div class="detail-stat"><span>联系电话</span><strong style="font-size:14px">${escapeHtml(record.phone || "—")}</strong></div>
          </div>
          <div class="detail-section-title"><span>货品明细</span><span class="text-muted">${detail.items.length} 项</span></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>货品</th><th>品牌</th><th>规格</th><th>数量</th><th>单价</th><th>金额</th></tr></thead>
              <tbody>${detail.items.map(item => `
                <tr><td class="strong">${escapeHtml(item.product_name)}</td><td>${escapeHtml(item.brand_name)}</td><td>${escapeHtml(item.spec || "—")}</td><td>${item.quantity}</td><td>${formatMoney(item.unit_price)}</td><td class="money">${formatMoney(item.amount)}</td></tr>
              `).join("")}</tbody>
            </table>
          </div>
        ` : isPurchase ? `
          <div class="detail-summary">
            <div class="detail-stat"><span>供货商</span><strong style="font-size:14px">${escapeHtml(record.supplier || "—")}</strong></div>
            <div class="detail-stat"><span>品牌</span><strong style="font-size:14px">${escapeHtml(record.brand_name)}</strong></div>
            <div class="detail-stat"><span>货品</span><strong style="font-size:14px">${escapeHtml(record.product_name)}</strong></div>
            <div class="detail-stat"><span>进货金额</span><strong>${formatMoney(record.total)}</strong></div>
          </div>
          <div class="detail-section-title"><span>进货数量与单价</span></div>
          <div class="helper-item">${icon("box", 14)}<span>${record.quantity} ${escapeHtml(record.unit)} × ${formatMoney(record.unit_price)} = ${formatMoney(record.total)}</span></div>
        ` : `
          <div class="detail-summary">
            <div class="detail-stat"><span>客户</span><strong style="font-size:14px">${escapeHtml(record.customer_name)}</strong></div>
            <div class="detail-stat"><span>还款金额</span><strong>${formatMoney(record.amount)}</strong></div>
            <div class="detail-stat"><span>还款方式</span><strong style="font-size:14px">${escapeHtml(record.method || "—")}</strong></div>
            <div class="detail-stat"><span>还款日期</span><strong style="font-size:14px">${escapeHtml(record.date)}</strong></div>
          </div>
        `}
        <div class="detail-section-title"><span>备注</span></div>
        <div class="helper-item">${icon("fileText", 14)}<span>${escapeHtml(record.note || "无备注")}</span></div>
        <div class="detail-section-title"><span>图片凭证</span><span class="text-muted">${attachments.length} 张</span></div>
        ${attachments.length ? `
          <div class="upload-previews">
            ${attachments.map(item => `
              <button class="upload-preview" type="button" data-view-image="${escapeHtml(item.url)}" style="border:0;padding:0;cursor:zoom-in">
                <img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.name || "单据凭证")}" />
              </button>
            `).join("")}
          </div>
        ` : `<div class="helper-item">${icon("camera", 14)}<span>这笔记录没有上传图片凭证。</span></div>`}
      </div>
      <div class="modal-footer">
        <button class="button danger" data-delete-record="${type}:${id}">${icon("trash", 14)}删除记录</button>
        <button class="button" data-close-modal>关闭</button>
        ${type !== "repayment" ? `<button class="button primary" data-edit-record="${type}:${id}">${icon("edit", 14)}修改记录</button>` : ""}
      </div>
    `;
  } catch (error) {
    closeModal();
    toast(error.message, "error");
  }
}

async function openEditRecord(type, id) {
  openModal(`
    <div class="modal-body"><div class="page-loading" style="min-height:220px"><span class="loading-ring"></span><p>正在载入记录...</p></div></div>
  `, { wide: true });
  try {
    const detail = await fetchRecordDetail(type, id);
    if (type === "purchase") {
      const record = detail.record;
      document.getElementById("modalRoot").querySelector(".modal").innerHTML = `
        <div class="modal-header">
          <div><h2 class="modal-title">修改进货记录</h2><p class="modal-subtitle">保存后会重新计算库存流水</p></div>
          <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
        </div>
        <form id="editPurchaseForm">
          <div class="modal-body">
            <div class="form-grid">
              <label class="field"><span class="field-label">日期</span><input class="input" type="date" name="date" value="${escapeHtml(record.date)}" required /></label>
              <label class="field"><span class="field-label">供货商</span><input class="input" name="supplier" value="${escapeHtml(record.supplier || "")}" /></label>
              <label class="field"><span class="field-label">品牌</span><input class="input" name="brandName" value="${escapeHtml(record.brand_name || "")}" required /></label>
              <label class="field"><span class="field-label">货品</span><input class="input" name="productName" value="${escapeHtml(record.product_name)}" required /></label>
              <label class="field"><span class="field-label">规格</span><input class="input" name="spec" value="${escapeHtml(record.spec || "")}" /></label>
              <label class="field"><span class="field-label">单位</span><input class="input" name="unit" value="${escapeHtml(record.unit || "件")}" /></label>
              <label class="field"><span class="field-label">数量</span><input class="input" type="number" step="0.01" name="quantity" value="${record.quantity}" required /></label>
              <label class="field"><span class="field-label">单价</span><input class="input" type="number" step="0.01" name="unitPrice" value="${record.unit_price}" required /></label>
              <label class="field full"><span class="field-label">备注</span><textarea class="textarea" name="note">${escapeHtml(record.note || "")}</textarea></label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="button" type="button" data-close-modal>取消</button>
            <button class="button primary" type="submit">${icon("check", 14)}保存修改</button>
          </div>
        </form>
      `;
      document.getElementById("editPurchaseForm").addEventListener("submit", async event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget).entries());
        const submit = event.currentTarget.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
          await api(`/api/purchases/${id}`, { method: "PUT", body: JSON.stringify(data) });
          closeModal();
          toast("进货记录已修改");
          await loadSnapshot({ quiet: true });
        } catch (error) {
          submit.disabled = false;
          toast(error.message, "error");
        }
      });
      return;
    }

    if (type === "sale") {
      const record = detail.record;
      document.getElementById("modalRoot").querySelector(".modal").innerHTML = `
        <div class="modal-header">
          <div><h2 class="modal-title">修改销售记录</h2><p class="modal-subtitle">客户、货品或结算方式均可修改</p></div>
          <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
        </div>
        <form id="editSaleForm">
          <div class="modal-body">
            <div class="form-grid three">
              <label class="field"><span class="field-label">客户姓名</span><input class="input" name="customerName" value="${escapeHtml(record.customer_name)}" required /></label>
              <label class="field"><span class="field-label">电话</span><input class="input" name="customerPhone" value="${escapeHtml(record.phone || "")}" /></label>
              <label class="field"><span class="field-label">日期</span><input class="input" type="date" name="date" value="${escapeHtml(record.date)}" required /></label>
            </div>
            <div class="form-grid mt-8">
              <label class="field"><span class="field-label">地区分组</span><input class="input" name="customerRegion" list="editRegionList" value="${escapeHtml(record.region || "")}" /></label>
              <label class="field"><span class="field-label">地址</span><input class="input" name="customerAddress" value="${escapeHtml(record.address || "")}" /></label>
            </div>
            <datalist id="editRegionList">${regionOptions()}</datalist>
            <div class="detail-section-title"><span>货品明细</span><button class="button small" type="button" data-edit-add-item>${icon("plus", 13)}添加货品</button></div>
            <datalist id="editBrandList">${brandOptions()}</datalist>
            <datalist id="editProductList">${productOptions()}</datalist>
            <div class="sale-items" id="editSaleItems">
              ${detail.items.map((item, index) => `
                <div class="sale-item-row" data-edit-sale-item>
                  <label class="field"><span class="field-label">货品</span><input class="input" name="itemProduct" list="editProductList" value="${escapeHtml(item.product_name)}" required /></label>
                  <label class="field"><span class="field-label">品牌</span><input class="input" name="itemBrand" list="editBrandList" value="${escapeHtml(item.brand_name)}" /></label>
                  <label class="field"><span class="field-label">规格</span><input class="input" name="itemSpec" value="${escapeHtml(item.spec || "")}" /></label>
                  <label class="field"><span class="field-label">数量</span><input class="input" name="itemQuantity" type="number" step="0.01" min="0.01" value="${item.quantity}" required /></label>
                  <label class="field"><span class="field-label">单价</span><input class="input" name="itemPrice" type="number" step="0.01" min="0" value="${item.unit_price}" required /></label>
                  <span class="item-total" data-edit-total>${formatMoney(item.amount)}</span>
                  <button class="icon-button danger" type="button" data-edit-remove-item>${icon("trash", 14)}</button>
                </div>
              `).join("")}
            </div>
            <div class="form-grid mt-16">
              <div class="field">
                <span class="field-label">结算方式</span>
                <div class="payment-toggle">
                  <label class="payment-option"><input type="radio" name="paymentType" value="cash" ${record.payment_type === "cash" ? "checked" : ""} /><span>现金结账</span></label>
                  <label class="payment-option"><input type="radio" name="paymentType" value="credit" ${record.payment_type === "credit" ? "checked" : ""} /><span>赊账欠款</span></label>
                </div>
              </div>
              <label class="field"><span class="field-label">备注</span><input class="input" name="note" value="${escapeHtml(record.note || "")}" /></label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="button" type="button" data-close-modal>取消</button>
            <button class="button primary" type="submit">${icon("check", 14)}保存修改</button>
          </div>
        </form>
      `;
      const form = document.getElementById("editSaleForm");
      const bindEditRows = () => {
        form.querySelectorAll("[data-edit-sale-item]").forEach(row => {
          row.querySelectorAll("input").forEach(input => input.addEventListener("input", () => {
            const quantity = Number(row.querySelector('[name="itemQuantity"]').value || 0);
            const price = Number(row.querySelector('[name="itemPrice"]').value || 0);
            row.querySelector("[data-edit-total]").textContent = formatMoney(quantity * price);
          }));
          row.querySelector('[name="itemProduct"]').addEventListener("change", () => {
            const cached = getCachedPrice(row.querySelector('[name="itemProduct"]').value);
            if (cached) {
              row.querySelector('[name="itemPrice"]').value = cached.price;
              const quantity = Number(row.querySelector('[name="itemQuantity"]').value || 0);
              row.querySelector("[data-edit-total]").textContent = formatMoney(quantity * cached.price);
            }
          });
          row.querySelector('[name="itemPrice"]').addEventListener("change", () => {
            updateProductPriceCache(
              row.querySelector('[name="itemProduct"]').value,
              row.querySelector('[name="itemPrice"]').value
            );
          });
          row.querySelector("[data-edit-remove-item]").addEventListener("click", () => {
            if (form.querySelectorAll("[data-edit-sale-item]").length <= 1) {
              toast("至少保留一条货品", "error");
              return;
            }
            row.remove();
          });
        });
      };
      bindEditRows();
      form.querySelector("[data-edit-add-item]").addEventListener("click", () => {
        document.getElementById("editSaleItems").insertAdjacentHTML("beforeend", renderSaleItemRow(0).replace('list="productListSale"', 'list="editProductList"').replace('list="brandListSale"', 'list="editBrandList"'));
        bindEditRows();
      });
      form.addEventListener("submit", async event => {
        event.preventDefault();
        const items = [...form.querySelectorAll("[data-edit-sale-item]")].map(row => ({
          productName: row.querySelector('[name="itemProduct"]').value,
          brandName: row.querySelector('[name="itemBrand"]').value,
          spec: row.querySelector('[name="itemSpec"]').value,
          quantity: Number(row.querySelector('[name="itemQuantity"]').value),
          unitPrice: Number(row.querySelector('[name="itemPrice"]').value)
        }));
        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
          await api(`/api/sales/${id}`, {
            method: "PUT",
            body: JSON.stringify({
              date: form.date.value,
              customer: {
                name: form.customerName.value,
                phone: form.customerPhone.value,
                address: form.customerAddress.value,
                region: form.customerRegion.value
              },
              paymentType: form.querySelector('[name="paymentType"]:checked').value,
              items,
              note: form.note.value
            })
          });
          closeModal();
          toast("销售记录已修改");
          await loadSnapshot({ quiet: true });
        } catch (error) {
          submit.disabled = false;
          toast(error.message, "error");
        }
      });
    }

    if (type === "repayment") {
      const record = detail.record;
      document.getElementById("modalRoot").querySelector(".modal").innerHTML = `
        <div class="modal-header">
          <div><h2 class="modal-title">修改还款记录</h2><p class="modal-subtitle">修改后客户欠款余额会自动重算</p></div>
          <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
        </div>
        <form id="editRepaymentForm">
          <div class="modal-body">
            <div class="form-grid">
              <label class="field full">
                <span class="field-label">客户</span>
                <select class="select" name="customerId" required>
                  ${state.snapshot.customers.map(customer => `<option value="${customer.id}" ${customer.id === record.customer_id ? "selected" : ""}>${escapeHtml(customer.name)} · 当前欠款 ${formatMoney(customer.balance)}</option>`).join("")}
                </select>
              </label>
              <label class="field"><span class="field-label">还款日期</span><input class="input" type="date" name="date" value="${escapeHtml(record.date)}" required /></label>
              <label class="field"><span class="field-label">还款金额</span><input class="input" type="number" step="0.01" min="0.01" name="amount" value="${record.amount}" required /></label>
              <label class="field"><span class="field-label">还款方式</span><select class="select" name="method">${["现金", "微信", "支付宝", "银行转账", "其他"].map(method => `<option ${record.method === method ? "selected" : ""}>${method}</option>`).join("")}</select></label>
              <label class="field"><span class="field-label">备注</span><input class="input" name="note" value="${escapeHtml(record.note || "")}" /></label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="button" type="button" data-close-modal>取消</button>
            <button class="button primary" type="submit">${icon("check", 14)}保存修改</button>
          </div>
        </form>
      `;
      document.getElementById("editRepaymentForm").addEventListener("submit", async event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget).entries());
        const submit = event.currentTarget.querySelector('[type="submit"]');
        submit.disabled = true;
        try {
          await api(`/api/repayments/${id}`, { method: "PUT", body: JSON.stringify(data) });
          closeModal();
          toast("还款记录已修改");
          await loadSnapshot({ quiet: true });
        } catch (error) {
          submit.disabled = false;
          toast(error.message, "error");
        }
      });
    }
  } catch (error) {
    closeModal();
    toast(error.message, "error");
  }
}

async function deleteRecord(type, id) {
  let detail;
  try {
    detail = await fetchRecordDetail(type, id);
  } catch (error) {
    toast(error.message, "error");
    return;
  }
  confirmAction({
    title: "确认删除这笔记录？",
    message: "删除后会立即扣回对应库存或欠款。保存前会保留一份撤回数据，可在提示条中撤回。",
    confirmText: "确认删除",
    onConfirm: async () => {
      await api(`/api/${type === "purchase" ? "purchases" : type === "sale" ? "sales" : "repayments"}/${id}`, { method: "DELETE" });
      await loadSnapshot({ quiet: true });
      toast("记录已删除", "success", {
        label: "撤回删除",
        onClick: async () => {
          if (type === "purchase") {
            const record = detail.record;
            await api("/api/purchases", {
              method: "POST",
              body: JSON.stringify({
                date: record.date,
                supplier: record.supplier,
                brandName: record.brand_name,
                productName: record.product_name,
                spec: record.spec,
                unit: record.unit,
                quantity: record.quantity,
                unitPrice: record.unit_price,
                total: record.total,
                note: record.note,
                attachments: detail.attachments
              })
            });
          } else if (type === "sale") {
            const record = detail.record;
            await api("/api/sales", {
              method: "POST",
              body: JSON.stringify({
                date: record.date,
                customer: { name: record.customer_name, phone: record.phone, address: record.address },
                paymentType: record.payment_type,
                items: detail.items,
                note: record.note,
                attachments: detail.attachments
              })
            });
          } else {
            const record = detail.record;
            await api("/api/repayments", {
              method: "POST",
              body: JSON.stringify({
                date: record.date,
                customerId: record.customer_id,
                amount: record.amount,
                method: record.method,
                note: record.note
              })
            });
          }
          await loadSnapshot({ quiet: true });
          toast("记录已恢复");
        }
      });
    }
  });
}

function deleteCustomerInfo(id) {
  const customer = state.snapshot.customers.find(item => item.id === Number(id));
  if (!customer) {
    toast("客户不存在", "error");
    return;
  }
  confirmAction({
    title: `删除客户“${customer.name}”？`,
    message: `该客户名下有 ${customer.saleCount} 笔历史销售和 ${formatMoney(customer.creditTotal)} 累计赊账。此处只删除客户档案，历史销售和还款流水仍会保留，方便继续查账。`,
    confirmText: "删除客户信息",
    onConfirm: async () => {
      const response = await api(`/api/customers/${customer.id}`, { method: "DELETE" });
      await loadSnapshot({ quiet: true });
      toast(`客户信息已删除，保留 ${response.impact?.retainedSales || 0} 笔历史销售记录`);
    }
  });
}

function deleteBrandInfo(id) {
  const brand = state.snapshot.brands.find(item => item.id === Number(id));
  if (!brand) {
    toast("品牌不存在", "error");
    return;
  }
  const relatedPurchases = state.records.filter(record =>
    record.recordType === "purchase" && record.brand === brand.name
  ).length;
  const relatedSales = state.records.filter(record =>
    record.recordType === "sale" && String(record.brand || "").split("、").includes(brand.name)
  ).length;
  openModal(`
    <div class="modal-header">
      <div>
        <h2 class="modal-title">删除品牌“${escapeHtml(brand.name)}”？</h2>
        <p class="modal-subtitle">该品牌关联 ${relatedPurchases} 笔进货、${relatedSales} 笔销售</p>
      </div>
      <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
    </div>
    <div class="modal-body">
      <div class="confirm-icon">${icon("alert", 21)}</div>
      <p class="confirm-copy">删除品牌档案不可撤销。请选择是否同步清理该品牌关联的进货和销售记录。</p>
      <label class="check-option" style="margin-top:12px;border:1px solid var(--line)">
        <input type="checkbox" id="syncBrandRecords" />
        <span>
          <strong>同步删除关联进货与销售记录</strong>
          <small>勾选后会删除相关进货，并从销售单中移除该品牌货品；不勾选则仅删除品牌档案，历史流水继续保留。</small>
        </span>
      </label>
      <div class="helper-item mt-8">${icon("shield", 14)}<span>无论是否勾选，操作前都会再次点击确认。建议先下载数据备份。</span></div>
    </div>
    <div class="modal-footer">
      <button class="button" type="button" data-close-modal>取消</button>
      <button class="button danger" type="button" id="confirmBrandDelete">${icon("trash", 14)}确认删除品牌</button>
    </div>
  `);
  document.getElementById("confirmBrandDelete").addEventListener("click", async event => {
    const button = event.currentTarget;
    const syncRecords = document.getElementById("syncBrandRecords").checked;
    button.disabled = true;
    button.textContent = "正在删除...";
    try {
      const response = await api(`/api/brands/${brand.id}`, {
        method: "DELETE",
        body: JSON.stringify({ syncRecords })
      });
      closeModal();
      await loadSnapshot({ quiet: true });
      toast(
        syncRecords
          ? `品牌已删除，同步清理 ${response.impact?.purchases || 0} 笔进货记录`
          : "品牌档案已删除，关联历史流水已保留"
      );
    } catch (error) {
      button.disabled = false;
      button.innerHTML = `${icon("trash", 14)}确认删除品牌`;
      toast(error.message, "error");
    }
  });
}

function openClearAllDataFlow() {
  openModal(`
    <div class="modal-header">
      <div><h2 class="modal-title" style="color:var(--rust-600)">第一次确认：清空全部测试数据</h2><p class="modal-subtitle">此操作不可撤销</p></div>
      <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
    </div>
    <div class="modal-body">
      <div class="confirm-icon">${icon("alert", 22)}</div>
      <p class="confirm-copy">将删除当前浏览器中的全部客户、品牌、货品、进货、销售、还款和图片数据。系统设置与“炳丰农资”店名会保留。</p>
      <div class="helper-item mt-8">${icon("download", 14)}<span>如果你需要保留现有账本，请先关闭本提示并下载完整数据备份。</span></div>
    </div>
    <div class="modal-footer">
      <button class="button" type="button" data-close-modal>取消</button>
      <button class="button danger" type="button" id="clearDataContinue">继续下一步</button>
    </div>
  `);
  document.getElementById("clearDataContinue").addEventListener("click", () => {
    openSecondClearConfirmation();
  });
}

function openSecondClearConfirmation() {
  openModal(`
    <div class="modal-header">
      <div><h2 class="modal-title" style="color:var(--rust-600)">第二次确认：输入清空指令</h2><p class="modal-subtitle">请输入“清空全部”四个字</p></div>
      <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
    </div>
    <div class="modal-body">
      <label class="field">
        <span class="field-label">确认文字 <span class="required">*</span></span>
        <input class="input" id="clearDataPhrase" autocomplete="off" placeholder="请输入：清空全部" />
      </label>
      <div class="helper-item mt-8" style="background:var(--rust-100);color:var(--rust-600)">
        ${icon("alert", 14)}<span>点击确认后立即清空，无法通过页面恢复。清空后再次刷新页面也不会重新写入演示数据。</span>
      </div>
    </div>
    <div class="modal-footer">
      <button class="button" type="button" data-close-modal>取消</button>
      <button class="button danger" type="button" id="clearDataFinal" disabled>${icon("trash", 14)}确认清空全部数据</button>
    </div>
  `);
  const input = document.getElementById("clearDataPhrase");
  const button = document.getElementById("clearDataFinal");
  input.addEventListener("input", () => {
    button.disabled = input.value.trim() !== "清空全部";
  });
  button.addEventListener("click", async () => {
    button.disabled = true;
    button.textContent = "正在清空...";
    try {
      await api("/api/reset", {
        method: "POST",
        body: JSON.stringify({ confirmation: input.value.trim() })
      });
      closeModal();
      await loadSnapshot({ quiet: true });
      toast("全部测试数据已清空");
    } catch (error) {
      button.disabled = false;
      button.innerHTML = `${icon("trash", 14)}确认清空全部数据`;
      toast(error.message, "error");
    }
  });
  input.focus();
}

function chooseBackupFile() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.style.display = "none";
  document.body.appendChild(input);
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    input.remove();
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast("备份文件超过 50MB，请确认文件是否正确", "error");
      return;
    }
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      window.StaticLedgerAPI.validateBackupData(payload);
      openBackupRestoreModal(file, text, payload);
    } catch (error) {
      toast(`备份文件无效：${error.message}`, "error");
    }
  });
  input.click();
}

function openBackupRestoreModal(file, jsonText, payload) {
  const stores = payload.stores || {};
  const exportedAt = payload.exportedAt
    ? new Date(payload.exportedAt).toLocaleString("zh-CN")
    : "未标注";
  openModal(`
    <div class="modal-header">
      <div><h2 class="modal-title">导入备份恢复</h2><p class="modal-subtitle">${escapeHtml(file.name)}</p></div>
      <button class="icon-button" data-close-modal>${icon("x", 18)}</button>
    </div>
    <div class="modal-body">
      <div class="detail-summary">
        <div class="detail-stat"><span>备份时间</span><strong style="font-size:12px">${escapeHtml(exportedAt)}</strong></div>
        <div class="detail-stat"><span>客户 / 品牌</span><strong>${stores.customers?.length || 0} / ${stores.brands?.length || 0}</strong></div>
        <div class="detail-stat"><span>进货 / 销售</span><strong>${stores.purchases?.length || 0} / ${stores.sales?.length || 0}</strong></div>
        <div class="detail-stat"><span>还款记录</span><strong>${stores.repayments?.length || 0}</strong></div>
      </div>
      <div class="helper-item mt-16" style="background:var(--rust-100);color:var(--rust-600)">
        ${icon("alert", 14)}
        <span><strong>覆盖警告：</strong>导入后会替换当前浏览器中的全部账目、客户、品牌和图片数据。请先下载当前数据备份，再执行恢复。</span>
      </div>
    </div>
    <div class="modal-footer">
      <button class="button" type="button" data-close-modal>取消</button>
      <button class="button danger" type="button" id="confirmRestoreBackup">${icon("upload", 14)}确认覆盖并恢复</button>
    </div>
  `);
  document.getElementById("confirmRestoreBackup").addEventListener("click", async event => {
    const button = event.currentTarget;
    button.disabled = true;
    button.textContent = "正在恢复...";
    try {
      const counts = await window.StaticLedgerAPI.importBackup(jsonText);
      closeModal();
      await loadSnapshot({ quiet: true });
      toast(`备份已恢复：${counts.customers} 位客户、${counts.purchases} 笔进货、${counts.sales} 笔销售`);
    } catch (error) {
      button.disabled = false;
      button.innerHTML = `${icon("upload", 14)}确认覆盖并恢复`;
      toast(error.message, "error");
    }
  });
}

function fillSaleCustomer(customerId) {
  const customer = state.snapshot.customers.find(item => item.id === Number(customerId));
  if (!customer) return;
  closeModal();
  navigate("sale");
  setTimeout(() => {
    const form = document.getElementById("saleForm");
    if (!form) return;
    form.customerName.value = customer.name;
    form.customerPhone.value = customer.phone;
    form.customerAddress.value = customer.address;
    form.customerRegion.value = customer.region;
    updateCustomerMatch();
    form.customerName.focus();
  }, 50);
}

// 全局事件
function bindGlobalEvents() {
  document.addEventListener("click", async event => {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) {
      event.preventDefault();
      navigate(pageButton.dataset.page);
      return;
    }

    const closeButton = event.target.closest("button[data-close-modal]");
    if (closeButton) {
      closeModal();
      return;
    }
    if (event.target.classList.contains("modal-backdrop")) {
      closeModal();
      return;
    }

    const viewImage = event.target.closest("[data-view-image]");
    if (viewImage) {
      openLightbox(viewImage.dataset.viewImage);
      return;
    }

    const removeOcrImage = event.target.closest("[data-remove-ocr-image]");
    if (removeOcrImage) {
      state.ocr.images.splice(Number(removeOcrImage.dataset.removeOcrImage), 1);
      state.ocr.text = "";
      state.ocr.rows = [];
      state.ocr.warning = "";
      state.ocr.date = "";
      state.ocr.party = "";
      renderCurrentPage();
      return;
    }

    const deleteCustomerButton = event.target.closest("[data-delete-customer]");
    if (deleteCustomerButton) {
      event.stopPropagation();
      deleteCustomerInfo(Number(deleteCustomerButton.dataset.deleteCustomer));
      return;
    }

    const deleteBrandButton = event.target.closest("[data-delete-brand]");
    if (deleteBrandButton) {
      event.stopPropagation();
      deleteBrandInfo(Number(deleteBrandButton.dataset.deleteBrand));
      return;
    }

    const editRegionButton = event.target.closest("[data-edit-region]");
    if (editRegionButton) {
      event.stopPropagation();
      openRegionEditor(Number(editRegionButton.dataset.editRegion));
      return;
    }

    const customerButton = event.target.closest("[data-customer-detail]");
    if (customerButton) {
      openCustomerDetail(customerButton.dataset.customerDetail);
      return;
    }

    const repaymentButton = event.target.closest("[data-repayment-customer]");
    if (repaymentButton) {
      closeModal();
      openRepaymentModal(repaymentButton.dataset.repaymentCustomer);
      return;
    }

    const saleCustomer = event.target.closest("[data-sale-customer]");
    if (saleCustomer) {
      fillSaleCustomer(saleCustomer.dataset.saleCustomer);
      return;
    }

    const recordButton = event.target.closest("[data-record-detail]");
    if (recordButton) {
      const [type, id] = recordButton.dataset.recordDetail.split(":");
      openRecordDetail(type, Number(id));
      return;
    }

    const editButton = event.target.closest("[data-edit-record]");
    if (editButton) {
      const [type, id] = editButton.dataset.editRecord.split(":");
      openEditRecord(type, Number(id));
      return;
    }

    const deleteButton = event.target.closest("[data-delete-record]");
    if (deleteButton) {
      const [type, id] = deleteButton.dataset.deleteRecord.split(":");
      closeModal();
      deleteRecord(type, Number(id));
      return;
    }

    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;
    const action = actionButton.dataset.action;
    if (action === "reload") {
      await loadSnapshot();
    } else if (action === "focus-purchase") {
      document.getElementById("purchaseForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelector('#purchaseForm [name="productName"]')?.focus();
    } else if (action === "focus-sale") {
      document.getElementById("saleForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.querySelector('#saleForm [name="customerName"]')?.focus();
    } else if (action === "open-repayment") {
      closeModal();
      openRepaymentModal();
    } else if (action === "merge-customer") {
      openMergeModal("customer");
    } else if (action === "merge-brand") {
      openMergeModal("brand");
    } else if (action === "export-quick") {
      downloadDocx("debt,customer,brand");
    } else if (action === "backup-database") {
      try {
        await window.StaticLedgerAPI.downloadBackup();
        toast("本地数据备份已下载");
      } catch (error) {
        toast(error.message, "error");
      }
    } else if (action === "clear-all-data") {
      openClearAllDataFlow();
    } else if (action === "import-backup") {
      chooseBackupFile();
    } else if (action === "download-docx") {
      downloadDocx();
    } else if (action === "clear-record-filter") {
      state.filters = { from: "", to: "", type: "", keyword: "", debtOnly: false };
      state.filterResults = null;
      renderCurrentPage();
    } else if (action === "focus-record-search") {
      document.querySelector('#recordFilterForm [name="keyword"]')?.focus();
    } else if (action === "reset-ocr") {
      state.ocr = { images: [], text: "", rows: [], debtRows: [], jsonResult: null, warning: "", processing: false, date: "", party: "", documentType: "purchase", highAccuracy: false };
      renderCurrentPage();
    } else if (action === "start-ocr") {
      recognizeOcr();
    } else if (action === "manual-ocr") {
      openManualOcrModal();
    } else if (action === "reparse-ocr") {
      const text = document.getElementById("ocrRawText").value;
      const parsed = parseOcrDocument(text);
      const corrected = (parsed.productRows || []).filter(row => row.autoCorrected).length;
      state.ocr.warning = corrected ? `已重新解析，并按货品台账纠正 ${corrected} 条名称或品牌。` : "";
      fillOcrPreviewFromParsed(parsed);
      for (const row of parsed.productRows || []) {
        if (row.productName && Number(row.unitPrice) > 0) {
          updateProductPriceCache(row.productName, row.unitPrice);
        }
      }
      renderCurrentPage();
    } else if (action === "copy-ocr-json") {
      try {
        await navigator.clipboard.writeText(
          JSON.stringify(state.ocr.jsonResult || { typeA: [], typeB: [] }, null, 2)
        );
        toast("JSON 已复制");
      } catch {
        toast("复制失败，请手动选择 JSON 文本", "error");
      }
    } else if (action === "add-ocr-row") {
      syncOcrJsonFromEditor();
      state.ocr.rows.push({ productName: "", brandName: "", quantity: 1, unitPrice: 0, amount: 0 });
      renderCurrentPage();
    } else if (action === "save-ocr-purchase") {
      saveOcrRecord("purchase");
    } else if (action === "save-ocr-sale") {
      saveOcrRecord("sale");
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeModal();
      closeLightbox();
      document.body.classList.remove("sidebar-open");
    }
  });

  document.getElementById("mobileMenu").addEventListener("click", () => document.body.classList.add("sidebar-open"));
  document.getElementById("sidebarClose").addEventListener("click", () => document.body.classList.remove("sidebar-open"));
  document.getElementById("sidebarScrim").addEventListener("click", () => document.body.classList.remove("sidebar-open"));
  document.getElementById("profileButton").addEventListener("click", () => navigate("settings"));
  document.getElementById("notificationBtn").addEventListener("click", () => navigate("brands"));
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightbox").addEventListener("click", event => {
    if (event.target.id === "lightbox") closeLightbox();
  });
  document.getElementById("globalSearch").addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    const keyword = event.currentTarget.value.trim();
    if (!keyword) return;
    state.filters.keyword = keyword;
    state.filterResults = null;
    navigate("records");
    setTimeout(() => {
      const form = document.getElementById("recordFilterForm");
      if (form) {
        form.keyword.value = keyword;
        form.requestSubmit();
      }
    }, 60);
  });
  window.addEventListener("hashchange", () => {
    const page = location.hash.replace("#", "") || "dashboard";
    if (state.page === page) return;
    state.page = page;
    renderAll();
  });
}

async function start() {
  initShell();
  bindGlobalEvents();
  if (!PAGE_META[state.page] && state.page !== "settings") state.page = "dashboard";
  await loadSnapshot();
}

start();






