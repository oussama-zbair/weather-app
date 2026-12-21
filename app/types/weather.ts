export interface WeatherCondition {
  main: string;
  description: string;
  icon: string;
}

export interface WeatherData {
  current: {
    dt: number;
    timezone: number;
    temp: number;
    humidity: number;
    wind_speed: number;
    feels_like: number;
    pressure: number;
    sunrise: number;
    sunset: number;
    weather: WeatherCondition[];
  };
  daily: Array<{
    dt: number;
    temp: {
      day: number;
      min: number;
      max: number;
    };
    humidity: number;
    wind_speed: number;
    weather: WeatherCondition[];
  }>;
  hourly?: Array<{
    dt: number;
    temp: number;
    weather: WeatherCondition[];
  }>;
  alerts?: Array<{
    event: string;
    description: string;
    start: number;
    end: number;
  }>;
  air_quality?: {
    aqi: number;
    components: {
      co: number;
      no2: number;
      o3: number;
      pm2_5: number;
      pm10: number;
    };
  };
}

export interface Location {
  lat: number;
  lon: number;
  name: string;
  country?: string;
  countryCode?: string;
}

export interface RecentSearch {
  name: string;
  lat: number;
  lon: number;
  timestamp: number;
  country?: string;
  countryCode?: string;
}

export interface FavoriteLocation {
  name: string;
  lat: number;
  lon: number;
  country?: string;
  countryCode?: string;
}

export interface Suggestion {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

export type TempUnit = 'C' | 'F';
