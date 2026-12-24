import { addItem } from "@/utils/session/controller";
import { useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { ComparisonContentProps, InputMode, Product } from "../types";
import { parseIngredients } from "../utils/compareIngredients";

// 제품 B 세션 데이터 조회
function getCompareProductSnapshot() {
  return sessionStorage.getItem("compareProductId");
}

// 서버에서 사용할 초기값 반환
function getCompareProductServerSnapshot() {
  return null;
}

// 외부 저장소 변경 구독
function compareProductSubscribe(callback: () => void) {
  addEventListener("storage", callback);

  return () => {
    removeEventListener("storage", callback);
  };
}



export function useCompareProduct(
  savedProducts: ComparisonContentProps["savedProducts"],
  initialProductId: string,
) {
  const [inputMode, setInputMode] = useState<InputMode>("select");
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProductId);
  const [manualName, setManualName] = useState<string>("");
  const [manualIngredients, setManualIngredients] = useState<string>("");

  const compareProductSnapshot = useSyncExternalStore(
    compareProductSubscribe,
    getCompareProductSnapshot,
    getCompareProductServerSnapshot
  )

  const parsedCompareProductId  = useMemo(()=>{
    try {
      if(!compareProductSnapshot){
        return null;
      }
      const data:unknown = JSON.parse(compareProductSnapshot);

      if(typeof data === 'string'){
        return data;
      }

      return null;
    } catch {
      return null;
    }
  },[compareProductSnapshot])

  const effectiveProductId = selectedProductId || parsedCompareProductId || "";

  // 비교할 B 제품 (목록에서 고르거나, 직접 입력하거나)
  const compareProduct: Product = useMemo(() => {
    if (inputMode === "manual") {
      return {
        id: "",
        name: manualName.trim() || "직접 입력한 제품",
        category: "",
        ingredients: parseIngredients(manualIngredients),
      };
    }
    const selectedProduct =  savedProducts.find((product) => product.id === effectiveProductId);
    if(!selectedProduct){
      return {
        id: "",
        name: "",
        category: "",
        ingredients:[]
      }
    }
    return {
      id: selectedProduct.id,
      name: selectedProduct.product_name,
      category: selectedProduct.category,
      ingredients: parseIngredients(selectedProduct.ingredient_list ?? ""),
    };
  }, [inputMode, effectiveProductId, manualName, manualIngredients, savedProducts]);

  useEffect(()=>{
    if(selectedProductId !== ""){
      addItem('compareProductId',selectedProductId);
    }
  },[selectedProductId]);

  // 페이지 이동 시 상태 초기화
  useLayoutEffect(() => {
    return () => {
      setInputMode("select");
      setSelectedProductId(initialProductId);
      setManualName("");
      setManualIngredients("");
    };
  }, [initialProductId]);

  // 외부에서 사용할 상태 및 함수 반환
  return{
    // 입력방식
    inputMode,
    setInputMode,
    // 선택한 제품
    selectedProductId  : effectiveProductId,
    setSelectedProductId,
    // 직접 입력한 제품
    manualName,
    setManualName,
    manualIngredients,
    // 최종 비교 제품 데이터
    setManualIngredients,
    compareProduct,
  }
}