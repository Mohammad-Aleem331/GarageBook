import {
  addEntry,
  deleteEntry,
  getAllEntries,
  getEntriesByDate,
  getEntriesByMonth,
  restoreEntries,
  updateEntry,
} from "./db.js";

const APP_VERSION = "garagebook-v1.0";
const form = document.querySelector("#entry-form");
const amountInput = document.querySelector("#entry-amount");
const amountError = document.querySelector("#amount-error");
const dateInput = document.querySelector("#entry-date");
const nameInput = document.querySelector("#entry-name");
const nameLabel = document.querySelector("#name-label");
const vehicleField = document.querySelector("#vehicle-field");
const vehicleInput = document.querySelector("#entry-vehicle");
const descriptionInput = document.querySelector("#entry-description");
const saveButton = document.querySelector("#save-button");
const saveMessage = document.querySelector("#save-message");
const storageWarning = document.querySelector("#storage-warning");
const saveError = document.querySelector("#save-error");
const todaySummary = document.querySelector("#today-summary");
const saveArea = document.querySelector(".save-area");
const settingsButton = document.querySelector("#settings-button");
const updateBanner = document.querySelector("#update-banner");
const installAppButton = document.querySelector("#install-app");
const installHint = document.querySelector("#install-hint");
const appVersionLabel = document.querySelector("#app-version");
const todayDateLabel = document.querySelector("#selected-date-label");
const todayDatePicker = document.querySelector("#today-date-picker");
const previousDayButton = document.querySelector("#previous-day");
const nextDayButton = document.querySelector("#next-day");
const todayEntryList = document.querySelector("#today-entry-list");
const noEntries = document.querySelector("#no-entries");
const todayLoadError = document.querySelector("#today-load-error");
const deleteNotice = document.querySelector("#delete-notice");
const editDialog = document.querySelector("#edit-dialog");
const editForm = document.querySelector("#edit-form");
const editAmountInput = document.querySelector("#edit-amount");
const editAmountError = document.querySelector("#edit-amount-error");
const editDateInput = document.querySelector("#edit-date");
const editNameInput = document.querySelector("#edit-name");
const editNameLabel = document.querySelector("#edit-name-label");
const editVehicleField = document.querySelector("#edit-vehicle-field");
const editVehicleInput = document.querySelector("#edit-vehicle");
const editDescriptionInput = document.querySelector("#edit-description");
const editSaveError = document.querySelector("#edit-save-error");
const updateEntryButton = document.querySelector("#update-entry");
const previousMonthButton = document.querySelector("#previous-month");
const nextMonthButton = document.querySelector("#next-month");
const selectedMonthLabel = document.querySelector("#selected-month-label");
const dashboardLoadError = document.querySelector("#dashboard-load-error");
const dailyChart = document.querySelector("#daily-income-chart");
const chartDayDetails = document.querySelector("#chart-day-details");
const monthTableBody = document.querySelector("#month-table-body");
const monthTableFoot = document.querySelector("#month-table-foot");
const shopNameInput = document.querySelector("#shop-name");
const shopPhoneInput = document.querySelector("#shop-phone");
const saveShopDetailsButton = document.querySelector("#save-shop-details");
const shopDetailsStatus = document.querySelector("#shop-details-status");
const createBackupButton = document.querySelector("#create-backup");
const lastBackupLabel = document.querySelector("#last-backup");
const backupStatus = document.querySelector("#backup-status");
const downloadBackupButton = document.querySelector("#download-backup");
const restoreFileInput = document.querySelector("#restore-file");
const restoreBackupButton = document.querySelector("#restore-backup");
const restoreError = document.querySelector("#restore-error");
const restoreStatus = document.querySelector("#restore-status");
const restoreSummary = document.querySelector("#restore-summary");
const restoreSummaryText = document.querySelector("#restore-summary-text");
const mergeBackupButton = document.querySelector("#merge-backup");
const showReplaceConfirmationButton = document.querySelector("#show-replace-confirmation");
const replaceConfirmation = document.querySelector("#replace-confirmation");
const replaceWarning = document.querySelector("#replace-warning");
const replaceConfirmationInput = document.querySelector("#replace-confirmation-input");
const confirmReplaceButton = document.querySelector("#confirm-replace");
const storageInfo = document.querySelector("#storage-info");
const storagePersistenceWarning = document.querySelector("#storage-persistence-warning");
const deleteConfirmationInput = document.querySelector("#delete-confirmation-input");
const deleteAllDataButton = document.querySelector("#delete-all-data");
const deleteAllStatus = document.querySelector("#delete-all-status");
const exportPeriod = document.querySelector("#export-period");
const exportMonthField = document.querySelector("#export-month-field");
const exportMonthInput = document.querySelector("#export-month");
const exportCustomRange = document.querySelector("#export-custom-range");
const exportFromInput = document.querySelector("#export-from");
const exportToInput = document.querySelector("#export-to");
const exportType = document.querySelector("#export-type");
const exportPreview = document.querySelector("#export-preview");
const exportError = document.querySelector("#export-error");
const exportStatus = document.querySelector("#export-status");
const exportButtons = [...document.querySelectorAll("[data-export]")];
const exportDownloadArea = document.querySelector("#export-download-area");
const exportReadyName = document.querySelector("#export-ready-name");
const exportDownloadButton = document.querySelector("#export-download");
const recordsTypeOptions = document.querySelector(".records-type-options");
const recordsPeriod = document.querySelector("#records-period");
const recordsPayment = document.querySelector("#records-payment");
const recordsCustomRange = document.querySelector("#records-custom-range");
const recordsFrom = document.querySelector("#records-from");
const recordsTo = document.querySelector("#records-to");
const recordsSearch = document.querySelector("#records-search");
const clearRecordFiltersButton = document.querySelector("#clear-record-filters");
const recordsCount = document.querySelector("#records-count");
const recordsTotals = document.querySelector("#records-totals");
const recordsLoadError = document.querySelector("#records-load-error");
const recordsNoResults = document.querySelector("#records-no-results");
const recordsGroups = document.querySelector("#records-groups");
const recordsLoadMore = document.querySelector("#records-load-more");
const recordsLoadMoreSentinel = document.querySelector("#records-load-more-sentinel");

const sections = {
  add: document.querySelector("#add-section"),
  today: document.querySelector("#today-section"),
  dashboard: document.querySelector("#dashboard-section"),
  records: document.querySelector("#records-section"),
  export: document.querySelector("#export-section"),
  settings: document.querySelector("#settings-section"),
};

const moneyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

