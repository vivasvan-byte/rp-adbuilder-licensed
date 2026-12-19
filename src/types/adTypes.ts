export type AdCategory =
  | 'real_estate'
  | 'auto'
  | 'items'
  | 'business'
  | 'work'
  | 'dating'
  | 'services'
  | 'templates';

export type ValidationSeverity = 'error' | 'warning' | 'manual_verification';

export interface ValidationMessage {
  id: string;
  severity: ValidationSeverity;
  message: string;
  field?: string;
}

export interface EngineResult {
  text: string;
  charCount: number;
  validations: ValidationMessage[];
  hasErrors: boolean;
  copyDisabled: boolean;
}

export interface LocationEntry {
  name: string;
  case: 'upper' | 'lower';
  prepositions: string[];
  article?: string;
  allowedCategories: string[];
}

export interface ProtectedCatalog {
  vehicles: {
    cars: Array<{ name: string; stateValue: string | null }>;
    motorcycles: Array<{ name: string; stateValue: string | null }>;
    boats: Array<{ name: string; stateValue: string | null }>;
    planes: Array<{ name: string; stateValue: string | null }>;
    helicopters: Array<{ name: string; stateValue: string | null }>;
  };
  vehicleAliases: {
    aliases: Array<{ oldName: string; newName: string; category: string }>;
  };
  items: {
    items: Array<{
      raw: string;
      singular: string;
      plural: string;
      subCategory: string;
      countable: boolean;
      isMass: boolean;
      isPluralOnly: boolean;
      variantType: string;
      variants: string[] | null;
      typeRange: { min: number; max: number } | null;
      fixedColor: string | null;
      vipTypes?: string[];
    }>;
  };
  clothing: {
    items: Array<{
      name: string;
      pluralName: string;
      isPluralOnly: boolean;
      category: string;
      genderScope: 'men' | 'women';
    }>;
    brandComparison: Array<{ realBrand: string; fakeBrand: string }>;
  };
  classifications: {
    topTypes: Array<{ typeNumber: number; item: string }>;
    pantsTypes: Array<{ typeNumber: number; item: string }>;
    spatialSoundTracks: Array<{ typeNumber: number; name: string; fullText: string }>;
    monowheels: Array<{ typeNumber: number; color: string; fullText: string }>;
  };
  locations: {
    locations: LocationEntry[];
  };
  businesses: {
    genericTypes: Array<{ id: string; label: string; outputName: string }>;
    officialTypes: Array<{ name: string; aliases: string[] }>;
    plantationBeds: number[];
    plantationSeeds: string[];
  };
  jobs: {
    constructionSites: Array<{ number: number; locationPhrase: string }>;
    constructionRoles: Array<{ name: string; plural: string; isGeneric?: boolean; aliases: string[] }>;
    generalJobs: Array<{ name: string; plural: string; aliases?: string[] }>;
  };
  datingPermittedTypes: Array<{ id: string; label: string; template: string }>;
  activeTemplates?: ActiveTemplateRecord[];
}

// Category States & Initial Defaults
export type RealEstateAction = 'buying' | 'selling' | 'renting_out' | 'looking_to_rent';
export type PropertyType = 'house' | 'apartment' | 'mansion' | 'casino_penthouse' | 'family_only';
export type FamilyTier = 'none' | 'standard' | 'advanced' | 'elite';
export type GarageSpaces = '' | '2' | '5' | '9' | '25' | '30';
export type WarehouseSpaces = '' | '3' | '4' | '5';
export type ViewOption = '' | 'nice view' | 'beautiful view' | 'great view' | 'good view';
export type RentDurationType = 'none' | 'per_week' | 'per_day' | 'for_days';

export interface RealEstateState {
  action: RealEstateAction;
  propertyType: PropertyType;
  secondPropertyType: '' | 'house' | 'apartment' | 'mansion' | 'casino_penthouse';
  secondPropertyConnector: 'and' | 'or';
  propertyCount: 1 | 2;
  propertyNumber1: string;
  propertyNumber2: string;
  familyTier: FamilyTier;
  garden: boolean;
  garageSpaces: GarageSpaces;
  warehouseSpaces: WarehouseSpaces;
  customInterior: boolean;
  customInteriorNote: string;
  insurance: boolean;
  helipad: boolean;
  tennisCourt: boolean;
  longDriveway: boolean;
  swimmingPool: boolean;
  view: ViewOption;
  viewWithArticle: boolean;
  locationPreposition: 'in' | 'near';
  locationName: string;
  priceInput: string;
  rentDurationType: RentDurationType;
  rentDays: string;
}

