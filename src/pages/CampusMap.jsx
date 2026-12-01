import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Map as MapIcon, MapPin, Navigation } from 'lucide-react';
import { useLostFound } from '../context/LostFoundContext';
import { BUILDINGS, CAMPUS_NAME } from '../constants/locations';

const MAP_BUILDINGS = BUILDINGS.filter(
  (building) => Number.isFinite(building.mapX) && Number.isFinite(building.mapY)
);
const MAP_BUILDING_IDS = new Set(MAP_BUILDINGS.map((building) => building.id));
const CAMPUS_BUILDING_IDS = new Set(BUILDINGS.map((building) => building.id));

const TYPE_FILTERS = [
  { id: 'all', label: 'All reports' },
  { id: 'lost', label: 'Lost' },
  { id: 'found', label: 'Found' }
];

const getBuildingName = (building) => building?.label || 'Campus building';

const getMapPinColor = (buildingReports) => {
  const hasLost = buildingReports.some((report) => report.type === 'lost');
  const hasFound = buildingReports.some((report) => report.type === 'found');

  // 배지와 같은 규칙: 분실 = 네이비로 채움, 습득 = 흰 핀 + 네이비 테두리, 둘 다 = 연한 네이비
  if (hasLost && hasFound) return { fill: '#6886b8', stroke: '#ffffff', inner: '#ffffff', text: '#1f3b6e' };
  return hasLost
    ? { fill: '#1f3b6e', stroke: '#ffffff', inner: '#ffffff', text: '#1f3b6e' }
    : { fill: '#ffffff', stroke: '#1f3b6e', inner: '#1f3b6e', text: '#ffffff' };
};

