"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { LuCheck, LuCircle, LuLock, LuMail, LuUser, LuX } from "react-icons/lu";
import { createClient } from "../../../utils/supabase/client";

type Field = "nickname" | "email" | "password" | "confirmPassword";
type Consent = "terms" | "privacy" | "marketing";
type Errors = Partial<Record<Field | "consent", string>>;

const fields: { name: Field; label: string; placeholder: string; icon: typeof LuUser }[] = [
  { name: "nickname", label: "닉네임", placeholder: "닉네임 (2~12자)", icon: LuUser },
  { name: "email", label: "이메일", placeholder: "sodam@example.com", icon: LuMail },
  { name: "password", label: "비밀번호", placeholder: "영문·숫자 포함 8자 이상", icon: LuLock },
  { name: "confirmPassword", label: "비밀번호 확인", placeholder: "비밀번호 다시 입력", icon: LuLock },
];

function validate(values: Record<Field, string>, consents: Record<Consent, boolean>): Errors {
  const errors: Errors = {};
  const nickname = values.nickname.trim();
  if (nickname.length < 2 || nickname.length > 12) errors.nickname = "닉네임은 2~12자로 입력해 주세요.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "올바른 이메일 주소를 입력해 주세요.";
  if (!passwordChecks(values.password).every((condition) => condition.met)) errors.password = "비밀번호 조건을 확인해 주세요.";
  if (!values.confirmPassword) errors.confirmPassword = "비밀번호를 한 번 더 입력해 주세요.";
  else if (values.password !== values.confirmPassword) errors.confirmPassword = "비밀번호가 일치하지 않아요.";
  if (!consents.terms || !consents.privacy) errors.consent = "필수 약관에 모두 동의해 주세요.";
  return errors;
}

function passwordChecks(password: string) {
  return [
    { label: "8자 이상", met: password.length >= 8 },
    { label: "영문 포함", met: /[a-zA-Z]/.test(password) },
    { label: "숫자 포함", met: /[0-9]/.test(password) },
  ];
}

