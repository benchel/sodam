import type { Product } from "@/types/product";


export function isValidProduct(data: unknown): data is Product {
  if(typeof data !== "object"){
    return false;
  }

  if(data === null){
    return false;
  }
  // name 속성이 존재하지 않으면 함수 종료
  if(!("name" in data)){
    return false;
  }

  if(!("ingredients" in data)){
    return false;
  }

  if(typeof data.name !== "string" && data.name !== null){
    return false;
  }

  if(typeof data.ingredients !== "string" && data.ingredients !== null){
    return false;
  }

  return true;
}