let selectedType = "service";
let selectedPaymentMode = "cash";
let messageTimeout;
let selectedTodayDate = localDateString();
let editType = "service";
let editPaymentMode = "cash";
let pendingDeletedEntry;
let undoTimeout;
let selectedDashboardMonth = localDateString().slice(0, 7);
let dashboardChartData = [];
let selectedRecordsType = "all";
let filteredRecordEntries = [];
let renderedRecordCount = 0;
let recordsSearchTimeout;
let recordsLoadSequence = 0;
let editReturnScroll = 0;
let exportEntries = [];
let exportRange = { from: "", to: "" };
let exportLoadSequence = 0;
let latestExportFile;
let latestExportUrl;
let latestBackupBlob;
let latestBackupName;
let pendingRestore;
let waitingServiceWorker;
let deferredInstallPrompt;

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatBackupDate(date) {
  const parsedDate = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Unknown date";
  const datePart = parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timePart = parsedDate.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart}, ${timePart}`;
}

function getLastBackup() {
  const rawBackup = localStorage.getItem("garageBook.lastBackup");
  if (!rawBackup) return undefined;
  const backup = JSON.parse(rawBackup);
  if (!Number.isFinite(backup?.createdAt) || !Number.isInteger(backup?.entryCount)) {
    throw new Error("Saved backup information is invalid.");
  }
  return backup;
}

function renderLastBackup() {
  try {
    const backup = getLastBackup();
    lastBackupLabel.textContent = backup
      ? `Last backup: ${formatBackupDate(backup.createdAt)} (${backup.entryCount} ${backup.entryCount === 1 ? "entry" : "entries"})`
      : "No backup has been made yet.";
  } catch (error) {
    lastBackupLabel.textContent = `Could not read the last backup date: ${error.message}`;
  }
}

async function refreshBackupReminder() {
  try {
    const entries = await getAllEntries();
    const backup = getLastBackup();
    let message = "";
    if (entries.length > 0) {
      if (!backup) {
        message = "No backup yet. Tap to back up now.";
      } else {
        const daysSinceBackup = Math.floor((Date.now() - backup.createdAt) / 86400000);
        if (daysSinceBackup > 7) {
          message = `Last backup was ${daysSinceBackup} days ago. Tap to back up now.`;
        }
      }
    }

    for (const reminder of [
      document.querySelector("#backup-reminder-add"),
      document.querySelector("#backup-reminder-dashboard"),
    ]) {
      reminder.textContent = message;
      reminder.hidden = !message;
    }
  } catch (error) {
    document.querySelector("#backup-reminder-add").hidden = true;
    document.querySelector("#backup-reminder-dashboard").hidden = true;
    showSaveError(`Could not check the backup reminder: ${error.message}`);
  }
}

function showUpdateAvailable(serviceWorker) {
  waitingServiceWorker = serviceWorker;
  updateBanner.hidden = false;
}

async function registerServiceWorker() {
  try {
    const registration = await navigator.serviceWorker.register("./sw.js");
    if (registration.waiting && navigator.serviceWorker.controller) {
      showUpdateAvailable(registration.waiting);
    }

    registration.addEventListener("updatefound", () => {
      const installingWorker = registration.installing;
      if (!installingWorker) return;
      installingWorker.addEventListener("statechange", () => {
        if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
          showUpdateAvailable(registration.waiting || installingWorker);
        }
      });
    });
  } catch (error) {
    console.error("Could not register the service worker:", error);
  }
}

function isAppInstalled() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true;
}

function showInstallHintOnce() {
  if (!deferredInstallPrompt || sections.add.hidden) return;
  try {
    if (localStorage.getItem("garageBook.installHintShown") === "true") return;
    localStorage.setItem("garageBook.installHintShown", "true");
  } catch (error) {
    console.warn("Could not save the install hint state:", error);
  }
  installHint.hidden = false;
}

function showSaveError(message) {
  saveError.textContent = message;
  saveError.hidden = false;
}

function clearSaveError() {
  saveError.textContent = "";
  saveError.hidden = true;
}

function setActiveSection(name) {
  for (const [sectionName, section] of Object.entries(sections)) {
    section.hidden = sectionName !== name;
  }

  saveArea.hidden = name !== "add";
  document.querySelectorAll(".nav-button").forEach((button) => {
    const active = button.dataset.section === name;
    button.classList.toggle("is-active", active);
    if (active) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  if (name === "add") {
    showInstallHintOnce();
    requestAnimationFrame(() => amountInput.focus({ preventScroll: true }));
  } else if (name === "today") {
    void refreshTodayView();
  } else if (name === "dashboard") {
    void refreshDashboard();
  } else if (name === "records") {
    void refreshRecords();
  } else if (name === "export") {
    void refreshExport();
  } else if (name === "settings") {
    renderLastBackup();
    void updateStorageInfo();
    void refreshBackupReminder();
  }
}

function setEntryType(type) {
  selectedType = type;
  document.documentElement.dataset.entryType = type;
  document.querySelectorAll(".type-button[data-type]").forEach((button) => {
    const selected = button.dataset.type === type;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  const isPurchase = type === "purchase";
  nameLabel.firstChild.textContent = isPurchase ? "Supplier name " : "Customer name ";
  vehicleField.hidden = isPurchase;
}

function setPaymentMode(mode) {
  selectedPaymentMode = mode;
  document.querySelectorAll(".payment-button").forEach((button) => {
    const selected = button.dataset.payment === mode;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

async function updateTodaySummary() {
  try {
    const entries = await getEntriesByDate(localDateString());
    const totals = { service: 0, sale: 0, purchase: 0 };
    for (const entry of entries) {
      totals[entry.type] += entry.amount;
    }
    todaySummary.textContent =
      `Today so far: Service ${moneyFormatter.format(totals.service)} | ` +
      `Parts ${moneyFormatter.format(totals.sale)} | ` +
      `Purchase ${moneyFormatter.format(totals.purchase)}`;
    void refreshBackupReminder();
  } catch (error) {
    todaySummary.textContent = "Today’s totals could not be loaded.";
    showSaveError(error.message);
  }
}

function formatSelectedDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const parts = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).formatToParts(new Date(year, month - 1, day));
  const part = (type) => parts.find((item) => item.type === type).value;
  return `${part("weekday")}, ${part("day")} ${part("month")} ${part("year")}`;
}

function updateDateBar() {
  todayDateLabel.textContent = formatSelectedDate(selectedTodayDate);
  todayDatePicker.value = selectedTodayDate;
  nextDayButton.disabled = selectedTodayDate >= localDateString();
}

function addEntryDetail(parent, value, className = "") {
  if (!value) return;
  const detail = document.createElement("span");
  if (className) detail.className = className;
  detail.textContent = value;
  parent.append(detail);
}

function createTodayEntry(entry) {
  const item = document.createElement("li");
  item.className = "today-entry";

  const content = document.createElement("div");
  content.className = "today-entry-content";
  content.setAttribute("role", "button");
  content.tabIndex = 0;
  content.dataset.editId = String(entry.id);
  content.setAttribute("aria-label", `Edit ${entry.type} entry ${moneyFormatter.format(entry.amount)}`);

  const heading = document.createElement("span");
  heading.className = "today-entry-heading";
  const typeTag = document.createElement("span");
  typeTag.className = `entry-type-tag ${entry.type}`;
  typeTag.textContent = entry.type === "sale"
    ? "Parts Sale"
    : entry.type === "purchase" ? "Purchase" : "Service";
  const amount = document.createElement("strong");
  amount.className = "today-entry-amount";
  amount.textContent = moneyFormatter.format(entry.amount);
  heading.append(typeTag, amount);

  const details = document.createElement("span");
  details.className = "today-entry-details";
  addEntryDetail(details, entry.customerOrSupplier);
  if (entry.vehicleNumber) {
    const vehicle = document.createElement("button");
    vehicle.type = "button";
    vehicle.className = "vehicle-history-button";
    vehicle.dataset.vehicleSearch = entry.vehicleNumber;
    vehicle.textContent = entry.vehicleNumber;
    vehicle.setAttribute("aria-label", `View all records for vehicle ${entry.vehicleNumber}`);
    details.append(vehicle);
  }
  addEntryDetail(details, entry.description);
  const paymentLabel = entry.paymentMode === "upi"
    ? "UPI"
    : `${entry.paymentMode[0].toLocaleUpperCase("en-IN")}${entry.paymentMode.slice(1)}`;
  addEntryDetail(details, paymentLabel, "entry-payment-mode");

  content.append(heading);
  if (details.childElementCount) content.append(details);

  const removeButton = document.createElement("button");
  removeButton.className = "delete-entry-button";
  removeButton.type = "button";
  removeButton.dataset.deleteId = String(entry.id);
  removeButton.setAttribute("aria-label", `Delete ${entry.type} entry ${moneyFormatter.format(entry.amount)}`);
  removeButton.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg>';

  item.append(content, removeButton);
  return item;
}

async function refreshTodayView() {
  updateDateBar();
  todayLoadError.hidden = true;
  todayLoadError.textContent = "";

  try {
    const entries = await getEntriesByDate(selectedTodayDate);
    entries.sort((first, second) =>
      second.createdAt - first.createdAt || second.id - first.id,
    );

    const totals = { service: 0, sale: 0, purchase: 0 };
    for (const entry of entries) totals[entry.type] += entry.amount;
    document.querySelector("#service-total").textContent = moneyFormatter.format(totals.service);
    document.querySelector("#parts-total").textContent = moneyFormatter.format(totals.sale);
    document.querySelector("#income-total").textContent =
      moneyFormatter.format(totals.service + totals.sale);
    document.querySelector("#purchase-total").textContent = moneyFormatter.format(totals.purchase);
    document.querySelector("#service-count").textContent =
      String(entries.filter((entry) => entry.type === "service").length);
    document.querySelector("#entry-count").textContent =
      `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

    todayEntryList.replaceChildren(...entries.map(createTodayEntry));
    noEntries.hidden = entries.length !== 0;
  } catch (error) {
    todayEntryList.replaceChildren();
    noEntries.hidden = true;
    todayLoadError.textContent = error.message;
    todayLoadError.hidden = false;
  }
}

function getRecordsDateRange() {
  const today = localDateString();
  const currentMonth = today.slice(0, 7);
  const thisYear = `${today.slice(0, 4)}-01-01`;

  switch (recordsPeriod.value) {
    case "this-month":
      return { from: `${currentMonth}-01`, to: today };
    case "last-month": {
      const previousMonth = shiftMonth(currentMonth, -1);
      const { year, month } = getMonthParts(currentMonth);
      const lastDayPreviousMonth = localDateString(new Date(year, month - 1, 0));
      return { from: `${previousMonth}-01`, to: lastDayPreviousMonth };
    }
    case "last-3-months":
      return { from: `${shiftMonth(currentMonth, -2)}-01`, to: today };
    case "this-year":
      return { from: thisYear, to: today };
    case "custom":
      return { from: recordsFrom.value, to: recordsTo.value };
    case "all-time":
    default:
      return { from: "", to: "" };
  }
}

function getRecordSearchText(entry) {
  const search = recordsSearch.value.trim().toLocaleLowerCase("en-IN");
  if (!search) return true;
  const text = [
    entry.customerOrSupplier,
    entry.description,
  ].filter(Boolean).join(" ").toLocaleLowerCase("en-IN");
  const vehicle = (entry.vehicleNumber || "").replace(/\s+/g, "").toLocaleLowerCase("en-IN");
  return text.includes(search) || vehicle.includes(search.replace(/\s+/g, ""));
}

function getRecordsInCurrentFilter(entries) {
  const { from, to } = getRecordsDateRange();
  if (recordsPeriod.value === "custom" && (!from || !to)) return [];
  if (from && to && from > to) return [];

  return entries.filter((entry) =>
    (selectedRecordsType === "all" || entry.type === selectedRecordsType) &&
    (recordsPayment.value === "all" || entry.paymentMode === recordsPayment.value) &&
    (!from || entry.date >= from) &&
    (!to || entry.date <= to) &&
    getRecordSearchText(entry),
  );
}

function updateRecordsSummary(entries) {
  recordsCount.textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;
  const totals = { service: 0, sale: 0, purchase: 0 };
  for (const entry of entries) totals[entry.type] += entry.amount;
  const showIncome = selectedRecordsType === "all" || selectedRecordsType === "service" || selectedRecordsType === "sale";
  const items = [];
  if (selectedRecordsType === "all" || selectedRecordsType === "service") {
    items.push(["Service", totals.service, "service"]);
  }
  if (selectedRecordsType === "all" || selectedRecordsType === "sale") {
    items.push(["Parts Sale", totals.sale, "sale"]);
  }
  if (showIncome) {
    items.push(["Total Income", totals.service + totals.sale, "income"]);
  }
  if (selectedRecordsType === "all" || selectedRecordsType === "purchase") {
    items.push(["Purchases", totals.purchase, "purchase"]);
  }

  recordsTotals.replaceChildren(...items.map(([label, amount, type]) => {
    const item = document.createElement("div");
    item.className = `records-total ${type}`;
    const title = document.createElement("span");
    title.textContent = label;
    const value = document.createElement("strong");
    value.textContent = moneyFormatter.format(amount);
    item.append(title, value);
    return item;
  }));
}

function renderRecordGroups(entries) {
  const pageEntries = entries.slice(0, renderedRecordCount);
  const groups = new Map();
  const totalsByDate = new Map();
  for (const entry of entries) {
    if (!totalsByDate.has(entry.date)) totalsByDate.set(entry.date, 0);
    if (entry.type !== "purchase") {
      totalsByDate.set(entry.date, totalsByDate.get(entry.date) + entry.amount);
    }
  }
  for (const entry of pageEntries) {
    if (!groups.has(entry.date)) groups.set(entry.date, []);
    groups.get(entry.date).push(entry);
  }

  recordsGroups.replaceChildren(...[...groups.entries()].map(([date, dayEntries]) => {
    const group = document.createElement("section");
    group.className = "records-date-group";
    const heading = document.createElement("div");
    heading.className = "records-date-heading";
    const dateLabel = document.createElement("h3");
    dateLabel.textContent = formatSelectedDate(date);
    const dayTotal = document.createElement("strong");
    dayTotal.textContent = moneyFormatter.format(totalsByDate.get(date));
    heading.append(dateLabel, dayTotal);
    const list = document.createElement("ul");
    list.className = "today-entry-list";
    list.append(...dayEntries.map(createTodayEntry));
    group.append(heading, list);
    return group;
  }));

  recordsNoResults.hidden = entries.length !== 0;
  recordsLoadMore.hidden = renderedRecordCount >= entries.length;
  recordsLoadMoreSentinel.hidden = renderedRecordCount >= entries.length || entries.length === 0;
}

