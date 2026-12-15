
"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiUpload, FiRefreshCw, FiLogOut, FiFileText, FiLock } from "react-icons/fi";
import { FaHeart, FaLeaf } from "react-icons/fa";
import { createClient } from "@/utils/supabase/client";
import styles from "./page.module.css";

/* ------------------------------------------------------------------
 * 타입 정의
 * ------------------------------------------------------------------ */
interface User {
  nickname: string;
  email: string;
  profileImage: string | null; // null이면 기본 이미지(잎사귀 아이콘) 표시
}

interface FavoriteProduct {
  id: number;
  name: string;
  category: string;
  ingredientCount: number;
  createdAt: string;
}

interface IngredientMemo {
  id: number;
  ingredient: string;
  content: string;
  createdAt: string;
}

/* ------------------------------------------------------------------
 * 임시 데이터 (나중에 API 연동 시 fetch 결과로 교체)
 * ------------------------------------------------------------------ */
// 로그인 정보를 불러오기 전에 잠깐 보여 줄 빈 값
const EMPTY_USER: User = {
  nickname: "",
  email: "",
  profileImage: null,
};

const MOCK_FAVORITES: FavoriteProduct[] = [
  { id: 1, name: "수분 진정 토너", category: "화장품", ingredientCount: 11, createdAt: "2026.11.20" },
  { id: 2, name: "데일리 장벽 크림", category: "화장품", ingredientCount: 13, createdAt: "2026.11.28" },
  { id: 3, name: "베이킹소다 주방세제", category: "생활화학제품", ingredientCount: 8, createdAt: "2026.12.03" },
];

const MOCK_MEMOS: IngredientMemo[] = [
  { id: 1, ingredient: "판테놀", content: "저녁에 바른 다음 날 아침까지 당김이 덜했다.", createdAt: "2026.12.02" },
  { id: 2, ingredient: "향료", content: "향이 진한 제품은 아침보다 저녁에 쓰는 편이 더 편했다.", createdAt: "2026.11.29" },
];

const ALLOWED_TYPES: string[] = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const PROFILE_BUCKET = "profile-images"; // Supabase Storage 버킷 이름
const supabase = createClient(); // 팀 공용 Supabase 연결 (src/utils/supabase/client.ts)

