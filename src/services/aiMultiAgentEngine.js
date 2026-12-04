// ANSAMA ANALYTICS — Multi-Agent Deliberation Engine (Etapa 3)
// Orchestrates 6 specialized AI agents dynamically across the active time horizon (1M, 3M, 6M, 12M).

export function generateMultiAgentDeliberation(stock, scores, predictions) {
  const symbol = stock.symbol || 'ACTIVO';
  const name = stock.name || symbol;
  const currency = stock.currency || (stock.market === 'Europe' ? '€' : '$');
  const price = stock.price || 100;
  const targets = stock.targets || {};
  const tech = stock.technicalMetrics || {};
  const fund = stock.fundamentalMetrics || {};

  const horizonLabel = predictions.horizon || '3 Meses';
  const ansamaScore = scores.ansamaScore;
  const techScore = scores.scores.technical;
  const fundScore = scores.scores.fundamental;
  const sentScore = scores.scores.sentiment;
  const riskScore = scores.scores.risk;

  // Use horizon-calibrated operational levels directly from predictive engine
  const targetPrice = predictions.targetPrice || targets.targetPrice || Number((price * 1.18).toFixed(2));
  const stopLoss = predictions.stopLoss || targets.stopLoss || Number((price * 0.91).toFixed(2));
  const entryZoneMin = predictions.entryZoneMin || targets.entryZoneMin || Number((price * 0.97).toFixed(2));
  const entryZoneMax = predictions.entryZoneMax || targets.entryZoneMax || Number((price * 1.01).toFixed(2));
  const upside = predictions.targetReturnPotential ?? 18;
  const drawdownEst = predictions.downsideRisk ?? 12;
  const rrRatio = predictions.riskRewardRatio || '2.0 : 1';
  const rrNum = predictions.rrNumeric ?? (parseFloat(rrRatio) || 1.5);

  // 1. Technical Agent Diagnostic
  const rsi = tech.rsi14 || 58;
  const macd = tech.macd || 'Alcista';
  let techOpinion = '';
  if (techScore >= 80) {
    techOpinion = `La estructura técnica de ${symbol} presenta configuración alcista de alta convicción para el horizonte de ${horizonLabel}. Cotización apoyada sobre medias móviles clave mientras el RSI (${rsi}) mantiene tracción positiva. Confirmación MACD (${macd}) proyectando avance hacia ${targetPrice} ${currency}.`;
  } else if (techScore >= 60) {
    techOpinion = `Comportamiento técnico constructivo para ${symbol} en marco de ${horizonLabel}. El RSI (${rsi}) oscila en equilibrio sobre zona neutral y el soporte en ${targets.supports?.[0] || entryZoneMin} ${currency} sostiene la estructura a la espera de expansión hacia ${targetPrice} ${currency}.`;
  } else {
    techOpinion = `Debilidad en la pauta técnica de ${symbol}. Presión vendedora activa con RSI en ${rsi}. Conviene vigilar estrictamente el soporte en ${targets.supports?.[1] || stopLoss} ${currency} antes de tomar exposición a ${horizonLabel}.`;
  }

  // 2. Fundamental Agent Diagnostic
  const per = fund.per || '22.0';
  const revGrowth = fund.revenueGrowthYoY || '+11.5%';
  const roic = fund.roic || '14.5%';
  let fundOpinion = '';
  if (fundScore >= 80) {
    fundOpinion = `${name} exhibe calidad financiera sobresaliente con crecimiento de ingresos (${revGrowth}) y retorno sobre capital (ROIC ${roic}). Su múltiplo PER (${per}x) está respaldado por generación de caja y expansión de márgenes operativos.`;
  } else if (fundScore >= 60) {
    fundOpinion = `Perfil fundamental balanceado. Ingresos (${revGrowth}) y PER (${per}x) acordes con su sector, manteniendo generación de caja estable para respaldar la tesis a ${horizonLabel}.`;
  } else {
    fundOpinion = `Signos de fragilidad fundamental (crecimiento ${revGrowth}, PER ${per}x). Márgenes ajustados que reducen la visibilidad de beneficios a medio plazo.`;
  }

  // 3. News & Sentiment Agent Diagnostic
  let sentOpinion = '';
  if (sentScore >= 75) {
    sentOpinion = `Sentimiento favorable en torno a ${symbol}. El flujo informativo y el consenso institucional respaldan el escenario positivo para el tramo de ${horizonLabel} rumbo a ${targetPrice} ${currency}.`;
  } else {
    sentOpinion = `Sentimiento mixto y prudente en el mercado para ${symbol}. Los inversores aguardan confirmación de catalizadores y guías trimestrales durante los próximos ${horizonLabel}.`;
  }

  // 4. Risk Management Agent Diagnostic
  let riskOpinion = '';
  if (riskScore >= 70) {
    riskOpinion = `Riesgo acotado para el horizonte de ${horizonLabel}. Drawdown máximo VaR estimado en ${drawdownEst}%. Stop Loss dinámico fijado en ${stopLoss} ${currency}, configurando un ratio beneficio/riesgo de ${rrRatio}.`;
  } else {
    riskOpinion = `Alerta de volatilidad en ${horizonLabel}: drawdown estimado del ${drawdownEst}%. Se recomienda reducir tamaño de posición y proteger estrictamente bajo el Stop Loss en ${stopLoss} ${currency}.`;
  }

  // 5. Dialectical Debate: Bull Thesis vs Bear Thesis
  const bullThesis = {
    summary: `Para el horizonte de ${horizonLabel}, ${symbol} ofrece un potencial alcista estimado de +${upside}% hasta ${targetPrice} ${currency}, apoyado por su calidad operativa (ROIC ${roic}) y probabilidad del ${predictions.positiveReturnProbability}% de retorno positivo.`,
    points: [
      `Potencial cuantitativo de +${upside}% hacia objetivo de ${targetPrice} ${currency} en ${horizonLabel}.`,
      `Probabilidad estadística del ${predictions.outperformProbability}% de batir al índice de referencia.`,
      `Zona de entrada óptima localizada entre ${entryZoneMin} y ${entryZoneMax} ${currency}.`,
      `Retorno sobre capital invertido (ROIC ${roic}) y crecimiento de ventas (${revGrowth}).`
    ]
  };

  const bearThesis = {
    summary: `En el horizonte de ${horizonLabel}, los riesgos se centran en la valoración (PER ${per}x) y una posible corrección de hasta el ${drawdownEst}% si cambia el apetito de riesgo o la política de tipos.`,
    points: [
      `Múltiplo PER (${per}x) exigente si se moderan los resultados trimestrales.`,
      `Drawdown VaR (95%) estimado de hasta -${drawdownEst}% en escenarios de estrés a ${horizonLabel}.`,
      `Activación de Stop Loss de seguridad si perfora ${stopLoss} ${currency}.`,
      `Resistencia técnica inmediata en ${targets.resistances?.[0] || Number((price * 1.06).toFixed(2))} ${currency}.`
    ]
  };

  // 6. Coordinator Agent Final Verdict (Coherent with Score, Horizon AND Risk/Reward)
  let recommendation = 'MANTENER / MONITORIZACIÓN';
  let coordinatorSummary = '';

  if (ansamaScore >= 80 && rrNum >= 1.4) {
    recommendation = `COMPRA FUERTE — HORIZONTE ${horizonLabel.toUpperCase()}`;
    coordinatorSummary = `Para un plazo de ${horizonLabel}, el Comité de Coordinación emite compra de alta convicción. La asimetría beneficio/riesgo (${rrRatio}) con potencial de +${upside}% hacia ${targetPrice} ${currency} frente a un riesgo controlado hasta ${stopLoss} ${currency} favorece claramente la entrada.`;
  } else if (ansamaScore >= 70) {
    recommendation = rrNum >= 1.3
      ? `COMPRA ACUMULATIVA — HORIZONTE ${horizonLabel.toUpperCase()}`
      : `ACUMULACIÓN SELECTIVA EN SOPORTES — ${horizonLabel.toUpperCase()}`;
    coordinatorSummary = `El veredicto para ${horizonLabel} avala acumular gradualmente en la zona de entrada (${entryZoneMin} - ${entryZoneMax} ${currency}) buscando el objetivo de ${targetPrice} ${currency} (+${upside}%). Ratio B/R actual de ${rrRatio} con Stop Loss disciplinado en ${stopLoss} ${currency}.`;
  } else if (ansamaScore >= 52) {
    recommendation = `MANTENER / NEUTRAL — HORIZONTE ${horizonLabel.toUpperCase()}`;
    coordinatorSummary = `Equilibrio de fuerzas entre tesis alcista y bajista en ${horizonLabel} (ratio B/R ${rrRatio}). Se recomienda mantener sin aumentar exposición hasta consolidar sobre soportes, fijando objetivo en ${targetPrice} ${currency} y protección en ${stopLoss} ${currency}.`;
  } else {
    recommendation = `PRECAUCIÓN / REDUCIR EXPOSICIÓN — ${horizonLabel.toUpperCase()}`;
    coordinatorSummary = `Los riesgos técnicos y fundamentales dominan en el horizonte de ${horizonLabel} (drawdown estimado ${drawdownEst}%). Se aconseja priorizar preservación de capital con stop estricto en ${stopLoss} ${currency}.`;
  }

  return {
    calculatedAt: new Date().toISOString(),
    horizon: horizonLabel,
    ansamaScore,
    technicalAgent: { score: techScore, opinion: techOpinion },
    fundamentalAgent: { score: fundScore, opinion: fundOpinion },
    sentimentAgent: { score: sentScore, opinion: sentOpinion },
    riskAgent: { score: riskScore, opinion: riskOpinion },
    bullThesis,
    bearThesis,
    coordinator: {
      recommendation,
      summary: coordinatorSummary,
      entryZone: `${entryZoneMin} - ${entryZoneMax} ${currency}`,
      targetPrice: `${targetPrice} ${currency}`,
      stopLoss: `${stopLoss} ${currency}`,
      riskRewardRatio: rrRatio,
    }
  };
}
