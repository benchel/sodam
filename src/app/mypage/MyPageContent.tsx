
"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiUpload, FiRefreshCw, FiLogOut, FiFileText, FiLock } from "react-icons/fi";
import { FaHeart, FaLeaf } from "react-icons/fa";
import { createClient } from "@/utils/supabase/client";
import { clearLocalUserData, isLocalStorageValue } from "@/utils/auth/clear";
import type { InterestProduct } from "@/types/interest";
import { parseIngredients } from "@/utils/interest";
import type { IngredientMemo } from "@/types/ingredient";
import styles from "./page.module.css";



export interface User {
  id: string;
  nickname: string;
  email: string;
  profileImage: string | null; // null = 기본 이미지
}

// page.tsx에서 받아오는 로그인한 유저 정보
type MyPageContentProps = {
  user: User;
};

const RECENT_FAVORITE_COUNT = 3; // 마이페이지에 보여 줄 관심제품 개수
const RECENT_MEMO_COUNT = 3;     // 마이페이지에 보여 줄 성분 메모 개수


// 성분 개수 카운트: parseIngredients로 성분을 나눈 뒤 개수 카운트.
function countIngredients(ingredientList: string | null): number {
  return parseIngredients(ingredientList).length;
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}.${month}.${day}`;
}

const ALLOWED_TYPES: string[] = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const PROFILE_BUCKET = "profile-images";
const PROFILE_FILE_NAME = "avatar"; // 사용자마다 사진은 이 이름의 파일 하나만(새로 올리면 덮어씀)
const supabase = createClient();

/*
버킷에서 이 사용자의 사진 정리하기
 - 사진은 "사용자ID/avatar" 하나로 저장(사용자ID 폴더 안을 보면 내 사진만 있음).
 - keepFileName: 남겨 둘 파일 이름. 기본 이미지로 돌아갈 때는 전부 삭제.
 - 예전 방식(avatar-시간.확장자)으로 올린 파일이 남아 있어도 같이 정리됨.
 - 지우다 실패해도 사진 변경 자체는 이미 끝났기 때문에 기록만 남김(화면X).
*/

async function removeOldProfileImages(userId: string, keepFileName?: string): Promise<void> {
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

export default function MyPageContent({ user }: MyPageContentProps) {
  const router = useRouter();
  const [favorites, setFavorites] = useState<InterestProduct[]>([]); // 내 관심 제품
  const [isFavoritesLoading, setIsFavoritesLoading] = useState<boolean>(true);
  const [favoritesError, setFavoritesError] = useState<string>("");
  const [memos, setMemos] = useState<IngredientMemo[]>([]); // 내 성분 메모
  const [isMemosLoading, setIsMemosLoading] = useState<boolean>(true);
  const [memosError, setMemosError] = useState<string>("");
  const [profileImage, setProfileImage] = useState<string | null>(user.profileImage);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  // 개수(불러오는 중 or 불러오지 못했으면 - 표시)
  const favoriteCount = isFavoritesLoading || favoritesError ? "-" : favorites.length;
  const memoCount = isMemosLoading || memosError ? "-" : memos.length;

  // 페이지 접속 시 관심 제품 목록 불러오기
  useEffect(() => {
    async function loadFavorites() {
      try {
        const response = await fetch("/api/interest/list", { cache: "no-store" });
        if (!response.ok) throw new Error(`관심제품 목록 응답 오류: ${response.status}`);

        const data: InterestProduct[] = await response.json();
        setFavorites(data);
      } catch (error) {
        console.error(error);
        setFavoritesError("관심 제품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
      } finally {
        setIsFavoritesLoading(false);
      }
    }

    loadFavorites();
  }, []);

  // 페이지 접속 시 성분 메모 목록 불러오기
  useEffect(() => {
    async function loadMemos() {
      try {
        const response = await fetch("/api/ingredient/list", { cache: "no-store" });
        if (!response.ok) throw new Error(`성분 메모 목록 응답 오류: ${response.status}`);

        const data: IngredientMemo[] = await response.json();
        setMemos(data);
      } catch (error) {
        console.error(error);
        setMemosError("성분 메모를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
      } finally {
        setIsMemosLoading(false);
      }
    }

    loadMemos();
  }, []);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // 같은 파일을 다시 선택해도 onChange 동작
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMessage("JPG, PNG, WEBP, GIF 파일만 업로드할 수 있어요.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage("5MB 이하의 이미지만 업로드할 수 있어요.");
      return;
    }

    setErrorMessage("");
    setIsUploading(true);

    // 1. 항상 "사용자ID/avatar" 한 파일로 저장 -> 누구의 사진인지 폴더로 알 수 있음
    //    (확장자를 붙이지 않는 이유: png 다음에 jpg를 올려도 같은 파일을 덮어쓰도록)
    const filePath = `${user.id}/${PROFILE_FILE_NAME}`;

    // 2. Supabase Storage 버킷에 업로드 (upsert: true -> 이미 있으면 새 사진으로 덮어쓰기)
    const { error } = await supabase.storage.from(PROFILE_BUCKET).upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type, // 확장자가 없으니 이미지 종류는 여기서 알려 줌
      upsert: true,
    });

    if (error) {
      console.error(error);
      setErrorMessage("이미지 업로드에 실패했어요. 잠시 후 다시 시도해 주세요.");
      setIsUploading(false);
      return;
    }

    // 3. 업로드한 파일의 공개 URL -> <img src>에 사용
    //    파일 주소가 늘 같아서 브라우저가 예전 사진을 기억해 보여 줄 수 있음
    //    -> 주소 끝에 ?v=시간 을 붙여서 "새 주소"로 인식하게 함 (파일은 그대로 하나)
    const { data } = supabase.storage.from(PROFILE_BUCKET).getPublicUrl(filePath);
    const imageUrl = `${data.publicUrl}?v=${Date.now()}`;

    // 4. 사진 주소를 로그인 정보에 저장 -> 새로고침해도 유지됨
    const { error: saveError } = await supabase.auth.updateUser({
      data: { profile_image: imageUrl },
    });

    if (saveError) {
      console.error(saveError);
      setErrorMessage("사진을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      // 덮어쓰기라서 여기서 파일을 지우면 안 됨 (지우면 지금 쓰던 사진까지 사라짐)
      setIsUploading(false);
      return;
    }

    setProfileImage(imageUrl);

    // 5. 예전 방식으로 올린 사진이 남아 있으면 정리 ("avatar"는 남김)
    await removeOldProfileImages(user.id, PROFILE_FILE_NAME);
    setIsUploading(false);
    router.refresh(); // 헤더의 프로필 사진도 새 사진으로
  };

  const handleResetImage = async () => {
    setErrorMessage("");
    setIsUploading(true);

    // 저장된 사진 주소를 비워서 기본 이미지로 되돌림
    const { error } = await supabase.auth.updateUser({
      data: { profile_image: null },
    });

    if (error) {
      console.error(error);
      setErrorMessage("기본 이미지로 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.");
      setIsUploading(false);
      return;
    }

    setProfileImage(null);

    // 올렸던 사진 삭제
    await removeOldProfileImages(user.id);
    setIsUploading(false);
    router.refresh(); // 헤더의 프로필 사진도 기본 이미지로
  };

  // 로그아웃
  const handleLogout = async () => {
    if (isLoggingOut) return; // 두 번 눌러도 한 번만 실행
    setIsLoggingOut(true);

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      // 브라우저에 남은 사용자 데이터 정리
      const withEmail = isLocalStorageValue("sodamRememberEmail");
      clearLocalUserData({ withEmail });

      alert("로그아웃되었습니다.");
      // replace: 뒤로가기로 마이페이지에 돌아오지 않게 함
      window.location.replace("/");
    } catch (error) {
      console.error(error);
      alert("로그아웃 중 문제가 발생했어요. 다시 시도해 주세요.");
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.pageHead}>
            <h1 className={styles.pageTitle}>마이페이지</h1>
            <p className={styles.pageDesc}>나의 관심 제품과 성분 메모를 한곳에서 관리해요.</p>
          </div>

          <div className={styles.layout}>
            <aside className={`${styles.card} ${styles.profileCard}`}>
              <div className={styles.avatar}>
                {profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profileImage} alt="프로필 이미지" className={styles.avatarImg} />
                ) : (
                  <FaLeaf size={30} className={styles.leafIcon} aria-hidden />
                )}
              </div>

              <div className={styles.avatarButtons}>
                <button
                  type="button"
                  className={styles.smallButton}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  aria-describedby="profileImageHelp"
                >
                  <FiUpload size={13} aria-hidden /> {isUploading ? "업로드 중..." : "사진 변경"}
                </button>
                <button type="button" className={styles.smallButton} onClick={handleResetImage} disabled={isUploading}>
                  <FiRefreshCw size={13} aria-hidden /> 기본 이미지
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  onChange={handleFileChange}
                  hidden
                  aria-label="프로필 사진 파일 선택"
                />
              </div>

              <p id="profileImageHelp" className={styles.helpText}>
                JPG · PNG · WEBP · GIF, 5MB 이하만 가능.
                <br />
                선택하면 바로 적용돼요.
              </p>
              {errorMessage && (
                <p className={styles.errorText} role="alert">
                  {errorMessage}
                </p>
              )}

              <p className={styles.nickname}>{user.nickname}</p>
              <p className={styles.email}>{user.email}</p>

              <dl className={styles.summaryList}>
                <div className={styles.summaryRow}>
                  <dt>관심 제품</dt>
                  <dd>{favoriteCount}개</dd>
                </div>
                <div className={styles.summaryRow}>
                  <dt>성분 메모</dt>
                  <dd>{memoCount}개</dd>
                </div>
              </dl>

              <button
                type="button"
                className={styles.logoutButton}
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <FiLogOut size={14} aria-hidden /> {isLoggingOut ? "로그아웃 중…" : "로그아웃"}
              </button>
            </aside>

            <div className={styles.content}>
              <div className={styles.statGrid}>
                <div className={`${styles.card} ${styles.statCard}`}>
                  <span className={styles.statLabel}>
                    <FaHeart size={14} aria-hidden /> 관심 제품
                  </span>
                  <strong className={styles.statValue}>{favoriteCount}</strong>
                </div>
                <div className={`${styles.card} ${styles.statCard}`}>
                  <span className={styles.statLabel}>
                    <FiFileText size={14} aria-hidden /> 성분 메모
                  </span>
                  <strong className={styles.statValue}>{memoCount}</strong>
                </div>
              </div>

              <section className={`${styles.card} ${styles.section}`}>
                <div className={styles.sectionHead}>
                  <h2 className={styles.sectionTitle}>저장한 관심 제품</h2>
                  <Link href="/mypage/favorites" className={styles.moreLink}>
                    전체 보기
                  </Link>
                </div>

                {isFavoritesLoading ? (
                  <p className={styles.empty}>관심 제품을 불러오는 중이에요...</p>
                ) : favoritesError ? (
                  <p className={styles.empty}>{favoritesError}</p>
                ) : favorites.length === 0 ? (
                  <p className={styles.empty}>아직 저장한 관심 제품이 없어요.</p>
                ) : (
                  <ul className={styles.list}>
                    {favorites.slice(0, RECENT_FAVORITE_COUNT).map((item) => (
                      <li key={item.id} className={styles.listItem}>
                        <Link href={`/mypage/favorites/${item.id}`} className={styles.itemTitle}>
                          {item.product_name}
                        </Link>
                        <div className={styles.itemMeta}>
                          <span className={styles.badge}>{item.category}</span>
                          <span>성분 {countIngredients(item.ingredient_list)}개</span>
                          <span>{formatDate(item.created_at)} 등록</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={`${styles.card} ${styles.section}`}>
                <div className={styles.sectionHead}>
                  <h2 className={styles.sectionTitle}>작성한 성분 메모</h2>
                  <Link href="/mypage/memos" className={styles.moreLink}>
                    전체 보기
                  </Link>
                </div>

                {isMemosLoading ? (
                  <p className={styles.empty}>성분 메모를 불러오는 중이에요...</p>
                ) : memosError ? (
                  <p className={styles.empty}>{memosError}</p>
                ) : memos.length === 0 ? (
                  <p className={styles.empty}>아직 작성한 성분 메모가 없어요.</p>
                ) : (
                  <ul className={styles.list}>
                    {memos.slice(0, RECENT_MEMO_COUNT).map((memo) => (
                      <li key={memo.id} className={`${styles.listItem} ${styles.memoItem}`}>
                        <div>
                          <p className={styles.itemTitle}>{memo.ingredient_name}</p>
                          <p className={styles.memoContent}>{memo.memo}</p>
                        </div>
                        <span className={styles.memoDate}>{formatDate(memo.created_at)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={`${styles.card} ${styles.section} ${styles.editSection}`}>
                <h2 className={styles.sectionTitle}>회원정보 변경</h2>
                <p className={styles.editDesc}>
                  닉네임, 이메일, 비밀번호를 바로 수정할 수 있어요. 프로필 이미지는 위에서 바로 바꿀 수 있어요.
                </p>
                <Link href="/mypage/verify" className={styles.editButton}>
                  <FiLock size={14} aria-hidden /> 회원정보 변경하기
                </Link>
              </section>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}