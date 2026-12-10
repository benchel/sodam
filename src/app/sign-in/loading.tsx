// 로그인 화면 로딩 스피너
function Loading() {
  return (
    <main className="flex flex-1 items-center justify-center bg-white px-4 py-24">
      <div
        className="flex flex-col items-center gap-4"
        role="status"
        aria-live="polite"
      >
        <span
          className="size-10 animate-spin rounded-full border-4 border-chartreuse-green-86 border-t-chartreuse-green-37"
          aria-hidden="true"
        />
        <p className="text-sm text-grey-39">로그인 화면을 불러오는 중이에요.</p>
      </div>
    </main>
  );
}

export default Loading;
