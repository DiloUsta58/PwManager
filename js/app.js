let aesKey = null;
let entries = [];
let editingIndex = null;
let pendingImportRetry = false;
let activeRowIndex = null;
let pendingDeleteIndex = null;
let currentVaultFileName = "PwManager.json";
let currentKeyFileName = "";
let hasLoadedVaultFile = false;
let hasVerifiedVaultKey = false;
let searchQuery = "";
let sortMode = "default";
let contextRowIndex = null;
let longPressTimer = null;
const SUPPORTED_KEY_FILE_LENGTHS = new Set([32, 256, 512, 1024]);
const decryptedNameCache = new Map();
const decryptedUserCache = new Map();
const decryptedPassCache = new Map();
const decryptedNoteCache = new Map();
let showAllDetails = false;
let currentLanguage = localStorage.getItem("pwmanagerLanguage") || "de";

const translations = {
  de: {
    appTitle: "PwManager",
    loginTitle: "Anmeldung",
    loginSubtitle: "Lokaler Tresor mit Start-Anmeldung",
    loginUserLabel: "Benutzername",
    loginPasswordLabel: "Passwort",
    loginButton: "Login",
    eyebrow: "Lokaler Tresor",
    heroText: "Zugangsdaten lokal verschlüsseln, sauber verwalten und als kompakte WebApp nutzen.",
    vaultStateLoaded: "Key geladen",
    vaultStateEmpty: "Kein Key geladen",
    vaultSummaryLoaded: "Entsperrt",
    vaultSummaryEmpty: "Gesperrt",
    keyStatusLoaded: "",
    keyStatusEmpty: "",
    keyStatusChooseTable: "",
    keyStatusError: "Schlüssel konnte nicht geladen werden.",
    openKey: "Key laden",
    newEntry: "Neuer Eintrag",
    lockedTitle: "Tresor ist gesperrt",
    lockedText: "Lade zuerst deinen Key über den oberen Bereich. Danach werden Einträge, Import/Export und die Verwaltung sichtbar.",
    entriesHeading: "Einträge",
    searchPlaceholder: "Suche nach Name oder Benutzername",
    sortDefault: "Nach: Aktion / Standard",
    sortName: "Nach: Name",
    sortUser: "Nach: Benutzername",
    sortPass: "Nach: Passwort",
    toggleShowAll: "Alle anzeigen",
    toggleHideAll: "Alle ausblenden",
    export: "Exportieren",
    save: "Speichern",
    saveAs: "Speichern unter",
    saveWithOtherKey: "Mit anderen Key speichern",
    tableChoose: "Tabelle wählen",
    menuLanguage: "Sprache",
    menuGerman: "Deutsch",
    menuTurkish: "Türkçe",
    logout: "Logout",
    fileChoose: "Datei wählen",
    noFile: "Keine Datei ausgewählt",
    headerName: "Name",
    headerUser: "Benutzername",
    headerPass: "Passwort",
    headerNote: "Bemerkung",
    headerActions: "Aktionen",
    emptyState: "Noch keine Einträge gespeichert. Lade zuerst einen Key und lege dann deinen ersten Zugang an.",
    statVaultLabel: "Tresor",
    statVaultMeta: "Key-Status in Echtzeit",
    statEntriesLabel: "Einträge",
    footerEntries: "{count} Einträge",
    statEntriesMeta: "Gespeicherte Konten",
    statFileLabel: "Aktive Datei",
    noActiveFile: "Keine Datei",
    fileMode: "Modus: {mode}",
    keyModalTitle: "Key laden",
    keyModalText: "Schlüsseldatei auswählen und aktivieren.",
    keyFileLabel: "Schlüsseldatei",
    close: "Schließen",
    entryModalTitle: "Eintrag pflegen",
    formModeNew: "Neu",
    formModeEdit: "Bearbeiten",
    entryModalText: "Zugangsdaten verschlüsseln und speichern.",
    nameLabel: "Name",
    userLabel: "Benutzername",
    passLabel: "Passwort",
    noteLabel: "Bemerkung",
    namePlaceholder: "z. B. GitHub",
    userPlaceholder: "Benutzername oder E-Mail",
    passPlaceholder: "Sicheres Passwort",
    notePlaceholder: "Optional",
    passShow: "Anzeigen",
    passHide: "Verbergen",
    generate: "Generieren",
    saveEntry: "Eintrag speichern",
    saveChanges: "Änderungen speichern",
    cancelEdit: "Bearbeitung abbrechen",
    popupTitle: "Hinweis",
    popupDelete: "Löschen",
    popupCopy: "Kopieren",
    confirm: "Bestätigen",
    showRow: "Anzeigen",
    edit: "Bearbeiten",
    delete: "Löschen",
    copySuccess: "Der Wert wurde in die Zwischenablage kopiert.",
    copyError: "Kopieren ist in diesem Browser gerade nicht möglich.",
    entryCountEmpty: "Noch keine Einträge vorhanden.",
    entryCountVisible: "{visible} / {count} Eintrag{suffix} sichtbar.",
    needKeyToShow: "Zum Anzeigen brauchst du zuerst den passenden Key.",
    username: "Benutzername",
    password: "Passwort",
    decryptFailed: "Entschlüsseln fehlgeschlagen. Wahrscheinlich wurde der falsche Key geladen.",
    needTableKey: "Bitte zuerst den passenden Key für diese Tabelle laden.",
    rowViewTitle: "Zeilenansicht",
    rowViewMessage: "Eintrag {index} wird angezeigt.",
    rowViewValue: "Name: {name} | Benutzername: {user} | Passwort: {pass} | Bemerkung: {note}",
    wrongTableKey: "Der geladene Key passt nicht zu dieser Tabelle.",
    needKeyToEdit: "Zum Bearbeiten musst du zuerst den passenden Key laden.",
    editLoadError: "Der Eintrag konnte nicht zum Bearbeiten geladen werden. Bitte prüfe den Key.",
    removed: "\"{name}\" wurde entfernt.",
    deleteConfirm: "Soll \"{name}\" wirklich gelöscht werden?",
    deleteTitle: "Eintrag löschen",
    needKeyFirst: "Bitte zuerst den Key laden.",
    requiredFields: "Name, Benutzername und Passwort sind Pflichtfelder.",
    saved: "\"{name}\" wurde gespeichert.",
    updated: "\"{name}\" wurde aktualisiert.",
    needKeyFile: "Bitte zuerst eine Key-Datei auswählen.",
    keyLoaded: "Der Key wurde erfolgreich geladen.",
    keyLoadedChooseTable: "",
    keyTableOk: "Key + Tabelle I.O. Einträge können jetzt zeilenweise angezeigt werden.",
    keyLoadError: "Die Key-Datei konnte nicht geladen werden.",
    keySizeUnsupported: "Diese Schlüsseldatei wird nicht unterstützt. Erlaubt sind 32, 256, 512 oder 1024 Byte.",
    nothingToExport: "Es gibt noch keine Einträge zum Exportieren.",
    noEntriesToRekey: "Es gibt keine geladenen Einträge zum Umverschlüsseln.",
    needVaultAndKeyForRekey: "Lade zuerst die Tabelle und den passenden Key.",
    needDifferentKeyFile: "Bitte zuerst einen anderen Key auswählen.",
    rekeySaved: "Die Tabelle wurde mit dem neuen Key gespeichert.",
    rekeyFailed: "Speichern mit anderem Key ist fehlgeschlagen.",
    needJsonFile: "Bitte zuerst eine JSON-Datei auswählen.",
    tableLoadedNeedKey: "Tabelle geladen. Bitte jetzt den passenden Key laden.",
    importDone: "Import abgeschlossen.",
    importFailedTitle: "Import fehlgeschlagen",
    importFailed: "Import fehlgeschlagen. Die Datei passt nicht zum geladenen Key oder das JSON ist ungültig."
  },
  tr: {
    appTitle: "PwManager",
    loginTitle: "Giriş",
    loginSubtitle: "Başlangıç girişli yerel kasa",
    loginUserLabel: "Kullanıcı adı",
    loginPasswordLabel: "Şifre",
    loginButton: "Giriş",
    eyebrow: "Yerel Kasa",
    heroText: "Giriş bilgilerini yerel olarak şifreleyin, düzenli yönetin ve kompakt bir web uygulaması olarak kullanın.",
    vaultStateLoaded: "Anahtar yüklü",
    vaultStateEmpty: "Anahtar yüklü değil",
    vaultSummaryLoaded: "Açık",
    vaultSummaryEmpty: "Kilitli",
    keyStatusLoaded: "",
    keyStatusEmpty: "",
    keyStatusChooseTable: "",
    keyStatusError: "Anahtar yüklenemedi.",
    openKey: "Anahtar yükle",
    newEntry: "Yeni kayıt",
    lockedTitle: "Kasa kilitli",
    lockedText: "Önce üst bölümden anahtarınızı yükleyin. Ardından kayıtlar, içe/dışa aktarma ve yönetim görünür olur.",
    entriesHeading: "Kayıtlar",
    searchPlaceholder: "Ad veya kullanıcı adına göre ara",
    sortDefault: "Sırala: İşlem / Varsayılan",
    sortName: "Sırala: Ad",
    sortUser: "Sırala: Kullanıcı adı",
    sortPass: "Sırala: Şifre",
    toggleShowAll: "Tümünü göster",
    toggleHideAll: "Tümünü gizle",
    export: "Dışa aktar",
    save: "Kaydet",
    saveAs: "Farklı kaydet",
    saveWithOtherKey: "Farklı anahtarla kaydet",
    tableChoose: "Tablo seç",
    fileChoose: "Dosya seç",
    noFile: "Dosya seçilmedi",
    headerName: "Ad",
    headerUser: "Kullanıcı adı",
    headerPass: "Şifre",
    headerNote: "Not",
    headerActions: "İşlemler",
    emptyState: "Henüz kayıt yok. Önce anahtarı yükleyin ve ardından ilk girişinizi oluşturun.",
    statVaultLabel: "Kasa",
    statVaultMeta: "Gerçek zamanlı anahtar durumu",
    statEntriesLabel: "Kayıtlar",
    footerEntries: "{count} kayıt",
    statEntriesMeta: "Kaydedilmiş hesaplar",
    statFileLabel: "Etkin dosya",
    noActiveFile: "Dosya yok",
    fileMode: "Mod: {mode}",
    keyModalTitle: "Anahtar yükle",
    keyModalText: "Anahtar dosyasını seçin ve etkinleştirin.",
    keyFileLabel: "Anahtar dosyası",
    close: "Kapat",
    entryModalTitle: "Kaydı düzenle",
    formModeNew: "Yeni",
    formModeEdit: "Düzenle",
    entryModalText: "Giriş bilgilerini şifreleyip kaydedin.",
    nameLabel: "Ad",
    userLabel: "Kullanıcı adı",
    passLabel: "Şifre",
    noteLabel: "Not",
    namePlaceholder: "örn. GitHub",
    userPlaceholder: "Kullanıcı adı veya e-posta",
    passPlaceholder: "Güçlü şifre",
    notePlaceholder: "İsteğe bağlı",
    passShow: "Göster",
    passHide: "Gizle",
    generate: "Üret",
    saveEntry: "Kaydı kaydet",
    saveChanges: "Değişiklikleri kaydet",
    cancelEdit: "Düzenlemeyi iptal et",
    popupTitle: "Bilgi",
    popupDelete: "Sil",
    popupCopy: "Kopyala",
    confirm: "Onayla",
    showRow: "Göster",
    edit: "Düzenle",
    delete: "Sil",
    copySuccess: "Değer panoya kopyalandı.",
    copyError: "Kopyalama şu anda bu tarayıcıda mümkün değil.",
    entryCountEmpty: "Henüz kayıt yok.",
    entryCountVisible: "{visible} / {count} kayıt görünür.",
    needKeyToShow: "Göstermek için önce uygun anahtarı yüklemelisiniz.",
    username: "Kullanıcı adı",
    password: "Şifre",
    decryptFailed: "Şifre çözme başarısız oldu. Muhtemelen yanlış anahtar yüklendi.",
    needTableKey: "Lütfen önce bu tablo için uygun anahtarı yükleyin.",
    rowViewTitle: "Satır görünümü",
    rowViewMessage: "{index}. kayıt gösteriliyor.",
    rowViewValue: "Ad: {name} | Kullanıcı adı: {user} | Şifre: {pass} | Not: {note}",
    wrongTableKey: "Yüklenen anahtar bu tabloya uymuyor.",
    needKeyToEdit: "Düzenlemek için önce uygun anahtarı yüklemelisiniz.",
    editLoadError: "Kayıt düzenleme için yüklenemedi. Lütfen anahtarı kontrol edin.",
    removed: "\"{name}\" silindi.",
    deleteConfirm: "\"{name}\" gerçekten silinsin mi?",
    deleteTitle: "Kaydı sil",
    needKeyFirst: "Lütfen önce anahtarı yükleyin.",
    requiredFields: "Ad, kullanıcı adı ve şifre zorunludur.",
    saved: "\"{name}\" kaydedildi.",
    updated: "\"{name}\" güncellendi.",
    needKeyFile: "Lütfen önce bir anahtar dosyası seçin.",
    keyLoaded: "Anahtar başarıyla yüklendi.",
    keyLoadedChooseTable: "",
    menuLanguage: "Dil",
    menuGerman: "Deutsch",
    menuTurkish: "Türkçe",
    logout: "Cikis",
    keyTableOk: "Anahtar + tablo tamam. Kayıtlar artık satır bazında görüntülenebilir.",
    keyLoadError: "Anahtar dosyası yüklenemedi.",
    keySizeUnsupported: "Bu anahtar dosyası desteklenmiyor. İzin verilen boyutlar: 32, 256, 512 veya 1024 bayt.",
    nothingToExport: "Dışa aktarılacak henüz kayıt yok.",
    noEntriesToRekey: "Yeniden şifrelenecek yüklü kayıt yok.",
    needVaultAndKeyForRekey: "Önce tabloyu ve uygun anahtarı yükleyin.",
    needDifferentKeyFile: "Lütfen önce farklı bir anahtar seçin.",
    rekeySaved: "Tablo yeni anahtarla kaydedildi.",
    rekeyFailed: "Farklı anahtarla kaydetme başarısız oldu.",
    needJsonFile: "Lütfen önce bir JSON dosyası seçin.",
    tableLoadedNeedKey: "Tablo yüklendi. Şimdi uygun anahtarı yükleyin.",
    importDone: "İçe aktarma tamamlandı.",
    importFailedTitle: "İçe aktarma başarısız",
    importFailed: "İçe aktarma başarısız oldu. Dosya yüklü anahtarla eşleşmiyor ya da JSON geçersiz."
  }
};

