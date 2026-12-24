// 세션을 다루는 함수 모음


/**
 * 세션에 정보를 저장하는 함수
 * @param name : 세션에 저장할 정보의 이름, 여러 개의 정보 중에서 해당 정보를 식별할 수 있는 값이어야한다.
 * @param value : 세션에 저장할 정보(문자, 숫자, 오브젝트)
 */
export function addItem(name:string, value:string|number|object) {
    sessionStorage.setItem(name, JSON.stringify(value));
}

/**
 * 세션에 저장된 정보를 반환하는 함수
 * @param name : 세션에 정보를 저장할 때 등록한 이름
 */
export function getItem(name:string) {
    const data = JSON.parse(sessionStorage.getItem(name) ?? 'null');
    return data;
}

/**
 * 세션에 저장된 특정 정보를 지우는 함수
 * @param name : 세션에 정보를 저장할 때 등록한 이름
 */
export function removeItem(name:string) {
    sessionStorage.removeItem(name);
}