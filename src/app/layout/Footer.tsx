import Image from "next/image";
import Link from "next/link";

function Footer() {
  return (
    <footer className="bg-[#272C23] text-white/80">
      <div className="mx-auto grid max-w-300 gap-8 px-6 py-10 text-xs leading-relaxed md:grid-cols-[1fr_1.5fr_2fr]">
        <div className="flex flex-col gap-4">
          <Link href="/" className="w-fit">
            <Image
              src="/images/sodam-f-logo.svg"
              width={150}
              height={50}
              alt="소담 홈"
            />
          </Link>

          <p className="leading-5">
            © 2026 SODAM.
            <br />
            소중한 성분과 경험을 담다.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="font-semibold text-white">
            데이터 출처
          </h2>

          <p className="leading-5">
            식품의약품안전처 화장품 원료성분정보
            <br />
            화학물질정보시스템(NCIS)
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="font-semibold text-white">
            안내
          </h2>

          <p className="leading-5">
            소담은 성분 정보 제공과 개인 기록을 돕는 서비스로, 제품의
            유해성·안전성을 판단하거나 의학적 조언을 제공하지 않아요.
          </p>

          <Link
            className="w-fit font-semibold text-white hover:underline"
            href="/about"
          >
            서비스 소개
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;