const elements = {
  keyFile: document.getElementById("keyFile"),
  rekeyFile: document.getElementById("rekeyFile"),
  menuBtn: document.getElementById("menuBtn"),
  appMenu: document.getElementById("appMenu"),
  menuLoadKey: document.getElementById("menuLoadKey"),
  menuNewEntry: document.getElementById("menuNewEntry"),
  menuLanguageGroup: document.getElementById("menuLanguageGroup"),
  menuLanguageToggle: document.getElementById("menuLanguageToggle"),
  menuLanguageDe: document.getElementById("menuLanguageDe"),
  menuLanguageTr: document.getElementById("menuLanguageTr"),
  menuLanguageText: document.getElementById("menuLanguageText"),
  menuAfterLanguageDivider: document.getElementById("menuAfterLanguageDivider"),
  menuSaveExport: document.getElementById("menuSaveExport"),
  menuSaveAs: document.getElementById("menuSaveAs"),
  menuSaveWithOtherKey: document.getElementById("menuSaveWithOtherKey"),
  menuImportTable: document.getElementById("menuImportTable"),
  menuLogout: document.getElementById("menuLogout"),
  menuKeyItems: document.querySelectorAll(".app-menu-key"),
  menuReadyItems: document.querySelectorAll(".app-menu-ready"),
  openEntryModalHeroBtn: document.getElementById("openEntryModalHeroBtn"),
  keyStatus: document.getElementById("keyStatus"),
  vaultState: document.getElementById("vaultState"),
  vaultSummary: document.getElementById("vaultSummary"),
  entryModal: document.getElementById("entryModal"),
  nameInput: document.getElementById("nameInput"),
  userInput: document.getElementById("userInput"),
  passInput: document.getElementById("passInput"),
  togglePassVisibilityBtn: document.getElementById("togglePassVisibilityBtn"),
  noteInput: document.getElementById("noteInput"),
  addBtn: document.getElementById("addBtn"),
  genPassBtn: document.getElementById("genPassBtn"),
  cancelEditBtn: document.getElementById("cancelEditBtn"),
  formMode: document.getElementById("formMode"),
  exportBtn: document.getElementById("exportBtn"),
  saveAsBtn: document.getElementById("saveAsBtn"),
  saveWithOtherKeyBtn: document.getElementById("saveWithOtherKeyBtn"),
  toggleVisibilityBtn: document.getElementById("toggleVisibilityBtn"),
  searchInput: document.getElementById("searchInput"),
  sortSelect: document.getElementById("sortSelect"),
  importFile: document.getElementById("importFile"),
  entryCount: document.getElementById("entryCount"),
  entryStat: document.getElementById("entryStat"),
  activeFileStat: document.getElementById("activeFileStat"),
  fileModeStat: document.getElementById("fileModeStat"),
  emptyState: document.getElementById("emptyState"),
  tableBody: document.querySelector("#pwTable tbody"),
  rowActionMenu: document.getElementById("rowActionMenu"),
  rowActionShow: document.getElementById("rowActionShow"),
  rowActionEdit: document.getElementById("rowActionEdit"),
  rowActionDelete: document.getElementById("rowActionDelete"),
  popup: document.getElementById("popup"),
  popupContent: document.querySelector("#popup .popup-content"),
  popupTitle: document.getElementById("popup-title"),
  popupText: document.getElementById("popup-text"),
  popupValueBox: document.getElementById("popup-value-box"),
  popupCopy: document.getElementById("popup-copy"),
  popupConfirm: document.getElementById("popup-confirm"),
  popupClose: document.getElementById("popup-close"),
  popupCloseIcon: document.getElementById("popup-close-icon"),
  modalCloseButtons: document.querySelectorAll(".modal-close-btn"),
  modals: document.querySelectorAll(".modal")
};

