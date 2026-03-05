import { BuildingType } from "./types";

export const getBuildingType = (followers: number): BuildingType => {
  if (followers < 1000) return BuildingType.WOODEN_HUT;
  if (followers < 5000) return BuildingType.SMALL_HOUSE;
  if (followers < 10000) return BuildingType.MODERN_HOUSE;
  if (followers < 50000) return BuildingType.APARTMENT;
  if (followers < 100000) return BuildingType.VILLA;
  if (followers < 500000) return BuildingType.MINI_TOWER;
  if (followers < 1000000) return BuildingType.GLASS_TOWER;
  if (followers < 10000000) return BuildingType.SKYSCRAPER;
  if (followers < 100000000) return BuildingType.MEGA_SKYSCRAPER;
  if (followers < 500000000) return BuildingType.LANDMARK_TOWER;
  return BuildingType.WORLD_WONDER;
};

export const getBuildingHeight = (followers: number): number => {
  // Base height plus a logarithmic scale for smoothness
  const base = 1;
  if (followers === 0) return base;
  return base + Math.log10(followers + 1) * 2;
};

export const CITY_COLORS = [
  "#6090e0", // Git City Blue
  "#4ade80", // Success Green
  "#facc15", // Warning Yellow
  "#f87171", // Error Red
  "#c084fc", // Purple
  "#fb923c", // Orange
  "#f5f5f0", // Cream
];

export const getRandomColor = () => CITY_COLORS[Math.floor(Math.random() * CITY_COLORS.length)];

export const RANDOM_USERNAMES = [
  "pixel_architect", "neon_runner", "digital_nomad", "cyber_ghost", "retro_gamer",
  "bit_master", "glitch_art", "synth_wave", "data_miner", "cloud_surfer",
  "logic_gate", "binary_soul", "vector_vibe", "pixel_perfect", "code_ninja",
  "tech_wizard", "future_focus", "alpha_tester", "beta_user", "delta_force",
  "omega_point", "quantum_leap", "nano_tech", "micro_chip", "macro_cosm",
  "stellar_dev", "lunar_base", "solar_flare", "void_walker", "star_dust",
  "pixel_pioneer", "urban_explorer", "city_slicker", "metro_pulse", "grid_locked",
  "block_chain", "hash_tag", "link_layer", "node_point", "hub_central",
  "router_root", "switch_board", "packet_loss", "ping_pong", "latency_low",
  "buffer_zone", "cache_hit", "stack_trace", "heap_dump", "core_logic"
];

export const INITIAL_BUILDINGS = [
  { username: "cristiano", followers: 620000000, following: 550, posts: 3500 },
  { username: "leomessi", followers: 500000000, following: 300, posts: 1200 },
  { username: "selenagomez", followers: 430000000, following: 250, posts: 1900 },
  { username: "kyliejenner", followers: 400000000, following: 100, posts: 6800 },
  { username: "therock", followers: 395000000, following: 600, posts: 7500 },
  { username: "arianagrande", followers: 380000000, following: 900, posts: 5000 },
  { username: "kimkardashian", followers: 364000000, following: 200, posts: 6000 },
  { username: "beyonce", followers: 320000000, following: 0, posts: 2000 },
  { username: "khloekardashian", followers: 310000000, following: 150, posts: 4500 },
  { username: "nike", followers: 306000000, following: 100, posts: 1000 },
];
