  export const example = {
    consumer : {
      category : '생활화학제품'
      , prdName : 'LOV HS락카 곤색무광'
      , prdFullIngredient :
       '톨루엔, 나이트로셀룰로스, 야자유, 벤조산, 글리세롤, 프탈산, 4-메틸-2-펜탄온, 이산화 규소, 아세톤, 2-프로판올, 탄산 다이메틸, 페로시안화 제2철, 크실렌, 펜테인이산 다이메틸, 에틸벤젠'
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
  DB : { // PostgreSQL 
    ingr_code :  string | null;
    ingr_kr_name : string | null; 
    ingr_en_name : string | null;
    ingr_purpose : string | null;
    ingr_definition : string | null;
    structural_formula : string | null;
    rational_formula : string | null;
    cas_no : string | null;
    source_url : string | null;
  },
  KCIA : { // 대한화장품협회_성분 사전
    'URL' : string,
    '성분코드' : string,
    '성분명' : string,
    '구명칭' : string,
    '영문명' : string,
    'CAS No' : string,
    'EC No' : string,
    '기원 및 정의' : string,
    '분자구조식' : string,
    '시성식' : string,
    '배합목적' : string
  } | null
};