function applyRecordFilters({ resetScroll = false } = {}) {
  const range = getRecordsDateRange();
  if (recordsPeriod.value === "custom" && (!range.from || !range.to)) {
    recordsLoadError.textContent = "Choose both a start and end date for the custom range.";
    recordsLoadError.hidden = false;
  } else if (range.from && range.to && range.from > range.to) {
    recordsLoadError.textContent = "The start date must be on or before the end date.";
    recordsLoadError.hidden = false;
  } else {
    recordsLoadError.hidden = true;
    recordsLoadError.textContent = "";
  }
  filteredRecordEntries = getRecordsInCurrentFilter(allRecordEntries);
  filteredRecordEntries.sort((first, second) =>
    second.date.localeCompare(first.date) ||
    second.createdAt - first.createdAt ||
    second.id - first.id,
  );
  updateRecordsSummary(filteredRecordEntries);
  renderedRecordCount = Math.min(50, filteredRecordEntries.length);
  renderRecordGroups(filteredRecordEntries);
  recordsLoadError.hidden = true;
  if (resetScroll) window.scrollTo({ top: 0, behavior: "instant" });
}

let allRecordEntries = [];

async function refreshRecords({ preserveScroll = false, scrollY = window.scrollY } = {}) {
  const loadSequence = ++recordsLoadSequence;
  recordsLoadError.hidden = true;
  try {
    allRecordEntries = await getAllEntries();
    if (loadSequence !== recordsLoadSequence) return;
    applyRecordFilters();
    if (preserveScroll) window.scrollTo({ top: scrollY, behavior: "instant" });
  } catch (error) {
    if (loadSequence !== recordsLoadSequence) return;
    recordsLoadError.textContent = error.message;
    recordsLoadError.hidden = false;
  }
}

function scheduleRecordSearch() {
  window.clearTimeout(recordsSearchTimeout);
  recordsSearchTimeout = window.setTimeout(
    () => applyRecordFilters({ resetScroll: true }),
    300,
  );
}

