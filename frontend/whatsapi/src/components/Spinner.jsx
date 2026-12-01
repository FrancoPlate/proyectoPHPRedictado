function Spinner({ className = 'h-8 w-8' }) {
  return (
    <div
      className={`animate-spin rounded-full border-4 border-gray-300 border-t-amber-400 ${className}`}
      role="status"
      aria-label="Cargando"
    />
  );
}

export default Spinner;