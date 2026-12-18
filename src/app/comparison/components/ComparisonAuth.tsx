import { getUser } from "@/utils/supabase/getUser";
import ComparisonContent from "./ComparisonContent";

// [삭제] LoginRequired import

async function ComparisonAuth() {
  const user = await getUser();

  //사용자가 없으면 렌더링하지 않음
  if (!user) return;

  //사용자 ID를 Props로 전달
  return <ComparisonContent userId={user.id} />;
}

export default ComparisonAuth;