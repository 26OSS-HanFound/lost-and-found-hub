import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { ShieldCheck, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { maskPrivateText } from '../../utils/validators';

export const VerificationModal = ({ isOpen, onClose, report, onVerifySuccess }) => {
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  if (!report) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!answer.trim()) {
      setErrorMsg('비공개 정보를 입력해 주세요.');
      return;
    }

    const passed = onVerifySuccess(report.id, answer.trim());
    if (passed) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setAnswer('');
        onClose();
      }, 1500);
    } else {
      setErrorMsg('확인에 실패했어요. 입력한 내용이 등록된 정보와 다릅니다.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
          <ShieldCheck className="w-5 h-5" /> 소유권 확인
        </span>
      }
    >
      <div className="space-y-4">
        {/* Security Banner */}
        <div className="p-3.5 bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/60 rounded-lg flex items-start gap-2.5 text-brand-900 dark:text-brand-200">
          <Lock className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold">비공개 정보로 확인</p>
            <p className="text-slate-600 dark:text-slate-300">
              분실 신고할 때 적은 비공개 정보를 입력해 주세요. 이 정보는 다른 사람에게 보이지 않아요.
            </p>
          </div>
        </div>

        {success ? (
          <div className="p-6 text-center space-y-2 animate-fade-in">
            <CheckCircle2 className="w-12 h-12 text-brand-500 mx-auto animate-bounce" />
            <h4 className="text-base font-bold text-slate-900 dark:text-white">확인되었어요!</h4>
            <p className="text-xs text-slate-500">Ownership identity has been validated for report {report.id}.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                비공개 정보 (예: 특이한 흠집, 배경화면, 열쇠 개수...)
              </label>
              <input
                type="text"
                required
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="비공개 정보를 입력하세요..."
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={onClose}>
                취소
              </Button>
              <Button type="submit" variant="primary" className="bg-brand-600 hover:bg-brand-700 text-white">
                확인하기
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