export const INITIAL_REAL_ESTATE_STATE: RealEstateState = {
  action: 'selling',
  propertyType: 'house',
  secondPropertyType: '',
  secondPropertyConnector: 'and',
  propertyCount: 1,
  propertyNumber1: '',
  propertyNumber2: '',
  familyTier: 'none',
  garden: false,
  garageSpaces: '',
  warehouseSpaces: '',
  customInterior: false,
  customInteriorNote: '',
  insurance: false,
  helipad: false,
  tennisCourt: false,
  longDriveway: false,
  swimmingPool: false,
  view: '',
  viewWithArticle: false,
  locationPreposition: 'in',
  locationName: '',
  priceInput: '',
  rentDurationType: 'none',
  rentDays: '',
};

export type AutoCategory = 'car' | 'motorcycle' | 'boat' | 'plane' | 'helicopter';
export type AutoAction = 'buying' | 'selling' | 'trading' | 'selling_or_trading';
export type AutoConfig = 'none' | 'full' | 'partial';
export type GenericVehicleType =
  | 'car'
  | 'electric car'
  | 'motorcycle'
  | 'motorbike'
  | 'bike'
  | 'boat'
  | 'plane'
  | 'helicopter';

export interface AutoState {
  action: AutoAction;
  vehicleCategory: AutoCategory;
  vehicleQuery: string;
  selectedVehicle: string;
  genericFallback: GenericVehicleType;
  secondVehicleCategory: AutoCategory | 'any';
  secondVehicleQuery: string;
  secondVehicle: string;
  secondGenericFallback: GenericVehicleType | '';
  config: AutoConfig;
  visualUpgrades: boolean;
  insurance: boolean;
  tuningParts: boolean;
  turboKit: boolean;
  driftKit: boolean;
  priceInput: string;
}

export const INITIAL_AUTO_STATE: AutoState = {
  action: 'selling',
  vehicleCategory: 'car',
  vehicleQuery: '',
  selectedVehicle: '',
  genericFallback: 'car',
  secondVehicleCategory: 'any',
  secondVehicleQuery: '',
  secondVehicle: '',
  secondGenericFallback: '',
  config: 'none',
  visualUpgrades: false,
  insurance: false,
  tuningParts: false,
  turboKit: false,
  driftKit: false,
  priceInput: '',
};

export type OtherAdMode = 'standard' | 'beach_market' | 'private_stall' | 'sim_card' | 'license_plate';
export type OtherAction = 'buying' | 'selling';
export type ClothingAdjective =
  | ''
  | 'professional'
  | 'luxury'
  | 'stylish'
  | 'casual'
  | 'cheap'
  | 'affordable';
export type ClothingGender = '' | 'men' | 'women';

export type VipDurationType = '' | '7' | '15' | '30';

export interface ItemSlotState {
  source: 'item' | 'clothing' | 'classification';
  selectedName: string;
  classificationKind?: 'top' | 'pants' | 'spatial_sound_track' | 'monowheel';
  classificationTypeNumber?: number;
  quantity: string;
  usePlural: boolean;
  inBulk: boolean;
  vipType?: VipDurationType;
  variantValue: string;
  secondVersionValue: string;
  luminous: boolean;
  adjective: ClothingAdjective;
  color: string;
  typeNumber: string;
  gender: ClothingGender;
  priceInput: string;
  pricePerEach: boolean;
}

export interface ItemsTabState {
  mode: OtherAdMode;
  action: OtherAction;
  connector: 'and' | 'or';
  slots: ItemSlotState[];
  priceInput: string;
  pricePerEach: boolean;
  varietyOfItems: boolean;
  forGoodPrices: boolean;
  beachMarketShopNumber: string;
  stallNextToType: 'location' | 'house';
  stallHouseNumber: string;
  stallLocationPreposition: 'in' | 'near';
  stallLocationName: string;
  simNumber1: string;
  simNumber2: string;
  licensePlateText: string;
  licensePlateProvocative: boolean;
}

