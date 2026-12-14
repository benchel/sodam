import { getUser } from "@/utils/supabase/getUser";
import ComparisonContent from "./ComparisonContent";
import LoginRequired from "../../components/LoginRequired";

async function ComparisonAuth() {
  const user = await getUser();

  if (!user) {
    return <LoginRequired />;
  }

  return <ComparisonContent />;
}

export default ComparisonAuth;