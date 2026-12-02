const InlineEditField = ({
  label,
  value,
  onChange,
  type = 'text',
  options = [],
  min,
  max,
  step,
  rows = 2,
}) => {
  if (type === 'select') {
    return (
      <select
        className="form-select form-select-sm"
        aria-label={label}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    );
  }

  if (type === 'checkbox') {
    return (
      <input
        className="form-check-input"
        type="checkbox"
        aria-label={label}
        checked={Boolean(value)}
        onChange={(event) => onChange(event.target.checked)}
      />
    );
  }

  if (type === 'textarea') {
    return (
      <textarea
        className="form-control form-control-sm"
        aria-label={label}
        rows={rows}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  return (
    <input
      className="form-control form-control-sm"
      type={type}
      aria-label={label}
      value={value ?? ''}
      min={min}
      max={max}
      step={step}
      onChange={(event) => onChange(event.target.value)}
    />
  );
};

export default InlineEditField;
