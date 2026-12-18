import Image from "next/image";
import Link from "next/link";
import HeaderNav from "./HeaderNav";
import HeaderAuth from "./HeaderAuth";
import { Suspense } from "react";

function Header() {
  return (
    <header className="relative border-b border-chartreuse-green-85 bg-white">
      <div className="mx-auto flex h-16 max-w-300 items-center justify-between gap-3 px-4 sm:px-6 lg:gap-6">
        <div className="flex min-w-0 items-center gap-12">
          <Link href="/">
            <Image
              src="/images/sodam-logo.svg"
              width={150}
              height={50}
              className="w-28 max-w-full lg:w-[150px]"
              alt="소담 홈"
              loading="eager"
            />
          </Link>
          <Suspense fallback={null}>
            <HeaderNav/>
          </Suspense>
        </div>

        <Suspense fallback={null}>
          <HeaderAuth/>
        </Suspense>
      </div>
    </header>
  );
}

export default Header;