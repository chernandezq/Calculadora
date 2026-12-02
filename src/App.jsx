import React, { useState, useMemo } from "react";
import CurrencyInput from "./components/CurrencyInput";

// Configuración del periodo vigente
const SEMESTRAL_CHOICE = true; // true: Segundo semestre, false: Primer semestre
const MAXIMUM_SALARY_FOR_TRANSPORT_BENEFIT = 5252715;
const LUNCH_BENEFIT_VALUE = 250204;
const TRANSPORTATION_BENEFIT_VALUE = 249095;
const UTILITY_VALUE = 0;

const formatCurrency = (value) => {
  if (value === 0 || value === null || value === undefined) return "$0";
  const numValue = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(numValue)) return "$0";
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numValue);
};

const BreakdownRow = ({ label, subtitle, value, badge, badgeTone = "neutral" }) => {
  const toneClasses = {
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    neutral: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="result-row flex items-center justify-between gap-4 py-3 px-3 -mx-3 rounded-lg">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-gray-800">{label}</span>
          {badge && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${toneClasses[badgeTone]}`}
            >
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      <span
        className={`flex-shrink-0 text-base font-semibold tabular-nums ${
          value > 0 ? "text-gray-900" : "text-gray-400"
        }`}
      >
        {formatCurrency(value)}
      </span>
    </div>
  );
};

const App = () => {
  const currentYear = new Date().getFullYear();

  const [salaryBase, setSalaryBase] = useState(0);
  const [sumPayForExtraHours, setSumPayForExtraHours] = useState(0);
  const [payForBonusRecess, setPayForBonusRecess] = useState(0);
  const [copied, setCopied] = useState(false);

  const calculations = useMemo(() => {
    const lunchAllowance = salaryBase > 0 ? LUNCH_BENEFIT_VALUE : 0;
    const transAllowance =
      salaryBase <= MAXIMUM_SALARY_FOR_TRANSPORT_BENEFIT && salaryBase > 0
        ? TRANSPORTATION_BENEFIT_VALUE
        : 0;

    const extraHoursForSem =
      sumPayForExtraHours > 0
        ? parseInt(parseInt(sumPayForExtraHours, 10) / 6, 10)
        : 0;

    const recessBonusPayForSem =
      payForBonusRecess > 0
        ? parseInt(parseInt(payForBonusRecess, 10) / 6, 10)
        : 0;

    const christmasBonus =
      SEMESTRAL_CHOICE === true ? parseInt(salaryBase * 0.6, 10) : 0;

    const profitSharing =
      christmasBonus === 0 && SEMESTRAL_CHOICE ? 298106 : 0;

    const totalSemestralBonus =
      salaryBase > 0
        ? parseInt(
            lunchAllowance +
              transAllowance +
              extraHoursForSem +
              recessBonusPayForSem +
              parseInt(christmasBonus, 10) / 6,
            10
          ) +
          parseInt(salaryBase, 10) +
          (parseInt(profitSharing, 10) + parseInt(UTILITY_VALUE / 6, 10))
        : 0;

    const totalServicesBonus =
      totalSemestralBonus > 0
        ? parseInt(parseInt(totalSemestralBonus, 10) * 0.583333, 10)
        : 0;

    const totalValueForBonusConcept =
      salaryBase > 0
        ? parseInt(totalServicesBonus + christmasBonus, 10) +
          parseInt(totalSemestralBonus, 10)
        : 0;

    const utilityProportional =
      totalValueForBonusConcept > 0 ? parseInt(UTILITY_VALUE / 6, 10) : 0;

    return {
      lunchAllowance,
      transAllowance,
      extraHoursForSem,
      recessBonusPayForSem,
      christmasBonus,
      totalSemestralBonus,
      totalServicesBonus,
      totalValueForBonusConcept,
      utilityProportional,
    };
  }, [salaryBase, sumPayForExtraHours, payForBonusRecess]);

  const hasAnyInput =
    salaryBase > 0 || sumPayForExtraHours > 0 || payForBonusRecess > 0;

  const handleReset = () => {
    setSalaryBase(0);
    setSumPayForExtraHours(0);
    setPayForBonusRecess(0);
    setCopied(false);
  };

  const handleCopySummary = async () => {
    if (salaryBase <= 0) return;

    const semesterLabel = SEMESTRAL_CHOICE
      ? `Segundo Semestre ${currentYear}`
      : `Primer Semestre ${currentYear}`;

    const lines = [
      `Resumen Cálculo de Primas (${semesterLabel})`,
      `----------------------------------------`,
      `Sueldo básico: ${formatCurrency(salaryBase)}`,
      `Subsidio de almuerzo: ${formatCurrency(calculations.lunchAllowance)}`,
      `Subsidio de transporte: ${formatCurrency(calculations.transAllowance)}`,
      `Horas extras (proporcional): ${formatCurrency(calculations.extraHoursForSem)}`,
      `Prima de vacaciones (proporcional): ${formatCurrency(calculations.recessBonusPayForSem)}`,
      `----------------------------------------`,
      `Total Prima Semestral: ${formatCurrency(calculations.totalSemestralBonus)}`,
      `Total Prima de Servicios: ${formatCurrency(calculations.totalServicesBonus)}`,
      ...(SEMESTRAL_CHOICE
        ? [`Bonificación de Navidad: ${formatCurrency(calculations.christmasBonus)}`]
        : []),
      `VALOR TOTAL POR CONCEPTO DE PRIMAS: ${formatCurrency(calculations.totalValueForBonusConcept)}`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const transportBadge =
    salaryBase === 0
      ? { text: "Pendiente", tone: "neutral" }
      : calculations.transAllowance > 0
      ? { text: "Aplica", tone: "success" }
      : {
          text: `Supera tope (${formatCurrency(MAXIMUM_SALARY_FOR_TRANSPORT_BENEFIT)})`,
          tone: "warning",
        };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold tracking-wide uppercase mb-3">
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>
                {!SEMESTRAL_CHOICE ? "Primer Semestre" : "Segundo Semestre"}{" "}
                {currentYear}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Calculadora de Primas Semestrales
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-gray-600">
              Ingresa tus valores salariales para ver el cálculo estimado en tiempo real.
            </p>
          </div>
        </header>

        {/* Main 2-column workspace */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left column: Inputs */}
          <section
            aria-labelledby="inputs-heading"
            className="lg:col-span-5 calc-card p-6 sm:p-7"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2
                  id="inputs-heading"
                  className="text-lg font-bold text-gray-900"
                >
                  Datos salariales
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Los campos con <span className="text-blue-600 font-bold">*</span> son obligatorios
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                disabled={!hasAnyInput}
                className={`subtle-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  hasAnyInput
                    ? "border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 cursor-pointer"
                    : "border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Limpiar
              </button>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="space-y-6"
              noValidate
            >
              <CurrencyInput
                id="salaryBase"
                label={`Sueldo básico a ${
                  !SEMESTRAL_CHOICE ? "Mayo 31" : "Noviembre 30"
                }`}
                hint="Salario mensual base vigente sin subsidios."
                required
                autoFocus
                value={salaryBase}
                onChange={setSalaryBase}
                placeholder="Ej: 3.500.000"
              />

              <div className="relative pt-2">
                <div
                  className="absolute inset-0 flex items-center pt-2"
                  aria-hidden="true"
                >
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-start">
                  <span className="pr-3 bg-white text-xs font-bold tracking-wider uppercase text-gray-400">
                    Valores proporcionales (opcional)
                  </span>
                </div>
              </div>

              <CurrencyInput
                id="extraHours"
                label="Suma de horas extras en el semestre"
                hint="Total acumulado pagado por horas extras en los últimos 6 meses."
                value={sumPayForExtraHours}
                onChange={setSumPayForExtraHours}
                placeholder="0"
                footerText={
                  calculations.extraHoursForSem > 0
                    ? `Aporte proporcional al cálculo (÷ 6): ${formatCurrency(
                        calculations.extraHoursForSem
                      )}`
                    : undefined
                }
              />

              <CurrencyInput
                id="vacationBonus"
                label="Prima de vacaciones pagada en el semestre"
                badge={!SEMESTRAL_CHOICE ? "Ene 1 – Jun 30" : "Jul 1 – Dic 31"}
                hint="Valor total recibido por prima de vacaciones durante este periodo."
                value={payForBonusRecess}
                onChange={setPayForBonusRecess}
                placeholder="0"
                footerText={
                  calculations.recessBonusPayForSem > 0
                    ? `Aporte proporcional al cálculo (÷ 6): ${formatCurrency(
                        calculations.recessBonusPayForSem
                      )}`
                    : undefined
                }
              />
            </form>

            {/* Reference parameters */}
            <div className="mt-7 pt-5 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Parámetros de referencia
              </p>
              <dl className="grid grid-cols-1 gap-1.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <dt>Subsidio de almuerzo</dt>
                  <dd className="font-semibold text-gray-800 tabular-nums">
                    {formatCurrency(LUNCH_BENEFIT_VALUE)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Subsidio de transporte</dt>
                  <dd className="font-semibold text-gray-800 tabular-nums">
                    {formatCurrency(TRANSPORTATION_BENEFIT_VALUE)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Tope salarial transporte</dt>
                  <dd className="font-semibold text-gray-800 tabular-nums">
                    {formatCurrency(MAXIMUM_SALARY_FOR_TRANSPORT_BENEFIT)}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Right column: Summary & Breakdown */}
          <section
            aria-labelledby="results-heading"
            className="lg:col-span-7 space-y-6"
          >
            {/* Hero Total Card */}
            <div className="calc-hero-card p-6 sm:p-7 text-white">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2
                    id="results-heading"
                    className="text-xs font-semibold uppercase tracking-wider text-blue-200"
                  >
                    Valor total por concepto de primas
                  </h2>
                  <output
                    htmlFor="salaryBase extraHours vacationBonus"
                    aria-live="polite"
                    className="block mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums"
                  >
                    {formatCurrency(calculations.totalValueForBonusConcept)}
                  </output>
                </div>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  disabled={salaryBase <= 0}
                  className={`subtle-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                    salaryBase > 0
                      ? "bg-white bg-opacity-10 hover:bg-opacity-20 border-white border-opacity-25 text-white cursor-pointer"
                      : "bg-white bg-opacity-5 border-white border-opacity-10 text-blue-200 opacity-50 cursor-not-allowed"
                  }`}
                >
                  {copied ? (
                    <>
                      <svg
                        className="w-4 h-4 text-green-300"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      ¡Copiado!
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                      Copiar resumen
                    </>
                  )}
                </button>
              </div>

              {/* Payout Pillars */}
              <div
                className={`mt-6 pt-5 border-t border-white border-opacity-20 grid grid-cols-1 ${
                  SEMESTRAL_CHOICE ? "sm:grid-cols-3" : "sm:grid-cols-2"
                } gap-3`}
              >
                <div className="bg-white bg-opacity-10 rounded-xl p-3.5">
                  <p className="text-xs font-medium text-blue-100">
                    Prima Semestral
                  </p>
                  <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums">
                    {formatCurrency(calculations.totalSemestralBonus)}
                  </p>
                </div>

                <div className="bg-white bg-opacity-10 rounded-xl p-3.5">
                  <p className="text-xs font-medium text-blue-100">
                    Prima de Servicios
                  </p>
                  <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums">
                    {formatCurrency(calculations.totalServicesBonus)}
                  </p>
                </div>

                {SEMESTRAL_CHOICE && (
                  <div className="bg-white bg-opacity-10 rounded-xl p-3.5">
                    <p className="text-xs font-medium text-blue-100">
                      Bonificación Navidad
                    </p>
                    <p className="mt-1 text-lg sm:text-xl font-bold tabular-nums">
                      {formatCurrency(calculations.christmasBonus)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Detailed Breakdown Card */}
            <div className="calc-card p-6 sm:p-7">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-gray-900">
                  Desglose de subsidios y proporcionales
                </h3>
                <span className="text-xs font-medium text-gray-500">
                  Base de cálculo
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                <BreakdownRow
                  label="Subsidio de almuerzo con efecto prestacional"
                  value={calculations.lunchAllowance}
                  badge={salaryBase > 0 ? "Aplica" : "Pendiente"}
                  badgeTone={salaryBase > 0 ? "success" : "neutral"}
                />

                <BreakdownRow
                  label="Subsidio de transporte"
                  value={calculations.transAllowance}
                  badge={transportBadge.text}
                  badgeTone={transportBadge.tone}
                />

                <BreakdownRow
                  label="Horas extras en el semestre"
                  subtitle="Valor proporcional mensual (total ÷ 6)"
                  value={calculations.extraHoursForSem}
                />

                {!SEMESTRAL_CHOICE && (
                  <BreakdownRow
                    label="Participación de utilidades"
                    subtitle="Valor proporcional (total ÷ 6)"
                    value={calculations.utilityProportional}
                  />
                )}

                <BreakdownRow
                  label="Prima de vacaciones pagada en el semestre"
                  subtitle="Valor proporcional mensual (total ÷ 6)"
                  value={calculations.recessBonusPayForSem}
                />
              </div>

              {salaryBase === 0 && (
                <div className="mt-5 flex items-start gap-3 p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-800">
                  <svg
                    className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>
                    Ingresa tu <strong>sueldo básico</strong> para activar automáticamente el cálculo de subsidios y el total de tus primas.
                  </span>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default App;
