
import { createClient } from "@/utils/supabase/client";

/*
프로필 사진(Supabase Storage) 공통 코드
마이페이지(사진 변경·기본 이미지)와 회원정보 변경(회원 탈퇴)에서 같이 사용
*/

export const PROFILE_BUCKET = "profile-images";
export const PROFILE_FILE_NAME = "avatar";

const supabase = createClient();

/*
버킷에서 이 사용자의 사진 정리하기
 - 사진은 "사용자ID/avatar" 하나로 저장.
 - keepFileName: 남겨 둘 파일 이름. 기본 이미지로 돌아갈 때나 탈퇴할 때는 비워서 전부 삭제.
 - 예전 방식(avatar-시간.확장자)으로 올린 파일이 남아 있어도 같이 정리됨.
 - 지우다 실패해도 사진 변경·탈퇴 자체는 계속 진행하므로 기록만 남김(화면X).
*/

export async function removeOldProfileImages(userId: string, keepFileName?: string): Promise<void> {
  const { data: files, error: listError } = await supabase.storage.from(PROFILE_BUCKET).list(userId);
  if (listError) {
    console.warn("예전 프로필 사진 목록을 불러오지 못했어요.", listError);
    return;
  }

  const oldFilePaths = (files ?? [])
    .filter((file) => file.name !== keepFileName)
    .map((file) => `${userId}/${file.name}`);
  if (oldFilePaths.length === 0) return;

  const { error: removeError } = await supabase.storage.from(PROFILE_BUCKET).remove(oldFilePaths);
  if (removeError) console.warn("예전 프로필 사진을 지우지 못했어요.", removeError);
}
