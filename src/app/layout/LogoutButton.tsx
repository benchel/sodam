"use client"

import { clearLocalUserData } from "@/utils/auth/clear";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { LuLogOut } from "react-icons/lu"
import { useToast } from "../components/ToastProvider";



function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();
  const toast = useToast();

  const handleLogout = async(e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    try {
      const { error } = await supabase.auth.signOut();

      if(error){
        console.log(error);
        toast.error("로그아웃 중 문제가 발생했습니다. 다시 시도해 주세요.")
      }else{
        clearLocalUserData(); 
        toast.success("로그아웃했어요.");
        router.refresh();
      }
    } catch (error) {
      console.error(error);
      toast.error("로그아웃 중 문제가 발생했습니다. 다시 시도해 주세요.");
    }

  }

  return (
    <button
      onClick={handleLogout}
      className="inline-flex items-center gap-2 rounded-md bg-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-white hover:bg-chartreuse-green-19 cursor-pointer"
      type="button"
    >
      <LuLogOut size={14} aria-hidden="true" />
      로그아웃
    </button>
  )
}
export default LogoutButton