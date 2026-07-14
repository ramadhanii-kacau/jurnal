// chart.js - Modul Visualisasi Grafik dengan Chart.js
let equityChart, ratioChart;

function initCharts() {
    const ctxEquity = document.getElementById('equityChart')?.getContext('2d');
    const ctxRatio = document.getElementById('ratioChart')?.getContext('2d');

    if (!ctxEquity || !ctxRatio) return;

    if (equityChart) equityChart.destroy();
    if (ratioChart) ratioChart.destroy();

    const stats = calculateDashboardStats();
    
    let currentBal = stats.initialBalance;
    const equityLabels = ['Awal'];
    const equityData = [currentBal];

    tradingData.forEach((trade, index) => {
        const pnl = parseFloat(trade.profit || 0) - parseFloat(trade.loss || 0);
        currentBal += pnl;
        equityLabels.push(`Trade #${index + 1}`);
        equityData.push(currentBal);
    });

    equityChart = new Chart(ctxEquity, {
        type: 'line',
        data: {
            labels: equityLabels,
            datasets: [{
                label: 'Kurva Ekuitas',
                data: equityData,
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94A3B8' } },
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94A3B8' } }
            }
        }
    });

    ratioChart = new Chart(ctxRatio, {
        type: 'doughnut',
        data: {
            labels: ['Win', 'Lose', 'BE'],
            datasets: [{
                data: [stats.totalWin, stats.totalLose, stats.totalBE],
                backgroundColor: ['#10B981', '#EF4444', '#F59E0B'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { color: '#94A3B8' } } }
        }
    });
}