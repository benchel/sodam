<p align="center">
  <img src="public/images/sodam-logo.svg" alt="SODAM" width="240" />
</p>

<p align="center">
  <b>전성분을 붙여넣으면 성분별 정보를 알려 드려요.</b><br/>
  화장품·생활화학제품 전성분 분석 서비스, 소담(SODAM)
</p>

---

## 소개

소담은 화장품과 생활화학제품의 전성분을 성분 하나 하나로 나누어 **각 성분에 대한 정보(화장품: 용도, 생활화학제품 : 유해성정보 등)를** 보여 주는 서비스입니다.
로그인하면 제품과 사용 경험을 저장해 두었다가, 새 제품을 고를 때 예전 제품과 비교할 수 있습니다.

https://sodam-est16.duckdns.org/

## 주요 기능

| 기능 | 경로 | 상태 |
|---|---|---|
| 메인 페이지 (분석 예시 애니메이션) | `/` | ✅ |
| 서비스 소개 | `/about` | ✅ |
| 회원가입 (이용약관·개인정보 동의) / 로그인 | `/sign-up`, `/sign-in` | ✅ |
| 비밀번호 찾기 / 재설정 (이메일 링크) | `/forgot-password`, `/reset-password` | ✅ |
| 전성분 분석 (직접 입력·이미지 OCR·예시, 관심제품 저장, 성분 메모) | `/analysis` | ✅ |
| 제품 성분 비교 (관심제품과 비교, 성분 메모) | `/comparison` | ✅ 로그인 필요 |
| 마이페이지 (프로필 이미지, 관심제품, 성분 메모, 회원정보 변경·탈퇴) | `/mypage` | ✅ 로그인 필요 |