export const EMPTY_ITEM_SLOT: ItemSlotState = {
  source: 'item',
  selectedName: '',
  quantity: '',
  usePlural: false,
  inBulk: false,
  vipType: '',
  variantValue: '',
  secondVersionValue: '',
  luminous: false,
  adjective: '',
  color: '',
  typeNumber: '',
  gender: '',
  priceInput: '',
  pricePerEach: false,
};

export const INITIAL_ITEMS_STATE: ItemsTabState = {
  mode: 'standard',
  action: 'selling',
  connector: 'and',
  slots: [{ ...EMPTY_ITEM_SLOT }],
  priceInput: '',
  pricePerEach: false,
  varietyOfItems: false,
  forGoodPrices: false,
  beachMarketShopNumber: '',
  stallNextToType: 'house',
  stallHouseNumber: '',
  stallLocationPreposition: 'in',
  stallLocationName: '',
  simNumber1: '',
  simNumber2: '',
  licensePlateText: '',
  licensePlateProvocative: false,
};

export function formatSimCardInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 7) {
    const seven = digits.slice(0, 7);
    return `${seven.slice(0, 2)}-${seven.slice(2, 4)}-${seven.slice(4, 7)}`;
  }
  return raw;
}

export type BusinessAction = 'buying' | 'selling';
export type PlantationBeds = '' | '10' | '15' | '20';
export type PlantationSeed = '' | 'Cabbage' | 'Pineapple' | 'Pumpkin' | 'Mandarin';

export interface BusinessState {
  action: BusinessAction;
  businessType: string;
  businessNumber: string;
  plantationBeds: PlantationBeds;
  plantationSeed: PlantationSeed;
  locationPreposition: 'in' | 'near';
  locationName: string;
  priceInput: string;
}

export const INITIAL_BUSINESS_STATE: BusinessState = {
  action: 'selling',
  businessType: 'private_business',
  businessNumber: '',
  plantationBeds: '',
  plantationSeed: '',
  locationPreposition: 'in',
  locationName: '',
  priceInput: '',
};

export type WorkAction = 'hiring' | 'looking_for_job';
export type WorkCategoryMode = 'general' | 'construction' | 'solar_panel' | 'generic_job';
export type SalaryUnit = 'none' | 'per_hour' | 'per_day';

export interface WorkState {
  action: WorkAction;
  mode: WorkCategoryMode;
  jobName: string;
  constructionRole: string;
  constructionSiteNumber: '' | '1' | '2' | '3' | '4';
  workerCount: string;
  pluralWorkers: boolean;
  yearsOfExperience: string;
  useCollectorJobFormat: boolean;
  lookingPhraseStyle: 'job' | 'work';
  salaryInput: string;
  salaryUnit: SalaryUnit;
}

export const INITIAL_WORK_STATE: WorkState = {
  action: 'hiring',
  mode: 'general',
  jobName: 'driver',
  constructionRole: 'workers',
  constructionSiteNumber: '',
  workerCount: '',
  pluralWorkers: false,
  yearsOfExperience: '',
  useCollectorJobFormat: false,
  lookingPhraseStyle: 'work',
  salaryInput: '',
  salaryUnit: 'none',
};

export type DatingTypeId =
  | 'specific_person'
  | 'family'
  | 'family_members'
  | 'family_diplomacy'
  | 'friends'
  | 'friend'
  | 'wife'
  | 'husband'
  | 'girlfriend'
  | 'boyfriend'
  | 'date';

export interface DatingState {
  datingType: DatingTypeId;
  fullName: string;
}

export const INITIAL_DATING_STATE: DatingState = {
  datingType: 'date',
  fullName: '',
};

export type ServiceTemplateKind = 'service' | 'discount';

export interface ApprovedTemplateEntry {
  id: string;
  kind: ServiceTemplateKind;
  businessName: string;
  businessNumber?: string;
  templateText: string;
  discountPercent?: number;
}

export interface ActiveTemplateRecord {
  id: string;
  title: string;
  text: string;
  category: string;
  group: string;
  expiresOn?: string;
}

export interface ServicesState {
  kind: ServiceTemplateKind;
  selectedTemplateId: string;
  importedTemplates: ApprovedTemplateEntry[];
}

export const INITIAL_SERVICES_STATE: ServicesState = {
  kind: 'service',
  selectedTemplateId: '',
  importedTemplates: [],
};
