  export const example = {
    consumer : {
      category : '생활화학제품'
      , prdName : '지스 베드룸 디퓨져'
      , prdFullIngredient :
       '에탄올,다이프로필렌글라이콜,시네올,리나릴 아세트산,테르피네올,테르피네올아세테이트,알파히마칼렌,알파세드렌,비사볼렌,감마히마칼렌,베타히마칼렌,아세타니솔,알파-피넨,베타-피넨,캄퍼,리날로올,리모넨,히마카롤,감마아틀란톤,알파아틀란톤'
    },
    cosmetics : {
      category : '화장품'
      , prdName : '데일리 수분 토너(리뉴얼)'
      , prdFullIngredient :
       '정제수, 글리세린, 부틸렌글라이콜, 나이아신아마이드, 판테놀, 1,2-헥산다이올, 소듐하이알루로네이트, 병풀추출물, 카멜리아시넨시스잎추출물, 알란토인, 에틸헥실글리세린, 향료'
    }
  };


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
  hazardous_words : string | null;
  hazardous_category : string | null;
  hazard : {
    category : string[] 
    codes : string[]
    entries : string[]
    words : string[]
  } | null;
};

// 화장품 성분(Cosmetics Chemical Ingredient)
export type CosmeticsChemicalIngr = {
  MFDS : { // 식품의약품안전처_화장품 원료성분정보
    CAS_NO: string,
    INGR_KOR_NAME: string | null;
    INGR_ENG_NAME: string | null;
    ORIGIN_MAJOR_KOR_NAME: string | null;
    INGR_SYNONYM: string | null;
  } | null,
  DB : { // PostgreSQL 
    ingr_code :  string | null;
    ingr_kr_name : string | null; 
    ingr_en_name : string | null;
    ingr_purpose : string | null;
    ingr_definition : string | null;
    structural_formula : string | null;
    rational_formula : string | null;
    cas_no : string | null;
  },
  KCIA : { // 대한화장품협회_성분 사전
    '성분코드' : string,
    '성분명' : string,
    '구명칭' : string,
    'CAS No' : string,
    'EC No' : string,
    '기원 및 정의' : string,
    '분자구조식' : string,
    '시성식' : string,
    '배합목적' : string
  } | null
};