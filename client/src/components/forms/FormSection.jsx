export default function FormSection({ title, description, children }) {
  return (
    <section className="stack-sm" style={{ marginBottom: 18 }}>
      <div>
        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{title}</h4>
        {description && (
          <p style={{ fontSize: 12.5, color: '#64748b' }}>{description}</p>
        )}
      </div>
      <div className="form-grid">{children}</div>
    </section>
  );
}
