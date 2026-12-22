-- =====================================================================
-- 프로필 이미지 버킷(profile-images) Storage 정책
-- - 사진 경로: "사용자ID/avatar" (사용자마다 파일 하나, 새로 올리면 덮어쓰기)
-- - 로그인한 사용자(authenticated)가 "자기 ID 폴더" 안에서만 읽기/올리기/덮어쓰기/지우기 가능
-- - 버킷이 public이라 화면에 사진을 보여 주는 것(공개 URL)은 이 정책과 상관없이 됨
--
-- 실행 방법: Supabase 대시보드 > SQL Editor 에 이 파일 내용을 붙여 넣고 Run
-- 여러 번 실행해도 같은 결과가 나오도록 "있으면 지우고 다시 만들기" 방식으로 작성
-- =====================================================================

-- 0. 버킷이 없는 새 프로젝트에서도 똑같이 만들어지도록 (이미 있으면 그대로 둠)
insert into storage.buckets (id, name, public)
values ('profile-images', 'profile-images', true)
on conflict (id) do nothing;

-- 1. 대시보드에서 먼저 만들었던 같은 역할의 정책 정리 (없으면 그냥 넘어감)
drop policy if exists "profile-images 본인 폴더 조회" on storage.objects;
drop policy if exists "profile-images 본인 폴더 업로드" on storage.objects;
drop policy if exists "profile-images 본인 폴더 수정" on storage.objects;
drop policy if exists "profile-images 본인 폴더 삭제" on storage.objects;

-- 이 파일을 다시 실행할 때를 위해 아래 정책들도 먼저 지움
drop policy if exists "profile: 본인 폴더 읽기" on storage.objects;
drop policy if exists "profile: 본인 폴더에 올리기" on storage.objects;
drop policy if exists "profile: 본인 파일 덮어쓰기" on storage.objects;
drop policy if exists "profile: 본인 파일 지우기" on storage.objects;

-- 2. 정책 만들기
-- storage.foldername('3f2a.../avatar') → {'3f2a...'} 이므로 [1]이 첫 폴더(= 사용자ID)

-- 읽기: upsert(덮어쓰기)는 기존 파일 확인이 필요해서 select도 필요
--       (예전 사진 목록 조회 list(), 삭제 remove()에도 필요)
create policy "profile: 본인 폴더 읽기"
  on storage.objects for select to authenticated
  using (bucket_id = 'profile-images'
         and (storage.foldername(name))[1] = (select auth.uid()::text));

-- 올리기: 자기 ID 폴더에만
create policy "profile: 본인 폴더에 올리기"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-images'
              and (storage.foldername(name))[1] = (select auth.uid()::text));

-- 덮어쓰기: upsert: true 로 같은 파일을 다시 올릴 때 필요
-- (with check를 따로 쓰지 않으면 using 조건이 덮어쓴 결과에도 똑같이 적용됨)
create policy "profile: 본인 파일 덮어쓰기"
  on storage.objects for update to authenticated
  using (bucket_id = 'profile-images'
         and (storage.foldername(name))[1] = (select auth.uid()::text));

-- 지우기: 기본 이미지로 돌아갈 때, 예전 사진 정리할 때
create policy "profile: 본인 파일 지우기"
  on storage.objects for delete to authenticated
  using (bucket_id = 'profile-images'
         and (storage.foldername(name))[1] = (select auth.uid()::text));
