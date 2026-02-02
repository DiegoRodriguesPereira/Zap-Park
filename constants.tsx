
import { Tenant, User, Category, UserRole, SaaSModule, OperatingDay, Spot, PriceRule, SpotConfig, EmailSettings } from './types';

export const USER_ROLES: UserRole[] = [
  { id: 'attendant', name: 'Atendente de Pátio', permissions: ['entry', 'view_lots'] },
  { id: 'financial', name: 'Analista Financeiro', permissions: ['view_dashboard', 'reports', 'finance'] },
  { id: 'supervisor', name: 'Supervisor de Unidade', permissions: ['entry', 'view_lots', 'view_dashboard', 'finance', 'authorize_adjustment'] },
  { id: 'manager', name: 'Gerente (Gestor)', permissions: ['all'] },
  { id: 'dev', name: 'Desenvolvedor', permissions: ['all', 'debug', 'system_config'] },
  { id: 'support_l1', name: 'Suporte N1', permissions: ['view_lots', 'impersonate_basic'] },
  { id: 'support_l2', name: 'Suporte N2', permissions: ['view_lots', 'finance', 'impersonate_full'] },
  { id: 'support_l3', name: 'Suporte N3', permissions: ['all', 'debug', 'system_config', 'impersonate_god'] },
];

const DEFAULT_MODULES: SaaSModule[] = [
  { id: 'totem', name: 'Módulo Totem Autoatendimento', enabled: false, price: 150.00 },
  { id: 'lpr', name: 'Reconhecimento de Placa (LPR)', enabled: false, price: 290.00 },
  { id: 'api', name: 'Integração via API', enabled: true, price: 90.00 },
  { id: 'reports_advanced', name: 'Relatórios Avançados', enabled: true, price: 50.00 },
  { id: 'lava_jato', name: 'Gestão de Lava Jato / Serviços', enabled: true, price: 120.00 },
];

const DEFAULT_SCHEDULE: OperatingDay[] = [
  { day: 'Segunda-feira', isOpen: true, openTime: '08:00', closeTime: '22:00' },
  { day: 'Terça-feira', isOpen: true, openTime: '08:00', closeTime: '22:00' },
  { day: 'Quarta-feira', isOpen: true, openTime: '08:00', closeTime: '22:00' },
  { day: 'Quinta-feira', isOpen: true, openTime: '08:00', closeTime: '22:00' },
  { day: 'Sexta-feira', isOpen: true, openTime: '08:00', closeTime: '23:00' },
  { day: 'Sábado', isOpen: true, openTime: '09:00', closeTime: '23:00' },
  { day: 'Domingo', isOpen: true, openTime: '09:00', closeTime: '18:00' },
];

export const generateSpotsFromConfigs = (configs: SpotConfig[]): Spot[] => {
  let spots: Spot[] = [];
  let currentId = 1;
  configs.forEach(config => {
    for (let i = 0; i < config.count; i++) {
      spots.push({ id: currentId++, type: config.type, characteristic: config.characteristic });
    }
  });
  return spots;
};

const INITIAL_SPOT_CONFIGS: SpotConfig[] = [
  { type: 'car', characteristic: 'covered', count: 20 },
  { type: 'car', characteristic: 'uncovered', count: 40 },
  { type: 'motorcycle', characteristic: 'covered', count: 10 },
  { type: 'motorcycle', characteristic: 'uncovered', count: 20 },
  { type: 'suv', characteristic: 'covered', count: 10 },
  { type: 'car', characteristic: 'vip', count: 5 },
  { type: 'car', characteristic: 'reserved', count: 5 },
];

const INITIAL_PRICE_RULES: PriceRule[] = [
  { vehicleType: 'car', characteristic: 'uncovered', hourlyRate: 15, dailyRate: 60, monthlyRate: 350 },
  { vehicleType: 'car', characteristic: 'covered', hourlyRate: 20, dailyRate: 80, monthlyRate: 450 },
  { vehicleType: 'motorcycle', characteristic: 'uncovered', hourlyRate: 8, dailyRate: 30, monthlyRate: 180 },
  { vehicleType: 'motorcycle', characteristic: 'covered', hourlyRate: 12, dailyRate: 45, monthlyRate: 250 },
];

