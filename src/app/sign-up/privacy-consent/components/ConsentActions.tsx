"use client";
import Link from "next/link";
import styles from "../page.module.css";
import { useState } from "react";
import { useRouter } from "next/navigation";


function ConsentActions() {

  const [ isAgreed, setIsAgreed ] = useState<boolean>(false);

  const router = useRouter();
  const handleAgree = () => {
    if(!isAgreed){
      return;
    }
    sessionStorage.setItem("isPrivacyAgreed","true");

    const event = new Event("privacy-consent-change");

    dispatchEvent(event);
    
    setIsAgreed(false);

    router.push("/sign-up");
  }

  return (
    <div className={styles.consentBox}>
      <label className={styles.checkboxLabel}>
        <input
          type="checkbox"
          name="privacyConsent"
          checked={isAgreed}
          onChange={(e)=>{
            setIsAgreed(e.target.checked);
          }}
        />
        <span>
          위 내용을 확인했으며 개인정보 수집 및 이용에 동의합니다.
        </span>
      </label>

      {/* 이전 및 동의 버튼 */}
      <div className={styles.buttonGroup}>
        <Link
        href={"/sign-up"}
          className={styles.backButton}
        >
          이전으로
        </Link>

        <button
          type="button"
          className={styles.agreeButton}
          disabled={!isAgreed}
          onClick={handleAgree}
        >
          동의하고 계속하기
        </button>
      </div>
    </div>
  )
}
export default ConsentActions