export const CampusMap = () => {
  const { reports = [] } = useLostFound();
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedBuildingId, setSelectedBuildingId] = useState('');

  const campusReports = useMemo(
    () => reports.filter((report) => CAMPUS_BUILDING_IDS.has(report.location?.building)),
    [reports]
  );

  const filteredReports = useMemo(
    () => campusReports.filter((report) => typeFilter === 'all' || report.type === typeFilter),
    [campusReports, typeFilter]
  );

  const reportsByBuilding = useMemo(() => {
    return filteredReports.reduce((groups, report) => {
      const buildingId = report.location?.building;
      if (!MAP_BUILDING_IDS.has(buildingId)) return groups;
      groups[buildingId] = [...(groups[buildingId] || []), report];
      return groups;
    }, {});
  }, [filteredReports]);

  const mapReportCount = Object.values(reportsByBuilding).reduce(
    (count, buildingReports) => count + buildingReports.length,
    0
  );
  const unplacedReportCount = filteredReports.filter(
    (report) => !MAP_BUILDING_IDS.has(report.location?.building)
  ).length;
  const selectedBuilding = BUILDINGS.find((building) => building.id === selectedBuildingId);
  const selectedBuildingReports = selectedBuildingId
    ? reportsByBuilding[selectedBuildingId] || []
    : [];

  const handleSelectBuilding = (buildingId) => {
    setSelectedBuildingId((currentId) => (currentId === buildingId ? '' : buildingId));
  };

  const handleBuildingKeyDown = (event, buildingId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSelectBuilding(buildingId);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
            <MapIcon className="w-6 h-6" />
            <span className="text-xs font-bold uppercase tracking-[0.18em]">Campus map</span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {CAMPUS_NAME}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select a building pin to see lost and found reports from that location.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-300">
            <MapPin className="h-5 w-5" />
          </span>
          <div>
            <p className="text-2xl font-extrabold leading-none text-slate-900 dark:text-white">
              {mapReportCount}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              reports on this map
            </p>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            <Navigation className="h-5 w-5 text-brand-500" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Campus reports
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {campusReports.length} campus report{campusReports.length === 1 ? '' : 's'} found
              </p>
            </div>
          </div>

          <div className="flex w-fit items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900" aria-label="Filter reports by type">
            {TYPE_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                aria-pressed={typeFilter === filter.id}
                onClick={() => setTypeFilter(filter.id)}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                  typeFilter === filter.id
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2 rounded-lg border border-white/70 bg-white/90 p-2 shadow-sm backdrop-blur dark:border-slate-700/70 dark:bg-slate-950/80">
            <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-700" /> Lost
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-white border-2 border-brand-700" /> Found
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-400" /> Both
            </span>
          </div>

          <div className="w-full overflow-x-auto bg-slate-950">
            <svg
              className="block h-auto min-h-[440px] w-full min-w-[760px]"
              viewBox="0 0 1920 1113"
              role="group"
              aria-label="Handong Global University campus map with report pins"
            >
              <title>Handong Global University campus map</title>
              <defs>
                <filter id="campus-pin-shadow" x="-80%" y="-40%" width="260%" height="220%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.28" />
                </filter>
              </defs>
              <image
                href="/handong-campus-map.png"
                x="0"
                y="0"
                width="1920"
                height="1113"
                preserveAspectRatio="none"
              />

              {MAP_BUILDINGS.map((building) => {
                const buildingReports = reportsByBuilding[building.id] || [];
                if (!buildingReports.length) return null;

                const selected = selectedBuildingId === building.id;
                const color = getMapPinColor(buildingReports);
                const countLabel = buildingReports.length > 9 ? '9+' : String(buildingReports.length);

                return (
                  <g
                    key={building.id}
                    role="button"
                    tabIndex={0}
                    aria-label={buildingReports.length + ' reports at ' + getBuildingName(building)}
                    aria-pressed={selected}
                    className="cursor-pointer outline-none"
                    transform={'translate(' + building.mapX + ' ' + (building.mapY - 34) + ')'}
                    filter="url(#campus-pin-shadow)"
                    onClick={() => handleSelectBuilding(building.id)}
                    onKeyDown={(event) => handleBuildingKeyDown(event, building.id)}
                  >
                    {selected && <circle cx="0" cy="0" r="25" fill="#ffffff" opacity="0.9" />}
                    <path
                      d="M0 34C-3 29-17 13-17 0a17 17 0 1 1 34 0C17 13 3 29 0 34Z"
                      fill={color.fill}
                      stroke={color.stroke}
                      strokeWidth="3"
                    />
                    <circle cx="0" cy="0" r="10" fill={color.inner} />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      fill={color.text}
                      fontSize={countLabel.length > 1 ? '9' : '11'}
                      fontWeight="900"
                    >
                      {countLabel}
                    </text>
                    <title>{buildingReports.length} reports at {getBuildingName(building)}</title>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex flex-col gap-2 border-t border-slate-200 bg-white px-4 py-3 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>Campus map image · pins match the labeled campus areas</span>
            {unplacedReportCount > 0 && (
              <span>{unplacedReportCount} report{unplacedReportCount === 1 ? '' : 's'} marked “Other” cannot be placed on a building pin.</span>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/30 sm:p-6">
          {selectedBuilding ? (
            <div>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                    Selected building
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {getBuildingName(selectedBuilding)}
                  </h3>
                </div>
                <span className="w-fit rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {selectedBuildingReports.length} report{selectedBuildingReports.length === 1 ? '' : 's'}
                </span>
              </div>

              {selectedBuildingReports.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {selectedBuildingReports.map((report) => (
                    <article
                      key={report.id}
                      className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="min-w-0">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          report.type === 'lost'
                            ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                            : 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                        }`}>
                          {report.type === 'lost' ? 'Lost' : 'Found'}
                        </span>
                        <h4 className="mt-2 truncate text-sm font-bold text-slate-900 dark:text-white">
                          {report.item?.name || 'Untitled item'}
                        </h4>
                        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                          {report.location?.area || 'Specific spot not provided'}
                        </p>
                      </div>
                      <Link
                        to={`/item/${report.id}`}
                        aria-label={`View ${report.item?.name || 'item report'}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-colors hover:bg-brand-100 dark:bg-brand-950/50 dark:text-brand-300 dark:hover:bg-brand-900"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                  No {typeFilter === 'all' ? 'lost or found' : typeFilter} reports at this building yet.
                </p>
              )}
            </div>
          ) : mapReportCount ? (
            <div className="flex items-center gap-3 rounded-lg border border-brand-100 bg-brand-50/70 p-4 dark:border-brand-900/50 dark:bg-brand-950/20">
              <MapPin className="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" />
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Choose a building or a numbered pin to review its reports.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-8 text-center dark:border-slate-700 dark:bg-slate-900">
              <MapPin className="mx-auto h-7 w-7 text-slate-400" />
              <h3 className="mt-3 text-sm font-extrabold text-slate-800 dark:text-slate-100">
                No campus reports on the map yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Create a lost or found report and choose a campus building. Its pin will appear here.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
