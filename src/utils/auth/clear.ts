export function isLocalStorageValue(key:string) {
    const value = localStorage.getItem(key);
    return value ? true : false;
}

export function clearLocalUserData() {
  sessionStorage.removeItem("product");
  sessionStorage.removeItem("productOwner");
  sessionStorage.removeItem("compareProductId");
}