type Props = { page: number; pages: number; onChange: (page: number) => void };

export function Pagination({ page, pages, onChange }: Props) {
  return (
    <div className="flex items-center justify-between text-sm">
      <button className="button-ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {Math.max(pages, 1)}
      </span>
      <button className="button-ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
}
