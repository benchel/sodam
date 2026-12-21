import { getUser } from "@/utils/supabase/getUser";
import { Suspense } from "react";
import PageLoading from "../components/PageLoading";
import Contents from "./components/Contents";


async function Auth() {
    const user = await getUser();
    return (
        <Suspense fallback={<PageLoading />}>
            <Contents user={user}/>
        </Suspense>
    )
}

 export default function AnalysisPage() {
    return (
        <Suspense fallback={<PageLoading />}>
            <Auth/>
        </Suspense>
    )
}
