// 로그인 폼의 입력 값을 검증하는 함수 모음 
const EMAIL_REGEX =
  /^[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;



// 이메일의 형식을 검사하는 함수
export function checkEmailFormat(value:string) : boolean {
  const email = value.trim();
  return email.length <= 254 && EMAIL_REGEX.test(email);
}

export function isValidEmail(value:string) {

    const result = { message : '',  status : false };

    if (value.trim() === '') {
        result.message = '이메일을 입력해 주세요.'
    } else if (!checkEmailFormat(value)) {
        result.message = '올바른 이메일 형식이 아닙니다.';
    } else {
      result.status = true;
    }

    return result;
}