function t(key, vars = {}) {
  const dict = translations[currentLanguage] || translations.de;
  let text = dict[key] ?? translations.de[key] ?? key;
  Object.entries(vars).forEach(([name, value]) => {
    text = text.replaceAll(`{${name}}`, String(value));
  });
  return text;
}

function getSortLocale() {
  return currentLanguage === "tr" ? "tr" : "de";
}

function updateLanguageFlag() {}

function applyLanguage() {
  const setText = (id, value) => {
    const node = document.getElementById(id);
    if (node) {
      node.textContent = value;
    }
  };
  document.documentElement.lang = currentLanguage;
  document.title = t("appTitle");
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute("content", t("appTitle"));
  setText("loginTitle", t("loginTitle"));
  setText("loginSubtitle", t("loginSubtitle"));
  setText("loginUserLabel", t("loginUserLabel"));
  setText("loginPasswordLabel", t("loginPasswordLabel"));
  setText("loginBtn", t("loginButton"));
  setText("eyebrowText", t("eyebrow"));
  setText("heroTitle", t("appTitle"));
  setText("footerAppName", t("appTitle"));
  setText("heroText", t("heroText"));
  setText("newEntryBtnText", t("newEntry"));
  setText("lockedTitle", t("lockedTitle"));
  setText("lockedText", t("lockedText"));
  setText("entriesHeading", t("entriesHeading"));
  if (elements.searchInput) {
    elements.searchInput.placeholder = t("searchPlaceholder");
  }
  if (elements.sortSelect && elements.sortSelect.options.length >= 4) {
    elements.sortSelect.options[0].text = t("sortDefault");
    elements.sortSelect.options[1].text = t("sortName");
    elements.sortSelect.options[2].text = t("sortUser");
    elements.sortSelect.options[3].text = t("sortPass");
  }
  if (elements.menuLanguageText) {
    elements.menuLanguageText.textContent = t("menuLanguage");
  }
  if (elements.menuLanguageDe) {
    const deSpan = elements.menuLanguageDe.querySelector("span");
    if (deSpan) {
      deSpan.textContent = t("menuGerman");
    }
  }
  if (elements.menuLanguageTr) {
    const trSpan = elements.menuLanguageTr.querySelector("span");
    if (trSpan) {
      trSpan.textContent = t("menuTurkish");
    }
  }
  setText("headerName", t("headerName"));
  setText("headerUser", t("headerUser"));
  setText("headerPass", t("headerPass"));
  setText("headerNote", t("headerNote"));
  setText("emptyStateText", t("emptyState"));
  const statVaultLabel = document.getElementById("statVaultLabel");
  const statVaultMeta = document.getElementById("statVaultMeta");
  const statEntriesLabel = document.getElementById("statEntriesLabel");
  const statEntriesMeta = document.getElementById("statEntriesMeta");
  const statFileLabel = document.getElementById("statFileLabel");
  if (statVaultLabel) statVaultLabel.textContent = t("statVaultLabel");
  if (statVaultMeta) statVaultMeta.textContent = t("statVaultMeta");
  if (statEntriesLabel) statEntriesLabel.textContent = t("statEntriesLabel");
  if (statEntriesMeta) statEntriesMeta.textContent = t("statEntriesMeta");
  if (statFileLabel) statFileLabel.textContent = t("statFileLabel");
  if (elements.menuLoadKey) {
    elements.menuLoadKey.setAttribute("aria-label", t("openKey"));
    const keySpan = elements.menuLoadKey.querySelector("span");
    if (keySpan) {
      keySpan.textContent = t("openKey");
    }
  }
  if (elements.menuLogout) {
    const logoutSpan = elements.menuLogout.querySelector("span:last-child");
    if (logoutSpan) {
      logoutSpan.textContent = t("logout");
    }
  }
  setText("entryModalTitle", t("entryModalTitle"));
  setText("entryModalText", t("entryModalText"));
  setText("nameLabel", t("nameLabel"));
  setText("userLabel", t("userLabel"));
  setText("passLabel", t("passLabel"));
  setText("noteLabel", t("noteLabel"));
  if (elements.nameInput) elements.nameInput.placeholder = t("namePlaceholder");
  if (elements.userInput) elements.userInput.placeholder = t("userPlaceholder");
  if (elements.passInput) elements.passInput.placeholder = t("passPlaceholder");
  if (elements.noteInput) elements.noteInput.placeholder = t("notePlaceholder");
  if (elements.genPassBtn) elements.genPassBtn.textContent = t("generate");
  setText("entryModalCloseBtn", t("close"));
  if (elements.popupCopy) elements.popupCopy.textContent = t("popupCopy");
  if (elements.popupConfirm) elements.popupConfirm.textContent = t("popupDelete");
  if (elements.popupClose) elements.popupClose.textContent = t("close");
  if (elements.rowActionShow) elements.rowActionShow.textContent = t("showRow");
  if (elements.rowActionEdit) elements.rowActionEdit.textContent = t("edit");
  if (elements.rowActionDelete) elements.rowActionDelete.textContent = t("delete");
  updateLanguageFlag();
  updatePassToggleText();
  syncEntryFormLanguage();
  updateKeyState(Boolean(aesKey));
  updateExportButtonState();
  updateActiveFileState();
  updateVisibilityToggleState();
  updateEntrySummary();
  refreshTable();
}

