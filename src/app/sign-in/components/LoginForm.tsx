"use client";

import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChangeEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { LuCircleAlert, LuLoaderCircle, LuLock, LuMail } from "react-icons/lu";
import { isValidEmail } from "../utils/validation";

function LoginForm() {

  const router = useRouter();

  const emailRef = useRef<HTMLInputElement>(null);
  const pwdRef = useRef<HTMLInputElement>(null);

  const [showPassword, setShowPassword] = useState(true);
  const [rememberEmail, setRememberEmail] = useState(false);


  function rememberEmailHandler(e:React.ChangeEvent<HTMLInputElement>) {
    const checkbox = e.target;
    setRememberEmail(checkbox.checked);

    if(!rememberEmail) {
      try {
        localStorage.removeItem("sodamRememberEmail");
      } catch(error) {
        console.error("저장된 이메일 삭제 실패", error);
      }
    }
  }

  /**
   * signInWithPassword가 성공하면 Supabase 서버가 JWT를 발급하고, 
   * @supabase/ssr의 createBrowserClient가 이를 쿠키에 자동 저장함
   * 직접 토큰을 만들거나 저장하는 기능을 만들지 않아도 됨. 
   * 로그인 성공 시 바로 홈 화면으로 이동하도록 함
   */
  async function handleLogin(e:React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if(!emailRef.current) return;
    if(!pwdRef.current) return;

    const emailValue = emailRef.current?.value;
    const pwdValue = pwdRef.current.value;

    const { message, status } = isValidEmail(emailValue);

    if(!status) {
      alert(message); 
      emailRef.current.focus(); 
      return;
    }

    if(!pwdValue) {
      alert('비밀번호를 입력해주세요.'); 
      pwdRef.current.focus(); 
      return;      
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: emailValue,
      password: pwdValue,
    });

    if (error) {
      if (error.status === 429 || error.code === "over_request_rate_limit") {
        alert('로그인 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.');
      } else if (error.code === "invalid_credentials") {
        alert('이메일 또는 비밀번호를 다시 확인해 주세요.');
      } else {
        alert('로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.');
      }
      return;
    }
    router.push('/');
    router.refresh();
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleLogin} noValidate>
      <div className="space-y-2">
        <label className=" text-sm font-semibold  text-chartreuse-green-19" htmlFor="">
          <span>이메일</span>
          <span className="ml-0.5 text-red-51">
            *<span className="sr-only">(필수)</span>
          </span>
        </label>
        <div
          className={`flex items-center gap-2 rounded-md border px-3 transition-colors focus-within:border-brand`}
        >
          <LuMail className="text-grey-40" size={20} />
          <input
            className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
            type="email"
            placeholder="sodam@example.com"
            autoComplete="email"
            required
            ref={emailRef}
          />
        </div>
      </div>
      <div className="space-y-2">
        <label
          className="block text-sm font-semibold text-chartreuse-green-19"
          htmlFor=""
        >
          비밀번호
          <span className="ml-0.5 text-red-51">
            *<span className="sr-only">(필수)</span>
          </span>
        </label>
        <div
          className={`flex items-center gap-2 rounded-md border px-3 text-grey-17 transition-colors focus-within:border-brand `}
        >
          <LuLock className="text-grey-40" size={20} />
          <input
            className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-grey-54"
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호를 입력해 주세요."
            autoComplete="current-password"
            required
            ref={pwdRef}
          />
          <button
            className="cursor-pointer text-grey-40 transition-colors hover:text-grey-17"
            type="button"
            aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
            onClick={()=> setShowPassword(!showPassword)}
          >
            {showPassword ? <IoEyeOutline size={20} aria-hidden="true" /> : <IoEyeOffOutline size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-chartreuse-green-19">
          <input
            className="size-4 accent-chartreuse-green-37"
            type="checkbox"
            checked={rememberEmail}
            onChange={rememberEmailHandler}
            />
          이메일 저장
        </label>
        <Link
          className="text-sm text-chartreuse-green-37 hover:text-chartreuse-green-19"
          href="/forgot-password"
        >
          비밀번호 찾기
        </Link>
      </div>
      <button
        className="w-full rounded-md bg-chartreuse-green-37 py-3 text-base font-semibold text-white transition-colors enabled:hover:bg-chartreuse-green-19 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        type="submit">로그인
      </button>
    </form>
  );
}
export default LoginForm;