export default function SignUpForm() {
  const [values, setValues] = useState<Record<Field, string>>({ nickname: "", email: "", password: "", confirmPassword: "" });
  const [consents, setConsents] = useState<Record<Consent, boolean>>({ terms: false, privacy: false, marketing: false });
  const [visible, setVisible] = useState({ password: false, confirmPassword: false });
  const [errors, setErrors] = useState<Errors>({});
  const [validated, setValidated] = useState(false);
  const [confirmMismatchShown, setConfirmMismatchShown] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "confirmation" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const submitting = useRef(false);
  const completionHeading = useRef<HTMLHeadingElement>(null);
  const requestError = useRef<HTMLParagraphElement>(null);
  const [focusRequest, setFocusRequest] = useState<{ id: string; sequence: number } | null>(null);
  const [passwordAnnouncement, setPasswordAnnouncement] = useState("");
  const passwordConditions = passwordChecks(values.password);
  const passwordSignature = passwordConditions.map((condition) => Number(condition.met)).join("");
  const previousSignature = useRef(passwordSignature);

  useEffect(() => {
    if (status === "success" || status === "confirmation") completionHeading.current?.focus();
    if (status === "error" && (document.activeElement === document.body || !document.activeElement?.isConnected)) requestError.current?.focus();
  }, [status]);

  useEffect(() => {
    if (focusRequest) document.getElementById(focusRequest.id)?.focus();
  }, [focusRequest]);

  useEffect(() => {
    if (passwordSignature === previousSignature.current) return;
    previousSignature.current = passwordSignature;
    const timer = window.setTimeout(() => {
      const labels = ["8자 이상", "영문 포함", "숫자 포함"];
      setPasswordAnnouncement(labels.map((label, index) => `${label} ${passwordSignature[index] === "1" ? "충족" : "미충족"}`).join(", "));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [passwordSignature]);

  function updateValues(name: Field, value: string) {
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    if ((name === "password" || name === "confirmPassword") && nextValues.confirmPassword && nextValues.password !== nextValues.confirmPassword && nextValues.confirmPassword.length >= nextValues.password.length) setConfirmMismatchShown(true);
    setErrors((current) => {
      const nextErrors = validate(nextValues, consents);
      const updated = { ...current };
      const affected: Field[] = name === "password" ? ["password", "confirmPassword"] : [name];
      for (const field of affected) {
        if (validated || current[field]) updated[field] = nextErrors[field];
      }
      return updated;
    });
    setStatus("idle");
  }

  function updateConsents(nextConsents: Record<Consent, boolean>) {
    setConsents(nextConsents);
    setErrors((current) => validated ? { ...current, consent: validate(values, nextConsents).consent } : current);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || status === "success" || status === "confirmation") return;
    const next = validate(values, consents);
    setValidated(true);
    const nickname = values.nickname.trim();
    setErrors(next);
    setStatus("idle");
    const first = Object.keys(next)[0];
    if (first) {
      setFocusRequest((previous) => ({ id: first === "consent" ? (!consents.terms ? "terms" : "privacy") : first, sequence: (previous?.sequence ?? 0) + 1 }));
      return;
    }
    submitting.current = true;
    setStatus("loading");
    try {
      const { data, error } = await createClient().auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: { data: { nickname } },
      });
      if (error) {
        setErrorMessage(error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit" || error.status === 429
          ? "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요."
          : error.code === "weak_password"
            ? "비밀번호가 보안 요구사항을 충족하지 않습니다. 다른 비밀번호를 사용해 주세요."
            : error.name === "AuthRetryableFetchError" || (error.status !== undefined && error.status >= 500)
              ? "연결 또는 서버에 일시적인 문제가 있을 수 있습니다. 잠시 후 다시 시도해 주세요."
              : error.code === "email_address_invalid" || error.code === "validation_failed"
                ? "이메일 주소와 입력 내용을 확인해 주세요. 계속 문제가 발생하면 다른 이메일을 사용해 주세요."
                : error.code === "email_exists" || error.code === "user_already_exists" || error.code === "email_address_not_authorized"
                  ? "이 이메일로 가입을 진행할 수 없습니다. 이메일을 확인하거나 로그인을 시도해 주세요."
                  : error.code === "signup_disabled"
                    ? "현재 회원가입을 이용할 수 없습니다. 서비스 관리자에게 문의해 주세요."
                    : "회원가입 요청을 처리하지 못했습니다. 입력 내용을 확인하거나 서비스 관리자에게 문의해 주세요.");
        setStatus("error");
      } else if (data.session && data.user) {
        setValues((current) => ({ ...current, password: "", confirmPassword: "" }));
        setStatus("success");
      } else if (data.user) {
        setValues((current) => ({ ...current, password: "", confirmPassword: "" }));
        setStatus("confirmation");
      } else {
        setErrorMessage("회원가입 응답을 확인하지 못했습니다. 다시 시도해 주세요.");
        setStatus("error");
      }
    } catch {
      setErrorMessage("회원가입 요청을 처리하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.");
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  const allChecked = consents.terms && consents.privacy && consents.marketing;
  const confirmationMatches = !!values.confirmPassword && values.password === values.confirmPassword;
  const confirmationError = !values.confirmPassword
    ? (validated ? errors.confirmPassword : undefined)
    : !confirmationMatches && (validated || confirmMismatchShown)
      ? "비밀번호가 일치하지 않아요."
      : undefined;
  if (status === "success" || status === "confirmation") {
    const signedIn = status === "success";
    return (
      <div className="flex min-h-80 flex-col items-center justify-center text-center">
        <span className="mb-6 flex size-16 items-center justify-center rounded-full bg-chartreuse-green-86 text-chartreuse-green-37">
          <LuCheck size={32} aria-hidden="true" />
        </span>
        <h1 ref={completionHeading} tabIndex={-1} className="text-xl font-bold text-grey-17 focus:outline-none">
          {signedIn ? `${values.nickname.trim()}님, 안녕하세요! 🌿` : "이메일을 확인해 주세요"}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-grey-39">
          {signedIn ? <>소담 회원가입이 완료됐어요.<br />이제 나만의 성분 기록을 시작해 보세요.</> : <>요청이 접수되었어요. 인증 안내 메일이 도착하면 확인해 주세요.<br />기존 계정이거나 메일이 도착하지 않았다면 로그인을 시도해 보세요.<br />이메일 인증 전에는 로그인이 제한될 수 있어요.</>}
        </p>
        <Link href={signedIn ? "/" : "/sign-in"} className="mt-8 w-full rounded-md bg-chartreuse-green-37 px-6 py-3 text-base font-semibold text-white hover:bg-chartreuse-green-19 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37">
          {signedIn ? "소담 시작하기" : "로그인하기"}
        </Link>
      </div>
    );
  }
  return (
    <>
    <h1 className="text-xl font-bold text-grey-17">회원가입</h1>
    <p className="mt-2 text-xs text-grey-39">소담과 함께 나만의 성분 기록을 시작해 보세요.<span className="ml-1 text-red-51">*</span> 필수 입력</p>
    <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate aria-busy={status === "loading"}>
      <fieldset disabled={status === "loading"} className="space-y-5">
      {fields.map(({ name, label, placeholder, icon: Icon }) => {
        const passwordField = name === "password" || name === "confirmPassword";
        const shown = passwordField && visible[name];
        const fieldError = name === "confirmPassword" ? confirmationError : errors[name];
        const description = [name === "nickname" && !fieldError ? "nickname-help" : "", name === "password" ? "password-help" : "", fieldError ? `${name}-error` : ""].filter(Boolean).join(" ") || undefined;
        return (
          <div className="space-y-2" key={name}>
            <label htmlFor={name} className="block text-sm font-semibold text-chartreuse-green-19">
              {label}<span className="ml-0.5 text-red-51" aria-hidden="true">*</span>
            </label>
            <div className={`flex items-center gap-2 rounded-md border px-3 focus-within:ring-2 focus-within:ring-chartreuse-green-37 ${fieldError ? "border-red-51" : "border-grey-53 focus-within:border-chartreuse-green-37"}`}>
              <Icon className="text-grey-40" size={20} aria-hidden="true" />
              <input className="min-w-0 w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
                id={name} name={name} type={passwordField ? (shown ? "text" : "password") : name === "email" ? "email" : "text"}
                placeholder={placeholder} autoComplete={passwordField ? "new-password" : name} required
                maxLength={name === "nickname" ? 12 : undefined} value={values[name]}
                aria-invalid={!!fieldError} aria-describedby={description}
                onChange={(event) => updateValues(name, event.target.value)}
                onBlur={name === "confirmPassword" ? () => { if (values.confirmPassword && values.password !== values.confirmPassword) setConfirmMismatchShown(true); } : undefined} />
              {passwordField && <button type="button" className="flex size-10 shrink-0 items-center justify-center -mr-3 text-sm text-grey-40 hover:text-grey-17 focus-visible:outline-2 focus-visible:outline-chartreuse-green-37"
                aria-label={`${label} ${shown ? "숨기기" : "보기"}`} aria-pressed={shown}
                onClick={() => setVisible({ ...visible, [name]: !shown })}>
                {shown ? <IoEyeOutline size={20} aria-hidden="true" /> : <IoEyeOffOutline size={20} aria-hidden="true" />}
              </button>}
              {(name === "nickname" || name === "email") && values[name] && <button type="button" className="-mr-3 flex size-10 shrink-0 items-center justify-center text-grey-40 hover:text-grey-17 focus-visible:outline-2 focus-visible:outline-chartreuse-green-37"
                aria-label={`${label} 지우기`}
                onClick={() => { updateValues(name, ""); document.getElementById(name)?.focus(); }}>
                <LuX size={18} aria-hidden="true" />
              </button>}
            </div>
            {name === "nickname" && <div className="min-h-4 text-xs">{fieldError ? <p id="nickname-error" className="text-red-51">{fieldError}</p> : <p id="nickname-help" className="text-grey-39">2~12자</p>}</div>}
            {name === "password" && <ul id="password-help" className="space-y-1 text-xs" aria-label="비밀번호 조건">
              {passwordConditions.map((condition) => <li key={condition.label} className={`flex items-center gap-1.5 ${condition.met ? "text-[#397b36] font-semibold" : "text-grey-39"}`}>
                {condition.met ? <LuCheck size={16} aria-hidden="true" /> : <LuCircle size={14} aria-hidden="true" />}
                <span>{condition.label} <span className="sr-only">{condition.met ? "충족" : "미충족"}</span></span>
              </li>)}
            </ul>}
            {name === "password" && <span className="sr-only" aria-live="polite" aria-atomic="true">{passwordAnnouncement}</span>}
            {name === "confirmPassword" ? <div className="min-h-8" aria-live="polite" aria-atomic="true">
              {fieldError ? <p id="confirmPassword-error" className="text-xs text-red-51">{fieldError}</p> : confirmationMatches ? <p className="flex items-center gap-1.5 text-xs font-semibold text-[#397b36]"><LuCheck size={16} aria-hidden="true" />비밀번호가 일치해요.</p> : null}
            </div> : name !== "nickname" && <div className="min-h-4 text-xs">{fieldError && <p id={`${name}-error`} className="text-red-51">{fieldError}</p>}</div>}
          </div>
        );
      })}
      <fieldset className="space-y-3 rounded-md border border-chartreuse-green-85 p-3" aria-describedby={errors.consent ? "consent-error" : undefined}>
        <legend className="sr-only">약관 동의</legend>
        <label className="flex items-center gap-2 text-sm font-semibold text-grey-17">
          <input type="checkbox" className="size-4 accent-chartreuse-green-37" checked={allChecked}
            onChange={(event) => updateConsents({ terms: event.target.checked, privacy: event.target.checked, marketing: event.target.checked })} />전체 동의하기
        </label>
        <hr className="border-chartreuse-green-85" />
        {([
          ["terms", "이용약관 동의 (필수)"],
          ["privacy", "개인정보 수집 및 이용 동의 (필수)"],
          ["marketing", "마케팅 정보 수신 동의 (선택)"],
        ] as const).map(([name, label]) => (
          <label key={name} className="flex items-center gap-2 text-xs text-grey-17">
            <input id={name} name={name} type="checkbox" className="size-4 accent-chartreuse-green-37" checked={consents[name]}
              required={name !== "marketing"} aria-invalid={name !== "marketing" && !!errors.consent && !consents[name]}
              aria-describedby={errors.consent && name !== "marketing" ? "consent-error" : undefined}
              onChange={(event) => updateConsents({ ...consents, [name]: event.target.checked })} />{label}
          </label>
        ))}
        <p className="text-xs text-grey-39">약관 상세 문서는 준비 중입니다.</p>
        <div className="min-h-4 text-xs">{errors.consent && <p id="consent-error" className="text-red-51">{errors.consent}</p>}</div>
      </fieldset>
      <button className="w-full rounded-md bg-chartreuse-green-37 py-3 text-base font-semibold text-white hover:bg-chartreuse-green-19 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60" type="submit">{status === "loading" ? "가입 요청 중..." : "회원가입"}</button>
      </fieldset>
      {status === "error" && <p ref={requestError} tabIndex={-1} role="alert" className="text-sm text-red-51">{errorMessage}</p>}
    </form>
    <p className="mt-8 text-center text-xs text-grey-39">이미 계정이 있으신가요? &nbsp;<Link className="font-semibold text-chartreuse-green-37 underline underline-offset-2" href="/sign-in">로그인</Link></p>
    </>
  );
}
