import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLostFound } from '../../context/LostFoundContext';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../constants/categories';
import { BUILDINGS, getBuildingById } from '../../constants/locations';
import { COLORS } from '../../constants/colors';
import { Button } from '../common/Button';
import {
  Smartphone,
  FileText,
  ShoppingBag,
  Laptop,
  Key,
  CreditCard,
  Watch,
  HelpCircle,
  Box,
  MapPin,
  Calendar,
  Clock,
  Lock,
  User,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Camera,
  ShieldAlert,
  Sparkles
} from 'lucide-react';

export const ReportLostWizard = () => {
  const navigate = useNavigate();
  const { addReport } = useLostFound();
  const { currentUser } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);

  // Form State
  const [category, setCategory] = useState('phone');
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [color, setColor] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');

  const [area, setArea] = useState('');
  const [building, setBuilding] = useState('');
  // 기존 화면들이 location.city를 표시하므로 건물 이름을 city로 함께 저장
  const city = building ? getBuildingById(building).label : '';
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('10:00 AM');

  const [privateDetail, setPrivateDetail] = useState('');

  const [reporterName, setReporterName] = useState(currentUser ? currentUser.name : '');
  const [reporterEmail, setReporterEmail] = useState(currentUser ? currentUser.email : '');
  const [reporterPhone, setReporterPhone] = useState(currentUser ? currentUser.phone : '');
  const [anonymous, setAnonymous] = useState(false);

  const [validationError, setValidationError] = useState('');

  const categoryIcons = {
    phone: Smartphone,
    document: FileText,
    bag: ShoppingBag,
    electronics: Laptop,
    keys: Key,
    wallet: CreditCard,
    accessories: Watch,
    mystery: HelpCircle,
    other: Box
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const validateCurrentStep = () => {
    setValidationError('');

    if (currentStep === 1) {
      if (!category) {
        setValidationError('카테고리를 선택해 주세요.');
        return false;
      }
    } else if (currentStep === 2) {
      if (!name.trim()) {
        setValidationError('물건 이름을 입력해 주세요.');
        return false;
      }
      if (!description.trim()) {
        setValidationError('물건 설명을 입력해 주세요.');
        return false;
      }
    } else if (currentStep === 3) {
      if (!building || !area.trim()) {
        setValidationError('건물과 상세 위치를 입력해 주세요.');
        return false;
      }
    } else if (currentStep === 4) {
      if (!date) {
        setValidationError('잃어버린 날짜를 입력해 주세요.');
        return false;
      }
    } else if (currentStep === 5) {
      if (!privateDetail.trim() || privateDetail.trim().length < 4) {
        setValidationError('비공개 정보는 4글자 이상 입력해 주세요.');
        return false;
      }
    } else if (currentStep === 6) {
      if (!anonymous && (!reporterName.trim() || !reporterEmail.trim())) {
        setValidationError('익명이 아니라면 이름과 이메일을 입력해 주세요.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, 7));
    }
  };

  const handlePrev = () => {
    setValidationError('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newReportData = {
      type: 'lost',
      category,
      item: {
        name,
        brand,
        model,
        color,
        description,
        image: image || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80'
      },
      location: {
        area,
        building,
        city,
        latitude: 12.9716,
        longitude: 77.5946
      },
      date,
      time,
      privateVerificationDetail: privateDetail,
      reporter: {
        name: anonymous ? '익명 신고자' : reporterName,
        email: anonymous ? 'protected@lafhub.org' : reporterEmail,
        phone: anonymous ? '' : reporterPhone,
        anonymous
      }
    };

    const createdReport = addReport(newReportData);
    navigate(`/item/${createdReport.id}`);
  };

  return (
    <div className="max-w-3xl mx-auto my-8 px-4">
      
      {/* Wizard Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
          <span>{currentStep} / 7단계</span>
          <span className="text-brand-600 dark:text-brand-400 font-extrabold uppercase tracking-wider">
            분실 신고
          </span>
        </div>

        <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-700 dark:bg-brand-300 transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / 7) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Wizard Form Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 shadow-md">
        {validationError && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* STEP 1: CATEGORY */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                카테고리 선택
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                잃어버린 물건의 종류를 골라 주세요.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => {
                const IconComp = categoryIcons[cat.id] || Box;
                const isSelected = category === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`p-4 rounded-lg border text-left transition-all flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-950/60 border-brand-500 text-brand-700 dark:text-brand-300 ring-2 ring-brand-500/20 shadow-md'
                        : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isSelected ? 'bg-brand-500 text-white' : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">{cat.label}</h4>
                      <p className="text-[10px] text-slate-400 line-clamp-1">{cat.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: ITEM DETAILS */}
        {currentStep === 2 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              물건 정보
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                물건 이름 *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 에어팟 프로, 학생증, 검정 가죽 지갑"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  브랜드
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="예: Apple, 삼성"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  모델
                </label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="예: 2세대, 256GB"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  색상
                </label>
                <select
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                >
                  <option value="">색상 선택</option>
                  {COLORS.map((c) => (
                    <option key={c.id} value={c.label}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                물건 설명 *
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="케이스, 스티커, 상태 등 겉으로 보이는 특징을 적어 주세요..."
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Camera className="w-4 h-4 text-brand-500" /> 물건 사진
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 dark:file:bg-brand-950 dark:file:text-brand-300 hover:file:bg-brand-100"
              />
              {image && (
                <div className="mt-3 h-32 w-32 rounded-lg overflow-hidden border-2 border-brand-400">
                  <img src={image} alt="미리보기" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: LOCATION */}
        {currentStep === 3 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              마지막으로 본 장소
            </h2>
            <p className="text-xs text-slate-500">
              물건을 마지막으로 가지고 있던 곳이나 없어진 걸 알게 된 곳을 알려 주세요.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  건물 *
                </label>
                <select
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">건물 선택</option>
                  {BUILDINGS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  상세 위치 / 강의실 *
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="예: 3층 라운지, 305호"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            {/* Map Location Selector Mock */}
            <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                <MapPin className="w-4 h-4 text-brand-500" /> 지도 위치
              </div>
              <p className="text-[11px] text-slate-500">
                {city || '캠퍼스'} ({area || '상세 위치 미입력'}) 기준으로 위치가 표시됩니다.
              </p>
            </div>
          </div>
        )}

        {/* STEP 4: DATE & TIME */}
        {currentStep === 4 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              잃어버린 날짜와 시간
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-brand-500" /> 잃어버린 날짜 *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-brand-500" /> 대략적인 시간 *
                </label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="예: 오전 10:20"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: PRIVATE VERIFICATION DETAIL */}
        {currentStep === 5 && (
          <div className="space-y-4 animate-fade-in">
            <div className="p-4 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/60 text-brand-900 dark:text-brand-200 space-y-1">
              <h4 className="text-xs font-bold flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-brand-600" /> 주인 확인용 비공개 정보
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                주인인 나만 알 수 있는 특징을 하나 적어 주세요. 이 정보는 <strong>다른 사람에게 절대 보이지 않고</strong>, 물건을 찾았을 때 주인인지 확인하는 데 쓰여요.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                비공개 정보 *
              </label>
              <input
                type="text"
                value={privateDetail}
                onChange={(e) => setPrivateDetail(e.target.value)}
                placeholder="예: 뒷면 카메라 옆 작은 금, 잠금화면 배경 사진..."
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
        )}

        {/* STEP 6: CONTACT & PRIVACY */}
        {currentStep === 6 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              신고자 연락처
            </h2>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  익명으로 신고하기
                </span>
                <p className="text-[11px] text-slate-400">
                  이름과 전화번호를 다른 사람에게 보여주지 않아요
                </p>
              </div>
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500"
              />
            </div>

            {!anonymous && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    이름 *
                  </label>
                  <input
                    type="text"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="예: 홍길동"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      이메일 *
                    </label>
                    <input
                      type="email"
                      value={reporterEmail}
                      onChange={(e) => setReporterEmail(e.target.value)}
                      placeholder="rohan@example.com"
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      전화번호
                    </label>
                    <input
                      type="tel"
                      value={reporterPhone}
                      onChange={(e) => setReporterPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 7: REVIEW & PUBLISH */}
        {currentStep === 7 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                확인 후 신고
              </h2>
              <p className="text-xs text-slate-500">
                입력한 내용을 확인한 뒤 신고하면 Missing Trail이 시작돼요.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                <span className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                  분실 신고 요약
                </span>
                <span className="text-xs font-mono text-slate-400">Category: {category}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">물건 이름:</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{name}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">장소:</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{area}, {city}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">날짜·시간:</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{date} ({time})</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">비공개 정보:</span>
                  <strong className="text-brand-600 dark:text-brand-400 font-bold">저장됨</strong>
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-xs block mb-1">물건 설명:</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  {description}
                </p>
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              variant="primary"
              size="lg"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white shadow-md"
            >
              분실 신고하기
            </Button>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={handlePrev}
            disabled={currentStep === 1}
            icon={ArrowLeft}
          >
            이전
          </Button>

          {currentStep < 7 && (
            <Button type="button" variant="primary" onClick={handleNext} className="bg-brand-600 hover:bg-brand-700">
              다음
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
