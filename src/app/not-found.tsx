export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-[48px] font-bold">404</h1>
        <p className="mt-2 text-[14px] text-[var(--muted)]">페이지를 찾을 수 없습니다</p>
        <a href="/" className="mt-4 inline-block text-[13px] text-[var(--accent)]">
          홈으로 돌아가기
        </a>
      </div>
    </div>
  );
}
