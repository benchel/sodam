import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { LuFileText, LuGitCompare, LuHeart } from "react-icons/lu"
import LoginForm from "./components/LoginForm"
import { Suspense } from "react"
import styles from "./page.module.css"
import { getUser } from "@/utils/supabase/getUser"
import { redirect } from "next/navigation"


export const metadata: Metadata = {
  title: 'SODAM | LOGIN'
}

async function Page() {

  const user = await getUser();
  if(user){
    redirect("/")
  }

  return (
    <>
      <main className={styles.main}>
        <section className={styles.card} aria-label="로그인">

          <aside className={styles.aside}>
            <h1 className={styles.logo}>
              <Image width={200} height={70} src="/images/sodam-logo.svg" alt="소담 영어 타이포 로고"/>
            </h1>
            <h2 className={styles.asideTitle}>다시 만나 반가워요.<br />기록을 이어가 볼까요?</h2>
            <ul className={styles.featureList}>
              <li className={styles.featureItem}>
                <span className={styles.featureIcon}>
                  <LuHeart size={14} aria-hidden="true" />
                </span>
                저장한 관심 제품 확인
              </li>
              <li className={styles.featureItem}>
                <span className={styles.featureIcon}>
                  <LuFileText size={14} aria-hidden="true" />
                </span>
                성분별 나의 메모
              </li>
              <li className={styles.featureItem}>
                <span className={styles.featureIcon}>
                  <LuGitCompare size={14} aria-hidden="true" />
                </span>
                새 제품과 성분 비교
              </li>
            </ul>
            <Image
              width={120}
              height={120}
              src="/images/char_main_hero.png"
              alt="소담 대표 캐릭터 안경을 쓰고 있는 토끼"
              className={styles.mascot}
            />
          </aside>

          <article className={styles.content}>
            <div className="w-full">
              <h2 className={styles.title}>로그인</h2>
              <p className={styles.description}>
                이메일로 로그인하고 나만의 성분 기록을 이어가세요.
              </p>
              <Suspense fallback={null}>
                <LoginForm></LoginForm>
              </Suspense>
              <p className={styles.bottomText}>
                아직 회원이 아니신가요? &nbsp;<Link className={styles.textLink} href="#">회원가입</Link>
              </p>
            </div>
          </article>
        </section>
      </main>
    </>
  )
}
export default Page
