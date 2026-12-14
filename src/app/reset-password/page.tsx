import { Metadata } from "next";
import ResetPasswordContent from "./components/ResetPasswordContent";

export const metadata: Metadata = {
  title: "SODAM | RESET PASSWORD",
};

function Page() {
  return <ResetPasswordContent />;
}

export default Page;
