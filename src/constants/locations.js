// 한동대학교 캠퍼스 건물 목록
// 등록 폼(분실/습득)과 탐색 필터가 같은 목록을 사용해 입력·검색 기준을 맞춥니다.
// 건물이 추가·변경되면 이 파일만 수정하면 됩니다.
export const CAMPUS_NAME = 'Handong Global University';

// Pin tip positions for the supplied campus map image (1920 x 1113 pixels).
// Buildings without coordinates are not placed until their map location is confirmed.
export const BUILDINGS = [
  { id: 'newton', label: '뉴턴홀 (Newton Hall)', mapX: 830, mapY: 580 },
  { id: 'nehemiah', label: '느헤미야홀 (Nehemiah Hall)', mapX: 845, mapY: 407 },
  { id: 'hyundong', label: '현동홀 (Hyundong Hall)', mapX: 1152, mapY: 340 },
  { id: 'olnations', label: '올네이션스홀 (Olnations Hall)', mapX: 766, mapY: 600 },
  { id: 'oseok', label: '오석관 / 도서관 (Oseok Library)', mapX: 907, mapY: 630 },
  { id: 'hakgwan', label: '학관 (Student Union)', mapX: 1306, mapY: 600 },
  { id: 'ebenezer', label: '에벤에셀관 (Ebenezer Hall)', mapX: 1710, mapY: 282 },
  { id: 'cornerstone', label: '코너스톤홀 (Cornerstone Hall)', mapX: 840, mapY: 685 },
  { id: 'hyoam', label: '효암채플 (Hyoam Chapel)', mapX: 1380, mapY: 100 },
  { id: 'dormitory', label: '생활관 / 기숙사 (Dormitory)', mapX: 1640, mapY: 690 },
  { id: 'gym', label: '체육관 · 운동장 (Gym & Field)', mapX: 1300, mapY: 372 },
  { id: 'outdoor', label: '야외 · 도로 · 주차장 (Outdoor)', mapX: 1305, mapY: 680 },
  { id: 'other', label: '기타 (Other)' },
];

export const getBuildingById = (id) => {
  return BUILDINGS.find((b) => b.id === id) || BUILDINGS[BUILDINGS.length - 1];
};