function setLanguage(language) {
  currentLanguage = language === "tr" ? "tr" : "de";
  localStorage.setItem("pwmanagerLanguage", currentLanguage);
  applyLanguage();
  if (elements.appMenu) {
    elements.appMenu.classList.add("hidden");
  }
  if (elements.menuBtn) {
    elements.menuBtn.setAttribute("aria-expanded", "false");
  }
}

function updatePassToggleText() {
  const label = elements.passInput.type === "password" ? t("passShow") : t("passHide");
  elements.togglePassVisibilityBtn.setAttribute("aria-label", label);
  elements.togglePassVisibilityBtn.setAttribute("title", label);
  elements.togglePassVisibilityBtn.classList.toggle("is-visible", elements.passInput.type !== "password");
}

function updateKeyStatusText(text, tone = "neutral") {
  if (!elements.keyStatus) {
    return;
  }
  elements.keyStatus.textContent = text;
  elements.keyStatus.dataset.tone = tone;
}

function syncEntryFormLanguage() {
  elements.formMode.textContent = editingIndex === null ? t("formModeNew") : t("formModeEdit");
  elements.addBtn.textContent = editingIndex === null ? t("saveEntry") : t("saveChanges");
  elements.cancelEditBtn.textContent = t("cancelEdit");
}

function setMenuButtonText(button, text) {
  if (!button) {
    return;
  }
  const label = button.querySelector("span:last-child");
  if (label) {
    label.textContent = text;
  }
}

function updateExportButtonState() {
  const modeText = hasLoadedVaultFile ? t("save") : t("export");
  if (elements.exportBtn) {
    elements.exportBtn.textContent = modeText;
  }
  if (elements.saveAsBtn) {
    elements.saveAsBtn.textContent = t("saveAs");
  }
  if (elements.saveWithOtherKeyBtn) {
    elements.saveWithOtherKeyBtn.textContent = t("saveWithOtherKey");
  }
  setMenuButtonText(elements.menuSaveExport, modeText);
  setMenuButtonText(elements.menuSaveAs, t("saveAs"));
  setMenuButtonText(elements.menuSaveWithOtherKey, t("saveWithOtherKey"));
  setMenuButtonText(elements.menuImportTable, t("tableChoose"));
  if (elements.fileModeStat) {
    elements.fileModeStat.textContent = t("fileMode", { mode: modeText });
  }
}

function updateActiveFileState() {
  elements.activeFileStat.textContent = hasLoadedVaultFile ? currentVaultFileName : t("noActiveFile");
}

function updateVisibilityToggleState() {
  const canToggle = hasLoadedVaultFile && canRevealImportedEntries() && entries.length > 0;
  elements.toggleVisibilityBtn.classList.toggle("hidden", !canToggle);
  elements.toggleVisibilityBtn.textContent = showAllDetails ? t("toggleHideAll") : t("toggleShowAll");
}

function updateMenuDynamicState() {
  const keyLoaded = Boolean(aesKey);
  const menuReady = Boolean(aesKey) && hasLoadedVaultFile && hasVerifiedVaultKey;
  elements.menuKeyItems.forEach((item) => {
    item.classList.toggle("hidden", !keyLoaded);
  });
  elements.menuReadyItems.forEach((item) => {
    item.classList.toggle("hidden", !menuReady);
  });
}

window.updateVaultFileFromAndroid = (fileName, loadedState = true) => {
  currentVaultFileName = fileName || "PwManager.json";
  hasLoadedVaultFile = Boolean(loadedState);
  updateExportButtonState();
  updateActiveFileState();
};

function getMaskedCellValue() {
  return hasVerifiedVaultKey || !hasLoadedVaultFile ? "*****" : "******************";
}

function canRevealImportedEntries() {
  return Boolean(aesKey) && (!hasLoadedVaultFile || hasVerifiedVaultKey);
}

function getMaskedCellMarkup() {
  const maskedValue = getMaskedCellValue();
  const toneClass = hasLoadedVaultFile && !hasVerifiedVaultKey ? "masked-value-locked" : "masked-value-ready";
  return `<span class="masked-value ${toneClass}" aria-label="Maskierter Wert">${maskedValue}</span>`;
}

function showPopup(message, options = {}) {
  const { title = t("popupTitle"), value = "", copyable = false, tone = "info", confirmText = "" } = options;

  elements.popupContent.classList.remove("popup-success", "popup-error", "popup-info");
  elements.popupContent.classList.add(`popup-${tone}`);
  elements.popup.classList.toggle("popup-confirming", Boolean(confirmText));
  elements.popupTitle.textContent = title;
  elements.popupText.textContent = message;
  elements.popupValueBox.textContent = value;
  elements.popupValueBox.classList.toggle("hidden", !value);
  elements.popupCopy.classList.toggle("hidden", !copyable);
  elements.popupCopy.dataset.value = copyable ? value : "";
  elements.popupConfirm.classList.toggle("hidden", !confirmText);
  elements.popupConfirm.textContent = confirmText || t("confirm");
  elements.popup.classList.remove("hidden");
}

function closePopup() {
  elements.popup.classList.add("hidden");
  elements.popup.classList.remove("popup-confirming");
  pendingDeleteIndex = null;
}

function closeRowActionMenu() {
  elements.rowActionMenu.classList.add("hidden");
  contextRowIndex = null;
}

function openRowActionMenu(index, clientX, clientY) {
  contextRowIndex = index;
  elements.rowActionMenu.classList.remove("hidden");
  const menu = elements.rowActionMenu;
  const maxX = window.innerWidth - menu.offsetWidth - 12;
  const maxY = window.innerHeight - menu.offsetHeight - 12;
  menu.style.left = `${Math.max(12, Math.min(clientX, maxX))}px`;
  menu.style.top = `${Math.max(12, Math.min(clientY, maxY))}px`;
}

function openModal(modal) {
  closeRowActionMenu();
  modal.classList.remove("hidden");
}

function closeModal(modal) {
  if (modal === elements.entryModal) {
    resetEditMode();
  }
  modal.classList.add("hidden");
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showPopup(t("copySuccess"), { tone: "success" });
  } catch {
    showPopup(t("copyError"), { tone: "error" });
  }
}

function updateKeyState(isLoaded) {
  document.body.classList.toggle("is-unlocked", isLoaded);
  const keyLabel = currentKeyFileName ? ` (${currentKeyFileName})` : "";
  elements.vaultSummary.textContent = isLoaded ? `${t("vaultSummaryLoaded")}${keyLabel}` : t("vaultSummaryEmpty");
  updateKeyStatusText(isLoaded ? t("keyStatusLoaded") : t("keyStatusEmpty"), isLoaded ? "success" : "neutral");
  updateMenuDynamicState();
}

