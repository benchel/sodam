import { IngredientMemo as Memo } from "@/types/ingredient";
import { User } from "@supabase/auth-js/dist/module/lib/types";
import Image from "next/image";
import { ChangeEvent, SubmitEvent, useEffect, useRef, useState } from "react";

interface Props {
    ingredient : string | null;
    user : User | null;
}

export default function IngredientMemo({ingredient, user}:Props) {

    const [text, setText] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const MAX_LENGTH = 500;

    const [ingrMemoList, setIngrMemoList] = useState<Memo[]>([]);

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        // 한글 조합 시 글자수 초과 방지
        const value = e.target.value.slice(0, MAX_LENGTH);
        setText(value);

        // 높이 자동 조절
        const el = textareaRef.current;
        if (el) {
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
        }
    };


    // 성분 메모 등록
    async function handleSubmit(e:SubmitEvent<HTMLFormElement>) {
         e.preventDefault();
        
        // 로그인 여부 확인
        if(!user) {
            alert('성분 메모 등록은 회원에게만 제공되는 기능입니다.\n로그인을 해주세요!'); 
            return;
        }

        const body = {
            ingredient_name : ingredient,
            memo : textareaRef.current?.value,
        };

        try {
            const res = await fetch("/api/ingredient/regist", {
            method: "POST",
            headers: { "Content-Type": "application/json" }, 
            body: JSON.stringify(body),
            });

            if (!res.ok) {
                alert('성분 메모 등록에 실패했습니다.');
                return;
            }

            const newMemo: Memo = await res.json();       // 방금 저장된 메모
            setIngrMemoList((prev) => [newMemo, ...prev]); // 목록 맨 앞에 추가
            setText('');                                   // 입력창 비우기
            alert('성분 메모 등록을 성공적으로 마쳤습니다.');

        } catch(error) {
            console.log(error);
        }       
    }

    // 성분 메모 삭제
    async function handleClick(id:string) {
        // 로그인 여부 확인
        if(!user) return;

        const body = { id };

        try {
            const res = await fetch("/api/ingredient/delete", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" }, 
            body: JSON.stringify(body),
            });

            if (!res.ok) {
                alert('성분 메모 삭제에 실패했습니다.');
                return;
            }

            setIngrMemoList((prev) => prev.filter((item) => item.id !== id));
            setText('');                                   // 입력창 비우기
            alert('성분 메모 삭제를 성공적으로 마쳤습니다.');

        } catch(error) {
            console.log(error);
        }

    }

    // 조회하는 성분이 바뀔때마다 메모도 변경된다.
    useEffect(() => {
        if (!user || !ingredient) return;

        let ignore = false;

        async function getMemoList(ingr: string) {
            try {
                const res = await fetch(`/api/ingredient/list/detail?keyword=${encodeURIComponent(ingr)}`);
                if (!res.ok) throw new Error(`요청 실패: ${res.status}`);

                const data: Memo[] = await res.json();
                if (!ignore) setIngrMemoList(data);
            } catch (error) {
                console.log(error);
                if (!ignore) setIngrMemoList([]);
            }
        }

        getMemoList(ingredient);

        // ingredient가 바뀌면 cleanup 함수가 이전 요청의 ignore를 true로 만들어 늦게 온 응답을 무시함
        return () => { ignore = true; };
    }, [ingredient, user]);

    return (
        <div className="flex flex-col gap-[16]">
            <div className="flex flex-row gap-[4] py-[10] justify-between">
                <div className="flex flex-row gap-[4]">
                    <Image src="/images/memo.svg" width={12} height={12} style={{ width : 'auto', height: 'auto' }} alt="메모장 아이콘"/>
                    <span className="font-bold text-chartreuse-green-37">내 메모</span>
                </div>
                <span className="text-chartreuse-green-37 border px-[12] rounded-4 text-14 font-bold">            
                    개인 사용 경험 · 회원 전용
                </span>                    
            </div>
            <div className="flex flex-col rounded-4 border-l-4 border-chartreuse-green-37 bg-grey-95 px-[16] py-[14] gap-[2]">
                <span className="font-bold text-grey-17">{ingredient} 메모 {ingrMemoList.length}개</span>
            </div>

            {ingrMemoList.map((item) => (
                <div key={item.id} className="flex flex-col rounded-4 border border-grey-95 px-[16] py-[14] gap-[20]">
                    <span>{new Date(item.created_at).toLocaleDateString("ko-KR")}</span>
                    <div className="flex flex-row justify-between py-[14] border-chartreuse-green-89">
                        <div className="flex-9 whitespace-pre-wrap">{item.memo}</div>
                        <div className="flex-1">
                            <button type="button" className="flex flex-row gap-[4]" onClick={() => handleClick(`${item.id}`)}>
                                <Image src="/images/trash-can.svg" width={18} height={18} style={{ width: 'auto', height: 'auto' }} alt="" />
                                <span className="text-red-35">삭제</span>
                            </button>
                        </div>
                    </div>
                </div>
            ))}

            <form className="flex flex-col rounded-4 border border-grey-95 px-[16] py-[14] gap-[20]" onSubmit={handleSubmit}>
                <textarea className="w-full resize-none border rounded-md p-2" 
                ref={textareaRef}
                value={text}
                onChange={handleChange}
                maxLength={MAX_LENGTH}
                rows={4}                
                placeholder="예:이 성분이 포함된 제품을 사용했을 때 촉촉한 느낌이 좋았다."/>
                <div className="flex flex-row justify-between">
                    <span><span>{text.length}</span>/500</span>
                    <button type="submit">메모저장</button>
                </div>
            </form>
        </div>
    )
}