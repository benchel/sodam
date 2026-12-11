"use client";

import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { LuCircleAlert, LuLoaderCircle, LuLock, LuMail } from "react-icons/lu";


// 오류 종류: 입력값 검사(email/password), 계정 정보 불일치(credentials), 그 외(form)
type LoginError = {
  field: "email" | "password" | "credentials" | "form";
  message: string;
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  let redirectPath = "/";

  const allowedPaths = [
    "/",
    "/about",
    "/analysis",
    "/mypage",
    "/compare",
    "/mypage/favorites"
  ];
  
  if (nextPath && allowedPaths.includes(nextPath)) {
    redirectPath = nextPath;
  }

  const userId = useId();
  const pwId = useId();
  const errorId = useId();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<LoginError | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(false);

  // 로그인 성공 여부 (화면이 숨겨질 때 폼 초기화 판단용)
  const shouldReset = useRef(false);

  // cacheComponents 사용 시 페이지 이동 후에도 컴포넌트 상태가 유지되므로,
  // 로그인 성공 후 화면이 숨겨질 때 입력값과 상태를 초기화
  // (저장된 이메일은 화면이 다시 보일 때 아래 useEffect에서 다시 불러옴)
  useLayoutEffect(() => {
    return () => {
      if (shouldReset.current) {
        shouldReset.current = false;
        setEmail("");
        setPassword("");
        setRememberEmail(false);
        setShowPassword(false);
        setError(null);
        setIsLoading(false);
      }
    };
  }, []);

  useEffect(()=>{
    
    try {
      const savedEmail = localStorage.getItem("sodamRememberEmail");
      if (savedEmail) {
        // localStorage는 브라우저에서만 접근 가능하므로 마운트 후 불러옴
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setEmail(savedEmail);
        setRememberEmail(true);
      }
    } catch (error) {
      console.error("저장된 이메일 불러오기 실패", error);
    }
  },[])

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading) return;

    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError({ field: "email", message: "이메일을 입력해 주세요." });
      return;
    }
    // 추가: 이메일 형식 검사
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError({ field: "email", message: "올바른 이메일 형식을 입력해 주세요." });
      return;
    }

    if (!password) {
      setError({ field: "password", message: "비밀번호를 입력해 주세요." });
      return;
    }

    setIsLoading(true);

    let isSuccess = false;

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        if (error.status === 429 || error.code === "over_request_rate_limit") {
          setError({ field: "form", message: "로그인 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." });
          return;
        }

        if (error.code === "email_not_confirmed") {
          setError({ field: "form", message: "이메일 인증을 완료한 후 로그인해 주세요." });
          return;
        }

        if (error.code === "invalid_credentials") {
          setError({ field: "credentials", message: "이메일 또는 비밀번호를 다시 확인해 주세요." });
          return;
        }

        setError({ field: "form", message: "로그인 중 문제가 발생했습니다. 다시 시도해 주세요." });
      } else {

        try {
          if (rememberEmail) {
            localStorage.setItem("sodamRememberEmail", trimmedEmail);
          } else {
            localStorage.removeItem("sodamRememberEmail");
          }
        } catch (error) {
          console.error("이메일 저장 처리 실패", error);
        }

        isSuccess = true;
        shouldReset.current = true;
        alert("로그인에 성공했습니다!🐰\n소담에 오신 것을 환영합니다!❤️");
        router.replace(redirectPath);
        router.refresh();
      }

    } catch (error) {
      console.error(error);
      setError({ field: "form", message: "로그인 중 문제가 발생했습니다. 다시 시도해 주세요." });

    } finally {
      if (!isSuccess) setIsLoading(false);
    }
  };

  const isEmailInvalid = error?.field === "email" || error?.field === "credentials";
  const isPasswordInvalid = error?.field === "password" || error?.field === "credentials";

  const errorTitle =
    error?.field === "email" || error?.field === "password" ? "입력 내용을 확인해 주세요" : "로그인에 실패했어요";

  return (
    <form className="mt-8 space-y-5" onSubmit={handleLogin} noValidate>
      <div className="space-y-2">
        <label
          className=" text-sm font-semibold  text-chartreuse-green-19"
          htmlFor={userId}
        >
          이메일
          <span className="ml-0.5 text-red-51">
            *<span className="sr-only">(필수)</span>
          </span>
        </label>
        <div
          className={`flex items-center gap-2 rounded-md border px-3 transition-colors focus-within:border-brand ${isEmailInvalid ? "border-red-400 bg-red-50/40" : "border-grey-53"}`}
        >
          <LuMail className="text-grey-40" size={20} />
          <input
            className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            id={userId}
            type="email"
            placeholder="sodam@example.com"
            autoComplete="email"
            required
            aria-invalid={isEmailInvalid}
            aria-describedby={isEmailInvalid ? errorId : undefined}
          />
        </div>
      </div>
      <div className="space-y-2">
        <label
          className="block text-sm font-semibold text-chartreuse-green-19"
          htmlFor={pwId}
        >
          비밀번호
          <span className="ml-0.5 text-red-51">
            *<span className="sr-only">(필수)</span>
          </span>
        </label>
        <div
          className={`flex items-center gap-2 rounded-md border px-3 text-grey-17 transition-colors focus-within:border-brand ${isPasswordInvalid ? "border-red-400 bg-red-50/40" : "border-grey-53"}`}
        >
          <LuLock className="text-grey-40" size={20} />
          <input
            className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-grey-54"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
            id={pwId}
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호를 입력해 주세요."
            autoComplete="current-password"
            required
            aria-invalid={isPasswordInvalid}
            aria-describedby={isPasswordInvalid ? errorId : undefined}
          />
          <button
            className="cursor-pointer text-grey-40 transition-colors hover:text-grey-17"
            type="button"
            aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
            onClick={()=>setShowPassword(!showPassword)}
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
            onChange={(e)=>{
              setRememberEmail(e.target.checked);

              if (!e.target.checked) {
                try {
                  localStorage.removeItem("sodamRememberEmail");
                } catch (error) {
                  console.error("저장된 이메일 삭제 실패", error);
                }
              }
            }}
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
      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 border-l-4 border-l-red-500 bg-red-50 px-4 py-3 shadow-sm"
        >
          <LuCircleAlert
            className="mt-0.5 shrink-0 text-red-500"
            size={18}
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-red-700">
              {errorTitle}
            </p>
            <p id={errorId} className="text-xs leading-relaxed text-red-600">
              {error.message}
            </p>
          </div>
        </div>
      )}
      <button
        className="w-full rounded-md bg-chartreuse-green-37 py-3 text-base font-semibold text-white transition-colors enabled:hover:bg-chartreuse-green-19 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? (
          <span className="inline-flex items-center justify-center gap-2">
            <LuLoaderCircle
              className="animate-spin"
              size={18}
              aria-hidden="true"
            />
            <span>로그인 중</span>
            <span className="sr-only">입니다. 잠시만 기다려 주세요.</span>
          </span>
        ) : (
          '로그인'
        )}
      </button>
    </form>
  );
}
export default LoginForm;
