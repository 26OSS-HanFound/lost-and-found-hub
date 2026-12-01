import React from 'react';
import { Sparkles, PlusCircle, Eye, GitCommit, ShieldCheck, Handshake, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const HowItWorks = () => {
  const steps = [
    {
      num: '01',
      title: '신고',
      icon: PlusCircle,
      desc: '주인이 물건 정보, 마지막으로 본 장소, 비공개 확인 정보를 적어 분실 신고를 합니다.'
    },
    {
      num: '02',
      title: '목격 제보',
      icon: Eye,
      desc: '다른 사용자가 "봤어요" 버튼으로 본 장소, 시간, 사진을 제보합니다.'
    },
    {
      num: '03',
      title: '자동 매칭',
      icon: Sparkles,
      desc: '분실 글과 습득 글의 유사도를 계산해 비슷한 글을 연결합니다.'
    },
    {
      num: '04',
      title: '주인 확인',
      icon: ShieldCheck,
      desc: '요청자가 등록해 둔 비공개 정보를 입력해 주인임을 확인합니다.'
    },
    {
      num: '05',
      title: '인계',
      icon: Handshake,
      desc: '습득자와 주인이 사람이 많은 장소에서 만날 약속을 잡습니다.'
    },
    {
      num: '06',
      title: '반환 완료',
      icon: CheckCheck,
      desc: '상태가 반환 완료로 바뀌고 Missing Trail이 마무리됩니다.'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 text-xs font-extrabold border border-brand-200 dark:border-brand-800">
          <Sparkles className="w-4 h-4 text-brand-500" /> 이용 방법
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          How The Missing Trail Works
        </h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          작은 목격 제보 하나가 물건을 주인에게 돌려보냅니다.
        </p>
      </div>

      <div className="space-y-6">
        {steps.map((st) => {
          const IconComp = st.icon;
          return (
            <div
              key={st.num}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex items-start gap-5 hover:border-brand-500/40 transition-all"
            >
              <div className="w-12 h-12 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 font-black text-lg flex items-center justify-center shrink-0">
                {st.num}
              </div>
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <IconComp className="w-4 h-4 text-brand-500" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{st.title}</h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {st.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center pt-4">
        <Link
          to="/report-lost"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-brand-600 text-white font-bold text-sm shadow-md hover:bg-brand-700 transition-colors"
        >
          분실 신고 시작하기
        </Link>
      </div>
    </div>
  );
};
