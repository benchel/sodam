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

## 주요 기능

| 기능 | 경로 | 상태 |
|---|---|---|
| 서비스 소개 | `/about` | ✅ |
| 회원가입 / 로그인 (Supabase Auth) | `/sign-up`, `/sign-in` | ✅ |
| 전성분 분석 | `/analysis` | 🚧 개발 중 |
| 제품 성분 비교 | `/comparison` | 🚧 UI 완료, 데이터 연동 예정 |
| 마이페이지 (제품·메모 저장) | `/mypage` | 🚧 개발 중 |
| 메인 페이지 | `/` | 📝 예정 |

## 기술 스택

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4, CSS Modules, [`sodam-tokens`](https://www.npmjs.com/package/sodam-tokens) (디자인 토큰)
- **Auth**: Supabase (`@supabase/ssr`)
- **DB**: PostgreSQL (`pg`) – 생활화학제품 성분 데이터
- **외부 API**: 공공데이터포털 화장품 원료성분정보

## 시작하기

### 요구 사항
- Node.js 20 이상
- Supabase 프로젝트, PostgreSQL 접속 정보, 공공데이터포털 API 키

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
| `COSMETICS_INGREDIENT_URL` | 화장품 원료성분정보 API 엔드포인트 |
| `COSMETICS_INGREDIENT_KEY` | 공공데이터포털 서비스 키 |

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
│   ├── about/          # 서비스 소개
│   ├── analysis/       # 전성분 분석
│   ├── comparison/     # 제품 성분 비교
│   ├── mypage/         # 마이페이지
│   ├── sign-in/        # 로그인
│   ├── sign-up/        # 회원가입
│   ├── layout/         # Header, Footer 등 공통 레이아웃
│   ├── components/     # 공통 컴포넌트
│   └── api/chemicals/
│       ├── consumer/   # POST  생활화학제품 성분 검색 (PostgreSQL)
│       └── cosmetics/  # GET   화장품 성분 검색 (공공데이터 API)
├── proxy.ts            # 요청마다 Supabase 세션 갱신 (Next 16의 middleware 대체)
├── types/              # 성분 타입 정의
└── utils/
    ├── db/             # PostgreSQL 커넥션 풀
    └── supabase/       # 브라우저/서버 클라이언트, 세션 유틸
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
| `category` | varchar(20) | NOT NULL | 분류(화장품, 생활속화학제품) |
| `product_name` | varchar(200) | NOT NULL | 제품명 |
| `ingredient_list` | text | NOT NULL | 성분 목록 |
| `created_at` | timestamptz | DEFAULT now() NOT NULL | 생성일자 |

## API

### `POST /api/chemicals/consumer`
생활화학제품 성분을 이름으로 검색합니다.

```jsonc
// request
{ "keyword": "리모넨" }
// response
[{ "cas_num": "...", "kr_name": "...", "en_name": "...", "hazardous_codes": "...", "hazardous_entries": "..." }]
```

### `GET /api/chemicals/cosmetics?keyword=리모넨`
화장품 원료성분 정보를 조회합니다.

## 데이터 출처

- 화장품 원료성분: 식품의약품안전처 화장품 원료성분정보 (공공데이터포털)
- 생활화학제품 원료: 화학물질정보시스템(NCIS) 검토 중

## 협업 규칙

- 브랜치: 기능 단위 브랜치(`comparison`, `supabase-sign-in` 등) → `main`으로 PR
- 커밋: `<기능>/<create|update|fix> 내용` 예) `comparison/create 제품 성분 비교 페이지 제작`

## 팀

| 이름 | 역할 | GitHub |
|---|---|---|
| | | |
