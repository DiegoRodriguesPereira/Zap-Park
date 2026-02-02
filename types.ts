
export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  logoUrl: string;
  logoBackgroundColor: string;
  fontFamily: string;
  borderRadius: string;
  isDarkMode: boolean;
}

export type BillingModality = 'hourly' | 'daily' | 'monthly';
export type VehicleType = 'car' | 'motorcycle' | 'truck' | 'suv' | 'large';
export type SpotCharacteristic = 'covered' | 'uncovered' | 'vip' | 'reserved';

export interface PricingMode {
  id: string;
  tenantId: string;
  name: string;
  type: 'hourly' | 'daily' | 'monthly' | 'custom';
  description?: string;
  price: number;
  isActive: boolean;
  isCustom: boolean;
  metadata?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface Spot {
  id: number;
  type: VehicleType;
  characteristic: SpotCharacteristic;
}

export interface SpotConfig {
  type: VehicleType;
  characteristic: SpotCharacteristic;
  count: number;
}

export interface EmailSettings {
  host: string;
  port: number;
  user: string;
  password: string;
  from?: string;
  replyTo?: string;
  secure?: boolean;
}

export interface UserRole {
  id: string;
  name: string;
  permissions: string[];
}

export interface User {
  id: string;
  name: string;
  role: string;
  roleId?: string;
  tenantId: string;
  email?: string;
  avatarUrl?: string;
  notes?: string;
  allowedLots?: string[];
}

export interface PriceRule {
  vehicleType: VehicleType;
  characteristic: SpotCharacteristic;
  hourlyRate: number;
  dailyRate: number;
  monthlyRate: number;
}

export interface ExtraService {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  isPaid: boolean;
}

export interface SaaSModule {
  id: 'totem' | 'lpr' | 'api' | 'reports_advanced' | 'lava_jato';
  name: string;
  enabled: boolean;
  price: number;
}

export interface OperatingDay {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface Holiday {
  id: string;
  date: string;
  name: string;
  isFixed: boolean;
}

export interface SpecialRate {
  id: string;
  name: string;
  type: 'fixed' | 'multiplier';
  value: number;
  isActive: boolean;
  description: string;
}

export interface ParkingLot {
  id: string;
  name: string;
  address: string;
  phone: string;
  totalSpots: number;
  occupiedSpots: number;
  status: 'active' | 'inactive';
  priceRules: PriceRule[];
  schedule: OperatingDay[];
  mapRows: number;
  mapCols: number;
  spots: Spot[];
  spotConfigs: SpotConfig[]; // Nova configuração de inventário
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  roleId: string;
  active: boolean;
  allowedLots?: string[];
}

export interface TicketConfig {
  observations: string;
  showPhone: boolean;
  showAddress: boolean;
  showEmail?: boolean;
  footerText: string;
  showMap?: boolean;
  showCnpj?: boolean;
}

export interface Tenant {
  id: string;
  name: string;
  corporateName: string;
  cnpj: string;
  companyPhone: string;
  companyAddress: string;
  companyNumber?: string;
  companyEmail: string;
  companyZipCode?: string;
  companyCityState?: string;
  theme: ThemeConfig;
  lots: ParkingLot[];
  categories: Category[];
  ticketConfig: TicketConfig;
  emailSettings: EmailSettings;
  users: SystemUser[];
  extraServices: ExtraService[];
  enabledModules: SaaSModule[];
  holidays: Holiday[];
  specialRates: SpecialRate[];
  pricingModes?: PricingMode[];
}

export interface VehicleRecord {
  id: string;
  tenantId: string;
  lotId: string;
  vehiclePlate: string;
  vehicleType: VehicleType;
  ownerCpf?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  spotNumber: number;
  pricingModality?: string;
  selectedServices?: string[];
  entryTime: string;
  exitTime?: string;
  amountPaid?: number;
   createdByUserId?: string;
   createdByUserName?: string;
  status: 'active' | 'completed' | 'canceled';
  createdAt?: string;
  updatedAt?: string;
}
