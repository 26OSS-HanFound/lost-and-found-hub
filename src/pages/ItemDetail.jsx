import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLostFound } from '../context/LostFoundContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/Badge';
import { TrailStatusTracker } from '../components/trail/TrailStatusTracker';
import { TrailTimeline } from '../components/trail/TrailTimeline';
import { SightingModal } from '../components/forms/SightingModal';
import { VerificationModal } from '../components/forms/VerificationModal';
import { ClaimModal } from '../components/forms/ClaimModal';
import { HandoverModal } from '../components/forms/HandoverModal';
import { ShareTrailModal } from '../components/trail/ShareTrailModal';
import { Button } from '../components/common/Button';
import { getCategoryById } from '../constants/categories';
import { formatWhen, formatTimeAgo } from '../utils/dateFormatter';
import { maskContactInfo } from '../utils/validators';
import {
  MapPin,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  Eye,
  Sparkles,
  Handshake,
  CheckCheck,
  ArrowLeft,
  Share2,
  Lock,
  GitCommit,
  AlertCircle,
  MessageSquare,
  Send,
  CheckCircle2,
  HelpCircle,
  Heart
} from 'lucide-react';

export const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    getReportById,
    addSighting,
    verifyOwnershipDetail,
    submitClaim,
    approveClaim,
    arrangeHandover,
    addHandoverMessage,
    markAsReturned,
    getMatches,
    showToast
  } = useLostFound();

  const report = getReportById(id);

  // Modal States
  const [sightingOpen, setSightingOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  // Chat message state in Handover
  const [chatMessage, setChatMessage] = useState('');

  if (!report) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-brand-500 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">글을 찾을 수 없어요</h2>
        <p className="text-xs text-slate-500">
          <strong>{id}</strong> 글이 없거나 삭제되었어요.
        </p>
        <Button onClick={() => navigate('/explore')} variant="primary">
          탐색으로 돌아가기
        </Button>
      </div>
    );
  }

  const category = getCategoryById(report.category);
  const matches = getMatches(report.id);
  const isLost = report.type === 'lost';
  const isFinished = report.status === 'returned';