function clearLoadedKey() {
  aesKey = null;
  currentKeyFileName = "";
  hasVerifiedVaultKey = false;
  showAllDetails = false;
  decryptedNameCache.clear();
  decryptedUserCache.clear();
  decryptedPassCache.clear();
  decryptedNoteCache.clear();
  updateKeyState(false);
  updateVisibilityToggleState();
  updateMenuDynamicState();
  refreshTable();
}

function getFileBaseName(fileName) {
  return String(fileName || "").replace(/\.[^/.]+$/, "");
}

function clearLongPressTimer() {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
}

function bindIf(element, eventName, handler) {
  if (element) {
    element.addEventListener(eventName, handler);
  }
}

function entryNeedsEncryption(entry) {
  return !isEncryptedField(entry?.name)
    || !isEncryptedField(entry?.user)
    || !isEncryptedField(entry?.pass)
    || !isEncryptedField(entry?.note);
}

async function normalizeEntriesForExport(targetKey = aesKey) {
  const normalizedEntries = [];

  for (const entry of entries) {
    if (!entryNeedsEncryption(entry) && targetKey === aesKey) {
      normalizedEntries.push(entry);
      continue;
    }

    if (!aesKey || !targetKey) {
      throw new Error("missing-key-for-full-encryption");
    }

    const name = await readField(entry.name, aesKey);
    const user = await readField(entry.user, aesKey);
    const pass = await readField(entry.pass, aesKey);
    const note = await readField(entry.note, aesKey);

    const normalizedEntry = {
      name: await encrypt(name, targetKey),
      user: await encrypt(user, targetKey),
      pass: await encrypt(pass, targetKey),
      note: await encrypt(note, targetKey)
    };

    decryptedNameCache.delete(entry);
    decryptedUserCache.delete(entry);
    decryptedPassCache.delete(entry);
    decryptedNoteCache.delete(entry);
    decryptedNameCache.set(normalizedEntry, name);
    decryptedUserCache.set(normalizedEntry, user);
    decryptedPassCache.set(normalizedEntry, pass);
    decryptedNoteCache.set(normalizedEntry, note);
    normalizedEntries.push(normalizedEntry);
  }

  entries = normalizedEntries;
}

function extractKeyMaterial(raw) {
  const bytes = new Uint8Array(raw);
  if (
    bytes.byteLength > 13 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x57 &&
    bytes[2] === 0x4d &&
    bytes[3] === 0x4b
  ) {
    const view = new DataView(raw);
    const keySize = view.getUint32(5, true);
    const prefixLength = view.getUint16(9, true);
    const copyrightLength = view.getUint16(11, true);
    const keyOffset = 13 + prefixLength + copyrightLength;

    if (!SUPPORTED_KEY_FILE_LENGTHS.has(keySize)) {
      throw new Error("unsupported-key-size");
    }

    if (keyOffset + keySize > bytes.byteLength) {
      throw new Error("invalid-key-payload");
    }

    return bytes.slice(keyOffset, keyOffset + keySize).buffer;
  }

  const text = new TextDecoder().decode(raw);

  if (!text.includes("PwManager Key File") || !text.includes("Key-Data:")) {
    return raw;
  }

  const sizeMatch = text.match(/Key-Size:\s*(\d+)/i);
  const dataMatch = text.match(/Key-Data:\s*([A-Za-z0-9+/=\r\n]+)/i);

  if (!sizeMatch || !dataMatch) {
    throw new Error("invalid-key-payload");
  }

  const expectedLength = Number(sizeMatch[1]);
  const base64 = dataMatch[1].replace(/\s+/g, "");
  const binary = atob(base64);
  const decodedBytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    decodedBytes[i] = binary.charCodeAt(i);
  }

  if (decodedBytes.byteLength !== expectedLength) {
    throw new Error("invalid-key-payload");
  }

  return decodedBytes.buffer;
}

