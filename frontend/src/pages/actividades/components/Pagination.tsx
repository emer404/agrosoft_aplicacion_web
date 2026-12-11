interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({ page, totalPages, total, onPageChange }: PaginationProps) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="text-[12.5px] text-[#94a3b8]">
        {total} registro{total !== 1 ? 's' : ''} en total
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="h-[32px] px-3 rounded-lg border border-[#e2e8f0] bg-white text-[12.5px] font-medium text-[#475569] transition-colors hover:border-[#00692e] hover:text-[#00692e] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Anterior
        </button>
        {pages.map((p, index) => (
          <span key={p} className="flex items-center">
            {index > 0 && pages[index - 1] !== p - 1 && (
              <span className="px-1 text-[#cbd5e1]">…</span>
            )}
            <button
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={`w-8 h-8 rounded-lg text-[12.5px] font-semibold transition-colors ${
                p === page
                  ? 'bg-[#00692e] text-white'
                  : 'bg-white text-[#475569] border border-[#e2e8f0] hover:border-[#00692e] hover:text-[#00692e]'
              }`}
            >
              {p}
            </button>
          </span>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="h-[32px] px-3 rounded-lg border border-[#e2e8f0] bg-white text-[12.5px] font-medium text-[#475569] transition-colors hover:border-[#00692e] hover:text-[#00692e] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
};

export default Pagination;
