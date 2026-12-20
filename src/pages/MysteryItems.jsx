import React, { useState } from 'react';
import { useLostFound } from '../context/LostFoundContext';
import { MysteryItemCard } from '../components/reports/MysteryItemCard';
import { HelpCircle, Megaphone, ChevronDown } from 'lucide-react';

const MysteryGuideNotice = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mystery-guide-body"
        className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
      >
        <Megaphone className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold text-slate-900 dark:text-white">미스터리 물건이 뭔가요?</span>
          {!open && (
            <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
              주웠는데 "이게 뭐지?" 싶은 물건을 함께 알아내는 곳이에요.
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          id="mystery-guide-body"
          className="px-5 pb-5 pt-1 space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800"
        >
          <p className="pt-3">
            주웠는데 <strong className="text-slate-900 dark:text-white">무엇인지, 어디에 쓰는 물건인지 알 수 없는 물건</strong>을 올리는 곳이에요.
            사진을 보고 다른 사용자들이 정체를 추측하고, 맞는 것 같은 답에 추천을 눌러요.
          </p>
          <div>
            <p className="font-bold text-slate-900 dark:text-white mb-1">이런 물건을 올려 주세요</p>
            <ul className="list-disc pl-4 space-y-0.5">
              <li>용도를 알 수 없는 부품, 케이블, 작은 장치</li>
              <li>어디 건지 모르는 열쇠, 카드, 태그</li>
              <li>실험실·공방에서 쓰는 것 같은데 이름을 모르는 도구</li>
            </ul>
          </div>
          <p className="bg-brand-50 dark:bg-brand-950/40 border border-brand-100 dark:border-brand-900/60 rounded-lg px-3 py-2">
            <strong className="text-brand-700 dark:text-brand-300">기타와 차이</strong>: 무엇인지 아는 물건(우산, 텀블러 등)은 '기타',
            무엇인지 모르는 물건은 '미스터리 물건'이에요.
          </p>
          <p>
            올릴 때는 습득물 등록에서 카테고리를 <strong className="text-slate-900 dark:text-white">'미스터리 물건'</strong>으로 고르고,
            여러 각도에서 찍은 사진을 함께 올려 주세요.
          </p>
        </div>
      )}
    </div>
  );
};

export const MysteryItems = () => {
  const { mysteryItems, addMysteryGuess, voteMysteryGuess } = useLostFound();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-brand-900 rounded-xl p-8 text-white space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-800/60 border border-brand-600 text-xs font-bold text-brand-200">
          <HelpCircle className="w-4 h-4 text-brand-400" /> 함께 알아내기
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">Mystery Items Identification</h1>
        <p className="text-xs text-brand-200 leading-relaxed max-w-2xl">
          무엇인지 모르는 물건을 주웠나요? 사진을 올리면 다른 사용자들이 정체를 추측하고, 맞는 것 같은 답에 추천을 누를 수 있어요.
        </p>
      </div>

      <MysteryGuideNotice />

      <div className="space-y-6">
        {mysteryItems.map((item) => (
          <MysteryItemCard
            key={item.id}
            item={item}
            onAddGuess={addMysteryGuess}
            onVoteGuess={voteMysteryGuess}
          />
        ))}
      </div>
    </div>
  );
};
