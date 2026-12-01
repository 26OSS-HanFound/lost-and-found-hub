export const STATUSES = {
  LOST: { id: 'lost', label: '분실', badgeClass: 'badge-lost', color: '#1f3b6e', icon: 'AlertCircle' },
  SPOTTED: { id: 'spotted', label: '목격됨', badgeClass: 'badge-spotted', color: '#3f619c', icon: 'Eye' },
  FOUND: { id: 'found', label: '습득', badgeClass: 'badge-found', color: '#3f619c', icon: 'CheckCircle2' },
  MATCHED: { id: 'matched', label: '매칭됨', badgeClass: 'badge-matched', color: '#3f619c', icon: 'Sparkles' },
  VERIFIED: { id: 'verified', label: '확인됨', badgeClass: 'badge-verified', color: '#3f619c', icon: 'ShieldCheck' },
  HANDOVER: { id: 'handover', label: '인계 중', badgeClass: 'badge-handover', color: '#3f619c', icon: 'Handshake' },
  RETURNED: { id: 'returned', label: '반환 완료', badgeClass: 'badge-returned', color: '#64748b', icon: 'CheckCheck' }
};

// 탐색 필터용 단순화된 상태 그룹
// 내부 상태(8단계)는 그대로 두고, 사용자에게는 2가지로만 보여줍니다.
export const STATUS_FILTER_GROUPS = [
  {
    id: 'active',
    label: '찾는 중 / 보관 중',
    statuses: ['lost', 'spotted', 'found', 'matched', 'verified', 'handover'],
  },
  {
    id: 'resolved',
    label: '주인에게 반환됨',
    statuses: ['returned'],
  },
];

export const matchesStatusGroup = (status, groupId) => {
  if (!groupId || groupId === 'all') return true;
  const group = STATUS_FILTER_GROUPS.find((g) => g.id === groupId);
  return group ? group.statuses.includes(status) : true;
};

export const TRAIL_STAGES = [
  { key: 'lost', label: '분실', desc: '주인이 분실 신고' },
  { key: 'spotted', label: '목격됨', desc: '다른 사용자가 목격 제보' },
  { key: 'found', label: '습득', desc: '물건을 주워 습득 신고' },
  { key: 'matched', label: '매칭됨', desc: '분실·습득 글이 자동으로 연결됨' },
  { key: 'verified', label: '확인됨', desc: '비공개 정보로 주인 확인' },
  { key: 'handover', label: '인계 중', desc: '만날 장소와 시간 약속' },
  { key: 'returned', label: '반환 완료', desc: '주인에게 안전하게 전달' }
];
