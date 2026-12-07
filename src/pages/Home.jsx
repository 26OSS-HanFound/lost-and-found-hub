import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLostFound } from '../context/LostFoundContext';
import { CATEGORIES } from '../constants/categories';
import { ItemCard } from '../components/reports/ItemCard';
import { SightingModal } from '../components/forms/SightingModal';
import {
  Search,
  PlusCircle,
  CheckCircle,
  GitCommit,
  Sparkles,
  Eye,
  ShieldCheck,
  CheckCheck,
  ArrowRight,
  HelpCircle,
  TrendingUp,
  Users,
  MapPin,
  Heart
} from 'lucide-react';

export const Home = () => {
  const navigate = useNavigate();
  const { reports, addSighting } = useLostFound();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSightingReport, setActiveSightingReport] = useState(null);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const recentReports = reports.slice(0, 6);

  return (
    <div className="space-y-16 pb-16">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 bg-white dark:bg-slate-950 border-b border-slate-200/60 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            {/* Top Tagline pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100/80 dark:bg-brand-950/80 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 text-xs font-bold shadow-sm animate-pulse-subtle">
              <Sparkles className="w-4 h-4 text-brand-500" />
              한동대 분실물 센터
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
              Have you lost something? at Handong?<br />
              <span className="text-brand-700 dark:text-brand-300">
                or have you found something?
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              잃어버린 물건을 신고하고, <strong>Missing Trail</strong>로 찾는 과정을 따라가 보세요. 목격 제보, 자동 매칭, 안전한 소유권 확인까지 한 곳에서 할 수 있어요.
            </p>

            {/* Search Input Bar */}
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto pt-2">
              <div className="relative flex items-center shadow-md rounded-lg overflow-hidden bg-white dark:bg-slate-900 border-2 border-brand-500/40 focus-within:border-brand-500 transition-all">
                <Search className="w-6 h-6 text-brand-500 ml-4 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="물건 이름으로 검색 (예: 에어팟, 학생증, 지갑, 열쇠)..."
                  className="w-full px-4 py-4 text-sm font-medium bg-transparent text-slate-900 dark:text-white focus:outline-none placeholder-slate-400"
                />
                <button
                  type="submit"
                  className="px-6 py-4 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold tracking-wide uppercase flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  검색
                </button>
              </div>
            </form>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/report-lost"
                className="w-full sm:w-auto px-8 py-4 rounded-lg bg-brand-700 hover:bg-brand-800 dark:bg-brand-200 dark:hover:bg-brand-100 text-white dark:text-brand-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <PlusCircle className="w-5 h-5" />
                물건을 잃어버렸어요
              </Link>
              <Link
                to="/report-found"
                className="w-full sm:w-auto px-8 py-4 rounded-lg bg-white hover:bg-brand-50 dark:bg-transparent dark:hover:bg-brand-950/60 text-brand-700 dark:text-brand-200 border border-brand-300 dark:border-brand-700 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle className="w-5 h-5" />
                물건을 주웠어요
              </Link>
            </div>
          </div>

          {/* Missing Trail Concept Showcase Graphic */}
          <div className="mt-14 max-w-4xl mx-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 rounded-xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-extrabold uppercase tracking-widest text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
                <GitCommit className="w-4 h-4" /> Missing Trail — 물건이 돌아가는 과정
              </span>
              <span className="text-xs text-slate-500 font-mono">LF-20260808-1001</span>
            </div>

            {/* Simulated Live Trail Nodes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2 text-center text-xs">
              <div className="p-3 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold">
                분실
              </div>
              <div className="p-3 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold">
                목격
              </div>
              <div className="p-3 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold">
                습득
              </div>
              <div className="p-3 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold">
                매칭 92%
              </div>
              <div className="p-3 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold">
                확인
              </div>
              <div className="p-3 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold">
                인계
              </div>
              <div className="p-3 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 font-bold">
                반환 완료
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              카테고리별로 보기
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              물건 종류별로 분실물·습득물을 찾아보세요
            </p>
          </div>
          <Link
            to="/explore"
            className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 mt-2 md:mt-0"
          >
            View All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/explore?category=${cat.id}`}
              className="group p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-brand-500/40 transition-all duration-300 flex flex-col justify-between space-y-4"
            >
              <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                  {cat.label}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* RECENT REPORTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              최근 등록된 글
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              목격 제보나 주인을 기다리는 물건들이에요
            </p>
          </div>
          <Link
            to="/explore"
            className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 mt-2 md:mt-0"
          >
            Explore All {reports.length} Reports <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentReports.map((report) => (
            <ItemCard
              key={report.id}
              report={report}
              onOpenSighting={(rep) => setActiveSightingReport(rep)}
            />
          ))}
        </div>
      </section>

      {/* STATISTICS COUNTER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-900 border border-brand-800 rounded-xl p-8 sm:p-12 text-white">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              지금까지의 기록
            </h2>
            <p className="text-xs text-slate-400">
              HanFound에 등록된 분실물 현황
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-4 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-brand-400">1,245</div>
              <div className="text-xs font-semibold text-slate-300">전체 글</div>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-brand-400">842</div>
              <div className="text-xs font-semibold text-slate-300">습득물</div>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-brand-400">531</div>
              <div className="text-xs font-semibold text-slate-300">반환 완료</div>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-brand-400">3,400+</div>
              <div className="text-xs font-semibold text-slate-300">목격 제보</div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS WORKFLOW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            이용 방법
          </h2>
          <p className="text-xs text-slate-500">
            신고부터 반환까지 6단계
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {[
            { step: '01', title: '신고', desc: '분실·습득 글 등록', icon: PlusCircle },
            { step: '02', title: '목격', desc: '다른 사용자가 목격 제보', icon: Eye },
            { step: '03', title: '매칭', desc: '비슷한 글 자동 연결', icon: Sparkles },
            { step: '04', title: '확인', desc: '비공개 정보로 주인 확인', icon: ShieldCheck },
            { step: '05', title: '인계', desc: '만날 약속 잡기', icon: GitCommit },
            { step: '06', title: '반환', desc: '주인에게 전달 완료', icon: CheckCheck }
          ].map((st, i) => {
            const IconComp = st.icon;
            return (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm text-center space-y-3"
              >
                <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                  {st.step}
                </span>
                <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
                  <IconComp className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{st.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{st.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sighting Modal Container */}
      <SightingModal
        isOpen={!!activeSightingReport}
        onClose={() => setActiveSightingReport(null)}
        report={activeSightingReport}
        onSubmitSighting={addSighting}
      />
    </div>
  );
};
