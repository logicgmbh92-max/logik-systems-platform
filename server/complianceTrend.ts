/**
 * Compliance Trend Analysis Service
 * Historical trend analysis of compliance scores with charts
 */

export type TimeRange = 'week' | 'month' | 'quarter' | 'year' | 'all';
export type TrendDirection = 'up' | 'down' | 'stable';

export interface DataPoint {
  date: Date;
  score: number;
  compliantSystems: number;
  totalSystems: number;
  riskDistribution: {
    minimal: number;
    limited: number;
    high: number;
    unacceptable: number;
  };
}

export interface TrendAnalysis {
  currentScore: number;
  previousScore: number;
  change: number;
  changePercent: number;
  direction: TrendDirection;
  dataPoints: DataPoint[];
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  volatility: number;
}

export interface ComplianceForecast {
  predictedScore: number;
  confidence: number;
  factors: ForecastFactor[];
  recommendations: string[];
}

export interface ForecastFactor {
  name: string;
  impact: 'positive' | 'negative' | 'neutral';
  weight: number;
  description: string;
}

export interface CategoryTrend {
  category: string;
  categoryName: string;
  currentScore: number;
  previousScore: number;
  change: number;
  direction: TrendDirection;
}

export interface ComparisonData {
  period: string;
  yourScore: number;
  industryAverage: number;
  topPerformers: number;
}

// Generate mock historical data
function generateMockDataPoints(range: TimeRange): DataPoint[] {
  const points: DataPoint[] = [];
  const now = new Date();
  let days: number;

  switch (range) {
    case 'week': days = 7; break;
    case 'month': days = 30; break;
    case 'quarter': days = 90; break;
    case 'year': days = 365; break;
    default: days = 365;
  }

  // Generate data points with realistic variation
  let baseScore = 65;
  for (let i = days; i >= 0; i -= Math.max(1, Math.floor(days / 30))) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    
    // Add some realistic variation with upward trend
    const variation = (Math.random() - 0.4) * 5;
    const trendBonus = ((days - i) / days) * 15; // Gradual improvement
    baseScore = Math.min(95, Math.max(40, baseScore + variation));
    const score = Math.round(baseScore + trendBonus);

    const totalSystems = 10 + Math.floor(Math.random() * 5);
    const compliantSystems = Math.floor(totalSystems * (score / 100));

    points.push({
      date,
      score,
      compliantSystems,
      totalSystems,
      riskDistribution: {
        minimal: Math.floor(totalSystems * 0.3),
        limited: Math.floor(totalSystems * 0.4),
        high: Math.floor(totalSystems * 0.25),
        unacceptable: Math.floor(totalSystems * 0.05),
      },
    });
  }

  return points;
}

// Get trend direction
function getTrendDirection(change: number): TrendDirection {
  if (change > 2) return 'up';
  if (change < -2) return 'down';
  return 'stable';
}

// Calculate trend analysis
export function calculateTrendAnalysis(range: TimeRange): TrendAnalysis {
  const dataPoints = generateMockDataPoints(range);
  
  if (dataPoints.length < 2) {
    return {
      currentScore: 75,
      previousScore: 75,
      change: 0,
      changePercent: 0,
      direction: 'stable',
      dataPoints,
      averageScore: 75,
      highestScore: 75,
      lowestScore: 75,
      volatility: 0,
    };
  }

  const currentScore = dataPoints[dataPoints.length - 1].score;
  const previousScore = dataPoints[0].score;
  const change = currentScore - previousScore;
  const changePercent = previousScore > 0 ? (change / previousScore) * 100 : 0;

  const scores = dataPoints.map(p => p.score);
  const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  const highestScore = Math.max(...scores);
  const lowestScore = Math.min(...scores);

  // Calculate volatility (standard deviation)
  const variance = scores.reduce((sum, score) => sum + Math.pow(score - averageScore, 2), 0) / scores.length;
  const volatility = Math.sqrt(variance);

  return {
    currentScore,
    previousScore,
    change,
    changePercent: Math.round(changePercent * 10) / 10,
    direction: getTrendDirection(change),
    dataPoints,
    averageScore: Math.round(averageScore),
    highestScore,
    lowestScore,
    volatility: Math.round(volatility * 10) / 10,
  };
}

