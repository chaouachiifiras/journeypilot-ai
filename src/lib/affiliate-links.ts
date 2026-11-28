// Mirror of Lovable 0aaafd0 (Travelpayouts affiliate links, marker 812804 / trs 607651).
const TRAVELPAYOUTS_MARKER = "812804";
const TRAVELPAYOUTS_TRS = "607651";

const AVIASALES_P = 4114;
const AVIASALES_CAMPAIGN_ID = 100;

const TIQETS_P = 2074;
const TIQETS_CAMPAIGN_ID = 89;

const CAR_RENTAL_AFFILIATE_URL = "https://getrentacar.tpk.lu/fKpwe2uS";
const ESIM_AFFILIATE_URL = "https://yesim.tpk.lu/TnxzXDnH";

/** Curated city-name to main airport/city IATA code map (normalized lowercase, no diacritics). */
const CITY_IATA: Record<string, string> = {
  rome: "FCO", roma: "FCO", "روما": "FCO",
  istanbul: "IST", "اسطنبول": "IST", "إسطنبول": "IST",
  marrakech: "RAK", marrakesh: "RAK", "مراكش": "RAK",
  tokyo: "TYO", tokio: "TYO", "طوكيو": "TYO",
  paris: "PAR", "باريس": "PAR",
  london: "LON", londres: "LON", "لندن": "LON",
  "new york": "NYC", "new york city": "NYC",
  barcelona: "BCN", barcelone: "BCN", madrid: "MAD", amsterdam: "AMS",
  lisbon: "LIS", lisbonne: "LIS", lisboa: "LIS",
  prague: "PRG", praga: "PRG", vienna: "VIE", vienne: "VIE", wien: "VIE",
  berlin: "BER", munich: "MUC", munchen: "MUC", milan: "MIL", milano: "MIL",
  venice: "VCE", venise: "VCE", venezia: "VCE", florence: "FLR", firenze: "FLR",
  naples: "NAP", napoli: "NAP", athens: "ATH", athenes: "ATH",
  dubai: "DXB", "دبي": "DXB", bangkok: "BKK", singapore: "SIN", singapour: "SIN",
  seoul: "SEL", seul: "SEL", bali: "DPS", denpasar: "DPS",
  cairo: "CAI", "le caire": "CAI", "القاهرة": "CAI",
  casablanca: "CMN", "الدار البيضاء": "CMN", tunis: "TUN", "تونس": "TUN",
  algiers: "ALG", alger: "ALG", rabat: "RBA", agadir: "AGA", fez: "FEZ", fes: "FEZ",
  montreal: "YMQ", toronto: "YTO", "los angeles": "LAX", miami: "MIA", "san francisco": "SFO",
  osaka: "OSA", kyoto: "OSA", sydney: "SYD", melbourne: "MEL",
  dublin: "DUB", edinburgh: "EDI", edimbourg: "EDI", brussels: "BRU", bruxelles: "BRU",
  zurich: "ZRH", geneva: "GVA", geneve: "GVA", nice: "NCE", lyon: "LYS", marseille: "MRS",
  porto: "OPO", seville: "SVQ", sevilla: "SVQ", valencia: "VLC", valence: "VLC",
  malaga: "AGP", palma: "PMI", reykjavik: "REK", copenhagen: "CPH", copenhague: "CPH",
  stockholm: "STO", oslo: "OSL", helsinki: "HEL", warsaw: "WAW", varsovie: "WAW",
  krakow: "KRK", cracovie: "KRK", budapest: "BUD", bucharest: "BUH", bucarest: "BUH",
  dubrovnik: "DBV", split: "SPU", zagreb: "ZAG", antalya: "AYT", izmir: "IZM",
  doha: "DOH", "abu dhabi": "AUH", riyadh: "RUH", jeddah: "JED", amman: "AMM",
  beirut: "BEY", beyrouth: "BEY", "hong kong": "HKG", taipei: "TPE",
  beijing: "BJS", pekin: "BJS", shanghai: "SHA", "kuala lumpur": "KUL",
  hanoi: "HAN", "ho chi minh city": "SGN", manila: "MNL", delhi: "DEL", "new delhi": "DEL",
  mumbai: "BOM", cancun: "CUN", "mexico city": "MEX", "rio de janeiro": "RIO",
  "sao paulo": "SAO", "buenos aires": "BUE", lima: "LIM", bogota: "BOG",
  "cape town": "CPT", johannesburg: "JNB", nairobi: "NBO", zanzibar: "ZNZ",
};

function normalizeCity(value: string): string {
  return value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
}

function travelpayoutsDeepLink(p: number, campaignId: number, targetUrl: string): string {
  return `https://tp.media/r?marker=${TRAVELPAYOUTS_MARKER}&trs=${TRAVELPAYOUTS_TRS}&p=${p}&campaign_id=${campaignId}&u=${encodeURIComponent(targetUrl)}`;
}

export function cityIataCode(city?: string, _country?: string): string | null {
  if (!city) return null;
  const normalized = normalizeCity(city);
  if (!normalized) return null;
  return CITY_IATA[normalized] ?? null;
}

export function flightsUrl(city?: string, country?: string): string {
  const iata = cityIataCode(city, country);
  const target = iata
    ? `https://www.aviasales.com/search?destination_iata=${encodeURIComponent(iata)}`
    : "https://www.aviasales.com/";
  return travelpayoutsDeepLink(AVIASALES_P, AVIASALES_CAMPAIGN_ID, target);
}

export function activitiesUrl(city?: string): string {
  const trimmed = city?.trim();
  const target = trimmed
    ? `https://www.tiqets.com/en/search?q=${encodeURIComponent(trimmed)}`
    : "https://www.tiqets.com/en/";
  return travelpayoutsDeepLink(TIQETS_P, TIQETS_CAMPAIGN_ID, target);
}

export function carRentalUrl(): string {
  return CAR_RENTAL_AFFILIATE_URL;
}

export function esimUrl(): string {
  return ESIM_AFFILIATE_URL;
}
