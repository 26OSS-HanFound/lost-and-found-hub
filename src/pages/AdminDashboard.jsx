import React, { useState } from 'react';
import { useLostFound } from '../context/LostFoundContext';
import { StatusBadge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import {
  Shield,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Users,
  FileText,
  Search,
  Flag,
  UserX,
  UserCheck,
  ExternalLink,
  Eye,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { Link } from 'react-router-dom';

const MOCK_COMMUNITY_USERS = [
  { id: 'usr-101', name: 'OSS', email: 'OSS@example.com', role: 'Helper', reputation: 'Sharp Eye', sightings: 4, returns: 2, status: 'active' },
  { id: 'usr-102', name: 'Priya Sundaram', email: 'priya.s@example.com', role: 'Member', reputation: 'First Helper', sightings: 1, returns: 0, status: 'active' },
  { id: 'usr-103', name: 'Vikram Patel', email: 'vikram.p@example.com', role: 'Finder', reputation: 'Trusted Finder', sightings: 3, returns: 1, status: 'active' },
  { id: 'usr-104', name: 'Rahul Verma', email: 'rahul.verma@example.com', role: 'Member', reputation: '5 Items Returned', sightings: 8, returns: 5, status: 'active' },
  { id: 'usr-105', name: 'Amitabh Sen', email: 'amitabh.sen@example.com', role: 'Member', reputation: 'Community Guardian', sightings: 12, returns: 7, status: 'active' },
  { id: 'usr-106', name: 'Sneha Kapur', email: 'sneha.k@example.com', role: 'Finder', reputation: 'Trusted Finder', sightings: 2, returns: 1, status: 'active' },
  { id: 'usr-107', name: 'Suspicious Bot Account', email: 'bot_spammer@scam.xyz', role: 'Flagged', reputation: 'None', sightings: 0, returns: 0, status: 'suspended' },
];

export const AdminDashboard = () => {
  const { reports, deleteReport, approveReport, flagReport, showToast } = useLostFound();
  
  const [activeTab, setActiveTab] = useState('moderation'); // 'moderation' | 'flagged' | 'users'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [usersList, setUsersList] = useState(MOCK_COMMUNITY_USERS);

  // Stats calculation
  const totalCount = reports.length;
  const lostCount = reports.filter((r) => r.type === 'lost').length;
  const foundCount = reports.filter((r) => r.type === 'found').length;
  const spottedCount = reports.filter((r) => r.status === 'spotted').length;
  const returnedCount = reports.filter((r) => r.status === 'returned').length;
  const pendingCount = reports.filter((r) => r.status === 'found' || r.flagged).length;

  const filteredReports = reports.filter((r) => {
    if (filterType !== 'all' && r.type !== filterType) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        r.item?.name?.toLowerCase().includes(q) ||
        r.id?.toLowerCase().includes(q) ||
        r.reporter?.name?.toLowerCase().includes(q) ||
        r.location?.city?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const flaggedReports = reports.filter((r) => r.flagged || r.status === 'spotted');

  const toggleUserStatus = (userId) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const next = u.status === 'active' ? 'suspended' : 'active';
          showToast(`${u.name} 님의 상태를 ${next === 'active' ? '활성' : '정지'}(으)로 바꿨어요.`, next === 'active' ? 'success' : 'info');
          return { ...u, status: next };
        }
        return u;
      })
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Admin Header */}
      <div className="bg-brand-900 border border-brand-800 rounded-xl p-8 text-white space-y-3">
        <div className="flex items-center gap-2 text-brand-300 font-bold text-xs uppercase tracking-wider">
          <Shield className="w-5 h-5 text-brand-400" /> 관리자 페이지
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Platform Admin & Content Governance</h1>
        <p className="text-xs text-brand-200 max-w-2xl leading-relaxed">
          등록된 글을 검토하고, 신고된 글을 처리하고, 사용자를 관리합니다.
        </p>
      </div>

      {/* 6 Required Admin Stats: Total, Lost, Found, Spotted, Returned, Pending */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-lg">
          <span className="text-[11px] text-slate-500 font-semibold block">전체 글</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{totalCount}</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-lg">
          <span className="text-[11px] text-brand-500 font-semibold block">분실</span>
          <div className="text-2xl font-black text-brand-600 mt-1">{lostCount}</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-lg">
          <span className="text-[11px] text-brand-500 font-semibold block">습득</span>
          <div className="text-2xl font-black text-brand-600 mt-1">{foundCount}</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-lg">
          <span className="text-[11px] text-brand-500 font-semibold block">목격됨</span>
          <div className="text-2xl font-black text-brand-600 mt-1">{spottedCount}</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-lg">
          <span className="text-[11px] text-brand-500 font-semibold block">반환 완료</span>
          <div className="text-2xl font-black text-brand-600 mt-1">{returnedCount}</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-lg">
          <span className="text-[11px] text-brand-500 font-semibold block">검토 중</span>
          <div className="text-2xl font-black text-brand-600 mt-1">{pendingCount}</div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('moderation')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'moderation'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" /> All Reports Moderation ({reports.length})
        </button>

        <button
          onClick={() => setActiveTab('flagged')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'flagged'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-brand-500" /> Review Suspicious Content ({flaggedReports.length})
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'users'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4 text-brand-500" /> Manage Community Users ({usersList.length})
        </button>
      </div>

      {/* TAB 1: REPORTS MODERATION */}
      {activeTab === 'moderation' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-500" />
              글 관리 ({filteredReports.length})
            </h3>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ID, 물건 이름, 신고자로 검색..."
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
              />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              >
                <option value="all">전체 유형</option>
                <option value="lost">분실만</option>
                <option value="found">습득만</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-extrabold uppercase text-slate-400">
                  <th className="py-3 px-3">ID</th>
                  <th className="py-3 px-3">물건</th>
                  <th className="py-3 px-3">유형</th>
                  <th className="py-3 px-3">상태</th>
                  <th className="py-3 px-3">신고자</th>
                  <th className="py-3 px-3">장소</th>
                  <th className="py-3 px-3 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-white">
                      <Link to={`/item/${report.id}`} className="hover:text-brand-500 underline flex items-center gap-1">
                        {report.id}
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </Link>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                      <div>{report.item.name}</div>
                      <span className="text-[10px] text-slate-400 capitalize">{report.category}</span>
                    </td>
                    <td className="py-3 px-3 capitalize font-semibold">
                      {report.type === 'lost' ? '분실' : '습득'}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={report.status} />
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                      <div>{report.reporter?.name}</div>
                      <span className="text-[10px] text-slate-400">{report.reporter?.email}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {[report.location?.area, report.location?.city].filter(Boolean).join(', ')}
                    </td>
                    <td className="py-3 px-3 text-right space-x-1">
                      <button
                        onClick={() => approveReport(report.id)}
                        className="p-1.5 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-300 hover:bg-brand-100 font-bold text-xs"
                        title="승인"
                      >
                        <CheckCircle className="w-4 h-4 inline" />
                      </button>

                      <button
                        onClick={() => flagReport(report.id, '관리자가 검토 요청')}
                        className="p-1.5 rounded-lg bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-300 hover:bg-brand-100 font-bold text-xs"
                        title="검토 요청"
                      >
                        <Flag className="w-4 h-4 inline" />
                      </button>

                      <button
                        onClick={() => deleteReport(report.id)}
                        className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-300 hover:bg-red-100 font-bold text-xs"
                        title="부적절한 글 삭제"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REVIEW SUSPICIOUS & FLAGGED CONTENT */}
      {activeTab === 'flagged' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-brand-500" />
                검토 요청된 글
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                의심되거나 신고된 글을 확인하세요.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {flaggedReports.map((report) => (
              <div
                key={report.id}
                className="p-4 rounded-lg bg-brand-50/50 dark:bg-brand-950/20 border border-brand-200 dark:border-brand-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-brand-800 dark:text-brand-200">{report.id}</span>
                    <StatusBadge status={report.status} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{report.item.name}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    검토 이유: <strong>{report.flagReason || '소유권 요청 승인 전 확인 필요'}</strong>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Reporter: {report.reporter?.name} • Location: {[report.location?.area, report.location?.city].filter(Boolean).join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/item/${report.id}`}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> 보기
                  </Link>

                  <button
                    onClick={() => approveReport(report.id)}
                    className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> 승인
                  </button>

                  <button
                    onClick={() => deleteReport(report.id)}
                    className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> 삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-brand-500" />
                사용자 관리
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                가입한 사용자와 활동 배지를 관리합니다.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-extrabold uppercase text-slate-400">
                  <th className="py-3 px-3">사용자</th>
                  <th className="py-3 px-3">역할</th>
                  <th className="py-3 px-3">활동 등급</th>
                  <th className="py-3 px-3">목격 제보</th>
                  <th className="py-3 px-3">반환</th>
                  <th className="py-3 px-3">상태</th>
                  <th className="py-3 px-3 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {usersList.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                      <div>{user.name}</div>
                      <span className="text-[10px] text-slate-400">{user.email}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-medium">
                      {user.role}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-300 text-[10px] font-bold border border-brand-200 dark:border-brand-800">
                        {user.reputation}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-brand-600 dark:text-brand-400">
                      {user.sightings}
                    </td>
                    <td className="py-3 px-3 font-bold text-brand-600 dark:text-brand-400">
                      {user.returns}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          user.status === 'active'
                            ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 border border-brand-200'
                            : 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 border border-brand-200'
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => toggleUserStatus(user.id)}
                        className={`px-2.5 py-1 rounded-xl font-bold text-[11px] transition-colors ${
                          user.status === 'active'
                            ? 'bg-brand-50 text-brand-600 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-300'
                            : 'bg-brand-50 text-brand-600 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-300'
                        }`}
                      >
                        {user.status === 'active' ? '정지' : '활성화'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
