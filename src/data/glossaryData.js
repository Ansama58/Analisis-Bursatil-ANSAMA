// Glosario completo de columnas y métricas de ANSAMA ANALYTICS
// Se activa al situar el cursor sobre cualquier columna o métrica y pulsar el botón derecho del ratón.

export const COLUMN_GLOSSARY = {
  // Generales / Tablas de Lista y Buscador
  ticker_empresa: {
    title: 'Ticker / Empresa',
    meaning: 'Código bursátil oficial (ticker) asignado en la bolsa donde cotiza junto al nombre legal de la compañía.',
    interpretation: 'Los sufijos como .MC (Madrid/IBEX 35), .DE (Fráncfort/DAX) o .AS (Ámsterdam/Euronext) identifican el mercado europeo; sin sufijo suelen corresponder a Wall Street (NASDAQ/NYSE).'
  },
  mercado: {
    title: 'Mercado / Bolsa',
    meaning: 'Plaza bursátil principal donde se negocia la acción (NASDAQ, NYSE, IBEX 35, DAX 40, Euronext).',
    interpretation: 'Determina la divisa de negociación (€ o $), el horario de cotización y el índice de referencia contra el que se mide el rendimiento (Alfa).'
  },
  cotizacion: {
    title: 'Cotización (Precio Actual)',
    meaning: 'Último precio de negociación o cierre oficial registrado para una acción de la empresa en su divisa local ($ o €).',
    interpretation: 'Sirve como base para calcular el potencial alcista hasta el precio objetivo, la distancia al soporte y los ratios de valoración actuales.'
  },
  variacion: {
    title: 'Variación 1D (%)',
    meaning: 'Cambio porcentual del precio en la última sesión bursátil respecto al cierre anterior.',
    interpretation: 'Valores positivos en verde indican subidas en el día; en rojo indican caídas. Movimientos bruscos (>3%) suelen coincidir con resultados o noticias clave.'
  },
  score_ansama: {
    title: 'Score ANSAMA (0 - 100)',
    meaning: 'Puntuación cuantitativa sintética ponderada sobre 100 puntos que combina 6 bloques: Técnico (25%), Fundamental (25%), Sentimiento (15%), Valoración (15%), Tendencia (10%) y Riesgo (10%).',
    interpretation: '≥ 82: Fuerte Compra | 70–81: Compra Favorable | 52–69: Mantener | < 52: Precaución o Sesgo Bajista. Se calcula de forma unificada en todo el terminal.'
  },
  tecnico_score: {
    title: 'Puntuación Técnica (Bloque 25%)',
    meaning: 'Evalúa la salud de la tendencia y el momento del precio usando RSI(14), cruces MACD, medias móviles (SMA 20/50/200) y Bandas de Bollinger.',
    interpretation: 'Valores ≥ 75 indican tendencia alcista limpia y momento favorable sin sobrecompra extrema; por debajo de 50 señala debilidad o pérdida de soportes.'
  },
  fundamental_score: {
    title: 'Puntuación Fundamental (Bloque 25%)',
    meaning: 'Mide la calidad financiera del negocio: crecimiento de ventas YoY, márgenes operativos, generación de flujo de caja libre (FCF) y rentabilidad ROIC.',
    interpretation: '≥ 80 indica ventaja competitiva sólida (moat) y balance rentable; < 55 advierte márgenes comprimidos o estancamiento en ingresos.'
  },
  sentimiento_score: {
    title: 'Sentimiento & Noticias (Bloque 15%)',
    meaning: 'Analiza el tono predominante de las noticias financieras recientes, revisiones de beneficios y consenso mediático institucional.',
    interpretation: '≥ 75 refleja catalizadores positivos y flujo informativo favorable; valores bajos reflejan cautela o titulares adversos.'
  },
  valoracion_score: {
    title: 'Valoración & Potencial (Bloque 15%)',
    meaning: 'Compara el precio actual con el valor intrínseco estimado, considerando el potencial alcista hasta precio objetivo y los múltiplos PER.',
    interpretation: 'Una nota alta indica que la acción ofrece margen de seguridad atractivo frente a su valoración exigida.'
  },
  tendencia_score: {
    title: 'Tendencia & Consenso (Bloque 10%)',
    meaning: 'Recoge el porcentaje de analistas institucionales con recomendación de compra frente a mantener o vender, y revisiones al alza.',
    interpretation: '≥ 80 implica respaldo claro del consenso de analistas hacia el valor.'
  },
  riesgo_score: {
    title: 'Riesgo & Solvencia (Bloque 10%)',
    meaning: 'Mide la resistencia financiera y estabilidad: nivel de endeudamiento (Deuda Neta/EBITDA) y sensibilidad a la volatilidad del mercado (Beta).',
    interpretation: 'Nota más alta significa MENOR riesgo y mayor solvencia financiera. ≥ 80 es balance muy sano; < 55 alerta apalancamiento o volatilidad elevada.'
  },
  precio_objetivo: {
    title: 'Precio Objetivo (Horizonte Activo)',
    meaning: 'Precio estimado que podría alcanzar la acción al término del horizonte temporal seleccionado (1M, 3M, 6M o 12M) según el modelo cuantitativo.',
    interpretation: 'Varía según el horizonte elegido: a 12 meses proyecta objetivos más amplios que a 1 mes. Comparado con el precio actual define el Potencial (%).'
  },
  potencial: {
    title: 'Potencial Alcista / Upside (%)',
    meaning: 'Rentabilidad porcentual estimada desde la cotización actual hasta el Precio Objetivo para el horizonte activo.',
    interpretation: 'Cuanto mayor es el porcentaje positivo (junto a un riesgo controlado), mayor es el atractivo de rentabilidad esperada.'
  },
  sesgo_ia: {
    title: 'Sesgo del Motor IA',
    meaning: 'Clasificación operativa resultante del Score ANSAMA ponderado y la asimetría beneficio/riesgo.',
    interpretation: 'Fuerte Compra / Compra Favorable sugieren acumulación; Mantener indica neutralidad; Reducir / Venta advierten proteger capital.'
  },
  accion: {
    title: 'Acciones Rápidas',
    meaning: 'Controles directos para abrir el Informe Multi-Agente completo o eliminar la empresa de tu lista de seguimiento.',
    interpretation: 'Pulsa en la fila para abrir el gráfico en el Analizador o usa el botón de Informe IA para revisar el debate Bull vs Bear.'
  },

  // Múltiplos y Métricas del Screener / Analizador / Comparador
  per: {
    title: 'PER Actual (TTM)',
    meaning: 'Price-to-Earnings Ratio (Últimos 12 meses): cuántas veces pagamos el beneficio neto anual actual de la empresa al precio de mercado.',
    interpretation: 'PER bajo (< 15x) sugiere acción barata o sector maduro (banca, energía); PER alto (> 30x) exige fuerte crecimiento futuro (tecnología). TTM = últimos 12 meses reales.'
  },
  forward_per: {
    title: 'PER Forward (Estimado)',
    meaning: 'Ratio Precio / Beneficio calculado utilizando las previsiones de beneficio esperado para los próximos 12 meses.',
    interpretation: 'Si el PER Forward es menor que el PER TTM, los analistas esperan crecimiento de beneficios. Permite valorar empresas en expansión.'
  },
  ev_ebitda: {
    title: 'EV / EBITDA',
    meaning: 'Enterprise Value (Valor de Empresa incluyendo deuda neta menos caja) dividido entre el EBITDA (beneficio operativo bruto).',
    interpretation: 'Métrica más precisa que el PER para comparar empresas con distinta deuda. < 10x suele considerarse atractivo en sectores tradicionales; > 25x es exigente.'
  },
  eps_growth: {
    title: 'Crecimiento EPS (BPA)',
    meaning: 'Tasa de crecimiento interanual del Beneficio Por Acción (Earnings Per Share). Mide cuánto aumentan las ganancias por título.',
    interpretation: 'Crecimientos sostenidos superiores al +15% impulsan el precio a medio y largo plazo; tasas negativas advierten contracción de beneficios.'
  },
  rev_growth: {
    title: 'Crecimiento de Ingresos YoY',
    meaning: 'Variación porcentual de las ventas totales de la empresa en el último año frente al ejercicio anterior (Year-over-Year).',
    interpretation: 'Refleja la demanda real de productos/servicios antes de efectos contables. Dos dígitos (+10% o más) indican expansión comercial vigorosa.'
  },
  op_margin: {
    title: 'Margen Operativo (%)',
    meaning: 'Porcentaje de ingresos que la empresa convierte en beneficio operativo (EBIT) tras cubrir costes de producción y estructura.',
    interpretation: 'Márgenes > 20% denotan fuerte poder de fijación de precios y ventaja competitiva frente a competidores.'
  },
  roic: {
    title: 'Retorno sobre Capital Invertido (ROIC)',
    meaning: 'Mide la eficiencia con la que la directiva genera beneficios sobre todo el capital invertido (deuda + fondos propios).',
    interpretation: 'ROIC > 15% señala una empresa de altísima calidad creadora de valor. Si el ROIC supera el coste del capital, la empresa se compone al alza.'
  },
  div_yield: {
    title: 'Rentabilidad por Dividendo',
    meaning: 'Porcentaje anual que la empresa reparte en efectivo a sus accionistas respecto al precio actual de la acción.',
    interpretation: 'Utilities y bancos europeos suelen ofrecer 4%–7%; tecnológicas de crecimiento suelen reinvertir caja (0%–1%). Vigilar que no sea a costa de endeudamiento.'
  },
  debt_ebitda: {
    title: 'Deuda Neta / EBITDA',
    meaning: 'Número de años de beneficio operativo bruto (EBITDA) necesarios para pagar toda la deuda financiera neta.',
    interpretation: '< 1.5x o negativa (caja neta) es balance muy sólido; 1.5x–3.0x es manejable; > 3.5x indica apalancamiento elevado y riesgo ante tipos altos.'
  },
  momentum: {
    title: 'Momentum Bursátil',
    meaning: 'Fuerza direccional y velocidad de subida del precio en el corto/medio plazo respecto al mercado general.',
    interpretation: 'Momentum "Alto" o "Muy Alto" indica entrada de flujo institucional comprador; "Bajo" advierte apatía o presión vendedora.'
  },
  zona_soporte: {
    title: 'Zona Soporte / Distancia',
    meaning: 'Proximidad porcentual de la cotización respecto al nivel técnico donde históricamente aparece demanda compradora.',
    interpretation: 'Valores marcados como "SOPORTE (+1% a +2%)" ofrecen puntos óptimos de entrada con Stop Loss cercano y mejor ratio beneficio/riesgo.'
  },
  analizar_btn: {
    title: 'Examinar / Analizar',
    meaning: 'Carga automáticamente la compañía seleccionada en el Analizador Técnico & Fundamental y la sincroniza con todo el terminal.',
    interpretation: 'Al pulsar se abre el gráfico interactivo con soportes, resistencias y plan operativo para ese valor.'
  },

  // Indicadores Técnicos y Plan Operativo (Analizador)
  rsi14: {
    title: 'RSI (14 Sesiones)',
    meaning: 'Relative Strength Index: oscilador entre 0 y 100 que mide la velocidad y magnitud de las subidas frente a las caídas recientes.',
    interpretation: 'Entre 50 y 68 indica tendencia alcista sana; > 70 advierte sobrecompra a corto plazo; < 30 señala sobreventa (posible rebote técnico).'
  },
  macd: {
    title: 'MACD (12, 26, 9)',
    meaning: 'Indicador seguidor de tendencia basado en la convergencia/divergencia de dos medias móviles exponenciales.',
    interpretation: 'Cruces al alza o terreno positivo confirman impulso comprador; cruces negativos advierten pérdida de tracción.'
  },
  bollinger: {
    title: 'Bandas de Bollinger (Sup / Inf)',
    meaning: 'Canales dinámicos trazados a ±2 desviaciones típicas sobre la media móvil de 20 días para medir amplitud de precios.',
    interpretation: 'Tocar la banda inferior en tendencia alcista suele dar oportunidad de rebote; banda estrecha anticipa un movimiento fuerte próximo.'
  },
  atr14: {
    title: 'Volatilidad ATR (14)',
    meaning: 'Average True Range: rango medio diario de oscilación de la acción en unidades monetarias (€ o $) en las últimas 14 sesiones.',
    interpretation: 'Mide cuánto se mueve la acción al día. Sirve para situar Stop Loss realistas evitando que el ruido normal del mercado saque la posición.'
  },
  zona_entrada: {
    title: 'Zona de Entrada Recomendada',
    meaning: 'Rango óptimo de precios calibrado cerca de soportes y medias móviles para abrir o acumular posición en el horizonte elegido.',
    interpretation: 'Comprar dentro o cerca de este rango maximiza la rentabilidad esperada y reduce la distancia hasta el Stop Loss.'
  },
  stop_loss: {
    title: 'Stop Loss Estructural',
    meaning: 'Nivel de precio de protección máxima por debajo del cual se invalida la tesis técnica y se recomienda cerrar la posición.',
    interpretation: 'Se ajusta automáticamente al horizonte y volatilidad (más ceñido a 1 mes, más holgado a 12 meses) para acotar la pérdida máxima.'
  },
  soportes_resistencias: {
    title: 'Soportes y Resistencias',
    meaning: 'Niveles históricos de precio donde el mercado suele frenar caídas (Soportes) o encontrar ventas (Resistencias).',
    interpretation: 'La ruptura con volumen de una resistencia abre paso al siguiente tramo alcista; perder un soporte activa señales de cautela.'
  },

  // Modelo Predictivo e Informe IA
  prob_superar_indice: {
    title: 'Probabilidad de Superar al Índice',
    meaning: 'Probabilidad estadística estimada (modelo estocástico empírico) de que el valor obtenga mejor rentabilidad que su índice de referencia en el horizonte elegido.',
    interpretation: '> 60% refleja expectativa de Alfa positivo claro frente a invertir en el índice (S&P 500 o IBEX 35/Euro Stoxx).'
  },
  prob_retorno_pos: {
    title: 'Probabilidad de Rentabilidad Positiva',
    meaning: 'Probabilidad estadística de que el precio de la acción cierre en positivo al finalizar el horizonte temporal seleccionado.',
    interpretation: 'Tiene en cuenta la deriva esperada por Score ANSAMA y la volatilidad anualizada de la acción.'
  },
  drawdown_riesgo: {
    title: 'Riesgo de Caída (Drawdown Máx 95%)',
    meaning: 'Estimación Value-at-Risk (VaR al 95% de confianza) de la caída máxima adversa temporal que podría sufrir la posición durante el periodo.',
    interpretation: 'A mayor horizonte (6M-12M) mayor amplitud de oscilación posible. Permite dimensionar cuánto capital asignar sin asumir riesgos excesivos.'
  },
  ratio_beneficio_riesgo: {
    title: 'Ratio Beneficio / Pérdida Potencial',
    meaning: 'Cociente entre el potencial alcista estimado (+%) hasta objetivo y la pérdida potencial (-%) hasta el Stop Loss.',
    interpretation: '≥ 2.0 : 1 es asimetría excelente (puedes ganar el doble de lo que arriesgas); entre 1.3 y 1.9 es aceptable; < 1.2 exige esperar mejor punto de entrada.'
  },
  proyeccion_horizonte: {
    title: 'Proyección Multi-Horizonte (1M / 3M / 6M / 12M)',
    meaning: 'Simulación comparativa de probabilidad de batir al índice, retorno potencial y precio objetivo en 4 plazos temporales distintos.',
    interpretation: 'Haz clic en cualquier tarjeta (1M, 3M, 6M, 12M) para recalibrar automáticamente Precio Objetivo, Stop Loss y Veredicto del Coordinador a ese plazo.'
  },
  nivel_confianza: {
    title: 'Nivel de Confianza del Modelo',
    meaning: 'Grado de fiabilidad estadística de la proyección calculado a partir de la consistencia de los 6 bloques y la estabilidad histórica (Beta).',
    interpretation: 'Alta (85%–92%) indica baja dispersión y datos consistentes; Moderada advierte mayor volatilidad o señales mixtas.'
  },

  // Comparador
  metricas_comparador: {
    title: 'Métricas de Análisis (Cara a Cara)',
    meaning: 'Matriz tabular que alinea simultáneamente de 2 a 4 compañías en puntuación ANSAMA, valoración, márgenes, crecimiento y riesgo.',
    interpretation: 'Haz clic derecho sobre cualquier fila métrica para consultar qué mide y detectar rápidamente qué empresa lidera cada parámetro.'
  },

  // Histórico y Auditoría (Etapa 4)
  tasa_acierto: {
    title: 'Tasa de Acierto Global (%)',
    meaning: 'Porcentaje histórico de recomendaciones emitidas cuya dirección real de mercado coincidió con el sesgo previsto por la IA.',
    interpretation: 'Valida empíricamente si el motor predictivo acierta de forma consistente por encima del azar (> 65% se considera sobresaliente en renta variable).'
  },
  alfa_medio: {
    title: 'Alfa Medio vs Índice',
    meaning: 'Rentabilidad diferencial media conseguida por las recomendaciones frente a lo que hizo el mercado general en el mismo periodo.',
    interpretation: 'Un Alfa positivo (+%) confirma que la selección de activos generó valor adicional por encima del índice de referencia.'
  },
  ref_fecha: {
    title: 'Ref. / Fecha de Emisión',
    meaning: 'Identificador único auditable de la señal registrada junto a la fecha exacta en que el Agente Coordinador emitió el dictamen.',
    interpretation: 'Permite rastrear y auditar cronológicamente cuándo se abrió cada tesis sin posibilidad de alteración retroactiva.'
  },
  valor_hist: {
    title: 'Valor Auditado',
    meaning: 'Ticker y nombre completo de la empresa objeto de la recomendación guardada en el Track Record.',
    interpretation: 'Haz clic en la fila para abrir el dictamen completo o saltar directamente al Analizador Técnico de esa empresa.'
  },
  score_hist: {
    title: 'Score en Emisión',
    meaning: 'Puntuación ANSAMA (0-100) exacta que tenía el valor en el momento en que se emitió y guardó la recomendación.',
    interpretation: 'Sirve para comprobar si las notas más altas (≥ 80) producen históricamente mejores retornos que las inferiores.'
  },
  recomendacion_hist: {
    title: 'Recomendación Emitida',
    meaning: 'Veredicto operativo original del Agente Coordinador (Compra Fuerte, Acumular, Venta, etc.).',
    interpretation: 'Define si la auditoría evalúa una tesis alcista (subida hacia objetivo) o bajista/cobertura.'
  },
  precio_inicial: {
    title: 'Cotización Inicial',
    meaning: 'Precio de mercado exacto en el instante en que se registró la recomendación en el histórico.',
    interpretation: 'Es la base cero sobre la que se calcula el Retorno Real obtenido hasta hoy.'
  },
  precio_actual_hist: {
    title: 'Precio Actual (Auditoría)',
    meaning: 'Última cotización contrastada al ejecutar "Verificar con Mercado" o registrada en la auditoría.',
    interpretation: 'Se compara automáticamente contra Objetivo y Stop para actualizar el estado de la operación.'
  },
  objetivo_stop: {
    title: 'Objetivo / Stop Fijado',
    meaning: 'Niveles de toma de beneficios (Objetivo en verde) y protección de pérdida máxima (Stop Loss en rojo) fijados al emitir la señal.',
    interpretation: 'Si el precio alcanza primero el Objetivo se marca como cumplido; si toca primero el Stop se ejecuta cierre de protección.'
  },
  acierto_dir: {
    title: 'Acierto Direccional',
    meaning: 'Indica con Sí / No si el precio se ha movido en la dirección predicha por la IA desde la emisión.',
    interpretation: '"Sí" suma al porcentaje global de Tasa de Acierto Direccional.'
  },
  retorno_real: {
    title: 'Retorno Real (%)',
    meaning: 'Rentabilidad porcentual acumulada real entre la Cotización Inicial y el Precio Actual.',
    interpretation: 'Muestra el resultado absoluto de la posición en verde (ganancia) o rojo (pérdida).'
  },
  alfa_indice: {
    title: 'Alfa vs Índice (%)',
    meaning: 'Diferencia entre el Retorno Real de la acción y la rentabilidad del índice de referencia (S&P 500 o IBEX 35) durante el mismo tiempo.',
    interpretation: 'Alfa positivo indica que la recomendación batió al mercado; Alfa negativo indica rendimiento inferior al índice.'
  },
  estado_auditoria: {
    title: 'Estado de Auditoría',
    meaning: 'Situación actual de validación de la señal: OBJETIVO ALCANZADO, EN CURSO, o STOP LOSS EJECUTADO.',
    interpretation: 'Al pulsar "Verificar con Mercado", el sistema contrasta todas las señales activas con las cotizaciones actuales.'
  },
};
