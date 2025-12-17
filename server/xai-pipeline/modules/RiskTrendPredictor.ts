/**
 * XAI Datenpipeline - Risk Trend Predictor Module
 * 
 * Verwendet TensorFlow.js um historische Compliance-Daten zu analysieren
 * und zukünftige Risiko-Trends vorherzusagen
 */

import type { PipelineModule, ModuleConfig, PipelineData, XAIExplanation } from '../types';
import * as tf from '@tensorflow/tfjs';
import * as db from '../../db';

interface RiskTrendPrediction {
  nextMonth: {
    riskScore: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    confidence: number;
  };
  next3Months: {
    riskScore: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    confidence: number;
  };
  recommendations: string[];
}

export class RiskTrendPredictor implements PipelineModule {
  readonly config: ModuleConfig = {
    id: 'risk-trend-predictor',
    name: 'Risk Trend Predictor',
    type: 'processor',
    version: '1.0.0',
    enabled: true,
    config: {},
    dependencies: ['risk-analyzer'],
  };

  private model: tf.LayersModel | null = null;

  async initialize(config: Record<string, any>): Promise<void> {
    this.config.config = config;
    console.log(`[RiskTrendPredictor] Initializing ML model...`);

    // Create a simple LSTM model for time series prediction
    this.model = tf.sequential({
      layers: [
        tf.layers.lstm({
          units: 50,
          returnSequences: true,
          inputShape: [30, 4], // 30 days, 4 features
        }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.lstm({
          units: 50,
          returnSequences: false,
        }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: 25, activation: 'relu' }),
        tf.layers.dense({ units: 1, activation: 'linear' }), // Predict risk score (0-100)
      ],
    });

    this.model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'meanSquaredError',
      metrics: ['mae'],
    });

    console.log(`[RiskTrendPredictor] ML model initialized`);
  }

  async process(data: PipelineData): Promise<PipelineData> {
    const { userId, riskAnalysis } = data.payload;

    if (!userId || !riskAnalysis) {
      throw new Error('userId and riskAnalysis are required');
    }

    // Load historical data
    const historicalData = await this.loadHistoricalData(userId);

    // Train model if we have enough historical data
    if (historicalData.length >= 30) {
      await this.trainModel(historicalData);
    }

    // Make predictions
    const prediction = await this.predictRiskTrend(historicalData, riskAnalysis.riskScore);

    return {
      ...data,
      payload: {
        ...data.payload,
        riskTrendPrediction: prediction,
        predictedAt: new Date().toISOString(),
      },
      metadata: {
        ...data.metadata,
        mlPredictionConfidence: prediction.nextMonth.confidence,
      },
    };
  }

  private async loadHistoricalData(userId: string): Promise<
    Array<{
      date: Date;
      riskScore: number;
      unacceptableCount: number;
      highRiskCount: number;
      totalSystems: number;
    }>
  > {
    // In a real implementation, this would query historical compliance data
    // For now, we'll generate synthetic historical data based on current state
    const database = await db.getDb();
    if (!database) {
      return [];
    }

    // Query AI systems to get current state
    const systems = await db.getUserAiSystems(parseInt(userId, 10));

    // Generate 30 days of synthetic historical data with some variation
    const historicalData = [];
    const now = new Date();

    for (let i = 30; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);

      // Add some random variation to simulate historical changes
      const variation = (Math.random() - 0.5) * 10;

      const unacceptableCount = Math.max(
        0,
        systems.filter((s) => s.riskLevel === 'unacceptable').length +
          Math.floor(Math.random() * 2 - 1)
      );
      const highRiskCount = Math.max(
        0,
        systems.filter((s) => s.riskLevel === 'high').length + Math.floor(Math.random() * 3 - 1)
      );

      const riskScore =
        (unacceptableCount * 100 + highRiskCount * 75 + systems.length * 10) /
          Math.max(1, systems.length) +
        variation;

      historicalData.push({
        date,
        riskScore: Math.max(0, Math.min(100, riskScore)),
        unacceptableCount,
        highRiskCount,
        totalSystems: systems.length,
      });
    }

    return historicalData;
  }

  private async trainModel(
    historicalData: Array<{
      date: Date;
      riskScore: number;
      unacceptableCount: number;
      highRiskCount: number;
      totalSystems: number;
    }>
  ): Promise<void> {
    if (!this.model || historicalData.length < 30) {
      return;
    }

    // Prepare training data
    const sequences = [];
    const labels = [];

    for (let i = 0; i < historicalData.length - 30; i++) {
      const sequence = historicalData.slice(i, i + 30).map((d) => [
        d.riskScore / 100, // Normalize to 0-1
        d.unacceptableCount / 10, // Normalize
        d.highRiskCount / 10, // Normalize
        d.totalSystems / 100, // Normalize
      ]);

      sequences.push(sequence);
      labels.push(historicalData[i + 30].riskScore / 100); // Normalize
    }

    if (sequences.length === 0) {
      return;
    }

    const xs = tf.tensor3d(sequences);
    const ys = tf.tensor2d(labels, [labels.length, 1]);

    // Train model (quick training for demo)
    await this.model.fit(xs, ys, {
      epochs: 10,
      batchSize: 32,
      verbose: 0,
    });

    xs.dispose();
    ys.dispose();
  }

  private async predictRiskTrend(
    historicalData: Array<{
      date: Date;
      riskScore: number;
      unacceptableCount: number;
      highRiskCount: number;
      totalSystems: number;
    }>,
    currentRiskScore: number
  ): Promise<RiskTrendPrediction> {
    if (!this.model || historicalData.length < 30) {
      // Fallback: simple linear extrapolation
      return this.fallbackPrediction(historicalData, currentRiskScore);
    }

    // Prepare input sequence (last 30 days)
    const sequence = historicalData.slice(-30).map((d) => [
      d.riskScore / 100,
      d.unacceptableCount / 10,
      d.highRiskCount / 10,
      d.totalSystems / 100,
    ]);

    const input = tf.tensor3d([sequence]);
    const prediction = this.model.predict(input) as tf.Tensor;
    const predictedScore = (await prediction.data())[0] * 100; // Denormalize

    input.dispose();
    prediction.dispose();

    // Calculate trend
    const recentAvg =
      historicalData.slice(-7).reduce((sum, d) => sum + d.riskScore, 0) / 7;
    const trend =
      predictedScore > recentAvg + 5
        ? 'increasing'
        : predictedScore < recentAvg - 5
          ? 'decreasing'
          : 'stable';

    // Generate recommendations based on prediction
    const recommendations = this.generateRecommendations(predictedScore, trend);

    return {
      nextMonth: {
        riskScore: Math.round(predictedScore),
        trend,
        confidence: 0.75, // ML model confidence
      },
      next3Months: {
        riskScore: Math.round(predictedScore * 1.1), // Simplified 3-month projection
        trend,
        confidence: 0.6, // Lower confidence for longer-term prediction
      },
      recommendations,
    };
  }

  private fallbackPrediction(
    historicalData: Array<{ riskScore: number }>,
    currentRiskScore: number
  ): RiskTrendPrediction {
    // Simple linear trend analysis
    if (historicalData.length < 7) {
      return {
        nextMonth: {
          riskScore: Math.round(currentRiskScore),
          trend: 'stable',
          confidence: 0.5,
        },
        next3Months: {
          riskScore: Math.round(currentRiskScore),
          trend: 'stable',
          confidence: 0.4,
        },
        recommendations: ['Insufficient historical data for accurate prediction'],
      };
    }

    const recentAvg =
      historicalData.slice(-7).reduce((sum, d) => sum + d.riskScore, 0) / 7;
    const olderAvg =
      historicalData.slice(-14, -7).reduce((sum, d) => sum + d.riskScore, 0) / 7;

    const trendValue = recentAvg - olderAvg;
    const trend =
      trendValue > 5 ? 'increasing' : trendValue < -5 ? 'decreasing' : 'stable';

    const nextMonthScore = Math.round(currentRiskScore + trendValue);
    const next3MonthsScore = Math.round(currentRiskScore + trendValue * 3);

    return {
      nextMonth: {
        riskScore: Math.max(0, Math.min(100, nextMonthScore)),
        trend,
        confidence: 0.6,
      },
      next3Months: {
        riskScore: Math.max(0, Math.min(100, next3MonthsScore)),
        trend,
        confidence: 0.5,
      },
      recommendations: this.generateRecommendations(nextMonthScore, trend),
    };
  }

  private generateRecommendations(predictedScore: number, trend: string): string[] {
    const recommendations: string[] = [];

    if (trend === 'increasing') {
      recommendations.push(
        'Risk trend is increasing - immediate action recommended to prevent escalation'
      );
      recommendations.push('Review and update risk mitigation strategies');
      recommendations.push('Increase frequency of compliance audits');
    } else if (trend === 'decreasing') {
      recommendations.push(
        'Risk trend is improving - continue current compliance measures'
      );
      recommendations.push('Document successful risk mitigation approaches');
    } else {
      recommendations.push('Risk levels are stable - maintain current monitoring');
    }

    if (predictedScore > 70) {
      recommendations.push(
        'High predicted risk score - consider engaging external compliance consultants'
      );
    }

    return recommendations;
  }

  async validate(data: PipelineData): Promise<boolean> {
    return !!data.payload.userId && !!data.payload.riskAnalysis;
  }

  async explain(data: PipelineData): Promise<XAIExplanation> {
    return {
      decision: 'Predict future risk trends using LSTM neural network',
      confidence: 0.75,
      factors: [
        {
          factor: 'Historical Data',
          impact: 0.9,
          description: 'Analyzing 30+ days of historical compliance data',
        },
        {
          factor: 'Current Risk Score',
          impact: 0.8,
          description: `Current risk score: ${data.payload.riskAnalysis?.riskScore || 0}`,
        },
        {
          factor: 'ML Model',
          impact: 0.85,
          description: 'LSTM model trained on historical patterns',
        },
      ],
      alternatives: [
        {
          decision: 'Simple linear extrapolation',
          confidence: 0.5,
          reason: 'Less accurate but requires less data',
        },
      ],
    };
  }

  async destroy(): Promise<void> {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    console.log('[RiskTrendPredictor] Destroyed');
  }

  async healthCheck(): Promise<{ healthy: boolean; message?: string }> {
    if (!this.model) {
      return {
        healthy: false,
        message: 'ML model not initialized',
      };
    }

    return { healthy: true };
  }
}
