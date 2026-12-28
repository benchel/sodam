// 상세 화면에서 삭제한 뒤 목록으로 돌아왔을 때 삭제 토스트를 한 번만 띄우기 위한 표시
const pendingKey = "sodam:favorites:deleted";
// 목록으로 이동하는 데 걸리는 시간보다 넉넉하게 잡은 유효 시간. 오래된 표시로 토스트가 뜨지 않게 한다.
const pendingLifetime = 10000;

// 상세에서 삭제에 성공하면 삭제한 사용자와 시각을 기록한다.
export function rememberDeletedProduct(ownerId: string) {
  try {
    sessionStorage.setItem(pendingKey, JSON.stringify({ ownerId, time: Date.now() }));
  } catch {
    // 저장소를 쓸 수 없어도 목록 이동은 그대로 진행한다. 토스트만 생략된다.
  }
}

// 기록을 읽고 바로 지운다. 같은 사용자가 유효 시간 안에 돌아온 경우에만 true를 반환한다.
export function consumeDeletedProduct(ownerId: string | null): boolean {
  try {
    const raw = sessionStorage.getItem(pendingKey);
    sessionStorage.removeItem(pendingKey);
    if (!raw || !ownerId) return false;

    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return false;
    const pending = value as { ownerId?: unknown; time?: unknown };
    if (pending.ownerId !== ownerId || typeof pending.time !== "number") return false;

    const elapsed = Date.now() - pending.time;
    return elapsed >= 0 && elapsed < pendingLifetime;
  } catch {
    return false;
  }
}