const handleShare = async () => {
  setShareOpen(true);

  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast('Missing Trail 링크를 복사했어요.');
  } catch {
    showToast('공유창에서 링크를 직접 복사해 주세요.');
  }
};

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    const sender = currentUser ? currentUser.name : (isLost ? '주인' : '습득자');
    addHandoverMessage(report.id, chatMessage.trim(), sender);
    setChatMessage('');
    showToast('메시지를 보냈어요.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back Button & Top Toolbar */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-brand-600 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> 검색으로 돌아가기
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-200 transition-colors"
          >
            <Share2 className="w-4 h-4" /> 링크 복사
          </button>
        </div>
      </div>

      {/* Main Item Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-1 space-y-4">
          <div className="w-full h-80 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 shadow-md relative">
            <img
              src={report.item.image}
              alt={report.item.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <StatusBadge status={report.status} />
            </div>
          </div>

          {/* Quick Reporter Info Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              신고자
            </h4>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                  {report.reporter?.anonymous ? '익명' : report.reporter?.name}
                </h5>
                <p className="text-[11px] text-slate-400">
                  {maskContactInfo(report.reporter?.email)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Main Metadata & Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest">
              <span>{category.label}</span>
              <span>•</span>
              <span className="font-mono text-slate-400">{report.id}</span>
            </div>

            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {report.item.name}
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal pt-1">
              {report.item.description || '등록된 설명이 없습니다.'}
            </p>
          </div>

          {/* Key Attributes Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 block font-semibold">장소</span>
              <strong className="text-xs text-slate-900 dark:text-white font-bold truncate block">
                {[report.location.area, report.location.city].filter(Boolean).join(', ')}
              </strong>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 block font-semibold">날짜</span>
              <strong className="text-xs text-slate-900 dark:text-white font-bold block">
                {report.type === 'found' && !report.date ? '습득일 미상' : formatWhen(report.date)}
                {!isLost && report.time && ' · ' + report.time}
              </strong>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 block font-semibold">브랜드 / 모델</span>
              <strong className="text-xs text-slate-900 dark:text-white font-bold truncate block">
                {report.item.brand || '-'} {report.item.model || ''}
              </strong>
            </div>
          </div>

          {/* Action Trigger Buttons Banner */}
          <div className="p-5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              할 수 있는 일
            </h4>

            <div className="flex flex-wrap gap-2">
              {isLost && !isFinished && (
                <Button
                  onClick={() => setSightingOpen(true)}
                  variant="primary"
                  className="bg-brand-600 hover:bg-brand-700 text-white"
                  icon={Eye}
                >
                  이 물건을 봤어요
                </Button>
              )}

              {!isLost && !isFinished && (
                <Button
                  onClick={() => setClaimOpen(true)}
                  variant="primary"
                  className="bg-brand-600 hover:bg-brand-700 text-white"
                  icon={Sparkles}
                >
                  제 물건 같아요
                </Button>
              )}

              {report.privateVerificationDetail && report.status !== 'verified' && !isFinished && (
                <Button
                  onClick={() => setVerifyOpen(true)}
                  variant="secondary"
                  icon={ShieldCheck}
                >
                  소유권 확인
                </Button>
              )}

              {report.status === 'verified' && !isFinished && (
                <Button
                  onClick={() => setHandoverOpen(true)}
                  variant="primary"
                  className="bg-brand-600 hover:bg-brand-700 text-white"
                  icon={Handshake}
                >
                  인계 약속 잡기
                </Button>
              )}

              {!isFinished && (
                <Button
                  onClick={() => markAsReturned(report.id)}
                  variant="success"
                  icon={CheckCheck}
                >
                  반환 완료로 표시
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MISSING TRAIL STATUS TRACKER */}
      <TrailStatusTracker currentStatus={report.status} />

      {/* HANDOVER COORDINATION & RETURN CONFIRMATION SECTION */}
      {report.status === 'handover' && (
        <div className="bg-brand-50/60 dark:bg-brand-950/40 border-2 border-brand-300 dark:border-brand-800 rounded-xl p-6 space-y-6 animate-slide-up shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-200 dark:border-brand-800/80 pb-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
                <Handshake className="w-4 h-4 text-brand-600" /> 인계 약속
              </span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                만날 장소: {report.handover?.meetingLocation || report.location?.area}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                날짜: <strong>{report.handover?.date || '오늘'}</strong> <strong>{report.handover?.time || '시간 미정'}</strong>
              </p>
            </div>

            {/* Crucial Question: Did the owner receive the item? */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-brand-200 dark:border-brand-800 space-y-2 text-center sm:text-right">
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                주인이 물건을 받았나요?
              </span>
              <div className="flex items-center justify-center sm:justify-end gap-2">
                <Button
                  onClick={() => markAsReturned(report.id)}
                  variant="success"
                  size="sm"
                  icon={CheckCheck}
                >
                  네, 받았어요
                </Button>
                <Button
                  onClick={() => showToast('아직 인계 중이에요.', 'info')}
                  variant="secondary"
                  size="sm"
                >
                  아직이요
                </Button>
              </div>
            </div>
          </div>

          {/* Simulated Secure Meetup Chat */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-brand-600" />
              인계 메시지
            </h4>

            <div className="max-h-48 overflow-y-auto space-y-2 p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
              {(report.handover?.messages || [
                { id: 'm1', sender: '시스템', text: `${report.handover?.meetingLocation || '약속 장소'}에서 만나기로 했어요. 사람이 많은 곳에서 만나 물건 상태를 확인하세요.` }
              ]).map((msg) => (
                <div key={msg.id} className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                  <span className="font-bold text-brand-600 dark:text-brand-400 block">{msg.sender}:</span>
                  <p className="text-slate-700 dark:text-slate-300">{msg.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="만날 때 필요한 내용을 적어 주세요 (예: '입구 앞 파란 코트')..."
                className="flex-1 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <Button type="submit" variant="primary" size="sm" className="bg-brand-600 hover:bg-brand-700">
                <Send className="w-3.5 h-3.5" />
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* CLAIMS REVIEW SECTION */}
      {report.claims && report.claims.length > 0 && (
        <div className="bg-brand-50/50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 rounded-xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-brand-100 dark:border-brand-800 pb-3">
            <h3 className="text-base font-bold text-brand-950 dark:text-brand-200 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-600" />
              소유권 요청 ({report.claims.length})
            </h3>
            <span className="text-xs text-brand-600 font-semibold">확인 필요</span>
          </div>

          <div className="space-y-3">
            {report.claims.map((claim) => (
              <div
                key={claim.id}
                className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <strong className="text-slate-900 dark:text-white font-bold">{claim.claimantName}</strong>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        claim.status === 'approved'
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                          : 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{claim.claimNotes}</p>
                  <span className="text-[10px] text-slate-400">
                    Contact: {maskContactInfo(claim.claimantEmail)} • {formatTimeAgo(claim.timestamp)}
                  </span>
                </div>

                {claim.status === 'pending' && (
                  <Button
                    onClick={() => approveClaim(report.id, claim.id)}
                    variant="primary"
                    size="sm"
                    className="bg-brand-600 hover:bg-brand-700"
                    icon={ShieldCheck}
                  >
                    요청 승인
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SMART MATCHES SIMULATION SECTION */}
      {matches && matches.length > 0 && (
        <div className="bg-brand-50/60 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800/60 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-brand-950 dark:text-brand-200 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-600 animate-pulse" />
              자동 매칭 후보 ({matches.length}개)
            </h3>
            <span className="text-xs font-bold text-brand-700 dark:text-brand-300">
              유사도 기준 자동 계산
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((m) => (
              <div
                key={m.candidateId}
                className="bg-white dark:bg-slate-900 border border-brand-200 dark:border-brand-800 rounded-lg p-4 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="bg-brand-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {m.overallConfidence}% 일치
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{m.candidateItem.id}</span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {m.candidateItem.item?.name}
                  </h4>

                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {[m.candidateItem.location?.area, m.candidateItem.location?.city].filter(Boolean).join(', ')}
                  </p>

                  {/* Score Breakdown Bars */}
                  {m.breakdown && (
                    <div className="pt-2 grid grid-cols-4 gap-1 text-[10px] text-center font-semibold">
                      <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                        <span className="text-slate-400 block">물건</span>
                        <span>{m.breakdown.item}%</span>
                      </div>
                      <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                        <span className="text-slate-400 block">색상</span>
                        <span>{m.breakdown.color}%</span>
                      </div>
                      <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                        <span className="text-slate-400 block">장소</span>
                        <span>{m.breakdown.location}%</span>
                      </div>
                      <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                        <span className="text-slate-400 block">시간</span>
                        <span>{m.breakdown.time}%</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex gap-2">
                  <Link
                    to={`/item/${m.candidateId}`}
                    className="flex-1 py-1.5 text-center rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                  >
                    매칭된 글 보기
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FULL MISSING TRAIL TIMELINE */}
      <TrailTimeline trail={report.trail} />

      {/* MODAL CONTAINERS */}
      <SightingModal
        isOpen={sightingOpen}
        onClose={() => setSightingOpen(false)}
        report={report}
        onSubmitSighting={addSighting}
      />

      <VerificationModal
        isOpen={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        report={report}
        onVerifySuccess={verifyOwnershipDetail}
      />

      <ClaimModal
        isOpen={claimOpen}
        onClose={() => setClaimOpen(false)}
        report={report}
        onSubmitClaim={submitClaim}
      />

      <ShareTrailModal isOpen={shareOpen} onClose={() => setShareOpen(false)} report={report} currentUser={currentUser} showToast={showToast} shareUrl={window.location.href} />
    <HandoverModal
        isOpen={handoverOpen}
        onClose={() => setHandoverOpen(false)}
        report={report}
        onArrangeHandover={arrangeHandover}
      />
    </div>
  );
};
