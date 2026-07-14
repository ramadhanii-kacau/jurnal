// script.js - Orkestrator UI & Logika Aplikasi Utama Berbasis Otomatisasi
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initApp();

    // Penanganan Navigasi SPA Tab
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            const tabId = item.getAttribute('data-tab');
            document.querySelectorAll('.content-tab').forEach(content => {
                content.classList.remove('active-content');
            });
            document.getElementById(`tab-${tabId}`).classList.add('active-content');

            if (tabId === 'dashboard') initCharts();
            if (tabId === 'calendar') renderCalendar();
        });
    });

    // Kontrol Sidebar Toggle
    document.getElementById('toggle-sidebar').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('collapsed');
    });

    // Kontrol Modal Form Jurnal
    const modal = document.getElementById('trade-modal');
    document.getElementById('btn-open-modal').addEventListener('click', () => {
        // Set default date ke hari ini
        document.getElementById('trade-date').value = new Date().toISOString().slice(0, 10);
        // Set default time ke waktu sekarang
        const now = new Date();
        document.getElementById('trade-time').value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        modal.style.display = 'flex';
    });
    
    document.getElementById('btn-close-modal').addEventListener('click', () => {
        modal.style.display = 'none';
        document.getElementById('loss-note-container').style.display = 'none';
        document.getElementById('trade-form').reset();
    });

    // Logika memunculkan textarea catatan secara dinamis jika memilih LOSE
    const statusSelect = document.getElementById('trade-status');
    const lossNoteContainer = document.getElementById('loss-note-container');

    statusSelect.addEventListener('change', () => {
        if (statusSelect.value === 'LOSE') {
            lossNoteContainer.style.display = 'block';
        } else {
            lossNoteContainer.style.display = 'none';
            document.getElementById('trade-loss-note').value = '';
        }
    });

    // Submit Logika Form Trade Baru (Dengan Kalkulasi Finansial Otomatis)
    document.getElementById('trade-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const dateVal = document.getElementById('trade-date').value;
        const timeVal = document.getElementById('trade-time').value;
        const statusVal = document.getElementById('trade-status').value;
        const rrVal = parseFloat(document.getElementById('trade-rr').value || 2);
        
        // Deteksi Nama Hari berdasarkan Tanggal Input secara Otomatis
        const daysName = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const dayIndex = new Date(dateVal).getDay();
        const detectedDay = daysName[dayIndex];

        // Hitung nominal finansial otomatis berdasarkan rule parameter risiko global
        const statsSaatIni = calculateDashboardStats();
        const baseRiskDollar = statsSaatIni.currentBalance * (SETTINGS.riskPercent / 100);
        
        let profitCalculated = 0;
        let lossCalculated = 0;

        if (statusVal === 'WIN') {
            profitCalculated = baseRiskDollar * rrVal;
        } else if (statusVal === 'LOSE') {
            lossCalculated = baseRiskDollar;
        }

        const newTrade = {
            id: Date.now(),
            date: dateVal,
            time: timeVal,
            day: detectedDay,
            pair: document.getElementById('trade-pair').value.toUpperCase(),
            type: document.getElementById('trade-type').value,
            session: document.getElementById('trade-session').value,
            rr: rrVal,
            status: statusVal,
            profit: profitCalculated,
            loss: lossCalculated,
            lossNote: statusVal === 'LOSE' ? document.getElementById('trade-loss-note').value : ''
        };

        tradingData.push(newTrade);
        saveData();
        initApp();
        
        modal.style.display = 'none';
        lossNoteContainer.style.display = 'none';
        document.getElementById('trade-form').reset();
    });

    // Integrasi Pengaturan UI
    document.getElementById('btn-save-settings').addEventListener('click', () => {
        SETTINGS.traderName = document.getElementById('set-trader-name').value;
        SETTINGS.initialBalance = parseFloat(document.getElementById('set-initial-balance').value);
        SETTINGS.riskPercent = parseFloat(document.getElementById('set-risk-percent').value);
        SETTINGS.monthlyTarget = parseFloat(document.getElementById('set-monthly-target').value);
        saveData();
        initApp();
        alert('Pengaturan berhasil diperbarui!');
    });

    // Integrasi Aksi Backup & Impor berkas
    document.getElementById('btn-export').addEventListener('click', exportToJSON);
    document.getElementById('btn-import').addEventListener('change', (e) => {
        const reader = new FileReader();
        reader.onload = function(event) {
            if (importFromJSON(event.target.result)) {
                initApp();
                alert('Data berhasil di-restore!');
            } else {
                alert('Gagal membaca data file JSON.');
            }
        };
        reader.readAsText(e.target.files[0]);
    });
});

