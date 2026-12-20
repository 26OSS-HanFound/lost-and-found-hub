import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_REPORTS, INITIAL_MYSTERY_ITEMS } from '../data/initialMockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { findMatchesForReport } from '../utils/matchingAlgorithm';

const LostFoundContext = createContext();

export const LostFoundProvider = ({ children }) => {
  const [reports, setReports] = useState(() => {
    const saved = getStorageItem('laf_reports', null);
    if (!saved || !Array.isArray(saved) || saved.length < INITIAL_REPORTS.length) {
      return INITIAL_REPORTS;
    }
    // 반려동물 카테고리 삭제 전에 브라우저에 저장된 반려동물 글은 불러오지 않음
    return saved.filter((r) => r.category !== 'pet');
  });

  const [mysteryItems, setMysteryItems] = useState(() => {
    const saved = getStorageItem('laf_mystery', null);
    if (!saved || !Array.isArray(saved) || saved.length < INITIAL_MYSTERY_ITEMS.length) {
      return INITIAL_MYSTERY_ITEMS;
    }
    return saved;
  });

  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    setStorageItem('laf_reports', reports);
  }, [reports]);

  useEffect(() => {
    setStorageItem('laf_mystery', mysteryItems);
  }, [mysteryItems]);

  // Toast Helper
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Add Lost or Found Report
  const addReport = (reportData) => {
    const prefix = reportData.type === 'lost' ? 'LF' : 'FF';
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randId = Math.floor(1000 + Math.random() * 9000);
    const newId = `${prefix}-${dateStr}-${randId}`;

    const newReport = {
      ...reportData,
      id: newId,
      status: reportData.type === 'lost' ? 'lost' : 'found',
      trail: [
        {
          id: 'tr-' + Date.now(),
          status: reportData.type === 'lost' ? 'lost' : 'found',
          title: reportData.type === 'lost' ? '분실 신고됨' : '습득 신고됨',
          location: [reportData.location.area, reportData.location.city].filter(Boolean).join(', '),
          timestamp: new Date().toISOString(),
          description: reportData.item.description || '신고가 등록되었습니다.',
          contributor: reportData.reporter.name || '익명 신고자',
          icon: reportData.type === 'lost' ? 'AlertCircle' : 'CheckCircle2'
        }
      ],
      sightings: [],
      claims: [],
      matches: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setReports((prev) => [newReport, ...prev]);
    showToast(`${reportData.type === 'lost' ? '분실' : '습득'} 신고가 등록되었어요. ID: ${newId}`);
    return newReport;
  };

  // Update existing Report (Edit flow)
  const updateReport = (reportId, updatedFields) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          const updated = {
            ...r,
            item: {
              ...r.item,
              ...(updatedFields.item || {})
            },
            location: {
              ...r.location,
              ...(updatedFields.location || {})
            },
            date: updatedFields.date || r.date,
            time: updatedFields.time || r.time,
            updatedAt: new Date().toISOString()
          };

          // Append an update event to the trail
          const updateEvent = {
            id: 'tr-' + Date.now(),
            status: r.status,
            title: '신고 내용 수정',
            location: [updated.location.area, updated.location.city].filter(Boolean).join(', '),
            timestamp: new Date().toISOString(),
            description: updatedFields.editSummary || '신고자가 물건 정보와 위치를 수정했습니다.',
            contributor: r.reporter?.name || '신고자',
            icon: 'FileText'
          };
          updated.trail = [...r.trail, updateEvent];

          return updated;
        }
        return r;
      })
    );
    showToast('신고 내용을 수정했어요.');
  };

  // Close / Archive Report
  const closeReport = (reportId) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          const closeEvent = {
            id: 'tr-' + Date.now(),
            status: 'closed',
            title: '신고자가 신고를 종료함',
            location: [r.location.area, r.location.city].filter(Boolean).join(', '),
            timestamp: new Date().toISOString(),
            description: '사용자가 신고를 종료했습니다.',
            contributor: r.reporter?.name || '신고자',
            icon: 'CheckCircle'
          };
          return {
            ...r,
            status: 'closed',
            trail: [...r.trail, closeEvent],
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );
    showToast('신고를 종료했어요.');
  };

  // Get Report By ID
  const getReportById = (id) => {
    return reports.find((r) => r.id === id);
  };

  // Add Community Sighting to Lost Report
  const addSighting = (reportId, sightingData) => {
    const targetReport = getReportById(reportId);
    if (!targetReport) return false;

    const newSighting = {
      id: 'sg-' + Date.now(),
      ...sightingData,
      timestamp: new Date().toISOString()
    };

    const newTrailEvent = {
      id: 'tr-' + Date.now(),
      status: 'spotted',
      title: `${sightingData.location} 근처에서 목격`,
      location: sightingData.location,
      timestamp: new Date().toISOString(),
      description: sightingData.notes,
      contributor: `${sightingData.reporterName || '커뮤니티 회원'} (목격 제보)`,
      image: sightingData.image,
      icon: 'Eye'
    };

    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          const updatedTrail = [...r.trail, newTrailEvent];
          const newStatus = r.status === 'lost' ? 'spotted' : r.status;
          return {
            ...r,
            status: newStatus,
            sightings: [newSighting, ...(r.sightings || [])],
            trail: updatedTrail,
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );

    showToast('목격 제보가 Missing Trail에 기록되었어요.');
    return true;
  };

  // Ownership Verification Check
  const verifyOwnershipDetail = (reportId, enteredDetail) => {
    const report = getReportById(reportId);
    if (!report || !report.privateVerificationDetail) return false;

    const actual = report.privateVerificationDetail.toLowerCase().trim();
    const entered = enteredDetail.toLowerCase().trim();

    // Flexible matching comparison
    const isMatch = actual === entered || actual.includes(entered) || entered.includes(actual);

    if (isMatch) {
      const newTrailEvent = {
        id: 'tr-' + Date.now(),
        status: 'verified',
        title: '소유권 확인 완료',
        location: '시스템 확인',
        timestamp: new Date().toISOString(),
        description: '비공개 정보가 일치해 주인임이 확인되었습니다.',
        contributor: '시스템',
        icon: 'ShieldCheck'
      };

      setReports((prev) =>
        prev.map((r) => {
          if (r.id === reportId) {
            return {
              ...r,
              status: 'verified',
              trail: [...r.trail, newTrailEvent],
              updatedAt: new Date().toISOString()
            };
          }
          return r;
        })
      );
      showToast('소유권이 확인되었어요.');
      return true;
    } else {
      showToast('비공개 정보가 일치하지 않아요. 답을 다시 확인해 주세요.', 'error');
      return false;
    }
  };

  // Submit Claim on a Found item
  const submitClaim = (reportId, claimData) => {
    const newClaim = {
      id: 'cl-' + Date.now(),
      ...claimData,
      status: 'pending',
      timestamp: new Date().toISOString()
    };

    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          return {
            ...r,
            claims: [newClaim, ...(r.claims || [])],
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );

    showToast('소유권 요청을 보냈어요. 습득자에게 알림이 전송되었어요.');
    return newClaim;
  };

  // Approve a Claim (Finder action)
  const approveClaim = (reportId, claimId) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          const updatedClaims = (r.claims || []).map((c) =>
            c.id === claimId ? { ...c, status: 'approved' } : c
          );
          const claimApprovedEvent = {
            id: 'tr-' + Date.now(),
            status: 'verified',
            title: '습득자가 소유권 요청을 승인함',
            location: [r.location.area, r.location.city].filter(Boolean).join(', '),
            timestamp: new Date().toISOString(),
            description: '습득자가 요청자의 정보를 확인하고 요청을 승인했습니다.',
            contributor: r.reporter?.name || '습득자',
            icon: 'ShieldCheck'
          };
          return {
            ...r,
            status: 'verified',
            claims: updatedClaims,
            trail: [...r.trail, claimApprovedEvent],
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );
    showToast('요청을 승인했어요. 이제 만날 약속을 잡을 수 있어요.');
  };

  // Arrange Handover
  const arrangeHandover = (reportId, handoverDetails) => {
    const newTrailEvent = {
      id: 'tr-' + Date.now(),
      status: 'handover',
      title: '인계 약속 확정',
      location: handoverDetails.meetingLocation,
      timestamp: new Date().toISOString(),
      description: `${handoverDetails.date} ${handoverDetails.time}에 만나기로 했습니다. 장소: ${handoverDetails.meetingLocation}`,
      contributor: '습득자·주인 약속',
      icon: 'Handshake'
    };

    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          return {
            ...r,
            status: 'handover',
            handover: {
              ...handoverDetails,
              messages: [
                {
                  id: 'msg-1',
                  sender: '시스템',
                  text: `${handoverDetails.date} ${handoverDetails.time}, ${handoverDetails.meetingLocation}에서 만나기로 확정되었습니다.`,
                  timestamp: new Date().toISOString()
                }
              ]
            },
            trail: [...r.trail, newTrailEvent],
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );

    showToast('인계 약속이 잡혔어요.');
  };

  // Add Message in simulated handover coordination chat
  const addHandoverMessage = (reportId, messageText, senderName) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId && r.handover) {
          const newMessage = {
            id: 'msg-' + Date.now(),
            sender: senderName || '사용자',
            text: messageText,
            timestamp: new Date().toISOString()
          };
          return {
            ...r,
            handover: {
              ...r.handover,
              messages: [...(r.handover.messages || []), newMessage]
            },
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );
  };

  // Mark as Returned
  const markAsReturned = (reportId) => {
    const report = getReportById(reportId);
    if (!report) return;

    const finalStatus = 'returned';
    const finalTitle = '주인에게 반환 완료';

    const newTrailEvent = {
      id: 'tr-' + Date.now(),
      status: finalStatus,
      title: finalTitle,
      location: [report.location.area, report.location.city].filter(Boolean).join(', '),
      timestamp: new Date().toISOString(),
      description: '물건이 주인에게 무사히 돌아갔습니다.',
      contributor: report.reporter.name || '주인·커뮤니티',
      icon: 'CheckCheck'
    };

    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          return {
            ...r,
            status: finalStatus,
            trail: [...r.trail, newTrailEvent],
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );

    showToast('반환 완료로 표시했어요.');
  };

  // Delete / Remove Report (Admin or User)
  const deleteReport = (reportId) => {
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    showToast('신고를 삭제했어요.');
  };

  // Flag / Report Inappropriate Content (Admin Moderation)
  const flagReport = (reportId, reason) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          return {
            ...r,
            flagged: true,
            flagReason: reason || '의심되거나 중복된 글로 검토 중',
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );
    showToast('관리자 검토를 요청했어요.');
  };

  // Approve Report (Admin Moderation)
  const approveReport = (reportId) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          return {
            ...r,
            flagged: false,
            flagReason: null,
            approvedByAdmin: true,
            updatedAt: new Date().toISOString()
          };
        }
        return r;
      })
    );
    showToast('관리자가 신고를 승인했어요.');
  };

  // Mystery Item Guesses
  const addMysteryGuess = (mysteryId, user, guess) => {
    setMysteryItems((prev) =>
      prev.map((item) => {
        if (item.id === mysteryId) {
          const newGuess = {
            id: 'g-' + Date.now(),
            user,
            guess,
            votes: 1
          };
          return {
            ...item,
            communityGuesses: [newGuess, ...item.communityGuesses]
          };
        }
        return item;
      })
    );
    showToast('추측을 등록했어요.');
  };

  const voteMysteryGuess = (mysteryId, guessId) => {
    setMysteryItems((prev) =>
      prev.map((item) => {
        if (item.id === mysteryId) {
          return {
            ...item,
            communityGuesses: item.communityGuesses.map((g) =>
              g.id === guessId ? { ...g, votes: g.votes + 1 } : g
            )
          };
        }
        return item;
      })
    );
    showToast('추천했어요.');
  };

  // Calculate Matches for a Report
  const getMatches = (reportId) => {
    const report = getReportById(reportId);
    if (!report) return [];
    return findMatchesForReport(report, reports);
  };

  return (
    <LostFoundContext.Provider
      value={{
        reports,
        mysteryItems,
        toasts,
        showToast,
        removeToast,
        addReport,
        updateReport,
        closeReport,
        getReportById,
        addSighting,
        verifyOwnershipDetail,
        submitClaim,
        approveClaim,
        arrangeHandover,
        addHandoverMessage,
        markAsReturned,
        deleteReport,
        flagReport,
        approveReport,
        addMysteryGuess,
        voteMysteryGuess,
        getMatches
      }}
    >
      {children}
    </LostFoundContext.Provider>
  );
};

export const useLostFound = () => {
  const context = useContext(LostFoundContext);
  if (!context) {
    throw new Error('useLostFound must be used within a LostFoundProvider');
  }
  return context;
};
