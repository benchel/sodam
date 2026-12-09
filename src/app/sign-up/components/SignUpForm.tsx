"use client";

import { useState, type FormEvent } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { LuLock, LuMail, LuUser } from "react-icons/lu";

type Field = "nickname" | "email" | "password" | "confirmPassword";
type Consent = "terms" | "privacy" | "marketing";
type Errors = Partial<Record<Field | "consent", string>>;

const fields: { name: Field; label: string; placeholder: string; icon: typeof LuUser }[] = [
  { name: "nickname", label: "닉네임", placeholder: "닉네임 (2~12자)", icon: LuUser },
  { name: "email", label: "이메일", placeholder: "sodam@example.com", icon: LuMail },
  { name: "password", label: "비밀번호", placeholder: "영문·숫자 포함 8자 이상", icon: LuLock },
  { name: "confirmPassword", label: "비밀번호 확인", placeholder: "비밀번호 다시 입력", icon: LuLock },
];

export default function SignUpForm() {
  const [values, setValues] = useState<Record<Field, string>>({ nickname: "", email: "", password: "", confirmPassword: "" });
  const [consents, setConsents] = useState<Record<Consent, boolean>>({ terms: false, privacy: false, marketing: false });
  const [visible, setVisible] = useState({ password: false, confirmPassword: false });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "unavailable">("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    const nickname = values.nickname.trim();
    if (nickname.length < 2 || nickname.length > 12) next.nickname = "닉네임은 2~12자로 입력해 주세요.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "올바른 이메일 주소를 입력해 주세요.";
    if (values.password.length < 8 || !/[a-zA-Z]/.test(values.password) || !/[0-9]/.test(values.password)) next.password = "영문과 숫자를 포함해 8자 이상 입력해 주세요.";
    if (!values.confirmPassword || values.password !== values.confirmPassword) next.confirmPassword = "비밀번호가 일치하지 않습니다.";
    if (!consents.terms || !consents.privacy) next.consent = "필수 약관에 모두 동의해 주세요.";
    setErrors(next);
    setStatus("idle");
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById(first === "consent" ? (!consents.terms ? "terms" : "privacy") : first)?.focus();
      return;
    }
    // 인증 클라이언트가 준비되기 전에는 요청하거나 성공을 표시하지 않습니다.
    setStatus("unavailable");
  }

  const allChecked = consents.terms && consents.privacy && consents.marketing;
  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
      {fields.map(({ name, label, placeholder, icon: Icon }) => {
        const passwordField = name === "password" || name === "confirmPassword";
        const shown = passwordField && visible[name];
        const description = [name === "password" ? "password-help" : "", errors[name] ? `${name}-error` : ""].filter(Boolean).join(" ") || undefined;
        return (
          <div className="space-y-2" key={name}>
            <label htmlFor={name} className="block text-sm font-semibold text-chartreuse-green-19">
              {label}<span className="ml-0.5 text-red-51" aria-hidden="true">*</span>
            </label>
            <div className="flex items-center gap-2 rounded-md border border-grey-53 px-3 focus-within:border-chartreuse-green-37">
              <Icon className="text-grey-40" size={20} aria-hidden="true" />
              <input className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
                id={name} name={name} type={passwordField ? (shown ? "text" : "password") : name === "email" ? "email" : "text"}
                placeholder={placeholder} autoComplete={passwordField ? "new-password" : name} required
                maxLength={name === "nickname" ? 12 : undefined} value={values[name]}
                aria-invalid={!!errors[name]} aria-describedby={description}
                onChange={(event) => { setValues({ ...values, [name]: event.target.value }); setStatus("idle"); }} />
              {passwordField && <button type="button" className="text-sm text-grey-40 hover:text-grey-17"
                aria-label={`${label} ${shown ? "숨기기" : "보기"}`} aria-pressed={shown}
                onClick={() => setVisible({ ...visible, [name]: !shown })}>
                {shown ? <IoEyeOutline size={20} aria-hidden="true" /> : <IoEyeOffOutline size={20} aria-hidden="true" />}
              </button>}
            </div>
            {name === "password" && <p id="password-help" className="text-xs text-grey-39">영문과 숫자를 포함해 8자 이상</p>}
            {errors[name] && <p id={`${name}-error`} className="text-xs text-red-51">{errors[name]}</p>}
          </div>
        );
      })}
      <fieldset className="space-y-3 rounded-md border border-chartreuse-green-85 p-3" aria-describedby={errors.consent ? "consent-error" : undefined}>
        <legend className="sr-only">약관 동의</legend>
        <label className="flex items-center gap-2 text-sm font-semibold text-grey-17">
          <input type="checkbox" className="size-4 accent-chartreuse-green-37" checked={allChecked}
            onChange={(event) => setConsents({ terms: event.target.checked, privacy: event.target.checked, marketing: event.target.checked })} />전체 동의하기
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
              onChange={(event) => setConsents({ ...consents, [name]: event.target.checked })} />{label}
          </label>
        ))}
        <p className="text-xs text-grey-39">약관 상세 문서는 준비 중입니다.</p>
        {errors.consent && <p id="consent-error" className="text-xs text-red-51">{errors.consent}</p>}
      </fieldset>
      {status === "unavailable" && <p role="status" className="text-sm text-red-51">회원가입 연결을 준비 중입니다. 잠시 후 다시 시도해 주세요.</p>}
      <button className="w-full rounded-md bg-chartreuse-green-37 py-3 text-base font-semibold text-white hover:bg-chartreuse-green-19 cursor-pointer" type="submit">회원가입</button>
    </form>
  );
}
