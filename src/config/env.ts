import dotenv from "dotenv";

dotenv.config();

export type EnvConfig = {
  port: number;
  googleMapsApiKey: string;
  ocmApiKey: string;
  geocodingProvider: "google" | "nominatim";
  routingProvider: "google";
  chargingProvider: "openchargemap";
  cacheTtlSeconds: number;
};

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optionalEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

export const config: EnvConfig = {
  port: parseInt(optionalEnv("PORT", "4000"), 10),
  googleMapsApiKey: requireEnv("GOOGLE_MAPS_API_KEY"),
  ocmApiKey: requireEnv("OCM_API_KEY"),
  geocodingProvider: optionalEnv("GEOCODING_PROVIDER", "google") as "google" | "nominatim",
  routingProvider: optionalEnv("ROUTING_PROVIDER", "google") as "google",
  chargingProvider: optionalEnv("CHARGING_PROVIDER", "openchargemap") as "openchargemap",
  cacheTtlSeconds: parseInt(optionalEnv("CACHE_TTL_SECONDS", "300"), 10),
};
