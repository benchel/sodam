export type Chemical = {
  cas_num: string | null;
  en_name: string | null;
  kr_name: string | null;
};

// 생활화학제품 성분(Consumer Chemical Ingredient)
export type ConsumerChemicalIngr = {
  cas_num: string;
  kr_name: string | null;
  en_name: string | null;
  hazardous_codes: string | null;
  hazardous_entries: string | null;
};

// 화장품 성분(Cosmetics Chemical Ingredient)
export type CosmeticsChemicalIngr = {
    CAS_NO: string,
    INGR_KOR_NAME: string | null;
    INGR_ENG_NAME: string | null;
    ORIGIN_MAJOR_KOR_NAME: string | null;
    INGR_SYNONYM: string | null;
};