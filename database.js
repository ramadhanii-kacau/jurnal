// database.js - Manajemen Logika & Struktur Data Trading
let tradingData = [];

function calculateDashboardStats() {
    const stats = {
        initialBalance: SETTINGS.initialBalance,
        currentBalance: SETTINGS.initialBalance,
        totalProfit: 0,
        totalLoss: 0,
        winRate: 0,
        totalTrade: tradingData.length,
        totalWin: 0,
        totalLose: 0,
        totalBE: 0,
        averageRR: 0,
        averageProfit: 0,
        averageLoss: 0,
        profitFactor: 0,
        expectancy: 0,
        longestWinStreak: 0,
        longestLossStreak: 0
    };

    if (stats.totalTrade === 0) return stats;

    let currentWinStreak = 0;
    let currentLossStreak = 0;
    let totalRR = 0;

    tradingData.forEach(trade => {
        const pnl = parseFloat(trade.profit) - parseFloat(trade.loss);
        totalRR += parseFloat(trade.rr || 0);

        if (trade.status === 'WIN') {
            stats.totalWin++;
            stats.totalProfit += pnl;
            currentWinStreak++;
            stats.longestWinStreak = Math.max(stats.longestWinStreak, currentWinStreak);
            currentLossStreak = 0;
        } else if (trade.status === 'LOSE') {
            stats.totalLose++;
            stats.totalLoss += Math.abs(pnl);
            currentLossStreak++;
            stats.longestLossStreak = Math.max(stats.longestLossStreak, currentLossStreak);
            currentWinStreak = 0;
        } else {
            stats.totalBE++;
            currentWinStreak = 0;
            currentLossStreak = 0;
        }
    });

    stats.currentBalance = stats.initialBalance + stats.totalProfit - stats.totalLoss;
    stats.winRate = stats.totalTrade > 0 ? Math.round((stats.totalWin / stats.totalTrade) * 100) : 0;
    stats.averageRR = stats.totalTrade > 0 ? (totalRR / stats.totalTrade).toFixed(1) : 0;
    stats.averageProfit = stats.totalWin > 0 ? stats.totalProfit / stats.totalWin : 0;
    stats.averageLoss = stats.totalLose > 0 ? stats.totalLoss / stats.totalLose : 0;
    
    stats.profitFactor = stats.totalLoss > 0 ? (stats.totalProfit / stats.totalLoss).toFixed(2) : stats.totalProfit > 0 ? stats.totalProfit.toFixed(2) : 0;
    
    const winProb = stats.totalWin / stats.totalTrade;
    const lossProb = stats.totalLose / stats.totalTrade;
    stats.expectancy = ((winProb * stats.averageProfit) - (lossProb * stats.averageLoss)).toFixed(2);

    return stats;
}