export default function MyPage() {
  const router = useRouter();
  const [user, setUser] = useState<User>(EMPTY_USER);
  const [favorites] = useState<FavoriteProduct[]>(MOCK_FAVORITES);
  const [memos] = useState<IngredientMemo[]>(MOCK_MEMOS);
  const [profileImage, setProfileImage] = useState<string | null>(EMPTY_USER.profileImage);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // 페이지에 들어오면 로그인한 사람의 닉네임·이메일 불러오기
  useEffect(() => {
    async function loadUser() {
      const {
        data: { user: loginUser },
      } = await supabase.auth.getUser();
      if (!loginUser) return;

      setUser((prev) => ({
        ...prev,
        nickname: loginUser.user_metadata?.nickname ?? "", // 회원가입·회원정보 변경 때 저장한 닉네임
        email: loginUser.email ?? "",
      }));
      setProfileImage(loginUser.user_metadata?.profile_image ?? null); // 저장해 둔 프로필 사진 (없으면 기본 이미지)
    }

    loadUser();
  }, []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // 같은 파일을 다시 선택해도 onChange가 동작하도록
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

    // 1) 겹치지 않는 파일 이름 만들기 (예: profiles/1733650000000-ab12cd.png)
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "png";
    const filePath = `profiles/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

    // 2) Supabase Storage 버킷에 업로드
    const { error } = await supabase.storage.from(PROFILE_BUCKET).upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

    if (error) {
      console.error(error);
      setErrorMessage("이미지 업로드에 실패했어요. 잠시 후 다시 시도해 주세요.");
      setIsUploading(false);
      return;
    }

    // 3) 업로드한 파일의 공개 URL 가져와서 <img src>에 사용
    const { data } = supabase.storage.from(PROFILE_BUCKET).getPublicUrl(filePath);

    // 4) 사진 주소를 로그인 정보(user_metadata.profile_image)에 저장 → 새로고침해도 유지됨
    const { error: saveError } = await supabase.auth.updateUser({
      data: { profile_image: data.publicUrl },
    });

    setIsUploading(false);

    if (saveError) {
      console.error(saveError);
      setErrorMessage("사진을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      return;
    }

    setProfileImage(data.publicUrl);
    router.refresh(); // 헤더의 프로필 사진도 새 사진으로 다시 그리기
  };

  const handleResetImage = async () => {
    setErrorMessage("");
    setIsUploading(true);

    // 저장된 사진 주소를 비워서 기본 이미지로 되돌리기
    const { error } = await supabase.auth.updateUser({
      data: { profile_image: null },
    });

    setIsUploading(false);

    if (error) {
      console.error(error);
      setErrorMessage("기본 이미지로 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.");
      return;
    }

    setProfileImage(null);
    router.refresh(); // 헤더의 프로필 사진도 기본 이미지로 다시 그리기
  };

  const handleLogout = () => {
    // TODO: 로그아웃 API 호출 후 메인으로 이동
    alert("로그아웃되었습니다.");
  };

  return (
    <>

      <main className={styles.main}>
        <div className={styles.container}>
          {/* 페이지 타이틀 */}
          <div className={styles.pageHead}>
            <h1 className={styles.pageTitle}>마이페이지</h1>
            <p className={styles.pageDesc}>나의 관심 제품과 성분 메모를 한곳에서 관리해요.</p>
          </div>

          <div className={styles.layout}>
            {/* ===================== 왼쪽: 프로필 카드 ===================== */}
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
                />
              </div>

              <p className={styles.helpText}>
                JPG · PNG · WEBP · GIF, 5MB 이하만 가능.
                <br />
                선택하면 바로 적용돼요.
              </p>
              {errorMessage && <p className={styles.errorText}>{errorMessage}</p>}

              <p className={styles.nickname}>{user.nickname}</p>
              <p className={styles.email}>{user.email}</p>

              <dl className={styles.summaryList}>
                <div className={styles.summaryRow}>
                  <dt>관심 제품</dt>
                  <dd>{favorites.length}개</dd>
                </div>
                <div className={styles.summaryRow}>
                  <dt>성분 메모</dt>
                  <dd>{memos.length}개</dd>
                </div>
              </dl>

              <button type="button" className={styles.logoutButton} onClick={handleLogout}>
                <FiLogOut size={14} aria-hidden /> 로그아웃
              </button>
            </aside>

            {/* ===================== 오른쪽: 콘텐츠 ===================== */}
            <div className={styles.content}>
              {/* 통계 카드 */}
              <div className={styles.statGrid}>
                <div className={`${styles.card} ${styles.statCard}`}>
                  <span className={styles.statLabel}>
                    <FaHeart size={14} aria-hidden /> 관심 제품
                  </span>
                  <strong className={styles.statValue}>{favorites.length}</strong>
                </div>
                <div className={`${styles.card} ${styles.statCard}`}>
                  <span className={styles.statLabel}>
                    <FiFileText size={14} aria-hidden /> 성분 메모
                  </span>
                  <strong className={styles.statValue}>{memos.length}</strong>
                </div>
              </div>

              {/* 저장한 관심 제품 */}
              <section className={`${styles.card} ${styles.section}`}>
                <div className={styles.sectionHead}>
                  <h2 className={styles.sectionTitle}>저장한 관심 제품</h2>
                  <Link href="/mypage/favorites" className={styles.moreLink}>
                    전체 보기
                  </Link>
                </div>

                {favorites.length === 0 ? (
                  <p className={styles.empty}>아직 저장한 관심 제품이 없어요.</p>
                ) : (
                  <ul className={styles.list}>
                    {favorites.map((item) => (
                      <li key={item.id} className={styles.listItem}>
                        <Link href={`/products/${item.id}`} className={styles.itemTitle}>
                          {item.name}
                        </Link>
                        <div className={styles.itemMeta}>
                          <span className={styles.badge}>{item.category}</span>
                          <span>성분 {item.ingredientCount}개</span>
                          <span>{item.createdAt} 등록</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 작성한 성분 메모 */}
              <section className={`${styles.card} ${styles.section}`}>
                <div className={styles.sectionHead}>
                  <h2 className={styles.sectionTitle}>작성한 성분 메모</h2>
                  <Link href="/mypage/memos" className={styles.moreLink}>
                    전체 보기
                  </Link>
                </div>

                {memos.length === 0 ? (
                  <p className={styles.empty}>아직 작성한 성분 메모가 없어요.</p>
                ) : (
                  <ul className={styles.list}>
                    {memos.map((memo) => (
                      <li key={memo.id} className={`${styles.listItem} ${styles.memoItem}`}>
                        <div>
                          <p className={styles.itemTitle}>{memo.ingredient}</p>
                          <p className={styles.memoContent}>{memo.content}</p>
                        </div>
                        <span className={styles.memoDate}>{memo.createdAt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 회원정보 변경 */}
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