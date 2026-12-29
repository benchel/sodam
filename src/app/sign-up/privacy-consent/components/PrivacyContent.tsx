import styles from "../page.module.css";

function PrivacyContent() {
  return (
    <>
      <p className={styles.description}>
        sodam은 부트캠프 수강생들이 취업 포트폴리오로 만든 비영리 학습 프로젝트입니다. 상업용 서비스가 아니고, 아래 내용에 따라 최소한의 개인정보만 수집합니다.
      </p>

      {/* 1~3번 약관 테이블 영역 */}
      <div className={styles.infoTable}>
        {/* 수집하는 항목 */}
        <section id="section1" className={styles.tableRow}>
          <h2>1. 수집하는 항목</h2>
          <ul>
            <li>
              필수: <strong>이메일 주소, 닉네임</strong>
            </li>
            <li>
              선택: <strong>프로필 이미지</strong> (사진에 촬영 위치 정보(GPS)가 포함될 수 있음)
            </li>
            <li>
              주민등록번호, 계좌번호, 카드번호 같은 민감정보와 고유식별정보는 수집하지 않습니다.
            </li>
          </ul>
        </section>

        {/* 수집·이용 목적 */}
        <section id="section2" className={styles.tableRow}>
          <h2>2. 수집·이용 목적</h2>
          <ul>
            <li>회원 가입, 본인 확인, 로그인</li>
            <li>비밀번호 재설정 등 계정 관리</li>
            <li>서비스 이용 관련 안내</li>
          </ul>
        </section>

        {/* 보유 및 이용 기간 */}
        <section id="section3" className={styles.tableRow}>
          <h2>3. 보유 및 이용 기간</h2>
          <ul>
            <li>
              <strong>회원 탈퇴 시 또는 프로젝트 운영 종료 시</strong>
              {" "}지체 없이 파기합니다.
            </li>
          </ul>
        </section>
      </div>

      {/* 개인정보 처리 위탁 */}
      <section id="section4" className={styles.section}>
        <h2>4. 개인정보 처리 위탁</h2>
        <ul>
          <li>
            회원 정보는 외부 클라우드 서비스(Supabase)의 서버에 저장·관리됩니다.
          </li>
        </ul>
      </section>

      {/* 보안 수준 및 책임 제한 안내 */}
      <section id="section5" className={styles.warning}>
        <h2>5. 보안 수준 및 책임 제한 안내</h2>
        <ul>
          <li>
            sodam은 학습용 프로젝트입니다. 서버에 방화벽은 있지만 상용 서비스 수준의 보안(침입 탐지, 전문 보안 관제, 정기 보안 점검 등)은 갖추고 있지 않습니다.
          </li>
          <li>
            해킹 등 외부 침입으로 개인정보가 유출될 수
            있으며, 이런 경우 운영진은{" "}
            <strong>별도의 금전적 보상을 하지 않습니다.</strong>
          </li>
          <li>
            다른 사이트에서 쓰는 비밀번호는 사용하지 마시고, 서비스 안에서 민감한 개인정보를 입력하지 마세요.
          </li>
        </ul>
      </section>

      {/* 동의를 거부할 권리 */}
      <section id="section6" className={styles.section}>
        <h2>6. 동의를 거부할 권리</h2>
        <ul>
          <li>
            개인정보 수집·이용에 동의하지 않을 수 있습니다.
            다만 필수 항목이므로 동의하지 않으면
            회원가입을 할 수 없습니다.
          </li>
        </ul>
      </section>

      {/* 프로필 이미지와 위치 정보 */}
      <section id="section7" className={styles.section}>
        <h2>7. 프로필 이미지와 위치 정보</h2>
        <ul>
          <li>
            이용자가 올린 프로필 이미지에는 촬영 위치 정보(GPS)가 들어 있을 수 있으며, 이 정보는 이미지와 함께 저장됩니다.
          </li>
          <li>
            프로필 이미지는 공개 주소로 제공되므로, 이미지에 담긴 위치 정보가 다른 사람에게 노출될 수 있습니다.
          </li>
          <li>
            이용자가 위치 정보를 지우지 않고 올려서 생긴 피해에 대해 운영진은{" "}
            <strong>별도의 보상을 하지 않습니다.</strong>
          </li>
        </ul>
      </section>

      {/* 문의처 */}
      <section id="section8" className={styles.section}>
        <h2>8. 문의처</h2>
        <ul>
          <li>
            개인정보 관련 문의:{" "}
            <strong>sodamadmin@gmail.com</strong>
          </li>
        </ul>
      </section>
    </>
  )
}
export default PrivacyContent