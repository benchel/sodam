import { useCallback, useEffect, useRef, useState } from "react";

/**
 * 성분 조회 요청의 공통 로직(fetch, 상태 관리, 요청 취소)을 묶은 커스텀 훅.
 *
 * - state: 요청 상태 (idle | loading | error | done)
 * - run(url, isEmpty, emptyMessage): 조회를 실행한다.
 *   새로 호출하면 진행 중이던 이전 요청은 취소되고,
 *   결과가 비어 있으면(isEmpty) emptyMessage로 에러 상태가 된다.
 *   반환값으로 결과 종류(done | empty | error | aborted)를 알려준다.
 * - reset(): 진행 중인 요청을 취소하고 idle 상태로 되돌린다.
 * - 컴포넌트가 언마운트되면 진행 중인 요청을 자동으로 취소한다.
 *
 * @template T 응답 데이터 타입
 */
export function useIngredientLookup<T>() {
    // 상태 : 유휴, 로딩, 에러, 완료 
    // 완료일 때만 데이터가 존재하므로 상태값과 같이 저장함
    // { status: "done"; data: T } : 판별 유니온(discriminated union)
    const [state, setState] = useState<
    {status: "idle" } | { status: "loading" } | { status: "error"; message: string } | { status: "done"; data: T }
    >({ status: "idle" });

    const ref = useRef<AbortController | null>(null);

    // 조회 실행 : 결과 종류(done | empty | error | aborted)를 반환
    const run = useCallback(async (url: string, isEmpty: (data: T) => boolean, emptyMessage: string)
      : Promise<"done" | "empty" | "error" | "aborted"> => {
    ref.current?.abort();
    const controller = new AbortController();
    ref.current = controller;
    setState({ status: "loading" });

    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(String(res.status));
      const data: T = await res.json();
      if (isEmpty(data)) {
        setState({ status: "error", message: emptyMessage });
        return "empty";
      }
      setState({ status: "done", data });
      return "done";
    } catch (error) {
      if (controller.signal.aborted) return "aborted";
      console.error(error);
      setState({ status: "error", message: "성분 조회 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요." });
      return "error";
    }
  }, []);

  // 진행 중인 요청을 취소하고 초기 상태로
  const reset = useCallback(() => {
    ref.current?.abort();
    setState({ status: "idle" });
  }, []);

  useEffect(() => () => ref.current?.abort(), []);   // 화면을 떠나면 취소

  return { state, run, reset };
}