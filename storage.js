// storage.js - Auto Save & Lapisan Data Lokal (Local Storage)
const STORAGE_KEY = 'TRADING_JOURNAL_DATA';
const SETTINGS_KEY = 'TRADING_JOURNAL_SETTINGS';

function saveData() {
    if (SETTINGS.autoSave) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tradingData));
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(SETTINGS));
    }
}

function loadData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const savedSettings = localStorage.getItem(SETTINGS_KEY);

    if (savedData) {
        tradingData = JSON.parse(savedData);
    }
    if (savedSettings) {
        Object.assign(SETTINGS, JSON.parse(savedSettings));
    }
}

function exportToJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ settings: SETTINGS, trades: tradingData }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `trading_journal_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

function importFromJSON(fileContent) {
    try {
        const parsed = JSON.parse(fileContent);
        if (parsed.settings && parsed.trades) {
            Object.assign(SETTINGS, parsed.settings);
            tradingData = parsed.trades;
            saveData();
            return true;
        }
    } catch (e) {
        console.error("Format data impor tidak valid", e);
    }
    return false;
}