export const DEFAULT_EMAIL_SETTINGS: EmailSettings = {
  host: '',
  port: 587,
  user: '',
  password: '',
  from: '',
  replyTo: '',
  secure: false,
};

export const INITIAL_TENANTS: Tenant[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Estacionamento Central VIP',
    corporateName: '',
    cnpj: '',
    companyPhone: '',
    companyAddress: '',
    companyNumber: '',
    companyEmail: '',
    companyZipCode: '',
    companyCityState: '',
    categories: [
        { id: 'cat-1', name: 'Avulso', color: '#64748b', isPaid: true },
        { id: 'cat-2', name: 'Mensalista', color: '#3b82f6', isPaid: true },
        { id: 'cat-3', name: 'Convênio / VIP', color: '#10b981', isPaid: false },
        { id: 'cat-4', name: 'Visitante Cortesia', color: '#8b5cf6', isPaid: false },
    ],
    enabledModules: DEFAULT_MODULES,
    extraServices: [
      { id: 'srv-1', name: 'Lavagem Simples', price: 45.00, description: 'Ducha e aspiração externa' },
      { id: 'srv-2', name: 'Lavagem Completa', price: 85.00, description: 'Limpeza interna, externa e cera' },
    ],
    holidays: [
      { id: 'h-1', date: '2024-01-01', name: 'Ano Novo', isFixed: true },
      { id: 'h-2', date: '2024-12-25', name: 'Natal', isFixed: true },
    ],
    specialRates: [
      { id: 'sr-1', name: 'Taxa Evento / Show', type: 'multiplier', value: 1.5, isActive: true, description: 'Acréscimo de 50% em dias de eventos locais.' },
    ],
    ticketConfig: {
      observations: 'Obrigado pela preferência! Guarde este ticket para a saída.',
      showPhone: true,
      showAddress: true,
      showEmail: true,
      showCnpj: true,
      showMap: true,
      footerText: 'Tabelas de preços e regulamento disponíveis no guichê.'
    },
    users: [
      { id: 'user-1', name: 'João Atendente', email: 'joao@park.com', roleId: 'attendant', active: true },
      { id: 'user-2', name: 'Carlos Gerente', email: 'carlos@park.com', roleId: 'manager', active: true },
      { id: 'user-3', name: 'Marcos Supervisor', email: 'marcos@park.com', roleId: 'supervisor', active: true },
    ],
    theme: {
      primaryColor: '#3b82f6',
      secondaryColor: '#1e293b',
      logoUrl: 'https://picsum.photos/seed/park1/200/200',
      logoBackgroundColor: '#ffffff',
      fontFamily: 'Inter',
      borderRadius: '0.5rem',
      isDarkMode: false
    },
    emailSettings: { ...DEFAULT_EMAIL_SETTINGS },
    lots: [
      { 
        id: 'l-1', 
        name: 'Pátio Principal (Centro)', 
        address: 'Rua das Flores, 123 - Centro', 
        phone: '(11) 98888-7777',
        totalSpots: 100, 
        occupiedSpots: 45, 
        status: 'active',
        schedule: DEFAULT_SCHEDULE,
        mapRows: 10,
        mapCols: 10,
        spotConfigs: INITIAL_SPOT_CONFIGS,
        spots: generateSpotsFromConfigs(INITIAL_SPOT_CONFIGS),
        priceRules: INITIAL_PRICE_RULES
      }
    ]
  }
];

export const CURRENT_USER: User = {
  id: 'u-admin',
  name: 'Rodrigo Suporte',
  role: 'support_l3',
  tenantId: '550e8400-e29b-41d4-a716-446655440000'
};
