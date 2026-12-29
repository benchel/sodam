"use client";

import { login } from "../utils/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { LuLock, LuMail } from "react-icons/lu";
import { isValidEmail } from "../utils/validation";
import { useToast } from "@/app/components/ToastProvider";



function LoginForm() {

  const searchParams = useSearchParams();
  const toast = useToast();

  const emailRef = useRef<HTMLInputElement>(null);
  const pwdRef = useRef<HTMLInputElement>(null);

  const [showPassword, setShowPassword] = useState(true);
  const [rememberEmail, setRememberEmail] = useState(false);
  
  // cacheComponents(Activity) 환경에서는 페이지를 떠나도 DOM 값이 유지되므로
  // 화면이 숨겨질 때 비밀번호 입력값을 비움
  useLayoutEffect(() => {
    const pwdInput = pwdRef.current;
    return () => {
      if (pwdInput) pwdInput.value = "";
    };
  }, []);

  useEffect(() => {
    const savedEmail = localStorage.getItem("sodamRememberEmail");

    if(!emailRef.current) return;

    emailRef.current.value = savedEmail ?? "";   // 저장값이 없으면 빈 문자열
    setRememberEmail(Boolean(savedEmail));        // 체크 여부는 state로 맞춤
  }, []); 


  function rememberEmailHandler(e:React.ChangeEvent<HTMLInputElement>) {

    try{
      const checkbox = e.target;
      setRememberEmail(checkbox.checked);

      if(checkbox.checked) {

        if(!emailRef.current) throw new Error('이메일 저장 에러, 참조하고 있는 이메일 태그를 찾지 못하였습니다.');

        if(!emailRef.current.value) {
          toast.info('이메일을 입력해주세요.');
          emailRef.current.focus();
          setRememberEmail(false);
          return;
        }
        localStorage.setItem("sodamRememberEmail", emailRef.current.value);
      } else {
        localStorage.removeItem("sodamRememberEmail");
      }

    } catch(error) {
      console.log(error);
      setRememberEmail(false);
    }
  }

  /**
   * 입력값 검사 후 Server Action(login)으로 로그인 요청
   * 서버의 signInWithPassword가 성공하면 @supabase/ssr의 createServerClient가 로그인 쿠키를 응답에 저장함
   * 직접 토큰을 만들거나 저장하는 기능을 만들지 않아도 됨.
   * 로그인 성공 시 원래 보려던 페이지(next) 또는 홈 화면으로 이동
   */
  async function handleLogin(e:React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if(!emailRef.current) return;
    if(!pwdRef.current) return;

    const emailValue = emailRef.current?.value;
    const pwdValue = pwdRef.current.value;

    const { message, status } = isValidEmail(emailValue);

    if(!status) {
      toast.error(message); 
      emailRef.current.focus(); 
      return;
    }

    if(!pwdValue) {
      toast.error('비밀번호를 입력해주세요.'); 
      pwdRef.current.focus(); 
      return;      
    }

    // 로그인은 Server Action에서 처리
    // 성공하면 서버에서 next(원래 페이지) 또는 홈으로 redirect 하므로 결과는 실패일 때만 돌아옴
    const result = await login(emailValue, pwdValue, searchParams.get('next'));

    if (result?.error === 'rate_limit') {
      toast.error('로그인 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.');
    } else if (result?.error === 'invalid_credentials') {
      toast.error('이메일 또는 비밀번호를 다시 확인해 주세요.');
    } else if (result?.error) {
      toast.error('로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    }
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
          className={`flex items-center gap-2 rounded-md border px-3 transition-[border-color,box-shadow] focus-within:border-chartreuse-green-37 focus-within:ring-1 focus-within:ring-chartreuse-green-37`}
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
          className={`flex items-center gap-2 rounded-md border px-3 transition-[border-color,box-shadow] focus-within:border-chartreuse-green-37 focus-within:ring-1 focus-within:ring-chartreuse-green-37`}
        >
          <LuLock className="text-grey-40" size={20} />
          <input
            className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
            type={showPassword ? "password" : "text"}
            placeholder="비밀번호를 입력해 주세요."
            autoComplete="current-password"
            required
            ref={pwdRef}
          />
          <button
            className="cursor-pointer text-grey-40 transition-colors hover:text-grey-17"
            type="button"
            aria-label={showPassword ? "비밀번호 보기" : "비밀번호 숨기기"}
            onClick={()=> setShowPassword(!showPassword)}
          >
          {showPassword ?  <IoEyeOffOutline size={20} aria-hidden="true" /> : <IoEyeOutline size={20} aria-hidden="true" />}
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