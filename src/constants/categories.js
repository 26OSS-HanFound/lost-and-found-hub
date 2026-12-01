export const CATEGORIES = [
  { id: 'phone', label: '휴대폰', icon: 'Smartphone', description: '아이폰, 갤럭시, 폴더블폰' },
  { id: 'document', label: '신분증·서류', icon: 'FileText', description: '학생증, 여권, 운전면허증' },
  { id: 'bag', label: '가방', icon: 'ShoppingBag', description: '백팩, 에코백, 핸드백' },
  { id: 'electronics', label: '전자기기', icon: 'Laptop', description: '노트북, 태블릿, 이어폰, 카메라' },
  { id: 'keys', label: '열쇠', icon: 'Key', description: '기숙사 키, 자동차 키, 카드키' },
  { id: 'wallet', label: '지갑', icon: 'CreditCard', description: '지갑, 카드지갑, 동전지갑' },
  { id: 'accessories', label: '액세서리', icon: 'Watch', description: '시계, 안경, 주얼리' },
  { id: 'mystery', label: '정체불명 물건', icon: 'HelpCircle', description: '용도를 알 수 없는 물건' },
  { id: 'other', label: '기타', icon: 'Box', description: '그 밖의 분실물·습득물' },
];

export const getCategoryById = (id) => {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
};