function initApp() {
    const stats = calculateDashboardStats();
    
    document.getElementById('header-trader-name').innerText = SETTINGS.traderName;
    document.getElementById('stat-current-balance').innerText = formatCurrency(stats.currentBalance);
    document.getElementById('stat-winrate').innerText = `${stats.winRate}%`;
    document.getElementById('stat-total-trades').innerText = stats.totalTrade;
    document.getElementById('stat-avg-rr').innerText = `1 : ${stats.averageRR}`;

    document.getElementById('set-trader-name').value = SETTINGS.traderName;
    document.getElementById('set-initial-balance').value = SETTINGS.initialBalance;
    document.getElementById('set-risk-percent').value = SETTINGS.riskPercent;
    document.getElementById('set-monthly-target').value = SETTINGS.monthlyTarget;

    const netProfit = stats.totalProfit - stats.totalLoss;
    const targetProgress = Math.min(Math.max((netProfit / SETTINGS.monthlyTarget) * 100, 0), 100);
    document.getElementById('target-progress-bar').style.width = `${targetProgress}%`;
    document.getElementById('target-progress-text').innerText = `${formatCurrency(netProfit)} / ${formatCurrency(SETTINGS.monthlyTarget)}`;

    generateAIAnalysis(stats);
    renderTable();
    initCharts();
}

function generateAIAnalysis(stats) {
    const box = document.getElementById('ai-analysis-text');
    if (stats.totalTrade < 3) {
        box.innerText = "Data tidak cukup. Lakukan transaksi untuk mengaktifkan analisis otomatis.";
        return;
    }
    let insight = `Berdasarkan ${stats.totalTrade} perdagangan terakhir Anda, Winrate Anda berada pada tingkat ${stats.winRate}%. `;
    if (stats.winRate >= 50 && stats.profitFactor > 1) {
        insight += "Strategi Anda berjalan dengan efisiensi yang sangat tinggi. Pertahankan manajemen risiko saat ini.";
    } else {
        insight += "Disarankan untuk mengevaluasi kembali titik akurasi entry, atau tingkatkan rasio R:R minimum Anda.";
    }
    insight += ` Faktor profit keseluruhan sebesar ${stats.profitFactor}.`;
    box.innerText = insight;
}

function renderTable() {
    const tbody = document.getElementById('trade-table-body');
    tbody.innerHTML = '';
    
    const renderData = [...tradingData].reverse();

    renderData.forEach(trade => {
        const pnl = parseFloat(trade.profit) - parseFloat(trade.loss);
        
        const noteHtml = (trade.status === 'LOSE' && trade.lossNote) 
            ? `<br><small style="color:var(--text-secondary); display:block; margin-top:4px; font-style:italic;">📝 Evaluasi: ${trade.lossNote}</small>` 
            : '';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div><strong>${trade.day}</strong></div>
                <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:2px;">${trade.date} | ⏰ ${trade.time}</div>
            </td>
            <td><strong>${trade.pair}</strong>${noteHtml}</td>
            <td style="color: ${trade.type === 'BUY' ? '#3B82F6' : '#F59E0B'}">${trade.type}</td>
            <td>1 : ${trade.rr}</td>
            <td style="color: ${pnl >= 0 ? 'var(--color-win)' : 'var(--color-lose)'}">${pnl >= 0 ? '+' : ''}${formatCurrency(pnl)}</td>
            <td><span class="status-badge badge-${trade.status}">${trade.status}</span></td>
            <td><button class="btn btn-secondary" style="padding:4px 8px;" onclick="deleteTrade(${trade.id})">Hapus</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteTrade(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data jurnal ini?')) {
        tradingData = tradingData.filter(t => t.id !== id);
        saveData();
        initApp();
    }
}

function renderCalendar() {
    const daysContainer = document.getElementById('calendar-days');
    daysContainer.innerHTML = '';
    
    for (let i = 1; i <= 31; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        dayDiv.innerHTML = `<span style="font-size:0.8rem; color:var(--text-secondary)">${i}</span>`;
        
        const dayTrades = tradingData.filter(t => parseInt(t.date.split('-')[2]) === i);
        if (dayTrades.length > 0) {
            let dayPnl = 0;
            dayTrades.forEach(t => dayPnl += (parseFloat(t.profit) - parseFloat(t.loss)));
            
            const pnlLabel = document.createElement('span');
            pnlLabel.style.fontSize = '0.75rem';
            pnlLabel.style.fontWeight = 'bold';
            pnlLabel.innerText = dayPnl >= 0 ? `+$${dayPnl.toFixed(0)}` : `-$${Math.abs(dayPnl).toFixed(0)}`;
            pnlLabel.style.color = dayPnl > 0 ? 'var(--color-win)' : dayPnl < 0 ? 'var(--color-lose)' : 'var(--color-be)';
            dayDiv.appendChild(pnlLabel);
            
            dayDiv.style.border = `1px solid ${dayPnl > 0 ? 'var(--color-win)' : 'var(--color-lose)'}`;
            dayDiv.style.background = 'rgba(255,255,255,0.05)';
        }
        daysContainer.appendChild(dayDiv);
    }
}