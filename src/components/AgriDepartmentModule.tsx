import { useMemo, useState } from "react";
import { Building2, Compass, MapPin, Phone, Search } from "lucide-react";
import { AGRI_DEPARTMENT_DIRECTORY } from "../data/indiaAgriResources";
import type { AgriDepartmentRecord } from "../types/agri";

interface AgriDepartmentModuleProps {
  locationLabel: string;
}

function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

const STATES = ["All States", ...Array.from(new Set(AGRI_DEPARTMENT_DIRECTORY.map((d) => d.state)))];

export function AgriDepartmentModule({ locationLabel }: AgriDepartmentModuleProps) {
  const [selectedState, setSelectedState] = useState("All States");
  const [searchQuery, setSearchQuery] = useState("");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage(
        "GPS geolocation is unavailable in this browser. Select your state or search your district below."
      );
      return;
    }

    setGeoLoading(true);
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGeoLoading(false);
        setGeoMessage(
          `Location detected (${position.coords.latitude.toFixed(2)}°N, ${position.coords.longitude.toFixed(2)}°E). Offices below are sorted by nearest distance.`
        );
      },
      () => {
        setGeoLoading(false);
        setGeoMessage(
          "Location permission was declined or unavailable. Pick your state or search by district below."
        );
      },
      { timeout: 8000 }
    );
  };

  const rankedDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = AGRI_DEPARTMENT_DIRECTORY.filter((dept) => {
      const stateMatch = selectedState === "All States" || dept.state === selectedState;
      const queryMatch =
        !q ||
        dept.officeName.toLowerCase().includes(q) ||
        dept.district.toLowerCase().includes(q) ||
        dept.state.toLowerCase().includes(q) ||
        dept.services.some((s) => s.toLowerCase().includes(q));
      return stateMatch && queryMatch;
    });

    const withDistance: Array<AgriDepartmentRecord & { distanceKm: number | null }> = filtered.map(
      (dept) => ({
        ...dept,
        distanceKm: userCoords
          ? haversineDistanceKm(userCoords.lat, userCoords.lng, dept.lat, dept.lng)
          : null,
      })
    );

    if (userCoords) {
      withDistance.sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999));
    }

    return withDistance;
  }, [searchQuery, selectedState, userCoords]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DCE5DC] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#15803D]">
            Nearest Agriculture Department & KVK Directory (Reference Dataset)
          </p>
          <h2 className="font-display text-xl font-bold text-[#14261C]">
            Find local soil testing labs, seed desks, and extension offices
          </h2>
          <p className="text-xs text-[#3D5245] leading-relaxed">
            Active field location: <strong className="text-[#14261C]">{locationLabel}</strong>. Use
            GPS to sort offices by distance or filter by Indian state and district. National Kisan
            Call Centre: <strong className="font-mono text-[#14261C]">1800-180-1551</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={detectLocation}
          disabled={geoLoading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          <span>{geoLoading ? "Detecting GPS..." : "Use My Current Location"}</span>
        </button>
      </div>

      {geoMessage && (
        <div className="bg-[#EAF4ED] border border-[#CBE5D3] rounded-xl px-4 py-3 text-xs text-[#14261C]">
          {geoMessage}
        </div>
      )}

      {/* State Filter + Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <label className="block sm:w-56">
          <span className="sr-only">Filter by State</span>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#DCE5DC] rounded-lg text-[#14261C]"
          >
            {STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </label>

        <label className="relative flex-1">
          <span className="sr-only">Search district, office, or service</span>
          <Search className="w-4 h-4 text-[#4F6356] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search district, city, or service (e.g., Pune, Soil Lab, Seed)..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#DCE5DC] rounded-lg text-[#14261C]"
          />
        </label>
      </div>

      {rankedDepartments.length === 0 ? (
        <div className="bg-white border border-[#E2E8E2] rounded-xl p-8 text-center space-y-3">
          <Building2 className="w-8 h-8 text-[#4F6356] mx-auto" />
          <p className="font-display font-semibold text-[#14261C]">
            No agriculture offices match your current search
          </p>
          <p className="text-xs text-[#4F6356]">
            Reset filters or call the national Kisan Call Centre at 1800-180-1551 for district
            extension office contacts.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedState("All States");
              setSearchQuery("");
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg cursor-pointer"
          >
            Show All Offices
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rankedDepartments.map((dept, index) => (
            <article
              key={dept.id}
              className={`bg-white border rounded-xl p-5 flex flex-col justify-between space-y-4 ${
                userCoords && index === 0 ? "border-[#15803D]" : "border-[#E2E8E2]"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-[#4F6356]">
                    {dept.officeType} · {dept.district}, {dept.state}
                  </p>
                  {dept.distanceKm !== null && (
                    <span className="font-mono text-xs font-semibold text-[#15803D] tabular-nums shrink-0">
                      ~{dept.distanceKm} km
                    </span>
                  )}
                </div>

                <h3 className="font-display text-base font-bold text-[#14261C]">
                  {dept.officeName}
                </h3>

                <p className="text-xs text-[#3D5245] flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#4F6356] shrink-0 mt-0.5" />
                  <span>{dept.address}</span>
                </p>

                <p className="text-xs text-[#14261C] font-medium flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  <span className="font-mono">{dept.helpline}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-[#EEF2EE] text-xs text-[#3D5245]">
                <span className="font-semibold text-[#14261C]">Services: </span>
                {dept.services.join(" · ")}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
