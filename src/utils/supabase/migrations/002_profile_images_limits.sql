
-- 프로필 이미지 버킷(profile-images) 업로드 제한 (백엔드 쪽 검사)
-- - 화면(MyPageContent.tsx)에서도 검사하지만, 화면 검사는 개발자 도구 등으로 건너뛸 수 있음.
-- - 그래서 Supabase Storage 버킷 자체에도 같은 제한을 걸어서, 규칙에 안 맞는 파일은 서버가 거절.
-- - 값은 MyPageContent.tsx 의 MAX_FILE_SIZE, ALLOWED_TYPES 와 똑같이 맞춤(한쪽을 바꾸면 다른 쪽도 같이 바꾸기).

-- 실행 방법: Supabase 대시보드 -> SQL Editor 에 이 파일 내용을 붙여 넣고 Run
-- 여러 번 실행해도 같은 결과(같은 값으로 다시 덮어쓸 뿐)



-- 1. 제한 걸기
update storage.buckets
set
  -- 크기 제한. 단위는 바이트: 5 * 1024 * 1024 = 5MB
  file_size_limit = 5242880,
  -- 허용할 파일 종류(화면의 ALLOWED_TYPES)
  -- array[...]는 SQL에서 목록을 쓰는 방법
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
-- 이 버킷에만 적용
where id = 'profile-images';

-- 2. 확인: 두 칸에 값이 보이면 성공
select id, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'profile-images';