export const STATUSES = {
  LOST: { id: 'lost', label: 'Lost', badgeClass: 'badge-lost', color: '#1f3b6e', icon: 'AlertCircle' },
  SPOTTED: { id: 'spotted', label: 'Spotted', badgeClass: 'badge-spotted', color: '#3f619c', icon: 'Eye' },
  FOUND: { id: 'found', label: 'Found', badgeClass: 'badge-found', color: '#3f619c', icon: 'CheckCircle2' },
  MATCHED: { id: 'matched', label: 'Matched', badgeClass: 'badge-matched', color: '#3f619c', icon: 'Sparkles' },
  VERIFIED: { id: 'verified', label: 'Verified', badgeClass: 'badge-verified', color: '#3f619c', icon: 'ShieldCheck' },
  HANDOVER: { id: 'handover', label: 'Handover', badgeClass: 'badge-handover', color: '#3f619c', icon: 'Handshake' },
  RETURNED: { id: 'returned', label: 'Returned', badgeClass: 'badge-returned', color: '#64748b', icon: 'CheckCheck' }
};

// 탐색 필터용 단순화된 상태 그룹
// 내부 상태(8단계)는 그대로 두고, 사용자에게는 2가지로만 보여줍니다.
export const STATUS_FILTER_GROUPS = [
  {
    id: 'active',
    label: 'Still Searching / In Custody',
    statuses: ['lost', 'spotted', 'found', 'matched', 'verified', 'handover'],
  },
  {
    id: 'resolved',
    label: 'Returned to Owner',
    statuses: ['returned'],
  },
];

export const matchesStatusGroup = (status, groupId) => {
  if (!groupId || groupId === 'all') return true;
  const group = STATUS_FILTER_GROUPS.find((g) => g.id === groupId);
  return group ? group.statuses.includes(status) : true;
};

export const TRAIL_STAGES = [
  { key: 'lost', label: 'Lost', desc: 'Item reported missing by owner' },
  { key: 'spotted', label: 'Spotted', desc: 'Sighting reported by community helper' },
  { key: 'found', label: 'Found', desc: 'Item recovered & reported found' },
  { key: 'matched', label: 'Matched', desc: 'Smart algorithm detected report match' },
  { key: 'verified', label: 'Verified', desc: 'Private detail verification confirmed' },
  { key: 'handover', label: 'Handover', desc: 'Safe meetup & handover arranged' },
  { key: 'returned', label: 'Returned', desc: 'Item safely returned to owner' }
];
