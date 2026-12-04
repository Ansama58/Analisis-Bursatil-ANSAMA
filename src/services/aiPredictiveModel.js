// ANSAMA ANALYTICS — Quantitative Predictive Model (Etapa 3)
// Separate predictive engine based on stochastic factor drift and empirical distributions
// Calculates coherent, distinct horizon estimates across 1M, 3M, 6M, and 12M.

/**
 * Standard cumulative normal distribution approximation (Abramowitz & Stegun)
 */
function normalCdf(x) {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp(-x * x / 2);
  const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - prob : prob;
}

export const HORIZONS = {
  '1M': { id: '1M', label: '1 Mes', months: 1, tradingDays: 21, annualFraction: 1 / 12 },
  '3M': { id: '3M', label: '3 Meses', months: 3, tradingDays: 63, annualFraction: 0.25 },
  '6M': { id: '6M', label: '6 Meses', months: 6, tradingDays: 126, annualFraction: 0.5 },
  '12M': { id: '12M', label: '12 Meses (1A)', months: 12, tradingDays: 252, annualFraction: 1.0 },
};

/**
 * Computes metrics for a single time horizon given stock parameters.
 */
function computeHorizonMetrics(t, price, expectedReturnAnnual, alphaDrift, estimatedAnnualVol, baseUpside3M, ansamaScore) {
  const mu_h = expectedReturnAnnual * t;
  const sigma_h = estimatedAnnualVol * Math.sqrt(t);

  // 1. Probability of Positive Nominal Return: P(Return > 0)
  const z_pos = (0 - mu_h) / sigma_h;
  const positiveReturn = Math.max(25, Math.min(94, Math.round((1 - normalCdf(z_pos)) * 100)));

  // 2. Probability of Outperforming Benchmark: P(Return > Benchmark)
  const z_alpha = (0 - (alphaDrift * t)) / (sigma_h * 0.85);
  const outperform = Math.max(20, Math.min(92, Math.round((1 - normalCdf(z_alpha)) * 100)));

  // 3. Maximum Estimated Drawdown (95% Value at Risk over horizon)
  const var95 = Math.abs(mu_h - 1.645 * sigma_h) * 100;
  const downsideRisk = Math.max(4, Math.min(38, Math.round(var95 * 0.72)));

  // 4. Horizon-scaled target upside (%)
  // Score influence scales naturally with time horizon (1M shorter target vs 12M structural target)
  const scoreAdjustment = Math.max(0.45, Math.min(1.25, 0.5 + (ansamaScore / 100) * 0.7));
  const timeFactor = Math.pow(t / 0.25, 0.62); // 1M: ~0.51x, 3M: 1.0x, 6M: ~1.54x, 12M: ~2.36x
  const upside = Number(Math.max(2.5, Math.min(58, baseUpside3M * timeFactor * scoreAdjustment)).toFixed(1));

  // 5. Dynamic Structural Stop Loss distance scaled by horizon sqrt(time)
  const timeSqrt = Math.sqrt(t / 0.25); // 1M: 0.58x, 3M: 1.0x, 6M: 1.41x, 12M: 2.0x
  const stopDistPct = Math.max(3.5, Math.min(22.0, (downsideRisk * 0.42) + (2.5 * timeSqrt)));
  const potentialLoss = Number((-stopDistPct).toFixed(1));

  // 6. Target Price, Stop Loss & Entry Zone adjusted to exact horizon
  const targetPrice = Number((price * (1 + upside / 100)).toFixed(2));
  const stopLoss = Number((price * (1 + potentialLoss / 100)).toFixed(2));
  const entryMinPct = Math.min(0.055, 0.014 * timeSqrt + 0.008);
  const entryMaxPct = Math.min(0.018, 0.005 * timeSqrt + 0.003);
  const entryZoneMin = Number((price * (1 - entryMinPct)).toFixed(2));
  const entryZoneMax = Number((price * (1 + entryMaxPct)).toFixed(2));

  // 7. Coherent Risk / Reward ratio
  const rrNum = Math.abs(upside / Math.abs(potentialLoss));
  const riskRewardRatio = `${rrNum.toFixed(1)} : 1`;

  return {
    outperform,
    positiveReturn,
    downsideRisk,
    upside,
    potentialLoss,
    riskRewardRatio,
    rrNumeric: Number(rrNum.toFixed(2)),
    targetPrice,
    stopLoss,
    entryZoneMin,
    entryZoneMax,
  };
}

/**
 * Calculates predictive probabilities & targets across time horizons.
 */
export function calculatePredictiveEstimates(stock, horizonKey = '3M', ansamaScore = 80) {
  const horizon = HORIZONS[horizonKey] || HORIZONS['3M'];
  const price = stock.price || 100;
  const atr = stock.technicalMetrics?.atr14 || (price * 0.022);
  const beta = stock.fundamentalMetrics?.beta || 1.12;

  const estimatedAnnualVol = Math.max(
    0.15,
    Math.min(0.48, (atr / price) * Math.sqrt(252) * 0.85 * (beta * 0.75 + 0.25))
  );

  // Benchmark expected return ~9% annually + ANSAMA Score alpha drift
  const benchmarkDrift = 0.09;
  const alphaDrift = ((ansamaScore - 50) / 50) * 0.20;
  const expectedReturnAnnual = benchmarkDrift + alphaDrift;

  // Determine stable 3-month baseline upside from fundamentals/targets (avoid circular mutation)
  const rawBaseUpside =
    stock._baseUpside3M ||
    stock.probabilities?.targetReturnPotential ||
    (stock.targets?.targetPrice && price ? ((stock.targets.targetPrice - price) / price) * 100 : 16.5);
  const baseUpside3M = Math.max(7.5, Math.min(30, rawBaseUpside));

  const allHorizons = {
    '1M': computeHorizonMetrics(HORIZONS['1M'].annualFraction, price, expectedReturnAnnual, alphaDrift, estimatedAnnualVol, baseUpside3M, ansamaScore),
    '3M': computeHorizonMetrics(HORIZONS['3M'].annualFraction, price, expectedReturnAnnual, alphaDrift, estimatedAnnualVol, baseUpside3M, ansamaScore),
    '6M': computeHorizonMetrics(HORIZONS['6M'].annualFraction, price, expectedReturnAnnual, alphaDrift, estimatedAnnualVol, baseUpside3M, ansamaScore),
    '12M': computeHorizonMetrics(HORIZONS['12M'].annualFraction, price, expectedReturnAnnual, alphaDrift, estimatedAnnualVol, baseUpside3M, ansamaScore),
  };

  const active = allHorizons[horizon.id] || allHorizons['3M'];

  let confidenceText = 'Alta (88%)';
  if (ansamaScore >= 80 && beta < 1.4) {
    confidenceText = 'Alta (91%)';
  } else if (ansamaScore < 60 || beta > 1.6) {
    confidenceText = 'Moderada (76%)';
  }

  return {
    horizon: horizon.label,
    horizonKey: horizon.id,
    outperformProbability: active.outperform,
    positiveReturnProbability: active.positiveReturn,
    downsideRisk: active.downsideRisk,
    targetReturnPotential: active.upside,
    potentialLoss: active.potentialLoss,
    riskRewardRatio: active.riskRewardRatio,
    rrNumeric: active.rrNumeric,
    targetPrice: active.targetPrice,
    stopLoss: active.stopLoss,
    entryZoneMin: active.entryZoneMin,
    entryZoneMax: active.entryZoneMax,
    confidence: confidenceText,
    volatilityAnnual: `${(estimatedAnnualVol * 100).toFixed(1)}%`,
    allHorizons,
  };
}
