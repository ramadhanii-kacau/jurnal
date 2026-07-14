// setting.js - Konfigurasi Global Aplikasi
const SETTINGS = {
    currency: "USD",
    initialBalance: 1000,
    riskPercent: 2,
    theme: "dark",
    autoSave: true,
    animation: true,
    monthlyTarget: 500,
    traderName: "Alpha Trader"
};

// Fungsi Helper untuk format mata uang
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: SETTINGS.currency
    }).format(amount);
}