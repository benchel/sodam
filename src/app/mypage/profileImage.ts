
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
 - 결과를 true/false로 돌려줌
   - true : 삭제 성공, 또는 지울 사진이 없음
   - false: 사진 목록 조회나 삭제에 실패함
 - 사진 변경·기본 이미지: 사진 변경 자체는 이미 끝났으므로 결과를 확인하지 않음(기록만 남김)
 - 회원 탈퇴: false면 탈퇴를 멈춤
*/

export async function removeOldProfileImages(userId: string, keepFileName?: string): Promise<boolean> {
  const { data: files, error: listError } = await supabase.storage.from(PROFILE_BUCKET).list(userId);
  if (listError) {
    console.warn("예전 프로필 사진 목록을 불러오지 못했어요.", listError);
    return false;
  }

  const oldFilePaths = (files ?? [])
    .filter((file) => file.name !== keepFileName)
    .map((file) => `${userId}/${file.name}`);
  if (oldFilePaths.length === 0) return true; // 지울 사진 없음

  const { error: removeError } = await supabase.storage.from(PROFILE_BUCKET).remove(oldFilePaths);
  if (removeError) {
    console.warn("예전 프로필 사진을 지우지 못했어요.", removeError);
    return false;
  }

  return true;
}