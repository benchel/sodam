export function isLocalStorageValue(key:string) {
    const value = localStorage.getItem(key);
    return value ? true : false;
}

export function clearLocalUserData({ withEmail = false } = {}) {
  sessionStorage.removeItem("product");
  sessionStorage.removeItem("productOwner");
  if (withEmail) localStorage.removeItem("sodamRememberEmail");
}