function clearRecordFilters() {
  selectedRecordsType = "all";
  recordsPeriod.value = "this-month";
  recordsPayment.value = "all";
  recordsSearch.value = "";
  recordsFrom.value = "";
  recordsTo.value = "";
  recordsCustomRange.hidden = true;
  document.querySelectorAll(".records-type-button").forEach((button) => {
    const selected = button.dataset.recordType === "all";
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  void refreshRecords();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function searchVehicleHistory(vehicleNumber) {
  selectedRecordsType = "all";
  document.querySelectorAll(".records-type-button").forEach((button) => {
    const selected = button.dataset.recordType === "all";
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  recordsPeriod.value = "all-time";
  recordsCustomRange.hidden = true;
  recordsPayment.value = "all";
  recordsSearch.value = vehicleNumber;
  void refreshRecords().then(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

function getMonthParts(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return { year, month };
}

function shiftMonth(monthKey, offset) {
  const { year, month } = getMonthParts(monthKey);
  const date = new Date(year, month - 1 + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonth(monthKey, options = { month: "long", year: "numeric" }) {
  const { year, month } = getMonthParts(monthKey);
  return new Intl.DateTimeFormat("en-IN", options).format(new Date(year, month - 1, 1));
}

function createMonthTotals(entries) {
  const totals = { service: 0, sale: 0, purchase: 0, serviceCount: 0, activeDays: new Set() };
  for (const entry of entries) {
    if (entry.type === "service") {
      totals.service += entry.amount;
      totals.serviceCount += 1;
    } else if (entry.type === "sale") {
      totals.sale += entry.amount;
    } else if (entry.type === "purchase") {
      totals.purchase += entry.amount;
    }
    totals.activeDays.add(entry.date);
  }
  totals.income = totals.service + totals.sale;
  totals.net = totals.income - totals.purchase;
  totals.average = totals.activeDays.size ? totals.income / totals.activeDays.size : 0;
  return totals;
}

function formatCompactRupees(amount) {
  if (amount >= 10000000) return `${(amount / 10000000).toFixed(amount >= 100000000 ? 0 : 1).replace(/\.0$/, "")}Cr`;
  if (amount >= 100000) return `${(amount / 100000).toFixed(amount >= 1000000 ? 0 : 1).replace(/\.0$/, "")}L`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(amount >= 10000 ? 0 : 1).replace(/\.0$/, "")}K`;
  return String(Math.round(amount));
}

function updateMonthComparison(element, current, previous, previousMonth, hasPreviousData) {
  element.textContent = "";
  element.classList.remove("comparison-up", "comparison-down");
  if (!hasPreviousData) return;

  const previousLabel = formatMonth(previousMonth, { month: "short" });
  if (previous === 0) {
    if (current > 0) {
      element.textContent = `New vs ${previousLabel}`;
      element.classList.add("comparison-up");
    }
    return;
  }

  const change = ((current - previous) / previous) * 100;
  const direction = change > 0 ? "up" : change < 0 ? "down" : "same";
  element.textContent = `${change > 0 ? "▲" : change < 0 ? "▼" : "•"} ${Math.abs(Math.round(change))}% vs ${previousLabel}`;
  if (direction === "up") element.classList.add("comparison-up");
  if (direction === "down") element.classList.add("comparison-down");
}

function drawDailyChart(dailyTotals) {
  const context = dailyChart.getContext("2d");
  if (!context) {
    chartDayDetails.textContent = "The daily chart is not available in this browser.";
    return;
  }

  const bounds = dailyChart.getBoundingClientRect();
  if (!bounds.width) return;

  const { year, month } = getMonthParts(selectedDashboardMonth);
  const dayCount = new Date(year, month, 0).getDate();
  const width = Math.floor(bounds.width);
  const height = 220;
  const ratio = window.devicePixelRatio || 1;
  dailyChart.width = Math.round(width * ratio);
  dailyChart.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const left = 42;
  const right = 7;
  const top = 12;
  const bottom = 28;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const maxTotal = Math.max(1, ...dailyTotals.map((day) => day.service + day.sale));
  const axisMaximum = Math.ceil(maxTotal / 4 / 1000) * 1000 * 4 || 1000;

  context.font = "10px system-ui, sans-serif";
  context.textBaseline = "middle";
  context.textAlign = "right";
  for (let tick = 0; tick <= 4; tick += 1) {
    const y = top + plotHeight - (plotHeight * tick) / 4;
    const value = (axisMaximum * tick) / 4;
    context.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--border").trim();
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(left, Math.round(y) + 0.5);
    context.lineTo(width - right, Math.round(y) + 0.5);
    context.stroke();
    context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim();
    context.fillText(formatCompactRupees(value), left - 6, y);
  }

  const columnWidth = plotWidth / dayCount;
  const barWidth = Math.max(2, columnWidth * 0.68);
  for (let index = 0; index < dayCount; index += 1) {
    const day = dailyTotals[index];
    const x = left + index * columnWidth + (columnWidth - barWidth) / 2;
    const serviceHeight = (day.service / axisMaximum) * plotHeight;
    const saleHeight = (day.sale / axisMaximum) * plotHeight;
    const baseline = top + plotHeight;
    context.fillStyle = "#16a34a";
    context.fillRect(x, baseline - serviceHeight, barWidth, serviceHeight);
    context.fillStyle = "#2563eb";
    context.fillRect(x, baseline - serviceHeight - saleHeight, barWidth, saleHeight);
    context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim();
    context.font = "8px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "top";
    context.fillText(String(index + 1), left + index * columnWidth + columnWidth / 2, baseline + 5);
  }

  dashboardChartData = dailyTotals;
  dailyChart.dataset.left = String(left);
  dailyChart.dataset.plotWidth = String(plotWidth);
}

function renderMonthTable(monthKeys, totalsByMonth) {
  const sums = { service: 0, sale: 0, income: 0, purchase: 0 };
  const rows = monthKeys.map((monthKey) => {
    const totals = totalsByMonth.get(monthKey) || createMonthTotals([]);
    sums.service += totals.service;
    sums.sale += totals.sale;
    sums.income += totals.income;
    sums.purchase += totals.purchase;

    const row = document.createElement("tr");
    row.dataset.month = monthKey;
    row.tabIndex = 0;
    row.setAttribute("aria-label", `Show ${formatMonth(monthKey)} dashboard`);
    const values = [
      formatMonth(monthKey, { month: "short", year: "numeric" }),
      moneyFormatter.format(totals.service),
      moneyFormatter.format(totals.sale),
      moneyFormatter.format(totals.income),
      moneyFormatter.format(totals.purchase),
    ];
    for (const [index, value] of values.entries()) {
      const cell = document.createElement("td");
      cell.textContent = value;
      if (index > 0) cell.className = "money-cell";
      row.append(cell);
    }
    return row;
  });
  monthTableBody.replaceChildren(...rows);

  const totalRow = document.createElement("tr");
  for (const [index, value] of [
    "Total",
    moneyFormatter.format(sums.service),
    moneyFormatter.format(sums.sale),
    moneyFormatter.format(sums.income),
    moneyFormatter.format(sums.purchase),
  ].entries()) {
    const cell = document.createElement("th");
    cell.scope = "row";
    cell.textContent = value;
    if (index > 0) cell.className = "money-cell";
    totalRow.append(cell);
  }
  monthTableFoot.replaceChildren(totalRow);
}

async function refreshDashboard() {
  dashboardLoadError.hidden = true;
  dashboardLoadError.textContent = "";
  const currentMonth = localDateString().slice(0, 7);
  selectedMonthLabel.textContent = formatMonth(selectedDashboardMonth);
  nextMonthButton.disabled = selectedDashboardMonth >= currentMonth;

  try {
    const monthKeys = Array.from({ length: 12 }, (_, index) =>
      shiftMonth(selectedDashboardMonth, -index),
    );
    const entriesByMonth = await Promise.all(
      monthKeys.map((monthKey) => getEntriesByMonth(monthKey)),
    );
    const totalsByMonth = new Map(
      monthKeys.map((monthKey, index) => [
        monthKey,
        createMonthTotals(entriesByMonth[index]),
      ]),
    );
    const selectedEntries = entriesByMonth[0];
    const totals = totalsByMonth.get(selectedDashboardMonth);
    const previousMonth = shiftMonth(selectedDashboardMonth, -1);
    const previousTotals = totalsByMonth.get(previousMonth) || createMonthTotals([]);
    const hasPreviousData = (entriesByMonth[1] || []).length > 0;

    document.querySelector("#dashboard-service").textContent = moneyFormatter.format(totals.service);
    document.querySelector("#dashboard-sales").textContent = moneyFormatter.format(totals.sale);
    document.querySelector("#dashboard-income").textContent = moneyFormatter.format(totals.income);
    document.querySelector("#dashboard-purchases").textContent = moneyFormatter.format(totals.purchase);
    document.querySelector("#dashboard-service-count").textContent = String(totals.serviceCount);
    document.querySelector("#dashboard-daily-average").textContent = moneyFormatter.format(totals.average);
    document.querySelector("#dashboard-cash-flow").textContent = moneyFormatter.format(totals.net);
    document.querySelector("#cash-flow-card").classList.toggle("negative", totals.net < 0);

    updateMonthComparison(document.querySelector("#service-comparison"), totals.service, previousTotals.service, previousMonth, hasPreviousData);
    updateMonthComparison(document.querySelector("#sales-comparison"), totals.sale, previousTotals.sale, previousMonth, hasPreviousData);
    updateMonthComparison(document.querySelector("#income-comparison"), totals.income, previousTotals.income, previousMonth, hasPreviousData);
    updateMonthComparison(document.querySelector("#purchases-comparison"), totals.purchase, previousTotals.purchase, previousMonth, hasPreviousData);

    const { year, month } = getMonthParts(selectedDashboardMonth);
    const dayCount = new Date(year, month, 0).getDate();
    const dailyTotals = Array.from({ length: dayCount }, () => ({ service: 0, sale: 0 }));
    for (const entry of selectedEntries) {
      const dayIndex = Number(entry.date.slice(-2)) - 1;
      if (dailyTotals[dayIndex]) {
        if (entry.type === "service") dailyTotals[dayIndex].service += entry.amount;
        if (entry.type === "sale") dailyTotals[dayIndex].sale += entry.amount;
      }
    }
    drawDailyChart(dailyTotals);
    chartDayDetails.textContent = "Tap a bar to see that day’s totals.";
    renderMonthTable(monthKeys, totalsByMonth);
  } catch (error) {
    dashboardLoadError.textContent = error.message;
    dashboardLoadError.hidden = false;
  }
}

function formatIndianNumber(value) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function exportPeriodBounds() {
  const today = localDateString();
  const thisMonth = today.slice(0, 7);
  if (exportPeriod.value === "this-month") {
    return { from: `${thisMonth}-01`, to: today };
  }
  if (exportPeriod.value === "last-month") {
    const month = shiftMonth(thisMonth, -1);
    const [year, monthNumber] = month.split("-").map(Number);
    return {
      from: `${month}-01`,
      to: `${month}-${String(new Date(year, monthNumber, 0).getDate()).padStart(2, "0")}`,
    };
  }
  if (exportPeriod.value === "month") {
    const month = exportMonthInput.value;
    if (!month) return null;
    const [year, monthNumber] = month.split("-").map(Number);
    return {
      from: `${month}-01`,
      to: `${month}-${String(new Date(year, monthNumber, 0).getDate()).padStart(2, "0")}`,
    };
  }
  if (exportPeriod.value === "custom") {
    if (!exportFromInput.value || !exportToInput.value) return null;
    if (exportFromInput.value > exportToInput.value) {
      return { invalid: "The start date must be on or before the end date." };
    }
    return { from: exportFromInput.value, to: exportToInput.value };
  }
  return { from: "", to: "" };
}

function getFilteredExportEntries(entries = exportEntries) {
  const bounds = exportPeriodBounds();
  if (!bounds) return { entries: [], bounds: null, error: "Choose a month or complete both dates." };
  if (bounds.invalid) return { entries: [], bounds, error: bounds.invalid };
  const matching = entries.filter((entry) => {
    if (bounds.from && entry.date < bounds.from) return false;
    if (bounds.to && entry.date > bounds.to) return false;
    return exportType.value === "all" || entry.type === exportType.value;
  });
  return { entries: matching, bounds };
}

function updateExportControls(entries) {
  const result = getFilteredExportEntries(entries);
  const valid = !result.error;
  const typeNames = { service: "Service", sale: "Parts Sale", purchase: "Purchase" };
  if (!valid) {
    exportPreview.textContent = result.error;
  } else if (result.entries.length === 0) {
    exportPreview.textContent = "No entries for this period";
  } else {
    const income = result.entries.reduce(
      (total, entry) => total + (entry.type === "service" || entry.type === "sale" ? entry.amount : 0),
      0,
    );
    exportPreview.textContent =
      `${result.entries.length} ${result.entries.length === 1 ? "entry" : "entries"}, ` +
      `Total income Rs. ${formatIndianNumber(income)}`;
  }
  exportButtons.forEach((button) => {
    button.disabled = !valid || result.entries.length === 0;
  });
  return result;
}

async function refreshExport() {
  const sequence = ++exportLoadSequence;
  exportError.hidden = true;
  exportError.textContent = "";
  exportPreview.textContent = "Loading export preview…";
  exportButtons.forEach((button) => { button.disabled = true; });
  try {
    const entries = await getAllEntries();
    if (sequence !== exportLoadSequence) return;
    exportEntries = entries;
    updateExportControls();
  } catch (error) {
    if (sequence !== exportLoadSequence) return;
    exportPreview.textContent = "Export preview could not be loaded.";
    exportError.textContent = `Could not read saved entries: ${error.message}`;
    exportError.hidden = false;
  }
}

function exportDateLabel(dateString) {
  return formatSelectedDate(dateString);
}

function exportMonthLabel(monthString) {
  const [year, month] = monthString.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" })
    .format(new Date(year, month - 1, 1));
}

function getExportExtent(entries, bounds) {
  const dates = entries.map((entry) => entry.date).sort();
  return {
    from: bounds.from || dates[0] || localDateString(),
    to: bounds.to || dates[dates.length - 1] || localDateString(),
  };
}

function exportFileDatePart(entries, bounds) {
  const { from, to } = getExportExtent(entries, bounds);
  if (from.slice(0, 7) === to.slice(0, 7)) return from.slice(0, 7);
  return `${from}-to-${to}`;
}

function calculateExportTotals(entries) {
  const totals = { service: 0, sale: 0, purchase: 0, income: 0, jobs: 0 };
  for (const entry of entries) {
    totals[entry.type] += entry.amount;
    if (entry.type === "service") totals.jobs += 1;
    if (entry.type === "service" || entry.type === "sale") totals.income += entry.amount;
  }
  totals.net = totals.income - totals.purchase;
  return totals;
}

function exportMonthlyTotals(entries) {
  const months = new Map();
  for (const entry of entries) {
    if (!months.has(entry.month)) {
      months.set(entry.month, { service: 0, sale: 0, purchase: 0, income: 0 });
    }
    const totals = months.get(entry.month);
    totals[entry.type] += entry.amount;
    if (entry.type === "service" || entry.type === "sale") totals.income += entry.amount;
  }
  return [...months.entries()].sort(([monthA], [monthB]) => monthA.localeCompare(monthB));
}

function getShopDetails() {
  try {
    return {
      name: localStorage.getItem("garageBook.shopName")?.trim() || "Garage Book",
      phone: localStorage.getItem("garageBook.shopPhone")?.trim() || "",
    };
  } catch (error) {
    throw new Error(`Could not read shop details: ${error.message}`);
  }
}

function saveShopDetails() {
  shopDetailsStatus.textContent = "";
  try {
    localStorage.setItem("garageBook.shopName", shopNameInput.value.trim());
    localStorage.setItem("garageBook.shopPhone", shopPhoneInput.value.trim());
    shopDetailsStatus.textContent = "Shop details saved on this device.";
  } catch (error) {
    shopDetailsStatus.textContent = `Could not save shop details: ${error.message}`;
  }
}

function loadShopDetails() {
  try {
    shopNameInput.value = localStorage.getItem("garageBook.shopName") || "";
    shopPhoneInput.value = localStorage.getItem("garageBook.shopPhone") || "";
  } catch (error) {
    shopDetailsStatus.textContent = `Could not load shop details: ${error.message}`;
  }
}

function downloadBackupFile() {
  if (!latestBackupBlob || !latestBackupName) {
    throw new Error("Create a backup before downloading it.");
  }
  const url = URL.createObjectURL(latestBackupBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = latestBackupName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function createBackup({ download = false, share = true } = {}) {
  createBackupButton.disabled = true;
  backupStatus.textContent = "Creating backup…";

  try {
    const entries = await getAllEntries();
    const now = new Date();
    const shopSettings = {
      shopName: localStorage.getItem("garageBook.shopName") ?? "",
      phoneNumber: localStorage.getItem("garageBook.shopPhone") ?? "",
    };
    const backup = {
      appName: "GarageBook",
      formatVersion: 1,
      createdAt: now.toISOString(),
      settings: shopSettings,
      totalEntries: entries.length,
      entries,
    };
    const timestamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
    const time = `${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
    latestBackupName = `GarageBook-Backup-${timestamp}-${time}.txt`;
    latestBackupBlob = new Blob([JSON.stringify(backup, null, 2)], { type: "text/plain" });
    downloadBackupButton.hidden = false;
    localStorage.setItem("garageBook.lastBackup", JSON.stringify({
      createdAt: now.getTime(),
      entryCount: entries.length,
    }));
    renderLastBackup();
    await refreshBackupReminder();

    if (download) {
      downloadBackupFile();
      backupStatus.textContent = "Backup created and downloaded.";
      return backup;
    }

    const file = new File([latestBackupBlob], latestBackupName, { type: "text/plain" });
    let canShareFiles = false;
    try {
      canShareFiles = share &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] });
    } catch (error) {
      backupStatus.textContent = `Backup created. Sharing is unavailable: ${error.message}`;
    }

    if (canShareFiles) {
      try {
        await navigator.share({ files: [file], title: "GarageBook Backup" });
        backupStatus.textContent = "Backup created. Share menu opened.";
      } catch (error) {
        backupStatus.textContent = error.name === "AbortError"
          ? "Share cancelled. Your backup is ready to download."
          : `Backup created, but the share menu could not be opened: ${error.message}`;
      }
    } else {
      downloadBackupFile();
      backupStatus.textContent = "Backup created and downloaded. Use Download to save another copy.";
    }
    return backup;
  } catch (error) {
    backupStatus.textContent = `Could not create backup: ${error.message}`;
    throw error;
  } finally {
    createBackupButton.disabled = false;
  }
}

function validateBackupDocument(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("The backup must contain a JSON object.");
  }
  if (value.appName !== "GarageBook") {
    throw new Error('This file is not a GarageBook backup (appName must be "GarageBook").');
  }
  if (value.formatVersion !== 1) {
    throw new Error("This backup format version is not supported.");
  }
  if (!Number.isFinite(new Date(value.createdAt).getTime())) {
    throw new Error("The backup creation date is missing or invalid.");
  }
  if (!Array.isArray(value.entries)) {
    throw new Error("The backup must contain an entries array.");
  }
  if (!value.settings || typeof value.settings !== "object" || Array.isArray(value.settings)) {
    throw new Error("The backup is missing its shop settings.");
  }
  for (const [field, label] of [["shopName", "shop name"], ["phoneNumber", "phone number"]]) {
    if (typeof value.settings[field] !== "string") {
      throw new Error(`The backup ${label} must be text.`);
    }
  }

  const entries = value.entries.map((entry, index) => {
    const entryNumber = index + 1;
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new Error(`Entry ${entryNumber} must be an object.`);
    }
    if (typeof entry.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
      throw new Error(`Entry ${entryNumber} must have a date in YYYY-MM-DD format.`);
    }
    const entryDate = new Date(`${entry.date}T00:00:00Z`);
    if (Number.isNaN(entryDate.getTime()) || entryDate.toISOString().slice(0, 10) !== entry.date) {
      throw new Error(`Entry ${entryNumber} has an invalid calendar date.`);
    }
    if (!["service", "sale", "purchase"].includes(entry.type)) {
      throw new Error(`Entry ${entryNumber} type must be service, sale, or purchase.`);
    }
    if (typeof entry.amount !== "number" || !Number.isFinite(entry.amount) || entry.amount <= 0) {
      throw new Error(`Entry ${entryNumber} amount must be a number greater than 0.`);
    }
    let createdAt = entry.createdAt;
    if (createdAt == null) {
      createdAt = Date.UTC(
        entryDate.getUTCFullYear(),
        entryDate.getUTCMonth(),
        entryDate.getUTCDate(),
      ) + index;
    } else if (!Number.isFinite(createdAt)) {
      throw new Error(`Entry ${entryNumber} has an invalid creation time.`);
    }
    if (entry.paymentMode != null && !["cash", "upi", "card"].includes(entry.paymentMode)) {
      throw new Error(`Entry ${entryNumber} has an invalid payment mode.`);
    }
    for (const field of ["customerOrSupplier", "vehicleNumber", "description"]) {
      if (entry[field] != null && typeof entry[field] !== "string") {
        throw new Error(`Entry ${entryNumber} ${field} must be text.`);
      }
    }
    return {
      date: entry.date,
      type: entry.type,
      amount: entry.amount,
      createdAt,
      paymentMode: entry.paymentMode || "cash",
      customerOrSupplier: entry.customerOrSupplier || "",
      vehicleNumber: entry.vehicleNumber || "",
      description: entry.description || "",
    };
  });

  if (value.totalEntries != null && value.totalEntries !== entries.length) {
    throw new Error("The backup entry count does not match the entries array.");
  }
  return {
    createdAt: value.createdAt,
    settings: value.settings,
    entries,
  };
}

async function readRestoreFile() {
  const file = restoreFileInput.files?.[0];
  if (!file) return;

  pendingRestore = undefined;
  restoreError.hidden = true;
  restoreError.textContent = "";
  restoreStatus.textContent = "";
  restoreSummary.hidden = true;
  replaceConfirmation.hidden = true;
  try {
    const content = await file.text();
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error("The selected file is not valid JSON.");
    }
    pendingRestore = validateBackupDocument(parsed);
    const dates = pendingRestore.entries.map((entry) => entry.date).sort();
    const dateRange = dates.length
      ? `${dates[0]} to ${dates[dates.length - 1]}`
      : "No entry dates";
    const entryCount = pendingRestore.entries.length;
    const income = pendingRestore.entries.reduce(
      (total, entry) => total + (entry.type === "purchase" ? 0 : entry.amount),
      0,
    );
    restoreSummaryText.textContent =
      `Backup date: ${formatBackupDate(pendingRestore.createdAt)} · ` +
      `${entryCount} ${entryCount === 1 ? "entry" : "entries"} · Date range: ${dateRange} · ` +
      `Total income: ${moneyFormatter.format(income)}`;
    restoreSummary.hidden = false;
  } catch (error) {
    restoreError.textContent = error.message;
    restoreError.hidden = false;
  } finally {
    restoreFileInput.value = "";
  }
}

function restoreShopSettings(settings) {
  const previousName = localStorage.getItem("garageBook.shopName");
  const previousPhone = localStorage.getItem("garageBook.shopPhone");
  try {
    localStorage.setItem("garageBook.shopName", settings.shopName);
    localStorage.setItem("garageBook.shopPhone", settings.phoneNumber);
  } catch (error) {
    try {
      if (previousName === null) localStorage.removeItem("garageBook.shopName");
      else localStorage.setItem("garageBook.shopName", previousName);
      if (previousPhone === null) localStorage.removeItem("garageBook.shopPhone");
      else localStorage.setItem("garageBook.shopPhone", previousPhone);
    } catch (rollbackError) {
      throw new Error(`Could not restore shop settings: ${error.message}. Could not roll them back: ${rollbackError.message}`);
    }
    throw new Error(`Could not restore shop settings: ${error.message}`);
  }
}

async function refreshAfterRestore() {
  await Promise.all([
    updateTodaySummary(),
    refreshTodayView(),
    refreshDashboard(),
    refreshRecords(),
    refreshExport(),
    updateStorageInfo(),
    refreshBackupReminder(),
  ]);
}

async function restorePendingBackup(replace) {
  if (!pendingRestore) return;
  mergeBackupButton.disabled = true;
  confirmReplaceButton.disabled = true;
  restoreError.hidden = true;
  restoreError.textContent = "";
  restoreStatus.textContent = replace ? "Replacing data…" : "Merging backup…";

  const previousName = localStorage.getItem("garageBook.shopName");
  const previousPhone = localStorage.getItem("garageBook.shopPhone");
  try {
    restoreShopSettings(pendingRestore.settings);
    let result;
    try {
      result = await restoreEntries(pendingRestore.entries, replace);
    } catch (error) {
      if (previousName === null) localStorage.removeItem("garageBook.shopName");
      else localStorage.setItem("garageBook.shopName", previousName);
      if (previousPhone === null) localStorage.removeItem("garageBook.shopPhone");
      else localStorage.setItem("garageBook.shopPhone", previousPhone);
      throw error;
    }

    const summary = replace
      ? `Replaced all data with ${result.added} ${result.added === 1 ? "entry" : "entries"}.`
      : `Added ${result.added} ${result.added === 1 ? "entry" : "entries"}; skipped ${result.skipped} duplicate${result.skipped === 1 ? "" : "s"}.`;
    restoreStatus.textContent = summary;
    pendingRestore = undefined;
    restoreSummary.hidden = true;
    replaceConfirmation.hidden = true;
    replaceConfirmationInput.value = "";
    loadShopDetails();
    window.clearTimeout(undoTimeout);
    pendingDeletedEntry = undefined;
    deleteNotice.hidden = true;
    await refreshAfterRestore();
  } catch (error) {
    restoreError.textContent = `Could not restore backup: ${error.message}`;
    restoreError.hidden = false;
    restoreStatus.textContent = "";
  } finally {
    mergeBackupButton.disabled = false;
    confirmReplaceButton.disabled = false;
  }
}

async function updateStorageInfo() {
  try {
    const entries = await getAllEntries();
    const oldestEntry = entries.reduce((oldest, entry) =>
      !oldest || entry.date < oldest.date ? entry : oldest, undefined);
    let usageText = "Usage unavailable";
    try {
      if (typeof navigator.storage?.estimate === "function") {
        const estimate = await navigator.storage.estimate();
        if (Number.isFinite(estimate.usage)) {
          usageText = estimate.usage >= 1024 * 1024
            ? `${(estimate.usage / (1024 * 1024)).toFixed(2)} MB`
            : `${(estimate.usage / 1024).toFixed(1)} KB`;
        }
      }
    } catch (error) {
      usageText = `Usage unavailable (${error.message})`;
    }

    let persistenceText = "Status unavailable";
    let isPersistent;
    try {
      if (typeof navigator.storage?.persisted === "function") {
        isPersistent = await navigator.storage.persisted();
        persistenceText = isPersistent ? "Yes" : "No";
      }
    } catch (error) {
      persistenceText = `Status unavailable (${error.message})`;
    }

    storageInfo.textContent =
      `${entries.length} ${entries.length === 1 ? "entry" : "entries"} · ` +
      `Oldest entry: ${oldestEntry ? oldestEntry.date : "None"} · ` +
      `Storage used: ${usageText} · Persistent storage: ${persistenceText}`;
    storagePersistenceWarning.hidden = isPersistent !== false;
  } catch (error) {
    storageInfo.textContent = `Could not load storage information: ${error.message}`;
    storagePersistenceWarning.hidden = true;
  }
}

async function deleteAllData() {
  if (deleteConfirmationInput.value !== "DELETE") {
    deleteAllStatus.textContent = "Type DELETE exactly to confirm.";
    return;
  }

  deleteAllDataButton.disabled = true;
  deleteAllStatus.textContent = "Creating a safety backup…";
  try {
    const backup = await createBackup({ download: true, share: false });
    const previousName = localStorage.getItem("garageBook.shopName");
    const previousPhone = localStorage.getItem("garageBook.shopPhone");
    try {
      localStorage.removeItem("garageBook.shopName");
      localStorage.removeItem("garageBook.shopPhone");
      await restoreEntries([], true);
    } catch (error) {
      if (previousName === null) localStorage.removeItem("garageBook.shopName");
      else localStorage.setItem("garageBook.shopName", previousName);
      if (previousPhone === null) localStorage.removeItem("garageBook.shopPhone");
      else localStorage.setItem("garageBook.shopPhone", previousPhone);
      throw error;
    }

    deleteConfirmationInput.value = "";
    deleteAllStatus.textContent = `Safety backup downloaded. Deleted ${backup.totalEntries} ${backup.totalEntries === 1 ? "entry" : "entries"}.`;
    loadShopDetails();
    window.clearTimeout(undoTimeout);
    pendingDeletedEntry = undefined;
    deleteNotice.hidden = true;
    await refreshAfterRestore();
  } catch (error) {
    deleteAllStatus.textContent = `Could not delete all data: ${error.message}`;
  } finally {
    deleteAllDataButton.disabled = false;
  }
}

function createPdfReport(entries, bounds) {
  const PdfConstructor = window.jspdf?.jsPDF;
  if (!PdfConstructor) throw new Error("The local PDF library could not be loaded.");
  const doc = new PdfConstructor({ orientation: "portrait", unit: "mm", format: "a4" });
  if (typeof doc.autoTable !== "function") {
    throw new Error("The local PDF table plugin could not be loaded.");
  }
  const shop = getShopDetails();
  const totals = calculateExportTotals(entries);
  const extent = getExportExtent(entries, bounds);
  const singleMonth = extent.from.slice(0, 7) === extent.to.slice(0, 7);
  const reportTitle = singleMonth
    ? `Monthly Report - ${exportMonthLabel(extent.from.slice(0, 7))}`
    : `Report: ${exportDateLabel(extent.from)} to ${exportDateLabel(extent.to)}`;
  const margin = 14;
  let y = 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(shop.name, margin, y);
  y += 6;
  if (shop.phone) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(shop.phone, margin, y);
    y += 5;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(reportTitle, margin, y + 1);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Created ${exportDateLabel(localDateString())}`, margin, y + 7);
  y += 13;

  doc.setDrawColor(220, 226, 235);
  doc.setFillColor(247, 249, 252);
  doc.roundedRect(margin, y, 182, 38, 2, 2, "FD");
  doc.setFontSize(9);
  const summaryRows = [
    ["Service income", `Rs. ${formatIndianNumber(totals.service)}`],
    ["Parts sales", `Rs. ${formatIndianNumber(totals.sale)}`],
    ["Total income", `Rs. ${formatIndianNumber(totals.income)}`],
    ["Purchases", `Rs. ${formatIndianNumber(totals.purchase)}`],
    ["Cash In - Cash Out", `Rs. ${formatIndianNumber(totals.net)}`],
    ["Service jobs", String(totals.jobs)],
  ];
  summaryRows.forEach(([label, value], index) => {
    const column = index < 3 ? 0 : 1;
    const row = index % 3;
    const x = margin + 6 + column * 90;
    const rowY = y + 8 + row * 10;
    doc.setFont("helvetica", "normal");
    doc.text(label, x, rowY);
    doc.setFont("helvetica", "bold");
    doc.text(value, x + 47, rowY, { align: "right" });
  });
  y += 45;

  const monthly = exportMonthlyTotals(entries);
  const spansMonths = extent.from.slice(0, 7) !== extent.to.slice(0, 7);
  if (spansMonths) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Month-wise summary", margin, y);
    doc.autoTable({
      startY: y + 3,
      head: [["Month", "Service", "Parts Sale", "Total Income", "Purchases"]],
      body: monthly.map(([month, values]) => [
        exportMonthLabel(month),
        `Rs. ${formatIndianNumber(values.service)}`,
        `Rs. ${formatIndianNumber(values.sale)}`,
        `Rs. ${formatIndianNumber(values.income)}`,
        `Rs. ${formatIndianNumber(values.purchase)}`,
      ]),
      foot: [[
        "Total",
        `Rs. ${formatIndianNumber(totals.service)}`,
        `Rs. ${formatIndianNumber(totals.sale)}`,
        `Rs. ${formatIndianNumber(totals.income)}`,
        `Rs. ${formatIndianNumber(totals.purchase)}`,
      ]],
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [30, 64, 100] },
      footStyles: { fillColor: [235, 239, 245], textColor: [23, 32, 51], fontStyle: "bold" },
      margin: { left: margin, right: margin },
    });
    y = doc.lastAutoTable.finalY + 9;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Entries", margin, y);
  const ordered = [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  doc.autoTable({
    startY: y + 3,
    head: [["Date", "Type", "Name", "Vehicle No.", "Description", "Payment", "Amount"]],
    body: ordered.map((entry) => [
      entry.date,
      entry.type === "sale" ? "Parts Sale" : entry.type[0].toUpperCase() + entry.type.slice(1),
      entry.customerOrSupplier || "",
      entry.vehicleNumber || "",
      entry.description || "",
      entry.paymentMode.toUpperCase(),
      `Rs. ${formatIndianNumber(entry.amount)}`,
    ]),
    theme: "grid",
    styles: { font: "helvetica", fontSize: 7, cellPadding: 1.6, overflow: "linebreak" },
    headStyles: { fillColor: [30, 64, 100] },
    margin: { top: 14, left: margin, right: margin, bottom: 17 },
    showHead: "everyPage",
    didParseCell(data) {
      if (data.section !== "body" || data.column.index !== 1) return;
      const fills = {
        Service: [220, 252, 231],
        "Parts Sale": [219, 234, 254],
        Purchase: [255, 237, 213],
      };
      data.cell.styles.fillColor = fills[data.cell.raw] || [255, 255, 255];
      data.cell.styles.textColor = [23, 32, 51];
    },
  });
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`Page ${page} of ${pages}`, 196, 287, { align: "right" });
  }
  return {
    blob: doc.output("blob"),
    filename: `GarageBook-Report-${exportFileDatePart(entries, bounds)}.pdf`,
  };
}

function drawExportImage(entries, bounds) {
  const width = 1080;
  const padding = 64;
  const shop = getShopDetails();
  const totals = calculateExportTotals(entries);
  const extent = getExportExtent(entries, bounds);
  const monthly = exportMonthlyTotals(entries);
  const singleMonth = extent.from.slice(0, 7) === extent.to.slice(0, 7);
  const chartHeight = 260;
  const height = singleMonth ? 850 : 850;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the summary image.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.fillStyle = "#172033";
  context.font = "700 48px system-ui, sans-serif";
  context.fillText(shop.name, padding, 82);
  if (shop.phone) {
    context.fillStyle = "#647086";
    context.font = "24px system-ui, sans-serif";
    context.fillText(shop.phone, padding, 120);
  }
  const periodLabel = singleMonth
    ? exportMonthLabel(extent.from.slice(0, 7))
    : `${exportDateLabel(extent.from)} to ${exportDateLabel(extent.to)}`;
  context.fillStyle = "#647086";
  context.font = "28px system-ui, sans-serif";
  context.fillText(periodLabel, padding, shop.phone ? 164 : 132);

  const cardY = shop.phone ? 190 : 158;
  const cardHeight = 84;
  const cardGap = 12;
  const imageSummary = [
    ["Service", totals.service, "#15803d"],
    ["Parts Sale", totals.sale, "#1d4ed8"],
    ["Total Income", totals.income, "#166534"],
    ["Purchases", totals.purchase, "#c2410c"],
    ["Cash In - Cash Out", totals.net, totals.net >= 0 ? "#15803d" : "#b42318"],
  ];
  imageSummary.forEach(([label, value, color], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = padding + column * 480;
    const y = cardY + row * (cardHeight + cardGap);
    context.fillStyle = "#f3f5f9";
    context.beginPath();
    context.roundRect(x, y, 440, cardHeight, 16);
    context.fill();
    context.fillStyle = "#647086";
    context.font = "22px system-ui, sans-serif";
    context.fillText(label, x + 22, y + 30);
    context.fillStyle = color;
    context.font = "700 32px system-ui, sans-serif";
    context.fillText(`₹${formatIndianNumber(value)}`, x + 22, y + 68);
  });

  const chartTop = cardY + 3 * (cardHeight + cardGap) + 10;
  context.fillStyle = "#172033";
  context.font = "700 28px system-ui, sans-serif";
  context.fillText(singleMonth ? "Daily income" : "Month-wise income", padding, chartTop);
  const plotTop = chartTop + 28;
  const plotBottom = plotTop + chartHeight - 42;
  const plotLeft = padding + 36;
  const plotRight = width - padding;
  const plotWidth = plotRight - plotLeft;
  const labels = singleMonth
    ? (() => {
      const groups = new Map();
      for (const entry of entries) {
        const day = Number(entry.date.slice(-2));
        if (!groups.has(day)) groups.set(day, { service: 0, sale: 0 });
        if (entry.type === "service") groups.get(day).service += entry.amount;
        if (entry.type === "sale") groups.get(day).sale += entry.amount;
      }
      const [year, month] = extent.from.slice(0, 7).split("-").map(Number);
      return Array.from({ length: new Date(year, month, 0).getDate() }, (_, index) => {
        const values = groups.get(index + 1) || { service: 0, sale: 0 };
        return { label: String(index + 1), ...values };
      });
    })()
    : monthly.map(([month, values]) => ({
      label: new Intl.DateTimeFormat("en-IN", { month: "short" })
        .format(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1)),
      service: values.service,
      sale: values.sale,
    }));
  const maxValue = Math.max(1, ...labels.map((item) => item.service + item.sale));
  context.strokeStyle = "#d9dee8";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(plotLeft, plotTop);
  context.lineTo(plotLeft, plotBottom);
  context.lineTo(plotRight, plotBottom);
  context.stroke();
  const slot = plotWidth / Math.max(labels.length, 1);
  const barWidth = Math.max(5, Math.min(24, slot * 0.62));
  labels.forEach((item, index) => {
    const x = plotLeft + slot * index + (slot - barWidth) / 2;
    const serviceHeight = (item.service / maxValue) * (chartHeight - 54);
    const saleHeight = (item.sale / maxValue) * (chartHeight - 54);
    context.fillStyle = "#16a34a";
    context.fillRect(x, plotBottom - serviceHeight, barWidth, serviceHeight);
    context.fillStyle = "#2563eb";
    context.fillRect(x, plotBottom - serviceHeight - saleHeight, barWidth, saleHeight);
    if (labels.length <= 31 && (index % 2 === 0 || labels.length < 18) ||
      labels.length > 31) {
      context.fillStyle = "#647086";
      context.font = labels.length > 31 ? "16px system-ui, sans-serif" : "14px system-ui, sans-serif";
      context.textAlign = "center";
      context.fillText(item.label, x + barWidth / 2, plotBottom + 23);
    }
  });
  context.textAlign = "left";
  context.fillStyle = "#16a34a";
  context.fillRect(padding, height - 58, 18, 18);
  context.fillStyle = "#172033";
  context.font = "20px system-ui, sans-serif";
  context.fillText("Service", padding + 28, height - 42);
  context.fillStyle = "#2563eb";
  context.fillRect(padding + 160, height - 58, 18, 18);
  context.fillStyle = "#172033";
  context.fillText("Parts Sale", padding + 188, height - 42);
  return {
    blob: new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not encode the summary image."));
      }, "image/png");
    }),
    filename: `GarageBook-Summary-${exportFileDatePart(entries, bounds)}.png`,
  };
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function createCsvFile(entries, bounds) {
  const ordered = [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const rows = [
    ["Date", "Type", "Customer/Supplier", "Vehicle No.", "Description", "Payment Mode", "Amount"],
    ...ordered.map((entry) => [
      entry.date,
      entry.type === "sale" ? "Parts Sale" : entry.type[0].toUpperCase() + entry.type.slice(1),
      entry.customerOrSupplier || "",
      entry.vehicleNumber || "",
      entry.description || "",
      entry.paymentMode,
      String(entry.amount),
    ]),
  ];
  const contents = `\ufeff${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
  return {
    blob: new Blob([contents], { type: "text/csv;charset=utf-8" }),
    filename: `GarageBook-Entries-${exportFileDatePart(entries, bounds)}.csv`,
  };
}

async function generateExport(kind) {
  exportButtons.forEach((button) => { button.disabled = true; });
  exportError.hidden = true;
  exportStatus.textContent = `Creating ${kind === "pdf" ? "PDF" : kind === "image" ? "image" : "CSV"}...`;
  try {
    exportEntries = await getAllEntries();
    const selection = updateExportControls();
    if (selection.error) throw new Error(selection.error);
    if (selection.entries.length === 0) throw new Error("No entries for this period.");
    let output;
    if (kind === "pdf") {
      output = createPdfReport(selection.entries, selection.bounds);
    } else if (kind === "image") {
      output = drawExportImage(selection.entries, selection.bounds);
      output.blob = await output.blob;
    } else {
      output = createCsvFile(selection.entries, selection.bounds);
    }
    latestExportFile = new File([output.blob], output.filename, { type: output.blob.type });
    if (latestExportUrl) URL.revokeObjectURL(latestExportUrl);
    latestExportUrl = URL.createObjectURL(latestExportFile);
    exportReadyName.textContent = output.filename;
    exportDownloadArea.hidden = false;
    exportStatus.textContent = `${output.filename} is ready.`;
    if (navigator.canShare?.({ files: [latestExportFile] }) && navigator.share) {
      try {
        await navigator.share({ files: [latestExportFile], title: output.filename });
        exportStatus.textContent = `${output.filename} shared. You can also download it.`;
      } catch (error) {
        if (error.name === "AbortError") {
          exportStatus.textContent = "Sharing cancelled. The file is ready to download.";
        } else {
          exportStatus.textContent = `Sharing was unavailable: ${error.message}. The file is ready to download.`;
        }
      }
    } else {
      exportStatus.textContent = `${output.filename} is ready. Tap Download to save it.`;
    }
  } catch (error) {
    exportError.textContent = error.message || "The export could not be created.";
    exportError.hidden = false;
    exportStatus.textContent = "";
  } finally {
    updateExportControls();
  }
}

function setEditType(type) {
  editType = type;
  editDialog.dataset.entryType = type;
  document.querySelectorAll("[data-edit-type]").forEach((button) => {
    const selected = button.dataset.editType === type;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  editNameLabel.firstChild.textContent =
    type === "purchase" ? "Supplier name " : "Customer name ";
  editVehicleField.hidden = type === "purchase";
}

function setEditPaymentMode(mode) {
  editPaymentMode = mode;
  document.querySelectorAll("[data-edit-payment]").forEach((button) => {
    const selected = button.dataset.editPayment === mode;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function openEditForm(entry) {
  editReturnScroll = window.scrollY;
  document.querySelector("#edit-id").value = String(entry.id);
  editDateInput.value = entry.date;
  editAmountInput.value = String(entry.amount);
  editNameInput.value = entry.customerOrSupplier || "";
  editVehicleInput.value = entry.vehicleNumber || "";
  editDescriptionInput.value = entry.description || "";
  editAmountError.textContent = "";
  editSaveError.textContent = "";
  editSaveError.hidden = true;
  editAmountInput.removeAttribute("aria-invalid");
  setEditType(entry.type);
  setEditPaymentMode(entry.paymentMode);
  editDialog.showModal();
  requestAnimationFrame(() => editAmountInput.focus({ preventScroll: true }));
}

async function saveEditedEntry(event) {
  event.preventDefault();
  editAmountError.textContent = "";
  editAmountInput.removeAttribute("aria-invalid");
  editSaveError.textContent = "";
  editSaveError.hidden = true;

  const amount = editAmountInput.valueAsNumber;
  if (!Number.isFinite(amount) || amount <= 0) {
    editAmountError.textContent = "Enter an amount greater than ₹0.";
    editAmountInput.setAttribute("aria-invalid", "true");
    editAmountInput.focus();
    return;
  }
  if (!editDateInput.value) {
    editSaveError.textContent = "Choose a date before updating.";
    editSaveError.hidden = false;
    editDateInput.focus();
    return;
  }

  updateEntryButton.disabled = true;
  try {
    await updateEntry({
      id: Number(document.querySelector("#edit-id").value),
      date: editDateInput.value,
      type: editType,
      amount,
      customerOrSupplier: editNameInput.value.trim(),
      vehicleNumber: editType === "purchase" ? "" : editVehicleInput.value.trim().toLocaleUpperCase("en-IN"),
      description: editDescriptionInput.value.trim(),
      paymentMode: editPaymentMode,
    });
    editDialog.close();
    await Promise.all([
      refreshTodayView(),
      updateTodaySummary(),
      sections.records.hidden
        ? Promise.resolve()
        : refreshRecords({ preserveScroll: true, scrollY: editReturnScroll }),
    ]);
  } catch (error) {
    editSaveError.textContent = error.message;
    editSaveError.hidden = false;
  } finally {
    updateEntryButton.disabled = false;
  }
}

function showDeleteNotice(text, canUndo) {
  document.querySelector("#delete-notice-text").textContent = text;
  document.querySelector("#undo-delete").hidden = !canUndo;
  deleteNotice.hidden = false;
}

function clearUndoNotice() {
  window.clearTimeout(undoTimeout);
  pendingDeletedEntry = undefined;
  deleteNotice.hidden = true;
}

async function removeTodayEntry(entryId) {
  const recordsScroll = window.scrollY;
  try {
    const entries = sections.records.hidden
      ? await getEntriesByDate(selectedTodayDate)
      : await getAllEntries();
    const entry = entries.find((candidate) => candidate.id === entryId);
    if (!entry) {
      await refreshTodayView();
      return;
    }

    if (!window.confirm(`Delete this ${moneyFormatter.format(entry.amount)} entry? This cannot be undone.`)) {
      return;
    }

    await deleteEntry(entry.id);
    window.clearTimeout(undoTimeout);
    pendingDeletedEntry = entry;
    showDeleteNotice("Entry deleted", true);
    undoTimeout = window.setTimeout(clearUndoNotice, 5000);
    await Promise.all([
      refreshTodayView(),
      updateTodaySummary(),
      sections.records.hidden
        ? Promise.resolve()
        : refreshRecords({ preserveScroll: true, scrollY: recordsScroll }),
    ]);
  } catch (error) {
    const errorElement = sections.records.hidden ? todayLoadError : recordsLoadError;
    errorElement.textContent = error.message;
    errorElement.hidden = false;
  }
}

async function undoDelete() {
  if (!pendingDeletedEntry) return;
  const entry = pendingDeletedEntry;
  window.clearTimeout(undoTimeout);
  pendingDeletedEntry = undefined;
  document.querySelector("#undo-delete").disabled = true;

  try {
    await addEntry({
      date: entry.date,
      type: entry.type,
      amount: entry.amount,
      customerOrSupplier: entry.customerOrSupplier || "",
      vehicleNumber: entry.vehicleNumber || "",
      description: entry.description || "",
      paymentMode: entry.paymentMode,
    });
    showDeleteNotice("Entry restored", false);
    window.setTimeout(() => {
      deleteNotice.hidden = true;
    }, 2000);
    await Promise.all([
      refreshTodayView(),
      updateTodaySummary(),
      sections.records.hidden ? Promise.resolve() : refreshRecords({ preserveScroll: true }),
    ]);
  } catch (error) {
    showDeleteNotice(error.message, false);
  } finally {
    document.querySelector("#undo-delete").disabled = false;
  }
}

async function requestPersistentStorage() {
  if (!navigator.storage?.persist) {
    storageWarning.textContent =
      "Persistent storage is unavailable; the browser may clear saved data.";
    storageWarning.hidden = false;
    return;
  }

  try {
    const granted = await navigator.storage.persist();
    if (!granted) {
      storageWarning.textContent =
        "The browser may clear saved data when storage is low.";
      storageWarning.hidden = false;
    }
  } catch (error) {
    storageWarning.textContent =
      `Could not request persistent storage: ${error.message}`;
    storageWarning.hidden = false;
  }
}

function showSavedMessage(amount) {
  window.clearTimeout(messageTimeout);
  saveMessage.textContent = `Saved ${moneyFormatter.format(amount)}`;
  messageTimeout = window.setTimeout(() => {
    saveMessage.textContent = "";
  }, 2000);
}

async function saveEntry(event) {
  event.preventDefault();
  clearSaveError();
  saveMessage.textContent = "";
  amountError.textContent = "";

  const amount = amountInput.valueAsNumber;
  if (!Number.isFinite(amount) || amount <= 0) {
    amountError.textContent = "Enter an amount greater than ₹0.";
    amountInput.setAttribute("aria-invalid", "true");
    amountInput.focus();
    return;
  }
  amountInput.removeAttribute("aria-invalid");

  if (!dateInput.value) {
    showSaveError("Choose a date before saving.");
    dateInput.focus();
    return;
  }

  saveButton.disabled = true;
  try {
    await addEntry({
      date: dateInput.value,
      type: selectedType,
      amount,
      customerOrSupplier: nameInput.value.trim(),
      vehicleNumber: selectedType === "purchase" ? "" : vehicleInput.value.trim(),
      description: descriptionInput.value.trim(),
      paymentMode: selectedPaymentMode,
    });

    amountInput.value = "";
    nameInput.value = "";
    vehicleInput.value = "";
    descriptionInput.value = "";
    showSavedMessage(amount);
    await Promise.all([updateTodaySummary(), refreshTodayView()]);
    amountInput.focus({ preventScroll: true });
  } catch (error) {
    showSaveError(error.message);
  } finally {
    saveButton.disabled = false;
  }
}

document.querySelectorAll(".nav-button").forEach((button) => {
  button.addEventListener("click", () => setActiveSection(button.dataset.section));
});

previousDayButton.addEventListener("click", () => {
  const date = new Date(`${selectedTodayDate}T12:00:00`);
  date.setDate(date.getDate() - 1);
  selectedTodayDate = localDateString(date);
  void refreshTodayView();
});

nextDayButton.addEventListener("click", () => {
  if (selectedTodayDate >= localDateString()) return;
  const date = new Date(`${selectedTodayDate}T12:00:00`);
  date.setDate(date.getDate() + 1);
  selectedTodayDate = localDateString(date);
  void refreshTodayView();
});

todayDateLabel.addEventListener("click", () => {
  if (typeof todayDatePicker.showPicker === "function") {
    todayDatePicker.showPicker();
  } else {
    todayDatePicker.click();
  }
});

todayDatePicker.addEventListener("change", () => {
  if (!todayDatePicker.value) return;
  selectedTodayDate = todayDatePicker.value;
  void refreshTodayView();
});

todayEntryList.addEventListener("click", async (event) => {
  if (event.target.closest("[data-vehicle-search]")) return;
  const deleteButton = event.target.closest("[data-delete-id]");
  if (deleteButton) {
    await removeTodayEntry(Number(deleteButton.dataset.deleteId));
    return;
  }

  const editButton = event.target.closest("[data-edit-id]");
  if (!editButton) return;
  try {
    const entries = await getEntriesByDate(selectedTodayDate);
    const entry = entries.find((candidate) => candidate.id === Number(editButton.dataset.editId));
    if (entry) openEditForm(entry);
  } catch (error) {
    todayLoadError.textContent = error.message;
    todayLoadError.hidden = false;
  }
});

todayEntryList.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const row = event.target.closest("[data-edit-id]");
  if (!row || event.target.closest("[data-vehicle-search]")) return;
  event.preventDefault();
  row.click();
});

recordsTypeOptions.addEventListener("click", (event) => {
  const button = event.target.closest("[data-record-type]");
  if (!button) return;
  selectedRecordsType = button.dataset.recordType;
  recordsTypeOptions.querySelectorAll(".records-type-button").forEach((option) => {
    const selected = option === button;
    option.classList.toggle("is-selected", selected);
    option.setAttribute("aria-pressed", String(selected));
  });
  applyRecordFilters({ resetScroll: true });
});

recordsPeriod.addEventListener("change", () => {
  recordsCustomRange.hidden = recordsPeriod.value !== "custom";
  applyRecordFilters({ resetScroll: true });
});

recordsPayment.addEventListener("change", () => applyRecordFilters({ resetScroll: true }));
recordsFrom.addEventListener("change", () => applyRecordFilters({ resetScroll: true }));
recordsTo.addEventListener("change", () => applyRecordFilters({ resetScroll: true }));
recordsSearch.addEventListener("input", scheduleRecordSearch);
clearRecordFiltersButton.addEventListener("click", clearRecordFilters);
document.querySelector("#records-no-results .clear-filters-button")
  .addEventListener("click", clearRecordFilters);

recordsGroups.addEventListener("click", async (event) => {
  const vehicleButton = event.target.closest("[data-vehicle-search]");
  if (vehicleButton) {
    event.stopPropagation();
    searchVehicleHistory(vehicleButton.dataset.vehicleSearch);
    return;
  }

  const deleteButton = event.target.closest("[data-delete-id]");
  if (deleteButton) {
    await removeTodayEntry(Number(deleteButton.dataset.deleteId));
    return;
  }

  const editButton = event.target.closest("[data-edit-id]");
  if (!editButton) return;
  const entry = filteredRecordEntries.find(
    (candidate) => candidate.id === Number(editButton.dataset.editId),
  );
  if (entry) openEditForm(entry);
});

recordsGroups.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const vehicleButton = event.target.closest("[data-vehicle-search]");
  if (vehicleButton) return;
  const row = event.target.closest("[data-edit-id]");
  if (!row) return;
  event.preventDefault();
  row.click();
});

recordsLoadMore.addEventListener("click", () => {
  renderedRecordCount = Math.min(renderedRecordCount + 50, filteredRecordEntries.length);
  renderRecordGroups(filteredRecordEntries);
});

if ("IntersectionObserver" in window) {
  const recordsObserver = new IntersectionObserver((observations) => {
    if (observations.some((observation) => observation.isIntersecting) &&
      renderedRecordCount < filteredRecordEntries.length) {
      renderedRecordCount = Math.min(renderedRecordCount + 50, filteredRecordEntries.length);
      renderRecordGroups(filteredRecordEntries);
    }
  }, { rootMargin: "300px 0px" });
  recordsObserver.observe(recordsLoadMoreSentinel);
}

document.querySelectorAll("[data-edit-type]").forEach((button) => {
  button.addEventListener("click", () => setEditType(button.dataset.editType));
});

document.querySelectorAll("[data-edit-payment]").forEach((button) => {
  button.addEventListener("click", () => setEditPaymentMode(button.dataset.editPayment));
});

editVehicleInput.addEventListener("input", () => {
  const start = editVehicleInput.selectionStart;
  const end = editVehicleInput.selectionEnd;
  editVehicleInput.value = editVehicleInput.value.toLocaleUpperCase("en-IN");
  if (start !== null && end !== null) editVehicleInput.setSelectionRange(start, end);
});

editAmountInput.addEventListener("input", () => {
  editAmountError.textContent = "";
  editAmountInput.removeAttribute("aria-invalid");
});

editForm.addEventListener("submit", saveEditedEntry);
document.querySelector("#close-edit").addEventListener("click", () => editDialog.close());
document.querySelector("#cancel-edit").addEventListener("click", () => editDialog.close());
document.querySelector("#undo-delete").addEventListener("click", undoDelete);

previousMonthButton.addEventListener("click", () => {
  selectedDashboardMonth = shiftMonth(selectedDashboardMonth, -1);
  void refreshDashboard();
});

nextMonthButton.addEventListener("click", () => {
  if (selectedDashboardMonth >= localDateString().slice(0, 7)) return;
  selectedDashboardMonth = shiftMonth(selectedDashboardMonth, 1);
  void refreshDashboard();
});

dailyChart.addEventListener("click", (event) => {
  const rect = dailyChart.getBoundingClientRect();
  const left = Number(dailyChart.dataset.left);
  const plotWidth = Number(dailyChart.dataset.plotWidth);
  const x = event.clientX - rect.left;
  if (!plotWidth || x < left || x > left + plotWidth) return;
  const dayIndex = Math.floor(((x - left) / plotWidth) * dashboardChartData.length);
  const day = dashboardChartData[dayIndex];
  if (!day) return;

  const date = `${selectedDashboardMonth}-${String(dayIndex + 1).padStart(2, "0")}`;
  const total = day.service + day.sale;
  chartDayDetails.textContent =
    `${formatSelectedDate(date)} — Service ${moneyFormatter.format(day.service)} · ` +
    `Parts ${moneyFormatter.format(day.sale)} · Total ${moneyFormatter.format(total)}`;
});

monthTableBody.addEventListener("click", (event) => {
  const row = event.target.closest("tr[data-month]");
  if (!row) return;
  selectedDashboardMonth = row.dataset.month;
  void refreshDashboard();
});

monthTableBody.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const row = event.target.closest("tr[data-month]");
  if (!row) return;
  event.preventDefault();
  selectedDashboardMonth = row.dataset.month;
  void refreshDashboard();
});

window.addEventListener("resize", () => {
  if (!sections.dashboard.hidden) drawDailyChart(dashboardChartData);
});

exportPeriod.addEventListener("change", () => {
  exportMonthField.hidden = exportPeriod.value !== "month";
  exportCustomRange.hidden = exportPeriod.value !== "custom";
  updateExportControls();
});
exportMonthInput.addEventListener("change", () => updateExportControls());
exportFromInput.addEventListener("change", () => updateExportControls());
exportToInput.addEventListener("change", () => updateExportControls());
exportType.addEventListener("change", () => updateExportControls());
exportButtons.forEach((button) => {
  button.addEventListener("click", () => void generateExport(button.dataset.export));
});
exportDownloadButton.addEventListener("click", () => {
  if (!latestExportUrl || !latestExportFile) return;
  const link = document.createElement("a");
  link.href = latestExportUrl;
  link.download = latestExportFile.name;
  document.body.append(link);
  link.click();
  link.remove();
});
saveShopDetailsButton.addEventListener("click", saveShopDetails);
createBackupButton.addEventListener("click", () => {
  void createBackup().catch(() => {});
});
downloadBackupButton.addEventListener("click", () => {
  try {
    downloadBackupFile();
    backupStatus.textContent = "Backup downloaded.";
  } catch (error) {
    backupStatus.textContent = `Could not download backup: ${error.message}`;
  }
});
restoreBackupButton.addEventListener("click", () => restoreFileInput.click());
restoreFileInput.addEventListener("change", () => void readRestoreFile());
mergeBackupButton.addEventListener("click", () => void restorePendingBackup(false));
showReplaceConfirmationButton.addEventListener("click", async () => {
  if (!pendingRestore) return;
  try {
    const entries = await getAllEntries();
    replaceWarning.textContent =
      `Replacing will delete ${entries.length} current ${entries.length === 1 ? "entry" : "entries"}. ` +
      "A safety backup will be downloaded before the replacement.";
    replaceConfirmation.hidden = false;
    replaceConfirmationInput.value = "";
    replaceConfirmationInput.focus();
  } catch (error) {
    restoreError.textContent = `Could not check current entries: ${error.message}`;
    restoreError.hidden = false;
  }
});
confirmReplaceButton.addEventListener("click", async () => {
  if (replaceConfirmationInput.value !== "REPLACE") {
    restoreError.textContent = "Type REPLACE exactly to confirm.";
    restoreError.hidden = false;
    return;
  }
  confirmReplaceButton.disabled = true;
  restoreError.hidden = true;
  try {
    await createBackup({ download: true, share: false });
    await restorePendingBackup(true);
  } catch (error) {
    restoreError.textContent = `Could not create the safety backup: ${error.message}`;
    restoreError.hidden = false;
  } finally {
    confirmReplaceButton.disabled = false;
  }
});
deleteAllDataButton.addEventListener("click", () => void deleteAllData());
window.addEventListener("beforeunload", () => {
  if (latestExportUrl) URL.revokeObjectURL(latestExportUrl);
});

settingsButton.addEventListener("click", () => setActiveSection("settings"));

updateBanner.addEventListener("click", () => {
  if (!waitingServiceWorker) return;
  updateBanner.disabled = true;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    window.location.reload();
  }, { once: true });
  waitingServiceWorker.postMessage({ type: "SKIP_WAITING" });
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  if (isAppInstalled()) return;
  deferredInstallPrompt = event;
  installAppButton.hidden = false;
  showInstallHintOnce();
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = undefined;
  installAppButton.hidden = true;
  installHint.hidden = true;
});

installAppButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt || isAppInstalled()) return;
  const prompt = deferredInstallPrompt;
  installAppButton.disabled = true;
  try {
    await prompt.prompt();
    await prompt.userChoice;
  } catch (error) {
    console.error("Could not show the install prompt:", error);
  } finally {
    deferredInstallPrompt = undefined;
    installAppButton.hidden = true;
    installAppButton.disabled = false;
  }
});

for (const reminder of [
  document.querySelector("#backup-reminder-add"),
  document.querySelector("#backup-reminder-dashboard"),
]) {
  reminder.addEventListener("click", () => {
    setActiveSection("settings");
    void createBackup().catch(() => {});
  });
}

document.querySelectorAll(".type-button").forEach((button) => {
  button.addEventListener("click", () => setEntryType(button.dataset.type));
});

document.querySelectorAll(".payment-button").forEach((button) => {
  button.addEventListener("click", () => setPaymentMode(button.dataset.payment));
});

document.querySelectorAll(".shortcut-button").forEach((button) => {
  button.addEventListener("click", () => {
    const date = new Date();
    if (button.dataset.day === "yesterday") date.setDate(date.getDate() - 1);
    dateInput.value = localDateString(date);
  });
});

vehicleInput.addEventListener("input", () => {
  const start = vehicleInput.selectionStart;
  const end = vehicleInput.selectionEnd;
  vehicleInput.value = vehicleInput.value.toLocaleUpperCase("en-IN");
  if (start !== null && end !== null) vehicleInput.setSelectionRange(start, end);
});

amountInput.addEventListener("input", () => {
  amountError.textContent = "";
  amountInput.removeAttribute("aria-invalid");
});

form.addEventListener("submit", saveEntry);

dateInput.value = localDateString();
exportMonthInput.value = localDateString().slice(0, 7);
appVersionLabel.textContent = `Version: ${APP_VERSION}`;
loadShopDetails();
updateDateBar();
setEntryType(selectedType);
setPaymentMode(selectedPaymentMode);
void updateTodaySummary();
void requestPersistentStorage();
if ("serviceWorker" in navigator) void registerServiceWorker();
requestAnimationFrame(() => amountInput.focus({ preventScroll: true }));
