export default function Input({
  label,
  error,
  fullWidth = false,
  type = 'text',
  options = [],
  className = '',
  id,
  name,
  ...props
}) {
  const inputId = id || name;

  return (
    <div className={`form-group ${fullWidth ? 'full' : ''} ${className}`.trim()}>
      {label && (
        <label className="form-label" htmlFor={inputId}>
          {label}
          {props.required && <span style={{ color: '#dc2626', marginLeft: 3 }}>*</span>}
        </label>
      )}
      {type === 'select' ? (
        <select id={inputId} name={name} className="form-select" {...props}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea id={inputId} name={name} className="form-textarea" {...props} />
      ) : (
        <input id={inputId} name={name} type={type} className="form-input" {...props} />
      )}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