## 기술 스택

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4, CSS Modules, [`sodam-tokens`](https://www.npmjs.com/package/sodam-tokens) (디자인 토큰)
- **Auth**: Supabase (`@supabase/ssr`)
- **Storage**: Supabase Storage – 프로필 이미지
- **DB**: PostgreSQL (`pg`) – 성분 데이터, 관심제품, 성분 메모
- **성분 수집**: `cheerio` – 대한화장품협회 성분사전 페이지 파싱
- **OCR**: `tesseract.js` – 제품 이미지에서 전성분 글자 인식 (한국어·영어)
- **차트·아이콘**: `chart.js`, `react-chartjs-2`, `react-icons`

## 시작하기

### 요구 사항
- Node.js 20 이상
- Supabase 프로젝트, PostgreSQL 접속 정보

### 설치 및 실행

```bash
git clone https://github.com/benchel/sodam.git
cd sodam
npm install
# 프로젝트 루트에 .env.local을 만들고 아래 환경 변수 채우기
npm run dev   # http://localhost:3000
```

### 환경 변수

| 이름 | 설명 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `DATABASE_URL` | PostgreSQL 연결 문자열 |

### Supabase 설정

[`src/utils/supabase/migrations/`](src/utils/supabase/migrations/)의 SQL을 Supabase 대시보드 → SQL Editor에서 순서대로 실행합니다. 여러 번 실행해도 결과가 같습니다.

| 파일 | 내용 |
|---|---|
| `001_profile_images_policies.sql` | 프로필 이미지 버킷(`profile-images`) 생성, 본인 폴더만 읽기·쓰기 가능하도록 정책 설정 |
| `002_profile_images_limits.sql` | 프로필 이미지 업로드 크기·형식 제한 |
| `003_delete_user_function.sql` | 회원 탈퇴 함수 `delete_user()` |

비밀번호 재설정 메일의 링크가 `/reset-password`로 이동하므로, Supabase Auth의 Redirect URLs에 서비스 주소의 `/reset-password`를 등록해야 합니다.

### 스크립트

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드 결과 실행 |
| `npm run lint` | ESLint 검사 |

## 프로젝트 구조

```
src/
├── app/
│   ├── page.tsx        # 메인 페이지
│   ├── about/          # 서비스 소개
│   ├── analysis/       # 전성분 분석 (입력 폼, 분석 결과, 성분 메모, OCR)
│   ├── comparison/     # 제품 성분 비교 (server/queries.ts: 관심제품·메모 조회 쿼리)
│   ├── mypage/
│   │   ├── favorites/  # 관심제품 목록·상세
│   │   ├── memos/      # 성분 메모
│   │   ├── edit/       # 회원정보 변경·탈퇴
│   │   └── verify/     # 회원정보 변경 전 비밀번호 재확인
│   ├── sign-in/        # 로그인
│   ├── sign-up/        # 회원가입 (terms-of-use/, privacy-consent/: 약관 동의)
│   ├── forgot-password/ # 비밀번호 찾기 (재설정 메일 발송)
│   ├── reset-password/ # 비밀번호 재설정
│   ├── layout/         # Header, Footer 등 공통 레이아웃
│   ├── components/     # 공통 컴포넌트 (모달, 토스트, 로딩, 로그인 안내 등)
│   └── api/
│       ├── chemicals/  # 성분 검색 (생활화학제품: PostgreSQL, 화장품: 대한화장품협회)
│       ├── interest/   # 관심제품 조회·등록·삭제
│       └── ingredient/ # 성분 메모 조회·등록·삭제
├── proxy.ts            # 요청마다 Supabase 세션 갱신, 로그인 필요 페이지 접근 제어 (Next 16의 middleware 대체)
├── types/              # 성분·관심제품·메모 타입 정의
└── utils/
    ├── auth/           # 로그인 필요/비로그인 전용 경로 목록, 안전한 리다이렉트
    ├── db/             # PostgreSQL 커넥션 풀
    ├── validation/     # 입력값 길이 제한 (프런트·서버 공통)
    └── supabase/       # 브라우저/서버 클라이언트, 세션 유틸, migrations/
```

## 배포

`main` 브랜치에 push(PR 병합 포함)하면 GitHub Actions가 자동으로 빌드해 Google Cloud VM(CentOS 10)에 배포합니다. Actions 탭에서 `Build & Deploy to VM`을 직접 실행할 수도 있습니다.

1. GitHub Actions에서 `next build`를 실행해 standalone 결과물을 만듭니다.
2. 결과물에 `public/`과 `.next/static/`을 합쳐 압축한 뒤 SSH로 VM에 보냅니다.
3. VM의 `releases/`에 새 폴더로 풀고, `current`가 새 폴더를 가리키도록 바꿉니다.
4. systemd 서비스 `sodam`을 재시작하고 응답을 확인합니다.

워크플로 파일: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

### 서버 저장 구조

```
/opt/sodam/
├── .env                     ← 환경변수 (서버에서 직접 만든 파일)
├── current → releases/20261221051230-a1b2c3d   ← 지금 실행 중인 버전 (바로가기)
└── releases/                ← 최근 5개 배포만 보관
    ├── 20261221050418-9f8e7d6/   ← 이전 배포
    └── 20261221051230-a1b2c3d/   ← 최신 배포
        ├── server.js        ← 앱 실행 파일
        ├── .next/           ← 빌드된 페이지와 JS·CSS
        ├── public/          ← 이미지 같은 정적 파일
        ├── node_modules/    ← 실행에 꼭 필요한 패키지만
        └── package.json
```

배포 폴더 이름은 `배포 시각(UTC)-커밋 해시 앞 7자리`입니다.

### GitHub Secrets

| 이름 | 설명 |
|---|---|
| `VM_HOST` | VM 고정 IP |
| `VM_USER` | SSH 접속 계정 |
| `VM_SSH_KEY` | SSH 개인키 |
| `VM_PORT` | SSH 포트 (선택, 기본값 22) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

`NEXT_PUBLIC_*` 값은 빌드할 때 번들에 포함되므로, 바꾸려면 GitHub Secrets를 수정하고 다시 배포해야 합니다. 나머지 환경 변수는 서버의 `/opt/sodam/.env`를 수정한 뒤 서비스를 재시작하면 반영됩니다.

### 운영 명령 (VM에서 실행)

```bash
sudo systemctl status sodam       # 실행 상태
sudo journalctl -u sodam -f       # 실시간 로그
sudo systemctl restart sodam      # 재시작

# 이전 버전으로 되돌리기
ls /opt/sodam/releases
ln -sfn /opt/sodam/releases/<되돌릴 폴더> /opt/sodam/current
sudo systemctl restart sodam
```

## 테이블

### `chemical`
| 필드명 | 데이터타입 | 제약 조건 | 설명 |
|---|---|---|---|
| `cas_num` | varchar(1000) | | 화학물질의 CAS 번호 |
| `en_name` | text | | 영문명 |
| `kr_name` | text | | 국문명 |

### `chemical_hazardous_info`
| 필드명 | 데이터타입 | 제약 조건 | 설명 |
|---|---|---|---|
| `cas_num` | varchar(1000) | NOT NULL | 화학물질의 CAS 번호 |
| `hazardous_codes` | varchar(600) | NOT NULL | 유해성 코드들 |
| `hazardous_entries` | varchar(600) | NOT NULL | 유해성 항목들 |

### `hazardous_risk`
| 필드명 | 데이터타입 | 제약 조건 | 설명 |
|---|---|---|---|
| `code` | varchar(30) | NOT NULL | 유해성 코드 |
| `category` | varchar(30) | NOT NULL | 분류 |
| `entry` | varchar(50) | NOT NULL | 항목 |
| `word` | varchar(400) | NOT NULL | 문구 |

### `interest_product`
| 필드명 | 데이터타입 | 제약 조건 | 설명 |
|---|---|---|---|
| `id` | int8 | | |
| `user_id` | uuid | | 회원 아이디 |
| `category` | varchar(20) | NOT NULL | 분류(화장품, 생활화학제품) |
| `product_name` | varchar(200) | NOT NULL | 제품명 |
| `ingredient_list` | text | NOT NULL | 성분 목록 |
| `created_at` | timestamptz | DEFAULT now() NOT NULL | 생성일자 |

### `cosmetic_ingredient`
대한화장품협회 성분사전에서 수집한 화장품 성분 정보입니다.

| 필드명 | 데이터타입 | 제약 조건 | 설명 |
|---|---|---|---|
| `ingr_code` | | | 성분코드 |
| `ingr_kr_name` | | | 국문 성분명 |
| `ingr_en_name` | | | 영문 성분명 |
| `ingr_purpose` | | | 배합목적 |
| `ingr_definition` | | | 기원 및 정의 |
| `structural_formula` | | | 분자구조식 |
| `rational_formula` | | | 시성식 |
| `cas_no` | | | CAS 번호 |
| `source_url` | | | 수집한 성분사전 페이지 주소 |

### `ingredient_memo`
| 필드명 | 데이터타입 | 제약 조건 | 설명 |
|---|---|---|---|
| `id` | int8 | PK, GENERATED ALWAYS AS IDENTITY | 성분 메모 아이디 |
| `user_id` | uuid | NOT NULL | 회원 아이디 |
| `ingredient_name` | text | NOT NULL | 성분명 |
| `memo` | text | NOT NULL | 메모 내용 |
| `created_at` | timestamptz | DEFAULT now() NOT NULL | 생성일자 |

## API

| 메서드 | 경로 | 설명 | 로그인 |
|---|---|---|---|
| GET | `/api/chemicals/consumer?keyword=` | 생활화학제품 성분 검색 (이름 일치) | |
| GET | `/api/chemicals/consumer/contains?keyword=` | 생활화학제품 성분 검색 (이름 포함, 최대 20건) | |
| GET | `/api/chemicals/cosmetics?keyword=` | 화장품 성분 검색 (수집 DB + 대한화장품협회) | |
| GET | `/api/interest/list` | 관심제품 목록 조회 | 필요 |
| GET | `/api/interest/list/detail?id=` | 관심제품 단건 조회 | 필요 |
| POST | `/api/interest/regist` | 관심제품 등록 | 필요 |
| DELETE | `/api/interest/delete` | 관심제품 삭제 | 필요 |
| GET | `/api/ingredient/list` | 성분 메모 목록 조회 | 필요 |
| GET | `/api/ingredient/list/detail?keyword=` | 성분명으로 성분 메모 조회 | 필요 |
| POST | `/api/ingredient/regist` | 성분 메모 등록 | 필요 |
| DELETE | `/api/ingredient/delete` | 성분 메모 삭제 | 필요 |

- `keyword`가 비어 있으면 모든 검색 API는 빈 배열 `[]`을 응답합니다.
- 로그인이 필요한 API는 Supabase 세션으로 사용자를 확인하고, 본인 데이터만 다룹니다. 응답에는 `Cache-Control: private, no-store`가 붙습니다.
- 오류 응답은 `{ "error": "메시지" }` 형태입니다. (화장품 검색만 `{ "message": "..." }`)

| 상태 코드 | 의미 |
|---|---|
| 400 | 잘못된 JSON 또는 입력값 |
| 401 | 로그인 필요 |
| 404 | 대상 없음 (다른 사용자의 데이터 포함) |
| 500 | 서버/DB 오류 |
| 502 | 외부 사이트(대한화장품협회) 조회 실패 |

### 성분 검색

#### `GET /api/chemicals/consumer?keyword=리모넨`
국문명 또는 영문명이 `keyword`와 **일치하는** 생활화학제품 성분과 유해성 정보를 조회합니다.
`/api/chemicals/consumer/contains`는 같은 형태로, 이름에 `keyword`가 **포함된** 성분을 이름이 짧은 순으로 최대 20건 응답합니다.

```jsonc
// response 200
[
  {
    "cas_num": "...",
    "kr_name": "리모넨",
    "en_name": "...",
    "hazardous_codes": "...,...",            // 쉼표 구분
    "hazardous_entries": "...",              // 쉼표 구분
    "hazardous_words": "...|...",            // '|' 구분
    "hazardous_category": "...|...",         // '|' 구분
    "hazard": {                              // 위 값을 배열로 나눈 것 (유해성 정보가 없으면 생략)
      "codes": ["...", "..."],
      "entries": ["...", "..."],
      "words": ["...", "..."],
      "category": ["...", "..."]
    }
  }
]
```

#### `GET /api/chemicals/cosmetics?keyword=글리세린`
수집해 둔 성분 DB를 먼저 조회하고, 없으면 대한화장품협회 성분사전에서 조회합니다. `db`와 `kcia` 중 하나만 채워지며, 검색 결과가 없으면 둘 다 `null`입니다.
DB에 결과가 없고 대한화장품협회 조회도 실패하면 `502`로 응답합니다.

```jsonc
// response 200
{
  "data": {
    "db": null,                              // DB에 있으면 { "ingr_code": "...", "ingr_kr_name": "...", "source_url": "...", ... }
    "kcia": { "URL": "...", "성분코드": "...", "성분명": "...", "구명칭": "...", "영문명": "...", "CAS No": "...", "EC No": "...", "기원 및 정의": "...", "분자구조식": "...", "시성식": "...", "배합목적": "..." }
  }
}
```

### 관심제품

#### `GET /api/interest/list`
로그인 사용자의 관심제품을 최근 등록 순으로 조회합니다.

```jsonc
// response 200
[{ "id": "1", "category": "화장품", "product_name": "...", "ingredient_list": "...", "created_at": "2026-12-23T00:00:00.000Z" }]
```

#### `GET /api/interest/list/detail?id=1`
관심제품 한 건을 조회합니다. 응답 형태는 목록의 항목 하나와 같습니다.

#### `POST /api/interest/regist`
```jsonc
// request
{
  "category": "화장품",            // "화장품" | "생활화학제품"
  "product_name": "...",           // 1~200자
  "ingredient_list": "..."         // 선택, 5,000자 이하
}
// response 201: 등록된 관심제품 (목록 항목과 같은 형태)
```

#### `DELETE /api/interest/delete`
```jsonc
// request
{ "id": 1 }
// response 200
{ "id": "1" }
```

### 성분 메모

#### `GET /api/ingredient/list`
로그인 사용자의 성분 메모를 최근 등록 순으로 조회합니다.

```jsonc
// response 200
[{ "id": "1", "ingredient_name": "리모넨", "memo": "...", "created_at": "2026-12-23T00:00:00.000Z" }]
```

#### `GET /api/ingredient/list/detail?keyword=리모넨`
성분명이 `keyword`와 일치하는 메모만 조회합니다. 응답 형태는 목록과 같습니다.

#### `POST /api/ingredient/regist`
```jsonc
// request
{ "ingredient_name": "리모넨", "memo": "..." }
// response 201: 등록된 성분 메모 (목록 항목과 같은 형태)
```

#### `DELETE /api/ingredient/delete`
```jsonc
// request
{ "id": 1 }
// response 200
{ "id": "1" }
```

## 데이터 출처

- 화장품 원료성분: 대한화장품협회(KCIA) 성분사전 (미리 수집해 `cosmetic_ingredient`에 저장, 없는 성분은 실시간 조회)
- 생활화학제품 원료: 화학물질정보시스템(NCIS) 검토 중

## 협업 규칙

- 브랜치: 기능 단위 브랜치(`comparison`, `supabase-sign-in` 등) → `dev`
테스트가 끝나면 `dev` → `main`으로 PR
- 커밋: `<기능>/<create|update|fix> 내용` 예) `comparison/create 제품 성분 비교 페이지 제작`

## 팀

| 이름 | 역할 | 담당 |
|---|---|---|
|benchel | 팀장 | 프로젝트 총괄, 서버 구축 및 운영, 성분 분석 기능 개발 |
| dusml       | 팀원   | Supabase Auth 연동, 제품 비교 기능 개발, 서비스 UI/UX 설계                              |
| taenoll            | 팀원     | Supabase Auth 연동, 관심제품 기능 및 API 개발, 통합 QA, 프로젝트 문서화 및 관리                                        |
| rainyday717                    | 팀원       | Supabase Auth 연동, 마이페이지 기능 개발, 메인 페이지 디자인 및 개발                                                                                 |
