import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LuDroplet, LuHouse, LuInfo, LuSearch } from "react-icons/lu";

export const metadata: Metadata = {
  title: "서비스 소개 | SODAM",
  description:
    "화장품과 생활화학제품의 전성분과 성분별 용도를 살펴보는 소담 서비스를 소개합니다.",
};

const limits = [
  "제품이나 성분의 유해성·안전성 등급을 매기지 않아요.",
  "특정 성분이 사용 경험의 원인이라고 단정하지 않아요.",
  "함량을 모르는 상태에서 대체 제품을 추천하지 않아요.",
  "데이터 출처에 없는 정의나 용도를 임의로 만들지 않아요.",
];

const heading = "text-22 font-700 leading-32 tracking-tight text-grey-17 sm:text-24";
const card = "rounded-8 border border-chartreuse-green-86 bg-white-solid p-6";

export default function AboutPage() {
  return (
    <main
      lang="ko"
      className="flex-1 break-keep bg-white-solid px-5 py-10 font-1 text-grey-17 sm:px-8 sm:py-20"
    >
      <div className="mx-auto max-w-[1200px] space-y-10">
        <section
          className={`${card} flex flex-col gap-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between`}
        >
          <div className="max-w-[808px]">
            <p className="mb-4 text-14 font-700 text-chartreuse-green-37">
              서비스 소개
            </p>
            <h1 className="text-28 font-700 leading-[1.35] tracking-tight sm:text-34">
              전성분을 붙여넣으면<br className="hidden sm:block" /> 성분별 용도를 알려 드려요.
            </h1>
            <p className="mt-3 text-16 leading-[1.7] text-grey-39 sm:text-17">
              화장품과 생활화학제품의 전성분을 성분 하나하나로 나눠 용도를 보여 드려요.
              로그인하면 제품과 사용 경험을 저장해 두었다가, 다음에 새 제품을 고를 때 비교할 수 있어요.
            </p>
          </div>
          <Image
            src="/images/sodam-logo.svg"
            alt="소담 SODAM"
            width={260}
            height={70}
            className="h-auto w-full max-w-[260px] shrink-0"
          />
        </section>

        <section aria-labelledby="situations">
          <h2 id="situations" className={heading}>
            1. 이럴 때 써요
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <article className={card}>
              <p className="text-13 font-700 text-chartreuse-green-37">화장품</p>
              <h3 className="mt-2 text-17 font-700">
                쓰던 토너가 리뉴얼·단종됐을 때
              </h3>
              <p className="mt-3 text-16 leading-[1.7] text-grey-39">
                새 토너의 전성분을 붙여넣어 성분별 용도를 확인하고, 저장해 둔
                예전 토너와 무엇이 달라졌는지 비교해요.
              </p>
            </article>
            <article className={card}>
              <p className="text-13 font-700 text-chartreuse-green-37">
                생활화학제품
              </p>
              <h3 className="mt-2 text-17 font-700">새 주방세제를 고를 때</h3>
              <p className="mt-3 text-16 leading-[1.7] text-grey-39">
                마트에서 본 세제의 전성분을 넣어 어떤 성분이 어떤 용도로
                들어갔는지 살펴봐요.
              </p>
            </article>
          </div>
        </section>

        <section aria-labelledby="how-to">
          <h2 id="how-to" className={heading}>
            2. 전성분은 이렇게 찾고 입력해요
          </h2>
          <ol className="mt-5 space-y-3 pl-5 text-16 leading-[1.7]">
            <li>
              <strong className="mr-2">어디서 찾나요?</strong>{" "}
              온라인 쇼핑몰 상세 페이지의 ‘전성분’ 항목이나 제품 포장·용기
              뒷면의 표시 사항에 있어요.
            </li>
            <li>
              <strong className="mr-2">어떻게 넣나요?</strong>{" "}
              전성분 목록을 복사해 분석 화면에 붙여넣어 주세요.
            </li>
            <li>
              <strong className="mr-2">그다음엔?</strong>{" "}
              성분별 용도와 출처를 확인할 수 있어요.
            </li>
          </ol>
        </section>

        <section aria-labelledby="members">
          <h2 id="members" className={heading}>
            3. 로그인하면 이런 일을 할 수 있어요
          </h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 text-16 leading-[1.7]">
            <li>
              <strong className="mr-2">제품 저장</strong>{" "}
              분석한 제품을 관심 제품으로 저장해 두고 다시 꺼내 봐요.
            </li>
            <li>
              <strong className="mr-2">성분 메모</strong>{" "}
              성분별 사용 경험을 메모해요.
            </li>
            <li>
              <strong className="mr-2">저장한 제품과 비교</strong>{" "}
              새로 분석한 제품과 저장한 제품의 공통 성분과 차이를 확인해요.
            </li>
          </ul>
        </section>

        <section aria-labelledby="limits">
          <h2 id="limits" className={heading}>
            소담이 하지 않는 것
          </h2>
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {limits.map((item) => (
              <li key={item} className="flex gap-3 rounded-4 bg-grey-96 px-4 py-3 text-15 leading-24">
                <LuInfo aria-hidden="true" size={16} className="mt-1 shrink-0 text-chartreuse-green-37" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="sources">
          <h2 id="sources" className={heading}>
            데이터 출처
          </h2>
          {/* 실제 데이터 연동과 제공 범위가 확인되면 출처를 구체화합니다. */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <article className={card}>
              <h3 className="flex items-center gap-2 text-17 font-700">
                <LuDroplet aria-hidden="true" size={18} className="shrink-0" />
                화장품 원료 정보
              </h3>
              <p className="mt-2 text-15 leading-24 text-grey-39">
                식품의약품안전처 화장품 원료성분정보를 참고하는 출처로 검토하고 있어요.
              </p>
            </article>
            <article className={card}>
              <h3 className="flex items-center gap-2 text-17 font-700">
                <LuHouse aria-hidden="true" size={18} className="shrink-0" />
                생활화학제품 원료 정보
              </h3>
              <p className="mt-2 text-15 leading-24 text-grey-39">
                화학물질정보시스템(NCIS)을 참고하는 출처로 검토하고 있어요.
              </p>
            </article>
          </div>
          <p className="mt-3 text-14 leading-24 text-grey-39">
            실제 연동 출처와 제공 범위는 확인 후 안내할 예정이에요.
          </p>
        </section>

        <section className="flex flex-col items-start justify-between gap-4 rounded-4 bg-grey-94-4 p-6 sm:flex-row sm:items-center">
          <p className="text-16 font-700">
            지금 바로 궁금한 제품의 전성분을 확인해 보세요.
          </p>
          {/* Link는 App Router의 클라이언트 내 경로 이동을 담당합니다. */}
          <Link
            href="/analysis"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-4 bg-chartreuse-green-37 px-5 text-15 font-700 text-white-solid hover:bg-chartreuse-green-31 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive-24"
          >
            <LuSearch aria-hidden="true" size={18} className="shrink-0" />
            성분 분석 시작하기
          </Link>
        </section>
      </div>
    </main>
  );
}
