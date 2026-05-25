/**
 * Type definitions for the Open-Meteo Geocoding API.
 * Reference: https://open-meteo.com/en/docs/geocoding-api
 */

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation: number | null;
  feature_code: string;
  country_code: string;
  admin1_id?: number;
  admin2_id?: number;
  admin3_id?: number;
  admin4_id?: number;
  timezone: string;
  population?: number;
  postcodes?: string[];
  country_id: number;
  country: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
  admin4?: string;
}

export interface GeocodingSuccessResponse {
  results?: GeocodingResult[];
  generationtime_ms: number;
}

export interface GeocodingErrorResponse {
  error: boolean;
  reason: string;
}

export type GeocodingResponse = GeocodingSuccessResponse | GeocodingErrorResponse;

/**
 * Type guard – narrows to the error shape.
 */
export function isGeocodingError(
  response: GeocodingResponse,
): response is GeocodingErrorResponse {
  return 'error' in response && response.error === true;
}
