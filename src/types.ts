export interface InstagramUser {
  username: string;
  followers: number;
  following: number;
  posts: number;
  full_name?: string;
  profile_pic_url?: string;
  id?: string;
}

export enum BuildingType {
  WOODEN_HUT = "Wooden Hut",
  SMALL_HOUSE = "Small House",
  MODERN_HOUSE = "Modern House",
  APARTMENT = "Apartment Building",
  VILLA = "Luxury Villa",
  MINI_TOWER = "Mini Tower",
  GLASS_TOWER = "Glass Tower",
  SKYSCRAPER = "Skyscraper",
  MEGA_SKYSCRAPER = "Mega Skyscraper",
  LANDMARK_TOWER = "Landmark Tower",
  WORLD_WONDER = "World Wonder Tower",
}

export interface CityBuilding extends InstagramUser {
  type: BuildingType;
  gridX: number;
  gridZ: number;
  height: number;
  color: string;
}
