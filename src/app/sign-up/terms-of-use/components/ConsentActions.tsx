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
    sessionStorage.setItem("isTermsAgreed","true");

    const event = new Event("terms-consent-change");

    dispatchEvent(event);
    
    setIsAgreed(false);

    router.push("/sign-up");
  }

  return (
    <div className={styles.consentBox}>
      <label className={styles.checkboxLabel}>
        <input
          type="checkbox"
          name="termsConsent"
          checked={isAgreed}
          onChange={(e)=>{
            setIsAgreed(e.target.checked);
          }}
        />
        <span>
          이용약관 동의 (필수)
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