async function importAesKeyFromRawBytes(raw) {
  const keyMaterial = extractKeyMaterial(raw);
  const byteLength = keyMaterial.byteLength;

  if (!SUPPORTED_KEY_FILE_LENGTHS.has(byteLength)) {
    throw new Error("unsupported-key-size");
  }

  if (byteLength === 32) {
    return crypto.subtle.importKey("raw", keyMaterial, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  }

  const derivedKey = await crypto.subtle.digest("SHA-256", keyMaterial);
  return crypto.subtle.importKey("raw", derivedKey, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

async function encrypt(text, key = aesKey) {
  const enc = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(text));

  return {
    iv: Array.from(iv),
    data: Array.from(new Uint8Array(encrypted))
  };
}

async function decrypt(obj, key = aesKey) {
  const iv = new Uint8Array(obj.iv);
  const data = new Uint8Array(obj.data);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return new TextDecoder().decode(decrypted);
}

function isEncryptedField(value) {
  return Boolean(value && typeof value === "object" && Array.isArray(value.iv) && Array.isArray(value.data));
}

async function readField(value, key = aesKey) {
  if (isEncryptedField(value)) {
    return decrypt(value, key);
  }
  return typeof value === "string" ? value : "";
}

function getFormValues() {
  return {
    name: elements.nameInput.value.trim(),
    user: elements.userInput.value.trim(),
    pass: elements.passInput.value.trim(),
    note: elements.noteInput.value.trim()
  };
}

function clearForm() {
  elements.nameInput.value = "";
  elements.userInput.value = "";
  elements.passInput.value = "";
  elements.noteInput.value = "";
  elements.nameInput.setAttribute("value", "");
  elements.userInput.setAttribute("value", "");
  elements.passInput.setAttribute("value", "");
  elements.noteInput.setAttribute("value", "");
}

function updateFileLabel(input, label, picker, fallbackText) {
  const file = input.files && input.files[0];
  label.textContent = file ? file.name : fallbackText;
  picker.classList.toggle("has-file", Boolean(file));
}

function resetEditMode() {
  editingIndex = null;
  elements.passInput.type = "password";
  updatePassToggleText();
  syncEntryFormLanguage();
  elements.cancelEditBtn.classList.add("hidden");
  clearForm();
}

function prepareNewEntryMode() {
  resetEditMode();
  openModal(elements.entryModal);
  requestAnimationFrame(() => {
    clearForm();
    elements.passInput.type = "password";
    updatePassToggleText();
    elements.nameInput.focus();
  });
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

async function validateImportedEntries(importedEntries) {
  if (!aesKey || importedEntries.length === 0) {
    return;
  }

  decryptedNameCache.clear();
  decryptedUserCache.clear();
  decryptedPassCache.clear();
  decryptedNoteCache.clear();
  for (const entry of importedEntries) {
    const name = await readField(entry.name);
    const user = await readField(entry.user);
    const pass = await readField(entry.pass);
    const note = await readField(entry.note);
    decryptedNameCache.set(entry, name);
    decryptedUserCache.set(entry, user);
    decryptedPassCache.set(entry, pass);
    decryptedNoteCache.set(entry, note);
  }
}

function updateEntrySummary() {
  const visibleCount = getVisibleEntries().length;
  const count = entries.length;
  elements.entryStat.textContent = t("footerEntries", { count });
  elements.entryCount.textContent = count === 0
    ? t("entryCountEmpty")
    : t("entryCountVisible", { visible: visibleCount, count, suffix: count === 1 ? "" : "e" });
  elements.emptyState.classList.toggle("hidden", visibleCount !== 0);
}

function setActiveRow(index) {
  activeRowIndex = Number.isInteger(index) ? index : null;

  elements.tableBody.querySelectorAll("tr").forEach((row) => {
    row.classList.toggle("is-active", Number(row.dataset.index) === activeRowIndex);
  });
}

function getVisibleEntries() {
  const term = searchQuery.trim().toLowerCase();
  let visibleEntries = entries
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => {
      if (!term) {
        return true;
      }
      const plainName = canRevealImportedEntries()
        ? (decryptedNameCache.get(entry) || "")
        : (isEncryptedField(entry.name) ? "" : (typeof entry.name === "string" ? entry.name : ""));
      if (plainName.toLowerCase().includes(term)) {
        return true;
      }
      if (canRevealImportedEntries()) {
        const cachedUser = decryptedUserCache.get(entry);
        return Boolean(cachedUser && cachedUser.toLowerCase().includes(term));
      }
      return false;
    });

  if (sortMode === "name") {
    visibleEntries.sort((a, b) => {
      const nameA = canRevealImportedEntries()
        ? (decryptedNameCache.get(a.entry) || "")
        : (isEncryptedField(a.entry.name) ? "" : (typeof a.entry.name === "string" ? a.entry.name : ""));
      const nameB = canRevealImportedEntries()
        ? (decryptedNameCache.get(b.entry) || "")
        : (isEncryptedField(b.entry.name) ? "" : (typeof b.entry.name === "string" ? b.entry.name : ""));
      return nameA.localeCompare(nameB, getSortLocale(), { sensitivity: "base" });
    });
  } else if (sortMode === "user" && canRevealImportedEntries()) {
    visibleEntries.sort((a, b) => {
      const userA = decryptedUserCache.get(a.entry) || "";
      const userB = decryptedUserCache.get(b.entry) || "";
      return userA.localeCompare(userB, getSortLocale(), { sensitivity: "base" });
    });
  } else if (sortMode === "pass" && canRevealImportedEntries()) {
    visibleEntries.sort((a, b) => {
      const passA = decryptedPassCache.get(a.entry) || "";
      const passB = decryptedPassCache.get(b.entry) || "";
      return passA.localeCompare(passB, getSortLocale(), { sensitivity: "base" });
    });
  }

  return visibleEntries;
}

function refreshTable() {
  // Render in one batch to keep scrolling/typing smooth (Android WebView is sensitive to many small DOM writes).
  const fragment = document.createDocumentFragment();
  const maskedMarkup = getMaskedCellMarkup();
  const visibleEntries = getVisibleEntries();
  updateVisibilityToggleState();

  visibleEntries.forEach(({ entry, index }) => {
    const row = document.createElement("tr");
    row.dataset.index = String(index);
    row.tabIndex = 0;

    const canReveal = showAllDetails && canRevealImportedEntries();
    const nameValue = canReveal ? (decryptedNameCache.get(entry) || "*****") : null;
    const userValue = canReveal ? (decryptedUserCache.get(entry) || "*****") : null;
    const passValue = canReveal ? (decryptedPassCache.get(entry) || "*****") : null;
    const noteValue = canReveal ? (decryptedNoteCache.get(entry) || "-") : null;

    const tdName = document.createElement("td");
    const tdUser = document.createElement("td");
    const tdPass = document.createElement("td");
    const tdNote = document.createElement("td");

    if (canReveal) {
      tdName.textContent = nameValue;
      tdUser.textContent = userValue;
      tdPass.textContent = passValue;
      tdNote.textContent = noteValue;
    } else {
      tdName.innerHTML = maskedMarkup;
      tdUser.innerHTML = maskedMarkup;
      tdPass.innerHTML = maskedMarkup;
      tdNote.innerHTML = maskedMarkup;
    }

    row.appendChild(tdName);
    row.appendChild(tdUser);
    row.appendChild(tdPass);
    row.appendChild(tdNote);
    fragment.appendChild(row);
  });

  elements.tableBody.replaceChildren(fragment);

  updateEntrySummary();
  if (visibleEntries.length === 0) {
    setActiveRow(null);
    return;
  }

  if (activeRowIndex !== null && activeRowIndex < entries.length) {
    setActiveRow(activeRowIndex);
    return;
  }

  setActiveRow(0);
}

let refreshScheduled = false;
function scheduleRefreshTable() {
  if (refreshScheduled) return;
  refreshScheduled = true;
  const raf = window.requestAnimationFrame || ((cb) => window.setTimeout(cb, 16));
  raf(() => {
    refreshScheduled = false;
    refreshTable();
  });
}

async function handleReveal(index, type) {
  if (!aesKey) {
    showPopup(t("needKeyToShow"), { tone: "error" });
    return;
  }

  try {
    const entry = entries[index];
    const value = type === "user" ? await decrypt(entry.user) : await decrypt(entry.pass);
    const label = type === "user" ? t("username") : t("password");
    const plainName = decryptedNameCache.get(entry) || await readField(entry.name);
    decryptedNameCache.set(entry, plainName);
    showPopup(`${label} ${currentLanguage === "tr" ? plainName + " için" : `für ${plainName}`}`, {
      title: label,
      value,
      copyable: true,
      tone: "info"
    });
  } catch {
    showPopup(t("decryptFailed"), { tone: "error" });
  }
}

async function showRowDetails(index) {
  if (!canRevealImportedEntries()) {
    showPopup(t("needTableKey"), { tone: "error" });
    return;
  }

  try {
    const entry = entries[index];
    const name = await readField(entry.name);
    const user = await readField(entry.user);
    const pass = await readField(entry.pass);
    const note = (await readField(entry.note)) || "-";
    decryptedNameCache.set(entry, name);
    decryptedUserCache.set(entry, user);
    decryptedPassCache.set(entry, pass);
    decryptedNoteCache.set(entry, note);
    const value = t("rowViewValue", { name, user, pass, note });

    showPopup(t("rowViewMessage", { index: index + 1 }), {
      title: t("rowViewTitle"),
      value,
      tone: "info"
    });
  } catch {
    hasVerifiedVaultKey = false;
    refreshTable();
    showPopup(t("wrongTableKey"), { tone: "error" });
  }
}

async function startEdit(index) {
  if (!aesKey) {
    showPopup(t("needKeyToEdit"), { tone: "error" });
    return;
  }

  try {
    const entry = entries[index];
    editingIndex = index;
    syncEntryFormLanguage();
    elements.cancelEditBtn.classList.remove("hidden");
    elements.nameInput.value = await readField(entry.name);
    elements.userInput.value = await readField(entry.user);
    elements.passInput.value = await readField(entry.pass);
    elements.noteInput.value = await readField(entry.note);
    decryptedNameCache.set(entry, elements.nameInput.value);
    decryptedUserCache.set(entry, elements.userInput.value);
    decryptedPassCache.set(entry, elements.passInput.value);
    decryptedNoteCache.set(entry, elements.noteInput.value);
    openModal(elements.entryModal);
    elements.nameInput.focus();
  } catch {
    showPopup(t("editLoadError"), { tone: "error" });
  }
}

function deleteEntry(index) {
  const removed = entries.splice(index, 1)[0];
  if (editingIndex === index) {
    resetEditMode();
  } else if (editingIndex !== null && editingIndex > index) {
    editingIndex -= 1;
  }

  if (activeRowIndex === index) {
    activeRowIndex = null;
  } else if (activeRowIndex !== null && activeRowIndex > index) {
    activeRowIndex -= 1;
  }

  const removedName = decryptedNameCache.get(removed) || t("headerName");
  decryptedNameCache.delete(removed);
  decryptedUserCache.delete(removed);
  decryptedPassCache.delete(removed);
  decryptedNoteCache.delete(removed);
  refreshTable();
  showPopup(t("removed", { name: removedName }), { tone: "success" });
}

function requestDeleteEntry(index) {
  const entry = entries[index];
  if (!entry) {
    return;
  }

  pendingDeleteIndex = index;
  const plainName = decryptedNameCache.get(entry) || t("headerName");
  showPopup(t("deleteConfirm", { name: plainName }), {
    title: t("deleteTitle"),
    tone: "error",
    confirmText: t("delete")
  });
}

async function saveEntry() {
  if (!aesKey) {
    showPopup(t("needKeyFirst"), { tone: "error" });
    return;
  }

  const { name, user, pass, note } = getFormValues();
  if (!name || !user || !pass) {
    showPopup(t("requiredFields"), { tone: "error" });
    return;
  }

  const payload = {
    name: await encrypt(name),
    user: await encrypt(user),
    pass: await encrypt(pass),
    note: await encrypt(note)
  };

  if (editingIndex === null) {
    entries.push(payload);
    decryptedNameCache.set(payload, name);
    decryptedUserCache.set(payload, user);
    decryptedPassCache.set(payload, pass);
    decryptedNoteCache.set(payload, note);
    showPopup(t("saved", { name }), { tone: "success" });
  } else {
    decryptedNameCache.delete(entries[editingIndex]);
    decryptedUserCache.delete(entries[editingIndex]);
    decryptedPassCache.delete(entries[editingIndex]);
    decryptedNoteCache.delete(entries[editingIndex]);
    entries[editingIndex] = payload;
    decryptedNameCache.set(payload, name);
    decryptedUserCache.set(payload, user);
    decryptedPassCache.set(payload, pass);
    decryptedNoteCache.set(payload, note);
    showPopup(t("updated", { name }), { tone: "success" });
  }

  refreshTable();
  closeModal(elements.entryModal);
  resetEditMode();
}

function generatePassword(length = 18) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!$%&/()=?#*+-_";
  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (value) => chars[value % chars.length]).join("");
}

