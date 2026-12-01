import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Link2, RefreshCw, Sparkles } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

const makePublicContext = (report, shareUrl) => {
  const latestEvent = report.trail?.[report.trail.length - 1];
  const location = [report.location?.area, report.location?.city].filter(Boolean).join(', ') || latestEvent?.location || '장소 미상';
  return {
    itemName: report.item?.name || '물품',
    reportType: report.type === 'lost' ? '분실' : '습득',
    status: report.status || '등록됨',
    location,
    description: report.item?.description || '',
    latestUpdate: [latestEvent?.title, latestEvent?.description].filter(Boolean).join(': '),
    shareUrl,
  };
};

async function requestDraft(context, previousDraft = '', signal) {
  const { shareUrl, ...facts } = context;
  const response = await fetch('/api/share-draft', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ context: facts, previousDraft: previousDraft.split(shareUrl).join('').trim() }),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.draft) throw new Error(result.error || 'AI 서버에 연결하지 못했습니다.');
  const draft = result.draft.split(shareUrl).join('').trim() + '\n' + shareUrl;
  const endpoint = import.meta.env.VITE_MOCKAPI_SHARE_DRAFTS_URL;
  if (endpoint) {
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draft, createdAt: new Date().toISOString() }),
    }).catch(() => {});
  }
  return draft;
}
export const ShareTrailModal = ({ isOpen, onClose, report, showToast, shareUrl }) => {
  const context = useMemo(() => report ? makePublicContext(report, shareUrl) : null, [report, shareUrl]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !context) return undefined;
    const controller = new AbortController();
    setDraft('');
    setError('');
    setIsLoading(true);
    requestDraft(context, '', controller.signal)
      .then((message) => { if (!controller.signal.aborted) setDraft(message); })
      .catch((requestError) => { if (!controller.signal.aborted) setError(requestError.message || '초안을 만들지 못했습니다.'); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [isOpen, context]);

  const generateAgain = () => {
    if (!context) return;
    setIsLoading(true);
    setError('');
    requestDraft(context, draft).then(setDraft).catch((e) => setError(e.message || '초안을 만들지 못했습니다.')).finally(() => setIsLoading(false));
  };

  const copyText = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(label + '을(를) 복사했습니다.');
    } catch {
      setError('복사에 실패했습니다. 내용을 선택해 직접 복사해 주세요.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={<span className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-violet-500" />카톡방에 공유하기</span>}>
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">게시물의 공개 정보와 최신 진행 상황을 반영한 초안입니다. 보내기 전에 확인하고 수정하실 수 있습니다.</p>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">공유 링크</label>
          <div className="flex gap-2">
            <input value={shareUrl} readOnly className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200" />
            <Button type="button" variant="secondary" size="sm" icon={Link2} onClick={() => copyText(shareUrl, '링크')}>링크 복사</Button>
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="share-trail-draft" className="text-xs font-semibold text-slate-700 dark:text-slate-300">카카오톡 공유 문구</label>
            <button type="button" onClick={generateAgain} disabled={isLoading} className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 disabled:opacity-50 dark:text-violet-400"><RefreshCw className="h-3.5 w-3.5" />다시 작성</button>
          </div>
          <textarea id="share-trail-draft" value={draft} onChange={(event) => setDraft(event.target.value)} rows={7} placeholder={isLoading ? '공유 문구를 작성하고 있습니다…' : '공유 문구가 여기에 표시됩니다.'} className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" />
        </div>
        {error && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>닫기</Button>
          <Button type="button" icon={Copy} disabled={!draft.trim() || isLoading} onClick={() => copyText(draft, '메시지')}>문구 복사</Button>
        </div>
      </div>
    </Modal>
  );
};
