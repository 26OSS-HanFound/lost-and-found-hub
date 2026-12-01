import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Sparkles, MessageSquare, Phone, Mail, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ClaimModal = ({ isOpen, onClose, report, onSubmitClaim }) => {
  const { currentUser } = useAuth();
  const [claimantName, setClaimantName] = useState(currentUser ? currentUser.name : '');
  const [claimantEmail, setClaimantEmail] = useState(currentUser ? currentUser.email : '');
  const [claimantPhone, setClaimantPhone] = useState(currentUser ? currentUser.phone : '');
  const [claimNotes, setClaimNotes] = useState('');

  if (!report) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!claimNotes.trim()) return;

    onSubmitClaim(report.id, {
      claimantName,
      claimantEmail,
      claimantPhone,
      claimNotes
    });

    setClaimNotes('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
          <Sparkles className="w-5 h-5" /> 소유권 요청 — "제 물건 같아요"
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          <strong>{report.item.name}</strong> ({report.id})의 소유권을 요청합니다. 습득자가 주인인지 확인할 수 있도록 연락처와 설명을 남겨 주세요.
        </p>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            이름 *
          </label>
          <input
            type="text"
            required
            value={claimantName}
            onChange={(e) => setClaimantName(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              이메일 *
            </label>
            <input
              type="email"
              required
              value={claimantEmail}
              onChange={(e) => setClaimantEmail(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              전화번호
            </label>
            <input
              type="tel"
              value={claimantPhone}
              onChange={(e) => setClaimantPhone(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            내 물건이라고 생각하는 이유 *
          </label>
          <textarea
            rows={3}
            required
            value={claimNotes}
            onChange={(e) => setClaimNotes(e.target.value)}
            placeholder="내 물건이라고 생각하는 이유를 적어 주세요 (예: 잃어버린 날짜, 달려 있던 키링...)"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
          />
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            취소
          </Button>
          <Button type="submit" variant="primary" className="bg-brand-600 hover:bg-brand-700 text-white">
            습득자에게 요청 보내기
          </Button>
        </div>
      </form>
    </Modal>
  );
};
