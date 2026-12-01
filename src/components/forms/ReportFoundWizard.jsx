import React, { useRef, useState } from 'react';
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
  User,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Camera,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

const placeSearchCache = new Map();

export const ReportFoundWizard = () => {
  const navigate = useNavigate();
  const { addReport } = useLostFound();
  const { currentUser } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);

  // Form State
  const [category, setCategory] = useState('wallet');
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
  const [placeQuery, setPlaceQuery] = useState('');
  const [placeResults, setPlaceResults] = useState([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [placeSearchError, setPlaceSearchError] = useState('');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const lastPlaceRequestAt = useRef(0);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('11:00 AM');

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

  const handlePlaceSearch = async () => {
    const query = placeQuery.trim();
    if (!query) {
      setPlaceSearchError('검색할 장소 이름을 입력하세요.');
      setPlaceResults([]);
      return;
    }

    const cacheKey = query.toLocaleLowerCase();
    const cachedResults = placeSearchCache.get(cacheKey);
    if (cachedResults) {
      setPlaceResults(cachedResults);
      setPlaceSearchError(cachedResults.length ? '' : '검색 결과가 없어요. 더 자세히 입력해 보세요.');
      return;
    }

    if (Date.now() - lastPlaceRequestAt.current < 1000) {
      setPlaceSearchError('잠시 후 다시 검색해 주세요.');
      return;
    }

    lastPlaceRequestAt.current = Date.now();
    setIsSearchingPlaces(true);
    setPlaceSearchError('');
    setPlaceResults([]);

    const params = new URLSearchParams({
      q: query,
      format: 'jsonv2',
      limit: '5',
      addressdetails: '1',
      'accept-language': 'ko'
    });

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
        headers: { Accept: 'application/json' },
        referrerPolicy: 'strict-origin-when-cross-origin'
      });

      if (!response.ok) {
        throw new Error(`Location search failed with status ${response.status}.`);
      }

      const results = await response.json();
      if (!Array.isArray(results)) {
        throw new Error('The location service returned an unexpected response.');
      }

      placeSearchCache.set(cacheKey, results);
      setPlaceResults(results);
      if (results.length === 0) {
        setPlaceSearchError('검색 결과가 없어요. 더 자세히 입력해 보세요.');
      }
    } catch {
      setPlaceSearchError('지금은 장소를 검색할 수 없어요. 다시 시도하거나 아래에서 건물을 직접 선택해 주세요.');
    } finally {
      setIsSearchingPlaces(false);
    }
  };

  const handleSelectPlace = (place) => {
    const locationName = place.name || place.display_name?.split(',')[0] || '선택한 장소';
    setSelectedPlace({
      name: locationName,
      displayName: place.display_name || locationName,
      latitude: Number(place.lat),
      longitude: Number(place.lon),
      osmId: place.osm_id ? String(place.osm_id) : '',
      osmType: place.osm_type || ''
    });
    setPlaceResults([]);
    setPlaceSearchError('');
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
        setValidationError('주운 날짜를 입력해 주세요.');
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
      type: 'found',
      category,
      item: {
        name,
        brand,
        model,
        color,
        description,
        image: image || 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80'
      },
      location: {
        area,
        building,
        city,
        latitude: selectedPlace?.latitude ?? null,
        longitude: selectedPlace?.longitude ?? null,
        placeName: selectedPlace?.name ?? null,
        displayName: selectedPlace?.displayName ?? null,
        osmId: selectedPlace?.osmId ?? null,
        osmType: selectedPlace?.osmType ?? null,
        source: selectedPlace ? 'OpenStreetMap Nominatim' : null
      },
      date,
      time,
      privateVerificationDetail: privateDetail || '습득자가 입력한 확인 정보',
      reporter: {
        name: anonymous ? '익명 습득자' : reporterName,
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
            습득물 등록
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
          <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
            {validationError}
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
                주운 물건의 종류를 골라 주세요.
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

        {/* STEP 2: DETAILS */}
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
                placeholder="예: 검정 가죽 지갑, 갤럭시 휴대폰, 열쇠고리"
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
                  placeholder="예: 무인양품"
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
                  placeholder="예: 반지갑"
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
                placeholder="어디에 보관 중인지, 겉으로 보이는 특징을 적어 주세요..."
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
              어디서 주웠나요?
            </h2>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                OpenStreetMap으로 장소 검색
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="search"
                  value={placeQuery}
                  onChange={(e) => {
                    setPlaceQuery(e.target.value);
                    setPlaceResults([]);
                    setSelectedPlace(null);
                    setPlaceSearchError('');
                  }}
                  placeholder="e.g. 한동대학교, 포항, 대한민국"
                  className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="button"
                  onClick={handlePlaceSearch}
                  disabled={isSearchingPlaces || !placeQuery.trim()}
                  className="px-4 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSearchingPlaces ? '검색 중…' : '장소 검색'}
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                검색 결과에서 장소를 고른 뒤, 아래에서 정확한 건물과 위치를 선택하세요.
              </p>
              <p className="text-[11px] text-slate-500">
                장소 데이터 ©{' '}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-brand-600"
                >
                  OpenStreetMap contributors
                </a>
              </p>

              {placeSearchError && (
                <p role="status" className="text-xs text-brand-700 dark:text-brand-300">
                  {placeSearchError}
                </p>
              )}

              {placeResults.length > 0 && (
                <div className="space-y-2 rounded-xl border border-slate-200 dark:border-slate-700 p-2" aria-label="장소 검색 결과">
                  {placeResults.map((place) => {
                    const resultName = place.name || place.display_name?.split(',')[0] || '검색 결과';
                    return (
                      <button
                        key={`${place.osm_type || 'place'}-${place.osm_id || place.place_id}`}
                        type="button"
                        onClick={() => handleSelectPlace(place)}
                        className="w-full rounded-lg p-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <span className="block text-xs font-semibold text-slate-800 dark:text-slate-100">{resultName}</span>
                        <span className="block mt-1 text-[11px] text-slate-500 dark:text-slate-400">{place.display_name}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedPlace && (
                <p className="rounded-lg bg-brand-50 dark:bg-brand-950/40 p-2 text-[11px] text-brand-800 dark:text-brand-200">
                  선택한 장소: {selectedPlace.displayName} ({selectedPlace.latitude}, {selectedPlace.longitude})
                </p>
              )}
            </div>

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
                  placeholder="예: 1층 입구, 210호"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: DATE */}
        {currentStep === 4 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              주운 날짜와 시간
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-brand-500" /> 주운 날짜 *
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
                  <Clock className="w-4 h-4 text-brand-500" /> 주운 시간 *
                </label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="예: 오전 9:10"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: VERIFICATION DETAIL (OPTIONAL) */}
        {currentStep === 5 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              확인용 비공개 정보 (선택)
            </h2>
            <p className="text-xs text-slate-500">
              겉에서 안 보이는 특징(예: 지갑 안 카드 이름, 붙어 있는 스티커)이 있다면 적어 주세요. 주인인지 확인할 때 사용해요.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                비공개 정보
              </label>
              <input
                type="text"
                value={privateDetail}
                onChange={(e) => setPrivateDetail(e.target.value)}
                placeholder="예: 안쪽 칸에 홍길동 이름의 학생증"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
              />
            </div>
          </div>
        )}

        {/* STEP 6: CONTACT */}
        {currentStep === 6 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              습득자 연락처
            </h2>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  내 정보 숨기기
                </span>
                <p className="text-[11px] text-slate-400">
                  주인 확인이 끝날 때까지 연락처를 공개하지 않아요.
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
                      placeholder="sneha@example.com"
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
                      placeholder="+91 94455 66778"
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 7: REVIEW */}
        {currentStep === 7 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                확인 후 등록
              </h2>
              <p className="text-xs text-slate-500">
                입력한 내용을 확인하고 등록해 주세요.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                <span className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                  습득물 요약
                </span>
                <span className="text-xs font-mono text-slate-400">Category: {category}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">물건 이름:</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{name}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">주운 장소:</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{area}, {city}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">주운 날짜:</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{date} ({time})</strong>
                </div>
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              variant="primary"
              size="lg"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white shadow-md"
            >
              습득물 등록하기
            </Button>
          </div>
        )}

        {/* Controls */}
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
