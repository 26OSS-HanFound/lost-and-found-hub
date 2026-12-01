import React from 'react';
import { useLostFound } from '../context/LostFoundContext';
import { MysteryItemCard } from '../components/reports/MysteryItemCard';
import { HelpCircle } from 'lucide-react';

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
