import styles from "../page.module.css";

function TermsContent() {
  return (
    <>
      <section id="section1" className={styles.section}>
        <h2>제1조 (목적)</h2>
        <p>
          이 약관은 sodam(이하 &quot;서비스&quot;)을 이용할 때 운영진과 이용자 사이의 권리, 의무, 책임을 정합니다.
        </p>
      </section>

      <section id="section2" className={styles.section}>
        <h2>제2조 (서비스의 성격)</h2>
        <ol>
          <li>서비스는 부트캠프 수강생들이 취업 포트폴리오로 만든 비영리 학습 프로젝트이며, 상업용 서비스가 아닙니다.</li>
          <li>서비스는 화장품과 생활화학제품의 전성분을 분석해 성분 정보를 보여 주고, 제품과 사용 메모를 저장하고 비교하는 기능을 제공합니다.</li>
          <li>서비스는 무료입니다.</li>
        </ol>
      </section>

      <section id="section3" className={styles.section}>
        <h2>제3조 (약관의 효력 및 변경)</h2>
        <ol>
          <li>이 약관은 이용자가 회원가입 때 동의한 시점부터 효력이 생깁니다.</li>
          <li>운영진은 필요하면 약관을 바꿀 수 있으며, 바뀐 약관은 시행 7일 전부터 서비스 안에 공지한 뒤 적용됩니다.</li>
        </ol>
      </section>

      <section id="section4" className={styles.section}>
        <h2>제4조 (회원가입 및 탈퇴)</h2>
        <ol>
          <li>이용자는 이 약관과 개인정보 수집·이용에 동의하고 정해진 정보를 입력해 회원가입을 할 수 있습니다.</li>
          <li>만 14세 이상만 회원가입을 할 수 있습니다.</li>
          <li>이용자는 언제든지 탈퇴할 수 있으며, 탈퇴하면 계정과 저장한 정보는 삭제됩니다.</li>
          <li>다른 사람의 정보를 도용하거나 거짓 정보로 가입한 경우, 운영진은 미리 알리지 않고 계정을 삭제할 수 있습니다.</li>
        </ol>
      </section>

      {/* 강조 영역: 성분 정보의 한계 */}
      <section id="section5" className={styles.warning}>
        <h2>제5조 (성분 정보의 한계)</h2>
        <ol>
          <li>서비스의 성분 정보는 공공데이터포털 등 공개된 자료를 바탕으로 하며, 정확성, 완전성, 최신성을 보장하지 않습니다.</li>
          <li>
            성분 정보는{" "}
            <strong>참고용이며 의학적, 약학적, 전문적 조언이 아닙니다.</strong>
            {" "}피부 질환, 알레르기, 건강 문제는 반드시 전문가와 상담해 주세요.
          </li>
          <li>이미지 인식(OCR) 결과에는 오류가 있을 수 있으니, 분석 전에 인식된 전성분이 맞는지 확인해 주세요.</li>
          <li>이용자가 성분 정보를 바탕으로 제품을 고르거나 사용해서 생긴 결과에 대해, 운영진의 고의 또는 중대한 과실이 없는 한 운영진은 책임지지 않습니다.</li>
        </ol>
      </section>

      <section id="section6" className={styles.section}>
        <h2>제6조 (이용자가 올린 콘텐츠)</h2>
        <ol>
          <li>이용자가 저장한 제품 정보, 메모, 프로필 이미지 같은 콘텐츠의 책임은 이용자에게 있습니다.</li>
          <li>
            다음과 같은 콘텐츠는 미리 알리지 않고 삭제할 수 있습니다.
            <ul>
              <li>다른 사람의 권리(저작권, 초상권 등)를 침해하는 콘텐츠</li>
              <li>음란하거나 폭력적이거나 불쾌감을 주는 콘텐츠</li>
              <li>법령에 어긋나는 콘텐츠</li>
            </ul>
          </li>
          <li>서비스에 저장한 데이터는 백업이 보장되지 않으므로, 중요한 정보는 따로 보관해 주세요.</li>
        </ol>
      </section>

      <section id="section7" className={styles.section}>
        <h2>제7조 (금지 행위)</h2>
        <p>이용자는 다음 행위를 해서는 안 됩니다.</p>
        <ol>
          <li>다른 사람의 계정을 쓰거나 정보를 도용하는 행위</li>
          <li>서버를 해킹하거나, 취약점을 악용하거나, 과도한 요청을 보내는 등 서비스 운영을 방해하는 행위</li>
          <li>자동화된 수단으로 서비스의 데이터를 대량으로 수집하는 행위</li>
          <li>서비스를 상업적 목적으로 이용하는 행위</li>
        </ol>
      </section>

      <section id="section8" className={styles.section}>
        <h2>제8조 (서비스의 변경 및 중단)</h2>
        <ol>
          <li>서비스는 학습 프로젝트이므로 기능이 예고 없이 바뀌거나, 일시적으로 멈추거나, 운영이 종료될 수 있습니다.</li>
          <li>운영이 종료되면 저장된 회원 정보와 데이터는 모두 파기됩니다.</li>
        </ol>
      </section>

      {/* 강조 영역: 책임의 제한 */}
      <section id="section9" className={styles.warning}>
        <h2>제9조 (책임의 제한)</h2>
        <ol>
          <li>서비스는 현재 상태 그대로 제공되며, 운영진은 서비스가 오류 없이 계속 제공된다고 보장하지 않습니다.</li>
          <li>
            서비스 중단, 데이터 손실, 해킹 등 외부 침입으로 인한 피해에 대해, 운영진의 고의 또는 중대한 과실이 없는 한 운영진은{" "}
            <strong>별도의 보상을 하지 않습니다.</strong>
          </li>
          <li>이용자가 이 약관을 어겨서 생긴 문제의 책임은 이용자에게 있습니다.</li>
        </ol>
      </section>

      <section id="section10" className={styles.section}>
        <h2>제10조 (문의)</h2>
        <p>
          서비스 관련 문의:{" "}
          <strong className={styles.email}>sodamadmin@gmail.com</strong>
        </p>
      </section>

      <section id="addendum" className={styles.addendum}>
        <h2>부칙</h2>
        <p>이 약관은 2026년 12월 24일부터 적용됩니다.</p>
      </section>
    </>
  );
}

export default TermsContent;