// Get category trends
export function getCategoryTrends(): CategoryTrend[] {
  const categories = [
    { category: 'documentation', categoryName: 'Dokumentation' },
    { category: 'risk_assessment', categoryName: 'Risikobewertung' },
    { category: 'technical', categoryName: 'Technische Maßnahmen' },
    { category: 'organizational', categoryName: 'Organisatorisch' },
    { category: 'monitoring', categoryName: 'Monitoring' },
    { category: 'certification', categoryName: 'Zertifizierung' },
  ];

  return categories.map(cat => {
    const currentScore = 60 + Math.floor(Math.random() * 35);
    const previousScore = currentScore - Math.floor(Math.random() * 20) + 10;
    const change = currentScore - previousScore;

    return {
      ...cat,
      currentScore,
      previousScore,
      change,
      direction: getTrendDirection(change),
    };
  });
}

// Generate compliance forecast
export function generateForecast(currentTrend: TrendAnalysis): ComplianceForecast {
  const trendFactor = currentTrend.direction === 'up' ? 1.05 : currentTrend.direction === 'down' ? 0.95 : 1;
  const predictedScore = Math.min(100, Math.round(currentTrend.currentScore * trendFactor));
  
  const factors: ForecastFactor[] = [
    {
      name: 'Aktueller Trend',
      impact: currentTrend.direction === 'up' ? 'positive' : currentTrend.direction === 'down' ? 'negative' : 'neutral',
      weight: 0.4,
      description: `Score hat sich um ${Math.abs(currentTrend.change)} Punkte ${currentTrend.direction === 'up' ? 'verbessert' : currentTrend.direction === 'down' ? 'verschlechtert' : 'stabilisiert'}`,
    },
    {
      name: 'Regulatorische Änderungen',
      impact: 'neutral',
      weight: 0.2,
      description: 'Keine größeren Änderungen in den nächsten 30 Tagen erwartet',
    },
    {
      name: 'Offene Aufgaben',
      impact: currentTrend.currentScore < 70 ? 'negative' : 'positive',
      weight: 0.25,
      description: currentTrend.currentScore < 70 ? 'Mehrere kritische Aufgaben offen' : 'Die meisten Aufgaben abgeschlossen',
    },
    {
      name: 'Systemwachstum',
      impact: 'neutral',
      weight: 0.15,
      description: 'Moderate Anzahl neuer Systeme erwartet',
    },
  ];

  const recommendations: string[] = [];
  
  if (currentTrend.currentScore < 60) {
    recommendations.push('Priorisieren Sie die Dokumentation Ihrer KI-Systeme');
    recommendations.push('Führen Sie ausstehende Risikobewertungen durch');
  } else if (currentTrend.currentScore < 80) {
    recommendations.push('Vervollständigen Sie technische Compliance-Maßnahmen');
    recommendations.push('Planen Sie regelmäßige Audits ein');
  } else {
    recommendations.push('Halten Sie den aktuellen Standard aufrecht');
    recommendations.push('Bereiten Sie sich auf kommende Regulierungsänderungen vor');
  }

  if (currentTrend.direction === 'down') {
    recommendations.push('Analysieren Sie die Ursachen für den Rückgang');
  }

  return {
    predictedScore,
    confidence: 75 + Math.floor(Math.random() * 15),
    factors,
    recommendations,
  };
}

// Get comparison data with industry
export function getIndustryComparison(range: TimeRange): ComparisonData[] {
  const periods = range === 'week' ? ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'] :
                  range === 'month' ? ['Woche 1', 'Woche 2', 'Woche 3', 'Woche 4'] :
                  range === 'quarter' ? ['Jan', 'Feb', 'Mär'] :
                  ['Q1', 'Q2', 'Q3', 'Q4'];

  return periods.map(period => ({
    period,
    yourScore: 65 + Math.floor(Math.random() * 25),
    industryAverage: 55 + Math.floor(Math.random() * 15),
    topPerformers: 85 + Math.floor(Math.random() * 10),
  }));
}

// Get time range name in German
export function getTimeRangeName(range: TimeRange): string {
  const names: Record<TimeRange, string> = {
    week: 'Letzte Woche',
    month: 'Letzter Monat',
    quarter: 'Letztes Quartal',
    year: 'Letztes Jahr',
    all: 'Gesamter Zeitraum',
  };
  return names[range];
}

// Get trend direction name in German
export function getTrendDirectionName(direction: TrendDirection): string {
  const names: Record<TrendDirection, string> = {
    up: 'Steigend',
    down: 'Fallend',
    stable: 'Stabil',
  };
  return names[direction];
}

// Get trend color
export function getTrendColor(direction: TrendDirection): string {
  const colors: Record<TrendDirection, string> = {
    up: 'green',
    down: 'red',
    stable: 'gray',
  };
  return colors[direction];
}

// Format data for chart
export function formatChartData(dataPoints: DataPoint[]): { labels: string[]; data: number[] } {
  return {
    labels: dataPoints.map(p => p.date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })),
    data: dataPoints.map(p => p.score),
  };
}
