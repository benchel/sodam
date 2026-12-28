
-- 회원 탈퇴 함수(delete_user)
-- - 회원정보 변경 화면(EditProfileForm.tsx)의 회원 탈퇴에서 supabase.rpc("delete_user")로 부름.
-- - 로그인한 사람이 "자기 계정만" 지울 수 있음(auth.uid() = 지금 로그인한 사용자 ID).
-- - 이 함수는 이미 Supabase에 만들어져 있음. 어떻게 만들었는지 기록으로 남기는 파일.

-- 실행 방법: Supabase 대시보드 -> SQL Editor 에 이 파일 내용을 붙여 넣고 Run.
-- 여러 번 실행해도 같은 결과(create or replace: 있으면 같은 내용으로 덮어씀).

-- security definer: 함수를 "만든 사람(관리자) 권한"으로 실행.
--   일반 사용자는 auth.users 테이블을 직접 지울 수 없어서, 이 함수 안에서만 지울 수 있게 함.
-- set search_path = '': 다른 스키마의 같은 이름 테이블로 바꿔치기 당하지 않게 함(그래서 스키마 이름을 꼭 붙임).
create or replace function public.delete_user()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- 로그인 안 한 상태면 거절
  if auth.uid() is null then
    raise exception 'not logged in';
  end if;

  -- 내 계정(auth.uid())만 삭제
  delete from auth.users where id = auth.uid();
end;
$$;

-- 로그인한 사람만 이 함수를 쓸 수 있게 하기
-- public: 모든 역할
-- anon: 로그인 안 한 사용자
revoke execute on function public.delete_user() from public, anon;
grant execute on function public.delete_user() to authenticated;

-- 확인용: 함수가 있는지, security definer(prosecdef = true)인지
select proname, prosecdef
from pg_proc
where proname = 'delete_user'
  and pronamespace = 'public'::regnamespace;
