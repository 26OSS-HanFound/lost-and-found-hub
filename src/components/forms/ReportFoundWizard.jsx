import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLostFound } from '../../context/LostFoundContext';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../constants/categories';
import { BUILDINGS, getBuildingById } from '../../constants/locations';
import { COLORS } from '../../constants/colors';
import { campusDate } from '../../utils/dateFormatter';
import { Button } from '../common/Button';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

const inputStyle = 'mt-1.5 block w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2.5 text-base font-normal focus:ring-2 focus:ring-brand-500';
const summaryStyle = 'cursor-pointer py-2 text-sm font-semibold text-brand-700 dark:text-brand-200';
const steps = ['물건 정보', '장소와 시간', '확인 및 등록'];

function Choices({ title, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={value === option
              ? 'rounded-xl border border-brand-700 bg-brand-700 px-3 py-2.5 font-semibold text-white'
              : 'rounded-xl border border-slate-300 px-3 py-2.5 hover:border-brand-500 dark:border-slate-600'}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const placeSearchCache = new Map();

export const ReportFoundWizard = () => {
  const navigate = useNavigate();
  const { addReport } = useLostFound();
  const { currentUser } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);

  // Form State
  const [category, setCategory] = useState('');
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
  const [dateChoice, setDateChoice] = useState('오늘');
  const [customDate, setCustomDate] = useState('');
  const [timeChoice, setTimeChoice] = useState('');
  const [customTime, setCustomTime] = useState('');
  const today = campusDate();
  const date = { '오늘': today, '어제': campusDate(1), '직접 선택': customDate, '기억 안 남': null }[dateChoice];
  const time = timeChoice === '직접 입력' ? customTime : (timeChoice === '기억 안 남' ? null : timeChoice || null);
  const heading = useRef(null);
  const [privateDetail, setPrivateDetail] = useState('');

  const [reporterName, setReporterName] = useState(currentUser?.name || '');
  const [reporterEmail, setReporterEmail] = useState(currentUser?.email || '');
  const [reporterPhone, setReporterPhone] = useState(currentUser?.phone || '');
  const [anonymous, setAnonymous] = useState(false);

  const [validationError, setValidationError] = useState('');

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

  const move = (step) => {
    setValidationError('');
    setCurrentStep(step);
    requestAnimationFrame(() => heading.current?.focus());
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!name.trim()) return setValidationError('물건 이름을 입력해 주세요.');
      if (!category) return setValidationError('카테고리를 선택해 주세요.');
    } else {
      if (!building) return setValidationError('건물을 선택해 주세요.');
      if (dateChoice === '직접 선택' && (!date || date > today)) {
        return setValidationError('오늘까지의 날짜를 선택하거나 기억 안 남을 눌러 주세요.');
      }
      if (timeChoice === '직접 입력' && !time) {
        return setValidationError('시간을 입력하거나 기억 안 남을 눌러 주세요.');
      }
    }
    move(currentStep + 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newReportData = {
      type: 'found',
      category,
      item: {
        name: name.trim(),
        brand,
        model,
        color,
        description,
        image: image || '/no-item-photo.svg'
      },
      location: {
        area: area.trim(),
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
      privateVerificationDetail: privateDetail.trim(),
      reporter: {
        name: anonymous ? '익명 습득자' : reporterName.trim() || '습득자',
        email: anonymous ? 'protected@lafhub.org' : reporterEmail,
        phone: anonymous ? '' : reporterPhone,
        anonymous
      }
    };

    const createdReport = addReport(newReportData);
    navigate(`/item/${createdReport.id}`);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-3 text-sm text-slate-800 dark:text-slate-100">
      <div className="mb-5 flex justify-between text-xs font-semibold">
        {steps.map((step, i) => (
          <span key={step} aria-current={currentStep === i + 1 ? 'step' : undefined}
            className={i < currentStep ? 'text-brand-700 dark:text-brand-200' : 'text-slate-500 dark:text-slate-400'}>
            {i + 1}. {step}
          </span>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-slate-700 dark:bg-slate-900">
        <h1 ref={heading} tabIndex={-1} className="scroll-mt-24 text-xl font-extrabold outline-none">
          습득물 등록 <span className="text-sm text-brand-700 dark:text-brand-200">{currentStep} / 3단계</span>
        </h1>
        <div key={currentStep} className="mt-5 space-y-5" onChange={() => setValidationError('')}>
          {currentStep === 1 && (
            <>
              <p>물건 이름과 카테고리만 입력해도 다음으로 넘어갈 수 있어요.</p>
              <label className="block font-semibold">물건 이름 *
                <input aria-required="true" className={inputStyle} value={name} onChange={e => setName(e.target.value)} placeholder="예: 검은색 무선 이어폰" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="font-semibold">카테고리 *
                  <select aria-required="true" className={inputStyle} value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="">카테고리 선택</option>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </label>
                <label className="font-semibold">색상 (선택)
                  <select className={inputStyle} value={color} onChange={e => setColor(e.target.value)}>
                    <option value="">색상 선택</option>
                    {COLORS.map(c => <option key={c.id} value={c.label}>{c.label}</option>)}
                  </select>
                </label>
              </div>
              <label className="block font-semibold">사진 첨부 (선택)
                <input className="mt-2 block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-3 file:text-brand-700" type="file" accept="image/*" onChange={handleImageChange} />
              </label>
              {image && <img src={image} alt="첨부 사진 미리보기" className="h-28 rounded-xl" />}
              <details>
                <summary className={summaryStyle}>브랜드, 모델, 설명 추가 (선택)</summary>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <label>브랜드<input className={inputStyle} value={brand} onChange={e => setBrand(e.target.value)} /></label>
                  <label>모델<input className={inputStyle} value={model} onChange={e => setModel(e.target.value)} /></label>
                  <label className="sm:col-span-2">물건 설명<textarea className={inputStyle} rows={2} value={description} onChange={e => setDescription(e.target.value)} placeholder="겉모습이나 보관 장소를 적어 주세요." /></label>
                </div>
              </details>
            </>
          )}

          {currentStep === 2 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="min-w-0 font-semibold">건물 *
                  <select aria-required="true" className={inputStyle} value={building} onChange={e => setBuilding(e.target.value)}>
                    <option value="">건물 선택</option>
                    {BUILDINGS.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
                  </select>
                </label>
                <label className="font-semibold">상세 위치 (선택)
                  <input className={inputStyle} value={area} onChange={e => setArea(e.target.value)} placeholder="예: 1층 입구" />
                </label>
              </div>
              <details>
                <summary className={summaryStyle}>지도에서 장소 검색 (선택){selectedPlace && ' · ' + selectedPlace.name}</summary>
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
                    장소를 선택하면 좌표도 함께 저장돼요. 캠퍼스 지도 핀은 위에서 선택한 건물에 표시돼요.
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
              </details>
              <Choices title="습득 날짜" options={['오늘', '어제', '직접 선택', '기억 안 남']} value={dateChoice}
                onChange={value => { setDateChoice(value); setValidationError(''); }} />
              {dateChoice === '직접 선택' && (
                <input aria-label="습득 날짜 직접 선택" type="date" max={today} className={inputStyle} value={customDate} onChange={e => setCustomDate(e.target.value)} />
              )}
              <Choices title="습득 시간 (선택)" options={['오전', '오후', '저녁', '직접 입력', '기억 안 남']} value={timeChoice}
                onChange={value => { setTimeChoice(value); setValidationError(''); }} />
              {timeChoice === '직접 입력' && (
                <input aria-label="습득 시간 직접 입력" type="time" className={inputStyle} value={customTime} onChange={e => setCustomTime(e.target.value)} />
              )}
            </>
          )}

          {currentStep === 3 && (
            <>
              <dl className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                {[
                  ['물건', name.trim()],
                  ['분류', [CATEGORIES.find(c => c.id === category)?.label, color].filter(Boolean).join(' · ')],
                  ['브랜드·모델', [brand, model].filter(Boolean).join(' ')],
                  ['설명', description],
                  ['습득 장소', [city, area.trim()].filter(Boolean).join(' · ')],
                  ['검색 장소', selectedPlace?.displayName],
                  ['습득 날짜', date || '습득일 미상'],
                  ['습득 시간', time || '시간 미상'],
                ].filter(([, value]) => value).map(([label, value]) => (
                  <div className="flex gap-3" key={label}>
                    <dt className="w-20 shrink-0 text-slate-500 dark:text-slate-400">{label}</dt>
                    <dd className="min-w-0 break-words font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              {image && <img src={image} alt="등록할 물건" className="h-28 rounded-xl" />}
              <details>
                <summary className={summaryStyle}>소유권 확인 정보 추가 (선택)</summary>
                <label>주인만 알 수 있는 특징
                  <input className={inputStyle} value={privateDetail} onChange={e => setPrivateDetail(e.target.value)} placeholder="예: 케이스 안쪽 스티커 모양" />
                </label>
              </details>
              <details>
                <summary className={summaryStyle}>연락처 설정 · {anonymous ? '익명' : reporterName || '미입력'}</summary>
                <label className="flex items-center gap-2 py-2">
                  <input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} />내 정보 숨기기
                </label>
                {!anonymous && (
                  <div className="grid gap-3">
                    <label>이름<input className={inputStyle} value={reporterName} onChange={e => setReporterName(e.target.value)} /></label>
                    <label>이메일<input className={inputStyle} type="email" value={reporterEmail} onChange={e => setReporterEmail(e.target.value)} /></label>
                    <label>전화번호<input className={inputStyle} type="tel" value={reporterPhone} onChange={e => setReporterPhone(e.target.value)} /></label>
                  </div>
                )}
              </details>
            </>
          )}
        </div>
        {validationError && <p role="alert" className="mt-4 font-semibold text-red-600 dark:text-red-300">{validationError}</p>}
        <div className="mt-6 flex justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-700">
          <Button variant="ghost" onClick={() => move(currentStep - 1)} disabled={currentStep === 1} icon={ArrowLeft}>이전</Button>
          {currentStep === 3
            ? <Button key="submit" onClick={handleSubmit} icon={CheckCircle2}>습득물 등록하기</Button>
            : <Button key="next" onClick={handleNext}>다음 <ArrowRight size={16} /></Button>}
        </div>
      </div>
    </div>
  );
};
