import Image from "next/image";
import Link from "next/link";
import { LuLock } from "react-icons/lu";

function LoginRequired() {
  return (
    <main className="flex flex-1 items-center justify-center bg-white px-5 py-16 sm:py-24">
      <section
        className="w-full max-w-md rounded-2xl border border-chartreuse-green-85 bg-white px-6 py-10 text-center sm:px-10"
        aria-labelledby="login-required-title"
      >
        <div className="relative mx-auto w-fit">
          <Image
            width={96}
            height={96}
            src="/images/char_main_hero.png"
            alt=""
            aria-hidden="true"
            className="h-auto w-20 sm:w-24"
          />
          <span className="absolute -right-1 bottom-0 flex size-8 items-center justify-center rounded-full border-2 border-white bg-chartreuse-green-86">
            <LuLock className="text-chartreuse-green-37" size={16} aria-hidden="true" />
          </span>
        </div>

        <h1
          id="login-required-title"
          className="mt-5 text-xl font-bold text-grey-17"
        >
          로그인이 필요한 서비스입니다.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-grey-39">
          로그인하고 나에게 맞는 제품을
          <br className="sm:hidden" /> 기록하고 비교해 보세요.
        </p>

        <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/sign-in"
            className="flex-1 rounded-md bg-chartreuse-green-37 py-3 text-base font-semibold text-white transition-colors hover:bg-chartreuse-green-19 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37"
          >
            로그인
          </Link>
          <Link
            href="/sign-up"
            className="flex-1 rounded-md border border-chartreuse-green-37 py-3 text-base font-semibold text-chartreuse-green-37 transition-colors hover:bg-chartreuse-green-86 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37"
          >
            회원가입
          </Link>
        </div>

        <Link
          href="/"
          className="mt-6 inline-block text-xs text-grey-39 underline underline-offset-2 hover:text-grey-17"
        >
          메인으로 돌아가기
        </Link>
      </section>
    </main>
  );
}
export default LoginRequired;
