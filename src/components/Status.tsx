export function Loading({ text = '불러오는 중…' }: { text?: string }) {
  return (
    <div className="state">
      <span className="spinner" aria-hidden />
      <p>{text}</p>
    </div>
  )
}

export function ErrorMessage({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div className="state state--error">
      <p>{text}</p>
      {onRetry && (
        <button className="btn btn--outline btn--sm" onClick={onRetry}>
          다시 시도
        </button>
      )}
    </div>
  )
}
