export default function Card({ children, className = '', title, subtitle }) {
  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      {title && (
        <div className="mb-4">
          <h2 className="text-2xl font-semibold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">{title}</h2>
          {subtitle && (
            <p className="text-sm text-slate-300 mt-1">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

