import React from "react";

const formatThousands = (num) => {
  if (!num || num <= 0) return "";
  return new Intl.NumberFormat("es-CO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const CurrencyInput = ({
  id,
  label,
  hint,
  required = false,
  badge,
  value,
  onChange,
  placeholder = "0",
  footerText,
  autoFocus = false,
}) => {
  const hintId = hint ? `${id}-hint` : undefined;
  const displayValue = formatThousands(value);

  const handleChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 12);
    if (!digitsOnly) {
      onChange(0);
      return;
    }
    const parsed = parseInt(digitsOnly, 10);
    onChange(Number.isNaN(parsed) ? 0 : parsed);
  };

  const handleClear = () => {
    onChange(0);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-sm font-semibold text-gray-800 leading-snug"
        >
          {label}
          {required && (
            <span
              className="ml-1 text-blue-600 font-bold"
              aria-hidden="true"
              title="Campo obligatorio"
            >
              *
            </span>
          )}
        </label>
        {badge && (
          <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
            {badge}
          </span>
        )}
      </div>

      {hint && (
        <p id={hintId} className="text-xs text-gray-500 leading-relaxed">
          {hint}
        </p>
      )}

      <div className="currency-field flex items-center px-3.5 py-2.5">
        <span
          className="text-base font-semibold text-gray-400 select-none mr-2"
          aria-hidden="true"
        >
          $
        </span>
        <input
          id={id}
          name={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoFocus={autoFocus}
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          aria-required={required || undefined}
          aria-describedby={hintId}
          className="currency-input w-full text-lg font-semibold text-gray-900"
        />
        {value > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Limpiar ${label}`}
            className="ml-2 p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
        <span
          className="ml-2 pl-2.5 border-l border-gray-200 text-xs font-semibold tracking-wider text-gray-400 select-none"
          aria-hidden="true"
        >
          COP
        </span>
      </div>

      {footerText && (
        <p className="text-xs text-blue-700 font-medium flex items-center gap-1 pt-0.5 tabular-nums">
          {footerText}
        </p>
      )}
    </div>
  );
};

export default CurrencyInput;
