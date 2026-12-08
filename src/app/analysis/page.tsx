"use client";

import { Chemical } from "@/utils/db/postgre-sql";
import { useState } from "react";

export default function Page() {

    const [q, setQ] = useState(10);
    const [results, setResults] = useState<Chemical[]>([]);

    async function handleSearch() {
        // 한글이나 특수문자가 깨지지 않게 encodeURIComponent로 감싸기
        const res = await fetch(`/api/chemicals?q=${encodeURIComponent(q)}`);
        //const res = await fetch(`/api/chemicals`);
        console.log(res);
        const data: Chemical[] = await res.json();
        setResults(data);
        console.log(data);
    }
    
    

    return (
        <div>
            <h2>제품 분석</h2>
            <button onClick={handleSearch}>성분 분석하기</button>
            <ul>
                {results.map((c, i) => (
                <li key={`${c.cas_num}-${i}`}>
                    {c.cas_num} · {c.kr_name || c.en_name}
                </li>
                ))}
            </ul>
        </div>
        
    )
}