async function loadKey() {
  const file = elements.keyFile.files[0];
  if (!file) {
    showPopup(t("needKeyFile"), { tone: "error" });
    return;
  }

  try {
    const raw = await file.arrayBuffer();
    aesKey = await importAesKeyFromRawBytes(raw);
    currentKeyFileName = getFileBaseName(file.name);
    if (entries.length > 0 && hasLoadedVaultFile) {
      await validateImportedEntries(entries);
      hasVerifiedVaultKey = true;
    } else {
      hasVerifiedVaultKey = Boolean(aesKey);
    }
    updateKeyState(true);
    refreshTable();
    if (entries.length > 0 && hasLoadedVaultFile) {
      showPopup(t("keyTableOk"), { tone: "success" });
    }
    if (pendingImportRetry && elements.importFile.files && elements.importFile.files[0]) {
      pendingImportRetry = false;
      await importEntries();
    }
  } catch (error) {
    clearLoadedKey();
    showPopup(
      error && error.message === "unsupported-key-size"
        ? t("keySizeUnsupported")
        : t("keyLoadError"),
      { tone: "error" }
    );
  } finally {
    elements.keyFile.value = "";
  }
}

async function exportEntries(forceNewFile = false) {
  if (entries.length === 0) {
    showPopup(t("nothingToExport"), { tone: "error" });
    return;
  }

  try {
    await normalizeEntriesForExport();
  } catch {
    showPopup(t("needKeyFirst"), { tone: "error" });
    return;
  }

  refreshTable();
  const json = JSON.stringify(entries, null, 2);
  if (window.AndroidPW && forceNewFile && typeof window.AndroidPW.saveDataFileAs === "function") {
    window.AndroidPW.saveDataFileAs(json, currentVaultFileName || "PwManager.json");
    return;
  }

  if (window.AndroidPW && typeof window.AndroidPW.saveDataFile === "function") {
    window.AndroidPW.saveDataFile(json, currentVaultFileName || "PwManager.json");
    return;
  }

  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = currentVaultFileName || "PwManager.json";
  link.click();
  URL.revokeObjectURL(url);
}

async function saveWithOtherKey() {
  if (!aesKey || !hasLoadedVaultFile) {
    showPopup(t("needVaultAndKeyForRekey"), { tone: "error" });
    return;
  }

  if (entries.length === 0) {
    showPopup(t("noEntriesToRekey"), { tone: "error" });
    return;
  }

  elements.rekeyFile.click();
}

async function finalizeRekeySave(raw) {
  if (!raw) {
    showPopup(t("needDifferentKeyFile"), { tone: "error" });
    return;
  }

  const nextKey = await importAesKeyFromRawBytes(raw);
  const previousKey = aesKey;
  const previousEntries = entries;
  const previousShowAll = showAllDetails;

  try {
    await normalizeEntriesForExport(nextKey);
    aesKey = nextKey;
    hasVerifiedVaultKey = true;
    showAllDetails = false;
    await exportEntries(false);
    updateKeyState(true);
    refreshTable();
    showPopup(t("rekeySaved"), { tone: "success" });
  } catch (error) {
    aesKey = previousKey;
    entries = previousEntries;
    showAllDetails = previousShowAll;
    refreshTable();
    throw error;
  }
}

async function importEntries() {
  const file = elements.importFile.files[0];
  if (!file) {
    showPopup(t("needJsonFile"), { tone: "error" });
    return;
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);

    if (!Array.isArray(parsed)) {
      throw new Error("invalid format");
    }

    const importedEntries = parsed.filter((entry) =>
      entry &&
      (typeof entry.name === "string" || isEncryptedField(entry.name)) &&
      entry.user &&
      Array.isArray(entry.user.iv) &&
      Array.isArray(entry.user.data) &&
      entry.pass &&
      Array.isArray(entry.pass.iv) &&
      Array.isArray(entry.pass.data) &&
      (typeof entry.note === "string" || isEncryptedField(entry.note) || entry.note === undefined)
    );

    if (aesKey) {
      await validateImportedEntries(importedEntries);
      hasVerifiedVaultKey = true;
    } else {
      hasVerifiedVaultKey = false;
      decryptedNameCache.clear();
      decryptedUserCache.clear();
      decryptedPassCache.clear();
      decryptedNoteCache.clear();
    }
    entries = importedEntries;
    currentVaultFileName = file.name || "PwManager.json";
    hasLoadedVaultFile = true;
    showAllDetails = false;
    resetEditMode();
    refreshTable();
    updateExportButtonState();
    updateActiveFileState();
    updateMenuDynamicState();
    showPopup(
      aesKey
        ? t("keyTableOk")
        : t("tableLoadedNeedKey"),
      { tone: "success" }
    );
  } catch {
    clearLoadedKey();
    pendingImportRetry = true;
    hasLoadedVaultFile = false;
    updateExportButtonState();
    updateActiveFileState();
    updateMenuDynamicState();
    showPopup(t("importFailed"), {
      title: t("importFailedTitle"),
      tone: "error"
    });
  } finally {
    if (!pendingImportRetry) {
      elements.importFile.value = "";
    }
  }
}

