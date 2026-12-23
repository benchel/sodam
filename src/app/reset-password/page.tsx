import { Metadata } from "next";
import ResetPasswordContent from "./components/ResetPasswordContent";

export const metadata: Metadata = {
  title: "비밀번호 재설정",
  description: "새로운 비밀번호를 설정할 수 있습니다."
};

function Page() {
  return <ResetPasswordContent />;
}

export default Page;
