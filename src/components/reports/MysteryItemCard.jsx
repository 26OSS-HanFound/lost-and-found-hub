import React, { useState } from 'react';
import { HelpCircle, ThumbsUp, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatWhen } from '../../utils/dateFormatter';

export const MysteryItemCard = ({ item, onAddGuess, onVoteGuess }) => {
  const [guessInput, setGuessInput] = useState('');
  const { currentUser } = useAuth();

  const handleGuessSubmit = (e) => {
    e.preventDefault();
    if (!guessInput.trim()) return;
    const username = currentUser ? currentUser.name : '커뮤니티 회원';
    onAddGuess(item.id, username, guessInput.trim());
    setGuessInput('');
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all p-6 space-y-4">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-48 h-48 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <span className="bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-bold px-2.5 py-1 rounded-full border border-brand-200 dark:border-brand-800/60 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> 미스터리 물건
            </span>
            <span className="text-xs text-slate-400">Found near {item.location}</span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {item.description}
          </p>

          <div className="text-[11px] text-slate-400 font-medium">
            {formatWhen(item.dateFound)} · {item.finderName} 님이 발견
          </div>
        </div>
      </div>

      {/* Community Guesses Section */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
          <MessageSquare className="w-4 h-4 text-brand-500" />
          이 물건은 무엇일까요? ({item.communityGuesses?.length || 0})
        </h4>

        <div className="space-y-2">
          {item.communityGuesses?.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
            >
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">{g.guess}</span>
                <span className="text-[10px] text-slate-400 ml-2">by {g.user}</span>
              </div>
              <button
                onClick={() => onVoteGuess(item.id, g.id)}
                className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-600 font-bold bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"
              >
                <ThumbsUp className="w-3.5 h-3.5 text-brand-500" />
                {g.votes}
              </button>
            </div>
          ))}
        </div>

        {/* Input Form */}
        <form onSubmit={handleGuessSubmit} className="flex gap-2 pt-2">
          <input
            type="text"
            value={guessInput}
            onChange={(e) => setGuessInput(e.target.value)}
            placeholder="이 물건이 무엇인지 아시나요? 추측을 남겨 주세요..."
            className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-md"
          >
            <Send className="w-3.5 h-3.5" /> 등록
          </button>
        </form>
      </div>
    </div>
  );
};