bindIf(elements.keyFile, "change", async () => {
  if (elements.keyFile.files && elements.keyFile.files[0]) {
    await loadKey();
  }
});
bindIf(elements.rekeyFile, "change", async () => {
  const file = elements.rekeyFile.files && elements.rekeyFile.files[0];
  if (!file) {
    return;
  }

  try {
    const raw = await file.arrayBuffer();
    await finalizeRekeySave(raw);
  } catch (error) {
    showPopup(
      error && error.message === "unsupported-key-size"
        ? t("keySizeUnsupported")
        : t("rekeyFailed"),
      { tone: "error" }
    );
  } finally {
    elements.rekeyFile.value = "";
  }
});
bindIf(elements.menuLoadKey, "click", () => {
  elements.keyFile.click();
  elements.appMenu.classList.add("hidden");
  elements.menuBtn.setAttribute("aria-expanded", "false");
});
bindIf(elements.menuNewEntry, "click", () => {
  prepareNewEntryMode();
  elements.appMenu.classList.add("hidden");
  elements.menuBtn.setAttribute("aria-expanded", "false");
});
bindIf(elements.menuLanguageToggle, "click", (event) => {
  event.stopPropagation();
  elements.menuLanguageGroup.classList.toggle("is-open");
});
bindIf(elements.menuLanguageDe, "click", () => setLanguage("de"));
bindIf(elements.menuLanguageTr, "click", () => setLanguage("tr"));
bindIf(elements.menuSaveExport, "click", async () => {
  elements.appMenu.classList.add("hidden");
  await exportEntries(false);
});
bindIf(elements.menuSaveAs, "click", async () => {
  elements.appMenu.classList.add("hidden");
  await exportEntries(true);
});
bindIf(elements.menuSaveWithOtherKey, "click", () => {
  elements.appMenu.classList.add("hidden");
  saveWithOtherKey();
});
bindIf(elements.menuImportTable, "click", () => {
  elements.appMenu.classList.add("hidden");
  elements.menuBtn.setAttribute("aria-expanded", "false");
  elements.importFile.click();
});
bindIf(elements.menuBtn, "click", () => {
  const nextExpanded = elements.appMenu.classList.contains("hidden");
  elements.appMenu.classList.toggle("hidden");
  elements.menuLanguageGroup.classList.remove("is-open");
  elements.menuBtn.setAttribute("aria-expanded", nextExpanded ? "true" : "false");
});
bindIf(elements.menuLogout, "click", () => {
  elements.appMenu.classList.add("hidden");
  elements.menuBtn.setAttribute("aria-expanded", "false");
  if (window.PwAuth && typeof window.PwAuth.logout === "function") {
    window.PwAuth.logout();
  }
});

bindIf(elements.addBtn, "click", saveEntry);
bindIf(elements.genPassBtn, "click", () => {
  elements.passInput.value = generatePassword();
});
bindIf(elements.cancelEditBtn, "click", resetEditMode);
bindIf(elements.exportBtn, "click", async () => exportEntries(false));
bindIf(elements.saveAsBtn, "click", async () => exportEntries(true));
bindIf(elements.saveWithOtherKeyBtn, "click", saveWithOtherKey);
bindIf(elements.toggleVisibilityBtn, "click", () => {
  showAllDetails = !showAllDetails;
  scheduleRefreshTable();
});
bindIf(elements.searchInput, "input", (event) => {
  searchQuery = event.target.value || "";
  scheduleRefreshTable();
});
bindIf(elements.sortSelect, "change", (event) => {
  sortMode = event.target.value || "default";
  scheduleRefreshTable();
});
bindIf(elements.importFile, "change", async () => {
  if (elements.importFile.files && elements.importFile.files[0]) {
    await importEntries();
  }
});
bindIf(elements.togglePassVisibilityBtn, "click", () => {
  elements.passInput.type = elements.passInput.type === "password" ? "text" : "password";
  updatePassToggleText();
});
elements.modalCloseButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const modal = document.getElementById(button.dataset.closeModal);
    closeModal(modal);
  });
});
elements.modals.forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal(modal);
    }
  });
});
elements.popupClose.addEventListener("click", closePopup);
elements.popupCloseIcon.addEventListener("click", closePopup);
elements.popup.addEventListener("click", (event) => {
  if (event.target === elements.popup) {
    closePopup();
  }
});
elements.popupCopy.addEventListener("click", () => {
  copyToClipboard(elements.popupCopy.dataset.value);
});
elements.popupConfirm.addEventListener("click", () => {
  if (pendingDeleteIndex !== null) {
    const indexToDelete = pendingDeleteIndex;
    closePopup();
    deleteEntry(indexToDelete);
  }
});

elements.tableBody.addEventListener("click", async (event) => {
  closeRowActionMenu();
  const row = event.target.closest("tr");
  if (row) {
    setActiveRow(Number(row.dataset.index));
  }
});

elements.tableBody.addEventListener("focusin", (event) => {
  const row = event.target.closest("tr");
  if (row) {
    setActiveRow(Number(row.dataset.index));
  }
});

elements.tableBody.addEventListener("touchstart", (event) => {
  const row = event.target.closest("tr");
  if (row) {
    const rowIndex = Number(row.dataset.index);
    setActiveRow(rowIndex);
    closeRowActionMenu();
    clearLongPressTimer();
    const touch = event.touches[0];
    longPressTimer = setTimeout(() => {
      openRowActionMenu(rowIndex, touch.clientX, touch.clientY);
    }, 420);
  }
}, { passive: true });

elements.tableBody.addEventListener("touchend", clearLongPressTimer, { passive: true });
elements.tableBody.addEventListener("touchcancel", clearLongPressTimer, { passive: true });

elements.tableBody.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  clearLongPressTimer();
  const row = event.target.closest("tr");
  if (!row) {
    return;
  }
  const rowIndex = Number(row.dataset.index);
  setActiveRow(rowIndex);
  openRowActionMenu(rowIndex, event.clientX, event.clientY);
});

elements.tableBody.addEventListener("dblclick", async (event) => {
  const row = event.target.closest("tr");
  if (!row) {
    return;
  }

  const entryIndex = Number(row.dataset.index);
  setActiveRow(entryIndex);
  await startEdit(entryIndex);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePopup();
    closeRowActionMenu();
    elements.modals.forEach((modal) => closeModal(modal));
    return;
  }

  if (activeRowIndex === null || activeRowIndex >= entries.length) {
    return;
  }

  if (event.key === "F4") {
    event.preventDefault();
    startEdit(activeRowIndex);
    return;
  }

  if (event.key === "F2") {
    event.preventDefault();
    prepareNewEntryMode();
    return;
  }

  if (event.key === "Delete") {
    event.preventDefault();
    requestDeleteEntry(activeRowIndex);
  }
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("#rowActionMenu")) {
    closeRowActionMenu();
  }
  if (
    elements.appMenu
    && !elements.appMenu.classList.contains("hidden")
    && !event.target.closest("#appMenu")
    && !event.target.closest("#menuBtn")
  ) {
    elements.appMenu.classList.add("hidden");
    elements.menuLanguageGroup.classList.remove("is-open");
    elements.menuBtn.setAttribute("aria-expanded", "false");
  }
});

window.addEventListener("resize", closeRowActionMenu);
window.addEventListener("scroll", closeRowActionMenu, true);

elements.rowActionShow.addEventListener("click", async () => {
  const index = contextRowIndex;
  closeRowActionMenu();
  if (index !== null) {
    await showRowDetails(index);
  }
});

elements.rowActionEdit.addEventListener("click", async () => {
  const index = contextRowIndex;
  closeRowActionMenu();
  if (index !== null) {
    await startEdit(index);
  }
});

elements.rowActionDelete.addEventListener("click", () => {
  const index = contextRowIndex;
  closeRowActionMenu();
  if (index !== null) {
    requestDeleteEntry(index);
  }
});

updateKeyState(false);
setLanguage(currentLanguage);
refreshTable();
updateExportButtonState();
updateActiveFileState();
updateKeyStatusText(t("keyStatusEmpty"), "neutral");
