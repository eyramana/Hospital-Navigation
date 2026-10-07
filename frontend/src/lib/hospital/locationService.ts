/**
 * Real device geolocation service for HAV NAV hospital navigation.
 * Handles browser Geolocation API, permission states, accuracy,
 * staleness tracking, campus proximity checks, and cleanup.
 */

export interface DeviceLocation {
  lat: number;
  lng: number;
  accuracy: number; // in meters
  heading: number | null; // in degrees (0 = North, 90 = East, etc.)
  speed: number | null; // in m/s
  timestamp: number;
  distanceToHospitalMeters: number;
  isInsideCampus: boolean;
  campusCoords: { x: number; y: number } | null;
}

export type LocationStatus =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "unavailable"
  | "timeout";

// Hospital campus reference center coordinates (Sector 14, Bengaluru)
export const HOSPITAL_CENTER = {
  lat: 12.971598,
  lng: 77.594562,
  radiusMeters: 220, // Campus perimeter threshold
};

// Canvas mapping scale: 1 px ≈ 0.35 meters
const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 560;
const METERS_PER_PX = 0.35;

/**
 * Calculates Great-Circle distance (in meters) between two GPS points using Haversine formula.
 */
export function calculateGpsDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Projects GPS lat/lng into 2D indoor campus coordinates (x, y)
 * centered on the hospital building if within campus bounds.
 */
export function projectGpsToCampus(
  lat: number,
  lng: number
): { x: number; y: number } | null {
  const dist = calculateGpsDistanceMeters(
    lat,
    lng,
    HOSPITAL_CENTER.lat,
    HOSPITAL_CENTER.lng
  );

  // If outside campus radius, return null rather than projecting off-map
  if (dist > HOSPITAL_CENTER.radiusMeters) {
    return null;
  }

  // Meters displacement from campus center
  const metersEast =
    (lng - HOSPITAL_CENTER.lng) *
    111320 *
    Math.cos((HOSPITAL_CENTER.lat * Math.PI) / 180);
  const metersNorth = (lat - HOSPITAL_CENTER.lat) * 111320;

  // Convert to 2D canvas coordinates (Center is 480, 280)
  const x = Math.max(
    40,
    Math.min(CANVAS_WIDTH - 40, CANVAS_WIDTH / 2 + metersEast / METERS_PER_PX)
  );
  // Y axis in canvas points south, so north is negative Y
  const y = Math.max(
    40,
    Math.min(CANVAS_HEIGHT - 40, CANVAS_HEIGHT / 2 - metersNorth / METERS_PER_PX)
  );

  return { x, y };
}

type LocationCallback = (
  location: DeviceLocation | null,
  status: LocationStatus,
  error: string | null
) => void;

class GeolocationManager {
  private watchId: number | null = null;
  private listeners = new Set<LocationCallback>();
  private currentLocation: DeviceLocation | null = null;
  private currentStatus: LocationStatus = "idle";
  private currentError: string | null = null;
  private staleCheckTimer: any = null;

  constructor() {
    // Periodically evaluate staleness (> 15 seconds)
    if (typeof window !== "undefined") {
      this.staleCheckTimer = setInterval(() => {
        if (
          this.currentLocation &&
          Date.now() - this.currentLocation.timestamp > 15000
        ) {
          this.notify();
        }
      }, 5000);
    }
  }

  public subscribe(callback: LocationCallback): () => void {
    this.listeners.add(callback);
    callback(this.currentLocation, this.currentStatus, this.currentError);
    return () => {
      this.listeners.delete(callback);
      if (this.listeners.size === 0) {
        this.stopWatching();
      }
    };
  }

  public requestLocation(): void {
    if (typeof window === "undefined" || !navigator.geolocation) {
      this.currentStatus = "unavailable";
      this.currentError =
        "Geolocation is not supported by your current browser.";
      this.notify();
      return;
    }

    this.currentStatus = "requesting";
    this.currentError = null;
    this.notify();

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    };

    navigator.geolocation.getCurrentPosition(
      (pos) => this.handleSuccess(pos),
      (err) => this.handleError(err),
      options
    );

    // Also start watching for continuous tracking
    if (this.watchId === null) {
      this.watchId = navigator.geolocation.watchPosition(
        (pos) => this.handleSuccess(pos),
        (err) => this.handleError(err),
        options
      );
    }
  }

  public stopWatching(): void {
    if (this.watchId !== null && typeof window !== "undefined") {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.currentStatus = "idle";
  }

  private handleSuccess(pos: GeolocationPosition): void {
    const { latitude, longitude, accuracy, heading, speed } = pos.coords;
    const dist = calculateGpsDistanceMeters(
      latitude,
      longitude,
      HOSPITAL_CENTER.lat,
      HOSPITAL_CENTER.lng
    );
    const isInside = dist <= HOSPITAL_CENTER.radiusMeters;
    const campusCoords = projectGpsToCampus(latitude, longitude);

    this.currentLocation = {
      lat: latitude,
      lng: longitude,
      accuracy: Math.round(accuracy),
      heading: heading !== null && !isNaN(heading) ? heading : null,
      speed: speed !== null && !isNaN(speed) ? speed : null,
      timestamp: pos.timestamp || Date.now(),
      distanceToHospitalMeters: Math.round(dist),
      isInsideCampus: isInside,
      campusCoords,
    };

    this.currentStatus = "granted";
    this.currentError = null;
    this.notify();
  }

  private handleError(err: GeolocationPositionError): void {
    this.currentLocation = null;
    switch (err.code) {
      case err.PERMISSION_DENIED:
        this.currentStatus = "denied";
        this.currentError =
          "Location access was denied. Please enable location permissions in your browser.";
        break;
      case err.POSITION_UNAVAILABLE:
        this.currentStatus = "unavailable";
        this.currentError =
          "Location signal is currently unavailable. Check your device GPS or Wi-Fi.";
        break;
      case err.TIMEOUT:
        this.currentStatus = "timeout";
        this.currentError =
          "Location request timed out. Please tap retry to search for GPS again.";
        break;
      default:
        this.currentStatus = "unavailable";
        this.currentError = err.message || "Failed to acquire location signal.";
    }
    this.notify();
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.currentLocation, this.currentStatus, this.currentError);
    }
  }

  public isStale(): boolean {
    if (!this.currentLocation) return false;
    return Date.now() - this.currentLocation.timestamp > 15000;
  }
}

export const locationService = new GeolocationManager();
