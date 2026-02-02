import React, { useState, useEffect, useRef, useMemo } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import SupportPortal from './components/SupportPortal';
import Settings from './components/Settings';
import VehicleEntry from './components/VehicleEntry';
import YardView from './components/YardView';
import Finance from './components/Finance';
import Login from './components/Login';
import SalesPage from './components/SalesPage';
import ClientDashboard from './components/ClientDashboard';
import Status from './components/Status';
import Profile from './components/Profile';
import GuidedOnboarding from './components/GuidedOnboarding';
import GuidedSpotlight from './components/GuidedSpotlight';
import SuperAdmin from './components/SuperAdmin';
import { INITIAL_TENANTS, CURRENT_USER as MOCK_USER, USER_ROLES, DEFAULT_EMAIL_SETTINGS } from './constants';
import { Tenant, VehicleRecord, User, SystemUser, ParkingLot } from './types';

type View = 'dashboard' | 'support' | 'settings' | 'lots' | 'finance' | 'entry' | 'profile' | 'sales' | 'client' | 'login' | 'superadmin';
const ALLOWED_VIEWS: View[] = ['dashboard', 'support', 'settings', 'lots', 'finance', 'entry', 'profile', 'sales', 'client', 'login', 'superadmin'];
type ApiTenant = Tenant & { ticketConfig?: any; enabledModules?: any; companyNumber?: string };
type SettingsTab = 'company' | 'lots' | 'access' | 'ticket' | 'branding' | 'modules' | 'email' | 'logs' | 'backup' | 'status' | null;

const STORAGE_KEYS = {
  tenant: 'pm_cached_tenant',
  activeTenantId: 'pm_active_tenant_id',
};
const TUTORIAL_KEY = 'pm_guided_tutorial_done_v1';
const TOUR_KEY = 'pm_guided_tour_done_v1';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>(INITIAL_TENANTS);
  const [activeTenantId, setActiveTenantId] = useState<string>(INITIAL_TENANTS[0].id);
  const [currentView, setCurrentView] = useState<View>('login');
  const [isSupportMode, setIsSupportMode] = useState(false);
  const [activeRecords, setActiveRecords] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [serverOnline, setServerOnline] = useState(false);
  const [showUnitSelector, setShowUnitSelector] = useState(false);
  const [systemReady, setSystemReady] = useState(false);
  const [inactivityMinutes, setInactivityMinutes] = useState<number>(10);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(inactivityMinutes * 60);
  const [tenantUsers, setTenantUsers] = useState<SystemUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [roleOverrides, setRoleOverrides] = useState<Record<string, string[]>>(() => {
    try {
      const cached = localStorage.getItem('pm_role_overrides');
      return cached ? JSON.parse(cached) : {};
    } catch (_) {
      return {};
    }
  });
  const [pendingCheckoutId, setPendingCheckoutId] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [inactivityToast, setInactivityToast] = useState<string | null>(null);
  const [showInactivityModal, setShowInactivityModal] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>(null);
  const timeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const sessionIntervalRef = useRef<number | null>(null);
  const warn60Ref = useRef(false);
  const warn30Ref = useRef(false);
  const [sessionSecondsElapsed, setSessionSecondsElapsed] = useState<number>(0);
  const [isSavingTenant, setIsSavingTenant] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showTenantForm, setShowTenantForm] = useState(false);
  const [tenantFormMode, setTenantFormMode] = useState<'create' | 'duplicate'>('create');
  const [tenantFormBaseId, setTenantFormBaseId] = useState<string | null>(null);
  const [tenantFormData, setTenantFormData] = useState({
    name: '',
    corporateName: '',
    cnpj: '',
    companyPhone: '',
    companyEmail: '',
    companyAddress: '',
    companyCityState: '',
    companyZipCode: '',
    companyNumber: '',
  });
  const [showQuickLots, setShowQuickLots] = useState(false);
  const [quickLotsTenantId, setQuickLotsTenantId] = useState<string | null>(null);
  const [quickLotsDrafts, setQuickLotsDrafts] = useState<ParkingLot[]>([]);
  const [quickLotsSaving, setQuickLotsSaving] = useState(false);
  const [quickLotsError, setQuickLotsError] = useState<string | null>(null);
  const [showGuided, setShowGuided] = useState(false);
  const [guidedStep, setGuidedStep] = useState(0);
  // Dropdown was replaced by direct profile/logout buttons

  const clearSessionTimer = () => {
    if (sessionIntervalRef.current) {
      clearInterval(sessionIntervalRef.current);
      sessionIntervalRef.current = null;
    }
    setSessionSecondsElapsed(0);
  };

  const startSessionTimer = (startAtMs?: number) => {
    clearSessionTimer();
    const initial = startAtMs ? Math.max(Math.floor((Date.now() - startAtMs) / 1000), 0) : 0;
    setSessionSecondsElapsed(initial);
    sessionIntervalRef.current = window.setInterval(() => {
      setSessionSecondsElapsed(prev => prev + 1);
    }, 1000);
  };

  const clearInactivityTimers = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startInactivityTimers = () => {
    clearInactivityTimers();
    setRemainingSeconds(inactivityMinutes * 60);

    timeoutRef.current = window.setTimeout(() => {
      handleLogout();
    }, inactivityMinutes * 60 * 1000);

    intervalRef.current = window.setInterval(() => {
      setRemainingSeconds(prev => Math.max(prev - 1, 0));
    }, 1000);
  };

  const resetInactivityCountdown = () => {
    warn60Ref.current = false;
    warn30Ref.current = false;
    setInactivityToast(null);
    setShowInactivityModal(false);
    startInactivityTimers();
  };

  const persistView = (view: View) => {
    setCurrentView(view);
    localStorage.setItem('currentView', view);
  };

  const sanitizeView = (view: any): View => {
    return ALLOWED_VIEWS.includes(view) ? view as View : 'entry';
  };

  const activeTenant = tenants.find(t => t.id === activeTenantId) || tenants[0];
  const API_BASE = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:3000/api';

  const mergeTicketConfig = (incoming?: any, fallback?: any) => ({
    ...INITIAL_TENANTS[0].ticketConfig,
    ...(fallback || {}),
    ...(incoming || {}),
  });

  const mergeEmailSettings = (incoming?: any, fallback?: any) => ({
    ...DEFAULT_EMAIL_SETTINGS,
    ...(fallback || {}),
    ...(incoming || {}),
  });

  const normalizeEnabledModules = (incoming: any) => {
    if (Array.isArray(incoming) && incoming.length > 0) return incoming as any;
    return INITIAL_TENANTS[0].enabledModules;
  };

  const normalizeCompanyNumber = (source: any) => source?.companyNumber || source?.company_number || '';

  const normalizeTenantFromApi = (apiTenant: any): Tenant => {
    const base = INITIAL_TENANTS[0];
    return {
      ...base,
      ...apiTenant,
      id: apiTenant?.id ?? base.id,
      name: apiTenant?.name ?? base.name,
      corporateName: apiTenant?.corporate_name ?? apiTenant?.corporateName ?? base.corporateName,
      cnpj: apiTenant?.cnpj ?? base.cnpj,
      companyPhone: apiTenant?.company_phone ?? apiTenant?.companyPhone ?? base.companyPhone,
      companyAddress: apiTenant?.company_address ?? apiTenant?.companyAddress ?? base.companyAddress,
      companyNumber: normalizeCompanyNumber(apiTenant) || base.companyNumber,
      companyEmail: apiTenant?.company_email ?? apiTenant?.companyEmail ?? base.companyEmail,
      companyZipCode: apiTenant?.company_zip_code ?? apiTenant?.companyZipCode ?? base.companyZipCode,
      companyCityState: apiTenant?.company_city_state ?? apiTenant?.companyCityState ?? base.companyCityState,
      theme: apiTenant?.theme ?? apiTenant?.theme_config ?? base.theme,
      ticketConfig: mergeTicketConfig(apiTenant?.ticket_config ?? apiTenant?.ticketConfig, base.ticketConfig),
      emailSettings: mergeEmailSettings(apiTenant?.email_settings ?? apiTenant?.emailSettings, base.emailSettings),
      enabledModules: normalizeEnabledModules(apiTenant?.enabled_modules ?? apiTenant?.enabledModules ?? base.enabledModules),
      lots: apiTenant?.lots ?? base.lots,
      categories: apiTenant?.categories ?? base.categories,
      extraServices: apiTenant?.extra_services ?? apiTenant?.extraServices ?? base.extraServices,
      holidays: apiTenant?.holidays ?? base.holidays,
      specialRates: apiTenant?.special_rates ?? apiTenant?.specialRates ?? base.specialRates,
      pricingModes: apiTenant?.pricingModes ?? base.pricingModes,
      users: apiTenant?.users ?? base.users,
    };
  };

  const syncUsersIntoTenant = (tenantId: string, users: SystemUser[]) => {
    setAndCacheTenants(prev => prev.map(t => t.id === tenantId ? { ...t, users } : t));
  };

  const updateRoleOverrides = (next: Record<string, string[]>) => {
    setRoleOverrides(next);
    try {
      localStorage.setItem('pm_role_overrides', JSON.stringify(next));
    } catch (_) {
      // ignore
    }
  };

  const cacheTenant = (tenantData: Tenant) => {
    try {
      localStorage.setItem(STORAGE_KEYS.tenant, JSON.stringify(tenantData));
    } catch (_) {
      // ignore cache errors
    }
  };

  const setAndCacheTenants = (updater: Tenant[] | ((prev: Tenant[]) => Tenant[])) => {
    setTenants(prev => {
      const next = typeof updater === 'function' ? (updater as (p: Tenant[]) => Tenant[])(prev) : updater;
      if (next[0]) cacheTenant(next[0]);
      return next;
    });
  };

  const markTutorialDone = () => {
    setShowGuided(false);
    try {
      localStorage.setItem(TUTORIAL_KEY, '1');
    } catch (_) {
      // ignore
    }
  };

  const openGuidedTutorial = () => {
    setGuidedStep(0);
    setShowGuided(true);
  };

  useEffect(() => {
    // Aplicação rigorosa do Modo Noturno
    if (activeTenant.theme.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [activeTenant.theme.isDarkMode, activeTenantId]);

  useEffect(() => {
    // Sincronizar activeTenantId no cache para restaurar após refresh
    try {
      if (activeTenantId) localStorage.setItem(STORAGE_KEYS.activeTenantId, activeTenantId);
    } catch (_) {
      // ignore cache errors
    }
  }, [activeTenantId]);

  useEffect(() => {
    // Restaurar tenant do cache local antes de buscar API (melhora UX pós-refresh/deslogar)
    try {
      const cached = localStorage.getItem(STORAGE_KEYS.tenant);
      const cachedActive = localStorage.getItem(STORAGE_KEYS.activeTenantId);
      if (cached) {
        const parsed = JSON.parse(cached) as Tenant;
        setTenants([parsed]);
        if (cachedActive) setActiveTenantId(cachedActive);
      }
    } catch (_) {
      // ignore cache errors
    }

    const ensureTenantExists = async (seed: Tenant) => {
      try {
        const res = await fetch(`${API_BASE}/tenants`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(seed),
        });
        if (!res.ok) return null;
        const saved: ApiTenant = await res.json();
        return saved;
      } catch (err) {
        console.error('Erro ao criar tenant seed via API', err);
        return null;
      }
    };

    const fetchTenantFromApi = async (id: string) => {
      try {
        const res = await fetch(`${API_BASE}/tenants/${id}`);
        if (res.status === 404) {
          const created = await ensureTenantExists({ ...INITIAL_TENANTS[0], id });
          if (created) {
            const normalized: Tenant = normalizeTenantFromApi(created);
            setAndCacheTenants([normalized]);
            setActiveTenantId(normalized.id);
          }
          return;
        }
        if (!res.ok) return;
        const data: ApiTenant = await res.json();
        const normalized: Tenant = normalizeTenantFromApi(data);
        setAndCacheTenants([normalized]);
        setActiveTenantId(normalized.id);
      } catch (err) {
        console.error('Erro ao buscar tenant da API', err);
      }
    };
    fetchTenantFromApi(activeTenantId);
  }, [API_BASE, activeTenantId]);

  // Carrega todos os tenants para o painel de Super Admin
  useEffect(() => {
    if (!user) return;
    const loadTenants = async () => {
      try {
        const res = await fetch(`${API_BASE}/tenants`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        const normalized = Array.isArray(data) ? data.map((t: any) => normalizeTenantFromApi(t)) : [];
        if (normalized.length) {
          setAndCacheTenants(normalized);
          if (!activeTenantId) setActiveTenantId(normalized[0].id);
        }
      } catch (err) {
        console.error('Erro ao listar tenants para Super Admin', err);
      }
    };
    loadTenants();
  }, [API_BASE, user, activeTenantId]);

  useEffect(() => {
    const loadVehicleRecords = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/tenants/${activeTenantId}/vehicle-records?status=active`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` }
        });
        if (res.ok) {
          const records = await res.json();
          setActiveRecords(records || []);
        }
      } catch (err) {
        console.error('Erro ao carregar registros do pátio', err);
      } finally {
        setLoading(false);
      }
    };
    loadVehicleRecords();
  }, [API_BASE, activeTenantId, user]);

  const loadTenantUsers = async (tenantId: string = activeTenantId) => {
    if (!tenantId) return;
    setLoadingUsers(true);
    setUsersError(null);
    try {
      const res = await fetch(`${API_BASE}/users/${tenantId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` }
      });
      if (!res.ok) throw new Error(`Falha ao carregar usuários (${res.status})`);
      const users: SystemUser[] = await res.json();
      const normalized = users.map(u => ({
        ...u,
        allowedLots: (u as any).allowedLots || (u as any).allowed_lots || [],
      }));
      setTenantUsers(normalized);
      syncUsersIntoTenant(tenantId, normalized);
    } catch (err: any) {
      console.error('Erro ao carregar usuários do tenant', err);
      setUsersError(err?.message || 'Erro ao carregar usuários');
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleTenantUpdate = (updatedTenant: Tenant) => {
    setAndCacheTenants(prev => prev.map(t => t.id === updatedTenant.id ? updatedTenant : t));
  };

  const getRolePermissions = (roleId: string) => {
    if (roleOverrides[roleId]) return roleOverrides[roleId];
    const found = USER_ROLES.find(r => r.id === roleId);
    return found ? found.permissions : USER_ROLES[0].permissions;
  };

  const isPrivilegedForLots = (roleId: string) => {
    const lower = (roleId || '').toLowerCase();
    return lower.includes('dev') || lower.includes('manager') || lower.includes('admin');
  };

  const userRoleId = user?.role || user?.roleId || USER_ROLES[0].id;
  const userPermissions = getRolePermissions(userRoleId);
  const userRoleData = USER_ROLES.find(r => r.id === userRoleId) || USER_ROLES[0];
  const hasPermission = (perm: string) => userPermissions.includes('all') || userPermissions.includes(perm);
  const canAccessSuperAdmin = userRoleId === 'dev' || userRoleId.startsWith('support');
  const canSeeLots = isPrivilegedForLots(userRoleId);
  const canSeeDashboard = hasPermission('view_dashboard');
  const canSeeFinance = hasPermission('finance');
  const canSeeSettings = hasPermission('all');

  const accessibleLots = useMemo(() => {
    if (!activeTenant) return [] as ParkingLot[];
    if (isPrivilegedForLots(userRoleId)) return activeTenant.lots;
    const allowed = user?.allowedLots || [];
    if (!allowed.length) return activeTenant.lots;
    return activeTenant.lots.filter(l => allowed.includes(l.id));
  }, [activeTenant, user?.allowedLots, userRoleId]);

  const [selectedLotId, setSelectedLotId] = useState<string>(activeTenant.lots[0]?.id || '');

  useEffect(() => {
    const first = accessibleLots[0]?.id || '';
    setSelectedLotId(prev => prev && accessibleLots.some(l => l.id === prev) ? prev : first);
  }, [accessibleLots]);

  const selectedLot = accessibleLots.find(l => l.id === selectedLotId) || accessibleLots[0] || activeTenant.lots[0];

  const visibleRecords = useMemo(() => {
    if (isPrivilegedForLots(userRoleId)) return activeRecords;
    const allowedIds = user?.allowedLots || [];
    if (!allowedIds.length) return activeRecords;
    return activeRecords.filter(r => allowedIds.includes(r.lotId));
  }, [activeRecords, user?.allowedLots, userRoleId]);

  const handleSwitchTenantAndGo = (tenantId: string, view: View, supportMode = false, targetSettingsTab?: SettingsTab) => {
    if (!tenantId) return;
    setActiveTenantId(tenantId);
    setIsSupportMode(supportMode);
    if (view === 'settings') setSettingsTab(targetSettingsTab || 'company');
    setCurrentView(view);
  };

  const openQuickLots = (tenantId: string) => {
    if (!tenantId) return;
    const target = tenants.find(t => t.id === tenantId) || activeTenant;
    const drafts = (target?.lots || []).map(l => ({ ...l }));
    setQuickLotsTenantId(tenantId);
    setQuickLotsDrafts(drafts.length ? drafts : [buildLotTemplate(target?.lots?.[0])]);
    setQuickLotsError(null);
    setShowQuickLots(true);
  };

  const updateLotDraft = (lotId: string, field: keyof ParkingLot, value: any) => {
    setQuickLotsDrafts(prev => prev.map(l => l.id === lotId ? { ...l, [field]: value } : l));
  };

  const addLotDraft = () => {
    const base = tenants.find(t => t.id === quickLotsTenantId)?.lots?.[0] || activeTenant?.lots?.[0];
    setQuickLotsDrafts(prev => [...prev, buildLotTemplate(base)]);
  };

  const removeLotDraft = (lotId: string) => {
    setQuickLotsDrafts(prev => prev.filter(l => l.id !== lotId));
  };

  const saveQuickLots = async () => {
    if (!quickLotsTenantId) return;
    const target = tenants.find(t => t.id === quickLotsTenantId);
    if (!target) return;
    setQuickLotsSaving(true);
    setQuickLotsError(null);
    try {
      const sanitized = quickLotsDrafts.map(l => ({
        ...l,
        totalSpots: Number(l.totalSpots) || 0,
        occupiedSpots: l.occupiedSpots || 0,
        status: l.status || 'active',
      }));
      const updatedTenant: Tenant = { ...target, lots: sanitized };
      await handleTenantSave(updatedTenant);
      setShowQuickLots(false);
    } catch (err: any) {
      setQuickLotsError(err?.message || 'Erro ao salvar pátios');
    } finally {
      setQuickLotsSaving(false);
    }
  };

  const buildTenantTemplate = (base?: Tenant): Tenant => {
    const fallback = base || activeTenant || INITIAL_TENANTS[0];
    const id = (crypto as any)?.randomUUID ? (crypto as any).randomUUID() : `${Date.now()}-${Math.random()}`;
    const slug = `tenant-${id.slice(0, 8)}`;
    return normalizeTenantFromApi({
      ...fallback,
      id,
      slug,
      name: `${fallback.name || 'Novo Tenant'}`,
    });
  };

  const buildLotTemplate = (base?: ParkingLot): ParkingLot => {
    const proto = base || activeTenant?.lots?.[0] || INITIAL_TENANTS[0].lots[0];
    const newId = (crypto as any)?.randomUUID ? (crypto as any).randomUUID() : `lot-${Date.now()}-${Math.random()}`;
    return {
      ...proto,
      id: newId,
      name: 'Novo pátio',
      occupiedSpots: 0,
      totalSpots: proto?.totalSpots || 50,
      status: 'active',
      address: proto?.address || '',
      phone: proto?.phone || '',
      mapRows: proto?.mapRows || 5,
      mapCols: proto?.mapCols || 10,
      spotConfigs: proto?.spotConfigs || [],
      spots: proto?.spots || [],
      priceRules: proto?.priceRules || [],
      schedule: proto?.schedule || [],
    };
  };

  const openTenantForm = (mode: 'create' | 'duplicate', baseId?: string) => {
    const baseTenant = tenants.find(t => t.id === (baseId || activeTenantId)) || activeTenant || INITIAL_TENANTS[0];
    setTenantFormMode(mode);
    setTenantFormBaseId(baseTenant.id);
    setTenantFormData({
      name: mode === 'duplicate' ? `${baseTenant.name} (Cópia)` : '',
      corporateName: baseTenant.corporateName || '',
      cnpj: '',
      companyPhone: baseTenant.companyPhone || '',
      companyEmail: baseTenant.companyEmail || '',
      companyAddress: baseTenant.companyAddress || '',
      companyCityState: baseTenant.companyCityState || '',
      companyZipCode: baseTenant.companyZipCode || '',
      companyNumber: (baseTenant as any).companyNumber || '',
    });
    setSaveError(null);
    setShowTenantForm(true);
  };

  const handleCreateTenant = () => openTenantForm('create');

  const handleDuplicateTenant = () => openTenantForm('duplicate');

  const handleDeleteTenant = async (tenantId: string) => {
    if (!tenantId) return;
    const confirm = window.confirm('Deseja excluir este tenant? Esta ação não pode ser desfeita.');
    if (!confirm) return;
    try {
      const res = await fetch(`${API_BASE}/tenants/${tenantId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` }
      });
      if (res.status === 404) throw new Error('Tenant não encontrado');
      if (!res.ok) throw new Error(`Falha ao excluir tenant (${res.status})`);

      setAndCacheTenants(prev => {
        const next = prev.filter(t => t.id !== tenantId);
        if (tenantId === activeTenantId) {
          setActiveTenantId(next[0]?.id || '');
        }
        return next;
      });
    } catch (err: any) {
      console.error('Erro ao excluir tenant', err);
      setSaveError(err?.message || 'Erro ao excluir tenant');
    }
  };

  const submitTenantForm = async () => {
    if (!tenantFormData.name.trim()) {
      setSaveError('Informe um nome para o tenant');
      return;
    }
    setSaveError(null);
    const baseTenant = tenants.find(t => t.id === tenantFormBaseId) || activeTenant || INITIAL_TENANTS[0];
    const draft = buildTenantTemplate(baseTenant);
    const newTenant: Tenant = {
      ...draft,
      name: tenantFormData.name.trim(),
      corporateName: tenantFormData.corporateName,
      cnpj: tenantFormData.cnpj,
      companyPhone: tenantFormData.companyPhone,
      companyEmail: tenantFormData.companyEmail,
      companyAddress: tenantFormData.companyAddress,
      companyZipCode: tenantFormData.companyZipCode,
      companyCityState: tenantFormData.companyCityState,
      companyNumber: (tenantFormData as any).companyNumber,
    } as Tenant;

    try {
      await handleTenantSave(newTenant);
      setActiveTenantId(newTenant.id);
      setShowTenantForm(false);
    } catch (_) {
      // Erro já tratado em handleTenantSave
    }
  };

  const upsertTenantUser = async (userInput: SystemUser) => {
    const payload = {
      tenantId: activeTenantId,
      email: userInput.email,
      name: userInput.name,
      roleId: userInput.roleId || userInput.role || 'attendant',
      active: userInput.active !== false,
    };

    const exists = tenantUsers.some(u => u.id === userInput.id && u.id !== undefined);
    const targetId = userInput.id || '';
    const method = exists ? 'PUT' : 'POST';
    const url = exists ? `${API_BASE}/users/${targetId}` : `${API_BASE}/users`;

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` },
      body: JSON.stringify(exists ? { ...payload } : { ...payload, id: userInput.id }),
    });

    if (!res.ok) {
      const msg = `Falha ao ${exists ? 'atualizar' : 'criar'} usuário (${res.status})`;
      throw new Error(msg);
    }

    await loadTenantUsers(activeTenantId);
  };

  const deleteTenantUser = async (userId: string) => {
    const res = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` }
    });
    if (!res.ok) throw new Error(`Falha ao remover usuário (${res.status})`);
    await loadTenantUsers(activeTenantId);
  };

  const sendPasswordReset = async (email: string) => {
    const res = await fetch(`${API_BASE}/auth/password/forgot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data?.resetUrl) return data.resetUrl;
      throw new Error(`Falha ao enviar redefinição (${res.status})`);
    }
    return data?.resetUrl;
  };

  const forcePasswordChange = async (userId: string, email: string, newPassword: string) => {
    const res = await fetch(`${API_BASE}/users/${userId}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` },
      body: JSON.stringify({ newPassword })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Falha ao redefinir senha (${res.status})`);
    }
    return data;
  };

  useEffect(() => {
    if (user && activeTenantId) {
      loadTenantUsers(activeTenantId);
    }
  }, [activeTenantId, user]);

  useEffect(() => {
    if (remainingSeconds > 60) {
      warn60Ref.current = false;
      warn30Ref.current = false;
      setInactivityToast(null);
      setShowInactivityModal(false);
      return;
    }

    if (remainingSeconds <= 60 && remainingSeconds > 30 && !warn60Ref.current) {
      setInactivityToast('Inatividade: você será deslogado em 1 minuto');
      warn60Ref.current = true;
    }

    if (remainingSeconds <= 30 && remainingSeconds > 10 && !warn30Ref.current) {
      setInactivityToast('Inatividade: 30 segundos para logout automático');
      warn30Ref.current = true;
    }

    if (remainingSeconds <= 10) {
      setShowInactivityModal(true);
      setInactivityToast(null);
    }
  }, [remainingSeconds]);

  const handleTenantSave = async (tenantToSave: Tenant) => {
    setIsSavingTenant(true);
    setSaveError(null);
    try {
      const payload = {
        name: tenantToSave.name,
        corporateName: tenantToSave.corporateName,
        cnpj: tenantToSave.cnpj,
        companyPhone: tenantToSave.companyPhone,
        companyAddress: tenantToSave.companyAddress,
        companyEmail: tenantToSave.companyEmail,
        companyZipCode: tenantToSave.companyZipCode,
        companyCityState: tenantToSave.companyCityState,
        companyNumber: (tenantToSave as any).companyNumber || '',
        theme: tenantToSave.theme,
        ticketConfig: tenantToSave.ticketConfig,
        emailSettings: tenantToSave.emailSettings,
        enabledModules: tenantToSave.enabledModules,
        lots: tenantToSave.lots,
        categories: tenantToSave.categories,
        extraServices: (tenantToSave as any).extraServices,
        holidays: (tenantToSave as any).holidays,
        specialRates: (tenantToSave as any).specialRates,
      };

      const res = await fetch(`${API_BASE}/tenants/${tenantToSave.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
        },
        body: JSON.stringify(payload)
      });

      let saved = null;
      if (res.status === 404) {
        const createRes = await fetch(`${API_BASE}/tenants`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
          },
          body: JSON.stringify({ id: tenantToSave.id, ...payload })
        });
        if (createRes.status === 409) {
          throw new Error('Já existe um tenant com este nome ou CNPJ');
        }
        if (!createRes.ok) {
          throw new Error(`Falha ao criar tenant (${createRes.status})`);
        }
        saved = await createRes.json();
      } else if (res.status === 409) {
        throw new Error('Já existe um tenant com este nome ou CNPJ');
      } else if (!res.ok) {
        throw new Error(`Falha ao salvar tenant (${res.status})`);
      } else {
        saved = await res.json();
      }

      const normalized: Tenant = normalizeTenantFromApi({ ...tenantToSave, ...saved });
      setAndCacheTenants(prev => {
        const exists = prev.some(t => t.id === normalized.id);
        if (exists) return prev.map(t => t.id === normalized.id ? normalized : t);
        return [...prev, normalized];
      });
      cacheTenant(normalized);

      // Audit log
      const userId = user?.id || 'anonymous';
      await fetch(`${API_BASE}/audit-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: tenantToSave.id,
          userId,
          action: 'update',
          entity: 'tenant',
          entityId: tenantToSave.id,
          changes: { name: tenantToSave.name },
          ipAddress: ''
        })
      }).catch(() => {});
    } catch (err: any) {
      console.error(err);
      setSaveError(err?.message || 'Erro ao salvar');
      throw err;
    } finally {
      setIsSavingTenant(false);
    }
  };

  // Restaurar sessão se token e usuário existirem
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('authUser');
    const storedView = localStorage.getItem('currentView') as View | null;
    const storedInactivity = localStorage.getItem('inactivityMinutes');
    const storedSessionStart = localStorage.getItem('sessionStart');
    if (storedInactivity) {
      const parsed = parseInt(storedInactivity, 10);
      if (!Number.isNaN(parsed) && parsed > 0) setInactivityMinutes(parsed);
    }
    const resolveRestoredView = (view: View | null, parsedUser: any) => {
      const role = parsedUser?.role || parsedUser?.roleId;
      const roleData = USER_ROLES.find(r => r.id === role) || USER_ROLES[0];
      const perms = roleData.permissions || [];
      const hasPerm = (perm: string) => perms.includes('all') || perms.includes(perm);

      let nextView: View = sanitizeView(view || 'entry');
      let supportMode = false;

      if (nextView === 'support') {
        if (role?.startsWith('support')) {
          supportMode = true;
        } else {
          nextView = 'entry';
        }
      }

      if (nextView === 'superadmin' && !(role === 'dev' || role?.startsWith('support'))) {
        nextView = 'dashboard';
      }

      if (nextView === 'finance' && !hasPerm('finance')) nextView = 'dashboard';
      if (nextView === 'settings' && !hasPerm('all')) nextView = 'dashboard';
      if (nextView === 'lots' && !hasPerm('view_lots')) nextView = 'entry';
      if (nextView === 'dashboard' && !hasPerm('view_dashboard')) nextView = 'entry';

      return { nextView, supportMode };
    };

    if (token && storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        const { nextView, supportMode } = resolveRestoredView(storedView, parsed);
        setUser(parsed);
        setIsSupportMode(supportMode);
        if (nextView === 'settings' && !settingsTab) setSettingsTab('company');
        setCurrentView(nextView || 'entry');
        const parsedStart = storedSessionStart ? parseInt(storedSessionStart, 10) : NaN;
        const sessionStartMs = Number.isNaN(parsedStart) ? Date.now() : parsedStart;
        if (Number.isNaN(parsedStart)) {
          localStorage.setItem('sessionStart', sessionStartMs.toString());
        }
        startSessionTimer(sessionStartMs);
      } catch (e) {
        // Se corrompido, limpa
        localStorage.removeItem('authUser');
      }
    } else if (storedView) {
      // Restaura última view mesmo sem sessão, mas sempre para telas públicas
      const publicView = sanitizeView(storedView);
      const isPublic = publicView === 'sales' || publicView === 'client' || publicView === 'login';
      setCurrentView(isPublic ? publicView : 'entry');
    } else {
      setCurrentView('entry');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('inactivityMinutes', inactivityMinutes.toString());
  }, [inactivityMinutes]);

  // Persistir view quando mudar
  useEffect(() => {
    localStorage.setItem('currentView', currentView);
  }, [currentView]);

  // Gerenciar timeout de inatividade
  useEffect(() => {
    if (!user) return;

    const resetTimer = () => {
      startInactivityTimers();
    };

    const activityEvents = ['mousemove', 'keydown', 'click', 'touchstart'];
    activityEvents.forEach(evt => window.addEventListener(evt, resetTimer));
    resetTimer();

    return () => {
      activityEvents.forEach(evt => window.removeEventListener(evt, resetTimer));
      clearInactivityTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, inactivityMinutes]);

  const toggleDarkMode = () => {
    handleTenantUpdate({
      ...activeTenant,
      theme: { ...activeTenant.theme, isDarkMode: !activeTenant.theme.isDarkMode }
    });
  };

  const handleAddRecord = async (record: Omit<VehicleRecord, 'id' | 'status'>) => {
    try {
      const res = await fetch(`${API_BASE}/tenants/${activeTenant.id}/vehicle-records`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
        },
        body: JSON.stringify({
          ...record,
          vehiclePlate: (record as any).vehiclePlate || (record as any).plate,
          vehicleType: (record as any).vehicleType || (record as any).type,
          ownerCpf: (record as any).ownerCpf || (record as any).driverDoc,
          selectedServices: (record as any).selectedServices || [],
          createdByUserId: user?.id,
          createdByUserName: user?.name,
          lotId: record.lotId || selectedLot?.id,
        })
      });
      if (!res.ok) throw new Error('Falha ao salvar registro');
      const saved = await res.json();
      setActiveRecords(prev => [...prev, {
        ...saved,
        status: saved.status || 'active',
        createdByUserId: saved.createdByUserId || user?.id,
        createdByUserName: saved.createdByUserName || user?.name,
      }]);

      // Audit log
      const userId = user?.id || 'anonymous';
      fetch(`${API_BASE}/audit-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: activeTenant.id,
          userId,
          action: 'create',
          entity: 'vehicle_record',
          entityId: saved.id,
          changes: { plate: saved.vehiclePlate, lotId: saved.lotId },
          ipAddress: ''
        })
      }).catch(() => {});
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar registro no banco.');
    }
  };

  const handleCheckoutRecord = async (recordId: string, totalPaid: number) => {
    try {
      const res = await fetch(`${API_BASE}/tenants/${activeTenant.id}/vehicle-records/${recordId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
        },
        body: JSON.stringify({
          exitTime: new Date().toISOString(),
          amountPaid: totalPaid,
          status: 'completed'
        })
      });
      if (!res.ok) throw new Error('Falha ao finalizar registro');
      setActiveRecords(prev => prev.filter(r => r.id !== recordId));

      const userId = user?.id || 'anonymous';
      fetch(`${API_BASE}/audit-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: activeTenant.id,
          userId,
          action: 'update',
          entity: 'vehicle_record',
          entityId: recordId,
          changes: { status: 'completed', amountPaid: totalPaid },
          ipAddress: ''
        })
      }).catch(() => {});
    } catch (err) {
      console.error(err);
      alert('Erro ao finalizar e salvar no banco.');
    }
  };

  const startCheckoutFlowFromEntry = (recordId: string) => {
    setPendingCheckoutId(recordId);
    setCurrentView('lots');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('authUser');
    localStorage.removeItem('sessionStart');
    setCurrentView('login');
    setSystemReady(false);
    clearInactivityTimers();
    clearSessionTimer();
  };

  const handleUserSave = async (updatedUser: User) => {
    const payload = {
      email: updatedUser.email,
      name: updatedUser.name,
      roleId: updatedUser.roleId || updatedUser.role,
      active: true,
      avatarUrl: updatedUser.avatarUrl || '',
      notes: updatedUser.notes || '',
      allowedLots: updatedUser.allowedLots || [],
      allowedLotsIds: updatedUser.allowedLots || [],
    };

    // Try update, if missing create
    const putRes = await fetch(`${API_BASE}/users/${updatedUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` },
      body: JSON.stringify(payload)
    });

    let response = putRes;
    if (putRes.status === 404) {
      const postRes = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}` },
        body: JSON.stringify({
          id: updatedUser.id,
          tenantId: activeTenantId,
          email: updatedUser.email,
          name: updatedUser.name,
          roleId: updatedUser.roleId || updatedUser.role,
          active: true,
          avatarUrl: updatedUser.avatarUrl || '',
          notes: updatedUser.notes || '',
          allowedLots: updatedUser.allowedLots || [],
          allowedLotsIds: updatedUser.allowedLots || [],
        })
      });
      if (!postRes.ok) throw new Error('Falha ao criar usuário no servidor');
      response = postRes;
    } else if (!putRes.ok) {
      throw new Error('Falha ao salvar perfil');
    }

    const saved = await response.json();
    const normalizedUser: User = {
      ...updatedUser,
      name: saved.name || updatedUser.name,
      email: saved.email || updatedUser.email,
      role: saved.role_id || saved.roleId || updatedUser.role,
      roleId: saved.roleId || saved.role_id || updatedUser.roleId || updatedUser.role,
      avatarUrl: saved.avatar_url || saved.avatarUrl || updatedUser.avatarUrl,
      notes: saved.notes || updatedUser.notes,
      allowedLots: saved.allowed_lots || saved.allowedLots || updatedUser.allowedLots || [],
    };
    setUser(normalizedUser);
    localStorage.setItem('authUser', JSON.stringify(normalizedUser));
  };

  const handleCloseTour = () => {
    setShowTour(false);
    setTourStep(0);
    setShowGuided(false);
    localStorage.setItem(TOUR_KEY, '1');
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showTour) {
        e.preventDefault();
        handleCloseTour();
        return;
      }
      if (showGuided) {
        e.preventDefault();
        setShowGuided(false);
        return;
      }
      if (showTenantForm) {
        e.preventDefault();
        setShowTenantForm(false);
        setSaveError(null);
        return;
      }
      if (showWelcome) {
        e.preventDefault();
        setShowWelcome(false);
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showTour, showGuided, showTenantForm, showWelcome]);

  const tourSteps = useMemo(() => {
    const steps = [
      {
        id: 'entry',
        selector: '[data-tour="tour-btn-entry"]',
        title: 'Check-in rápido',
        desc: 'Registre entradas com placa, modalidade e serviços extras em segundos.',
      },
    ];

    if (canSeeLots) {
      steps.push({
        id: 'lots',
        selector: '[data-tour="tour-btn-lots"]',
        title: 'Pátio operacional',
        desc: 'Acompanhe vagas ocupadas e conclua checkout direto pelo mapa.',
      });
    }

    if (canSeeDashboard) {
      steps.push({
        id: 'dashboard',
        selector: '[data-tour="tour-btn-dashboard"]',
        title: 'Performance em tempo real',
        desc: 'Veja KPIs de ocupação, faturamento e tempo médio no pátio.',
      });
    }

    if (canSeeFinance) {
      steps.push({
        id: 'finance',
        selector: '[data-tour="tour-btn-finance"]',
        title: 'Financeiro e recebíveis',
        desc: 'Revise pagamentos, exporte CSV e concilie valores do caixa.',
      });
    }

    if (canSeeSettings) {
      steps.push({
        id: 'settings',
        selector: '[data-tour="tour-btn-settings"]',
        title: 'Ajustes e cadastros',
        desc: 'Configure empresa, preços, lotes, integrações e usuários.',
      });
    }

    steps.push(
      {
        id: 'help',
        selector: '[data-tour="tour-help"]',
        title: 'Ajuda e wiki',
        desc: 'Abra a central de ajuda com os tópicos essenciais.',
      },
      {
        id: 'profile',
        selector: '[data-tour="tour-profile"]',
        title: 'Perfil e sessão',
        desc: 'Edite seu perfil e controle a sessão segura com logout rápido.',
      }
    );

    return steps;
  }, [canSeeLots, canSeeDashboard, canSeeFinance, canSeeSettings]);

  const tourAllowedViews: View[] = ['entry', 'lots', 'dashboard', 'finance', 'settings', 'support', 'superadmin', 'profile'];

  useEffect(() => {
    if (!canSeeLots && currentView === 'lots') {
      setCurrentView('entry');
    }
  }, [canSeeLots, currentView]);
  const canRenderTour = showTour && tourSteps.length > 0 && tourAllowedViews.includes(currentView);

  useEffect(() => {
    if (!showTour || !tourSteps.length) return;
    const step = tourSteps[tourStep] || tourSteps[0];
    if (!step) {
      handleCloseTour();
      return;
    }
    const el = document.querySelector(step.selector) as HTMLElement | null;
    if (el && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0) return;
    const timeout = window.setTimeout(() => {
      const retry = document.querySelector(step.selector) as HTMLElement | null;
      const valid = retry && retry.getBoundingClientRect().width > 0 && retry.getBoundingClientRect().height > 0;
      if (!valid) handleCloseTour();
    }, 400);
    return () => window.clearTimeout(timeout);
  }, [showTour, tourStep, tourSteps]);

  const startGuidedTour = () => {
    setShowGuided(false);
    setShowTour(true);
    setTourStep(0);
  };

  // Mostrar página de Status quando não está pronto
  if (!systemReady) {
    return <Status onStatusReady={setSystemReady} />;
  }

  // Mostrar Login quando não há usuário autenticado
  if (!user) return <Login onLogin={(userData) => {
    setUser(userData);
    setCurrentView('entry');
    setShowWelcome(true);
    const now = Date.now();
    localStorage.setItem('sessionStart', now.toString());
    startSessionTimer(now);
    try {
      const done = Boolean(localStorage.getItem(TUTORIAL_KEY));
      if (!done) {
        openGuidedTutorial();
      }
    } catch (_) {
      openGuidedTutorial();
    }
  }} />;

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#020617] relative">
      <div className="p-10 flex flex-col items-center border-b border-white/5 mb-6">
        <div 
          className="w-20 h-20 rounded-[28px] flex items-center justify-center overflow-hidden transition-all shadow-2xl mb-5 border-2 border-white/10"
          style={{ backgroundColor: activeTenant.theme.logoBackgroundColor }}
        >
          <img src={activeTenant.theme.logoUrl} alt="Logo" className="w-full h-full object-contain p-3 relative z-10" />
        </div>
        <div className="text-center">
          <h2 className="font-black text-white text-lg tracking-tight leading-tight">{activeTenant.name}</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className={`w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse`}></span>
            <span className="text-[8px] text-slate-400 font-black uppercase tracking-widest">SISTEMA ATIVO</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-6 space-y-3 overflow-y-auto custom-scroll">
        {[
          { id: 'entry', label: 'Check-in', icon: 'fa-plus-circle', perm: 'entry', tour: 'btn-entry' },
          { id: 'lots', label: 'Pátio Operacional', icon: 'fa-parking', perm: 'view_lots', tour: 'btn-lots', requireLotsPrivilege: true },
          { id: 'dashboard', label: 'Performance', icon: 'fa-chart-pie', perm: 'view_dashboard', tour: 'btn-dashboard' },
          { id: 'finance', label: 'Financeiro', icon: 'fa-wallet', perm: 'finance', tour: 'btn-finance' },
          { id: 'settings', label: 'Ajustes', icon: 'fa-sliders', perm: 'all', tour: 'btn-settings' },
        ].filter(item => hasPermission(item.perm) && (!item.requireLotsPrivilege || canSeeLots)).map(item => (
          <button 
            key={item.id}
            data-tour={item.tour ? `tour-${item.tour}` : undefined}
            onClick={() => { setCurrentView(item.id as any); setIsSupportMode(false); }}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 ${currentView === item.id && !isSupportMode ? 'bg-blue-600 text-white shadow-2xl shadow-blue-600/40' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
          >
            <i className={`fas ${item.icon} text-xl`}></i>
            <span className="font-extrabold text-sm">{item.label}</span>
          </button>
        ))}
        <button
          data-tour="tour-help"
          onClick={() => { setIsSupportMode(false); setShowGuided(true); setGuidedStep(0); localStorage.setItem('pm_guided_tour_done_v1', '1'); }}
          className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 text-indigo-200 hover:text-white hover:bg-white/5"
        >
          <i className="fas fa-life-ring text-xl"></i>
          <span className="font-extrabold text-sm">Ajuda</span>
        </button>
        {canAccessSuperAdmin && (
          <button
            onClick={() => { setIsSupportMode(false); setCurrentView('superadmin'); }}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 ${currentView === 'superadmin' ? 'bg-purple-600 text-white shadow-2xl shadow-purple-600/40' : 'text-purple-200 hover:text-white hover:bg-white/5'}`}
          >
            <i className="fas fa-crown text-xl"></i>
            <span className="font-extrabold text-sm">Super Admin</span>
          </button>
        )}
      </nav>

      <div className="mt-auto p-6 border-t border-white/5">
        {user.role.startsWith('support') && (
          <>
            <button 
              onClick={() => { setSettingsTab('company'); setCurrentView('settings'); setIsSupportMode(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${currentView === 'settings' && settingsTab === 'company' ? 'bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/30' : 'text-amber-300 hover:bg-white/5 hover:text-white'}`}
            >
              <i className="fas fa-building w-5"></i>
              <span className="font-semibold text-sm">Cliente (Tenant)</span>
            </button>
            <button
              onClick={() => { setIsSupportMode(true); setCurrentView('support'); }}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl transition-all border ${isSupportMode ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'bg-red-600/5 border-red-500/10 text-red-500/70'}`}
            >
              <i className="fas fa-headset"></i>
              <span className="font-black text-[10px] uppercase tracking-widest">Portal Support</span>
            </button>
          </>
        )}
        <button
          onClick={startGuidedTour}
          className="w-full mt-4 flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 text-emerald-200 hover:text-white hover:bg-emerald-500/10 border border-emerald-500/20"
        >
          <i className="fas fa-wand-magic-sparkles text-xl"></i>
          <span className="font-extrabold text-sm">Tour guiado</span>
        </button>
      </div>
    </div>
  );

  const HeaderContent = (
    <div className="flex items-center justify-between w-full">
      <h2 className="font-black uppercase tracking-tighter text-xl dark:text-white">
        ParkMaster <span className="text-blue-600">Pro</span>
      </h2>
      <div className="flex items-center gap-4">
        {accessibleLots.length > 1 && (
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border dark:border-white/5">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300">Pátio</span>
            <select
              value={selectedLotId}
              onChange={(e) => setSelectedLotId(e.target.value)}
              className="bg-transparent text-sm font-bold dark:text-white outline-none"
            >
              {accessibleLots.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
        )}
        <button 
          onClick={toggleDarkMode}
          className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-yellow-400 transition-all hover:scale-110 active:scale-95 shadow-sm border dark:border-white/5"
        >
          <i className={`fas ${activeTenant.theme.isDarkMode ? 'fa-sun' : 'fa-moon'} text-lg`}></i>
        </button>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-black dark:text-white leading-none">{user.name}</p>
            <p className="text-[9px] text-blue-500 font-bold uppercase mt-1 tracking-widest">{user.role}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setCurrentView('profile'); setIsSupportMode(false); }}
              data-tour="tour-profile"
              className="px-4 h-11 rounded-2xl bg-slate-900 text-white font-black border-2 border-white/10 cursor-pointer shadow-lg flex items-center gap-2 text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition"
            >
              <i className="fas fa-id-badge"></i>
              Perfil
            </button>
            <button
              onClick={handleLogout}
              className="px-4 h-11 rounded-2xl bg-red-600 text-white font-black border-2 border-red-500/40 cursor-pointer shadow-lg flex items-center gap-2 text-xs uppercase tracking-widest hover:bg-red-700 active:scale-95 transition"
            >
              <i className="fas fa-sign-out-alt"></i>
              Sair
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // SaaS Views (without Layout)
  if (currentView === 'sales') {
    return <SalesPage />;
  }

  if (currentView === 'client') {
    return <ClientDashboard />;
  }

  return (
    <>
      <Layout theme={activeTenant.theme} sidebar={SidebarContent} header={HeaderContent}>
        <div className="animate-slideIn">
          {currentView === 'entry' && (
            <VehicleEntry
              tenant={activeTenant}
              activeLot={selectedLot || activeTenant.lots[0]}
              categories={activeTenant.categories}
              onAddRecord={handleAddRecord}
              activeRecords={visibleRecords}
              onCheckoutRecord={handleCheckoutRecord}
              onStartCheckoutFlow={startCheckoutFlowFromEntry}
            />
          )}
          {currentView === 'lots' && (
            <YardView
              tenant={{ ...activeTenant, lots: accessibleLots.length ? accessibleLots : activeTenant.lots }}
              records={visibleRecords}
              onCheckout={handleCheckoutRecord}
              pendingCheckoutId={pendingCheckoutId}
              onPendingCheckoutConsumed={() => setPendingCheckoutId(null)}
              activeLotId={selectedLotId || accessibleLots[0]?.id || activeTenant.lots[0]?.id}
              onSelectLot={setSelectedLotId}
            />
          )}
          {currentView === 'dashboard' && (
            <Dashboard
              tenant={{ ...activeTenant, lots: accessibleLots.length ? accessibleLots : activeTenant.lots }}
              records={visibleRecords}
              allowedLots={accessibleLots}
              selectedLotId={selectedLotId}
              onSelectLot={setSelectedLotId}
            />
          )}
          {currentView === 'settings' && (
            <Settings
              tenant={activeTenant}
              onUpdate={handleTenantUpdate}
              onSave={handleTenantSave}
              tenantsList={tenants}
              activeTenantId={activeTenantId}
              onSwitchTenant={(tid) => setActiveTenantId(tid)}
              onCreateTenant={handleCreateTenant}
              onDuplicateTenant={handleDuplicateTenant}
              initialTab={settingsTab || undefined}
              users={tenantUsers.length ? tenantUsers : activeTenant.users}
              loadingUsers={loadingUsers}
              onReloadUsers={() => loadTenantUsers(activeTenantId)}
              onSaveUser={upsertTenantUser}
              onDeleteUser={deleteTenantUser}
              onResetPassword={sendPasswordReset}
              onForcePasswordChange={forcePasswordChange}
              usersError={usersError || undefined}
              roleOverrides={roleOverrides}
              onRolePermissionsChange={(roleId, perms) => updateRoleOverrides({ ...roleOverrides, [roleId]: perms })}
              currentUserRole={user.role}
            />
          )}
          {currentView === 'profile' && user && <Profile user={user} onSave={handleUserSave} lots={activeTenant.lots || []} tenantName={activeTenant.name} />}
          {currentView === 'finance' && <Finance tenant={activeTenant} onUpdate={handleTenantUpdate} />}
          {currentView === 'superadmin' && canAccessSuperAdmin && (
            <SuperAdmin
              tenants={tenants}
              activeTenantId={activeTenantId}
              onOpenTenant={(tid) => handleSwitchTenantAndGo(tid, 'dashboard', false)}
              onOpenSettings={(tid) => handleSwitchTenantAndGo(tid, 'settings', false)}
              onOpenLots={(tid) => openQuickLots(tid)}
              onOpenSupport={(tid) => handleSwitchTenantAndGo(tid, 'support', true)}
              onCreateTenant={handleCreateTenant}
              onDuplicateTenant={handleDuplicateTenant}
              onNavigateTenant={(tid) => setActiveTenantId(tid)}
              onDeleteTenant={handleDeleteTenant}
            />
          )}
          {isSupportMode && <SupportPortal tenants={tenants} onImpersonate={(tid) => { setActiveTenantId(tid); setIsSupportMode(false); setCurrentView('dashboard'); }} currentImpersonatedId={activeTenantId} />}
        </div>
      </Layout>
      {canRenderTour && (
        <GuidedSpotlight
          steps={tourSteps}
          stepIndex={tourStep}
          onStepChange={setTourStep}
          onClose={handleCloseTour}
        />
      )}
      {inactivityToast && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg rounded-3xl border border-amber-300/70 bg-white shadow-2xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-200 via-amber-100 to-white" aria-hidden></div>
            <div className="relative p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500 text-amber-950 flex items-center justify-center shadow-lg border border-amber-700/40">
                    <i className="fas fa-clock text-lg"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-700">Aviso de sessão</p>
                    <h3 className="text-xl font-black text-slate-900">{inactivityToast}</h3>
                    <p className="text-sm text-slate-600 mt-1">Clique em continuar para manter a sessão ativa.</p>
                  </div>
                </div>
                <button
                  onClick={() => setInactivityToast(null)}
                  className="text-slate-400 hover:text-slate-700"
                  aria-label="Fechar aviso"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-amber-900">
                <i className="fas fa-hourglass-half"></i>
                <div className="text-sm font-semibold">Tempo restante: {remainingSeconds}s</div>
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <button
                  onClick={resetInactivityCountdown}
                  className="px-5 py-3 rounded-xl bg-emerald-500 text-emerald-950 font-black border border-emerald-300/70 shadow-md hover:scale-[1.01] transition"
                >
                  Continuar sessão
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-3 rounded-xl bg-slate-900 text-white font-bold border border-slate-800/70 hover:scale-[1.01] transition"
                >
                  Sair agora
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showInactivityModal && remainingSeconds <= 10 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-6">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-red-500/80 shadow-2xl shadow-red-900/60">
            <div className="absolute inset-0 bg-gradient-to-br from-red-900 via-red-700 to-black opacity-80 animate-pulse" aria-hidden></div>
            <div className="relative p-8 space-y-6 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.35em] text-red-200">ALERTA CRÍTICO</p>
                  <h3 className="text-3xl sm:text-4xl font-black text-white mt-2">Logout em {remainingSeconds}s</h3>
                  <p className="text-red-100/90 mt-3 text-sm sm:text-base">Sessão será encerrada por inatividade. Clique em continuar para evitar o logout.</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-3 rounded-xl bg-red-800 text-white font-black border border-red-300/70 shadow-lg shadow-red-900/40 hover:scale-[1.02] transition"
                >
                  Sair agora
                </button>
              </div>

              <div className="flex items-center gap-4 sm:gap-6">
                <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-black/40 border-4 border-red-400 flex items-center justify-center shadow-2xl shadow-red-900/50">
                  <div className="absolute inset-2 rounded-2xl border-4 border-red-600/70 animate-ping" aria-hidden></div>
                  <span className="relative text-4xl sm:text-5xl font-black text-red-100 drop-shadow-lg">{remainingSeconds}</span>
                </div>
                <div className="flex-1 space-y-3">
                  <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden border border-red-300/40">
                    <div
                      className="h-full bg-red-500 animate-pulse"
                      style={{ width: `${(remainingSeconds / 10) * 100}%` }}
                    />
                  </div>
                  <div className="text-sm sm:text-base font-bold text-red-100">Contagem final — mantenha a sessão ativa agora.</div>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <button
                  onClick={resetInactivityCountdown}
                  className="px-5 py-3 rounded-xl bg-emerald-500 text-emerald-950 font-black border border-emerald-300/70 shadow-lg hover:scale-[1.02] transition"
                >
                  Continuar sessão
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-3 rounded-xl bg-red-800 text-white font-bold border border-red-400/70 hover:scale-[1.01] transition"
                >
                  Encerrar já
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showQuickLots && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6">
          <div className="w-full max-w-5xl bg-slate-950 border border-white/10 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-300 font-black">Pátios rápidos</p>
                <h3 className="text-2xl font-black text-white">Gerencie nome e vagas</h3>
                <p className="text-slate-300 text-sm">Crie ou edite os pátios deste tenant sem sair do Super Admin.</p>
              </div>
              <button
                onClick={() => setShowQuickLots(false)}
                className="px-3 py-2 rounded-xl bg-white/10 text-white font-bold border border-white/20 hover:border-emerald-300/50 transition"
              >
                Fechar
              </button>
            </div>
            {quickLotsError && <div className="text-red-400 text-sm font-semibold">{quickLotsError}</div>}
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 custom-scroll">
              {quickLotsDrafts.map(lot => (
                <div key={lot.id} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 flex flex-col gap-3">
                  <div className="flex flex-wrap gap-3 items-center justify-between">
                    <div className="flex-1 min-w-[220px] space-y-1">
                      <label className="text-xs text-slate-400 font-semibold">Nome do pátio</label>
                      <input
                        value={lot.name}
                        onChange={(e) => updateLotDraft(lot.id, 'name', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                        placeholder="Ex: Pátio Sul"
                      />
                    </div>
                    <div className="w-32 space-y-1">
                      <label className="text-xs text-slate-400 font-semibold">Vagas totais</label>
                      <input
                        type="number"
                        min={0}
                        value={lot.totalSpots}
                        onChange={(e) => updateLotDraft(lot.id, 'totalSpots', Number(e.target.value))}
                        className="w-full px-3 py-3 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div className="w-36 space-y-1">
                      <label className="text-xs text-slate-400 font-semibold">Status</label>
                      <select
                        value={lot.status}
                        onChange={(e) => updateLotDraft(lot.id, 'status', e.target.value as any)}
                        className="w-full px-3 py-3 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-emerald-400"
                      >
                        <option value="active">Ativo</option>
                        <option value="inactive">Inativo</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => removeLotDraft(lot.id)}
                        className="px-4 py-3 rounded-xl bg-red-600/80 text-white font-bold border border-red-400/50 hover:scale-[1.01] transition"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400">Outros detalhes podem ser ajustados depois em Ajustes &gt; Pátios.</div>
                </div>
              ))}
              {!quickLotsDrafts.length && (
                <div className="text-slate-300 text-sm">Nenhum pátio. Adicione pelo menos um.</div>
              )}
            </div>
            <div className="flex justify-between items-center gap-3">
              <button
                onClick={addLotDraft}
                className="px-4 py-3 rounded-xl bg-emerald-500 text-emerald-950 font-black border border-emerald-400/70 shadow-lg hover:scale-[1.01] transition"
              >
                Adicionar pátio
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowQuickLots(false)}
                  className="px-4 py-3 rounded-xl bg-slate-800 text-white font-semibold border border-white/10 hover:border-emerald-300/50 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={saveQuickLots}
                  disabled={quickLotsSaving || !quickLotsDrafts.length}
                  className="px-5 py-3 rounded-xl bg-blue-500 text-blue-950 font-black border border-blue-400/70 shadow-lg hover:scale-[1.01] transition disabled:opacity-60"
                >
                  {quickLotsSaving ? 'Salvando...' : 'Salvar pátios'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showWelcome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-xl p-8 border border-slate-200 dark:border-white/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">Bem-vindo de volta</p>
                <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-2">Olá, {user?.name || 'operador'}!</h3>
                <p className="text-slate-600 dark:text-slate-300 mt-3 text-sm">Continue exatamente de onde parou. Se precisar, use o menu lateral para navegar rapidamente.</p>
              </div>
              <button
                onClick={() => setShowWelcome(false)}
                className="px-3 py-2 rounded-xl bg-slate-900 text-white font-bold border border-white/10 hover:scale-105 active:scale-95 transition"
              >
                Fechar
              </button>
            </div>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button onClick={() => { persistView('entry'); setShowWelcome(false); }} className="p-4 rounded-2xl border-2 border-blue-100 dark:border-blue-900 bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 font-black text-left hover:scale-[1.01] transition">
                <i className="fas fa-plus-circle mr-2"></i> Ir para Check-in
              </button>
              <button onClick={() => { persistView('lots'); setShowWelcome(false); }} className="p-4 rounded-2xl border-2 border-emerald-100 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-200 font-black text-left hover:scale-[1.01] transition">
                <i className="fas fa-parking mr-2"></i> Ver Pátio
              </button>
              <button onClick={() => { persistView('dashboard'); setShowWelcome(false); }} className="p-4 rounded-2xl border-2 border-amber-100 dark:border-amber-900 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-200 font-black text-left hover:scale-[1.01] transition">
                <i className="fas fa-chart-pie mr-2"></i> Performance
              </button>
            </div>
          </div>
        </div>
      )}
      {showTenantForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl bg-slate-950 border border-white/10 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-300 font-black">{tenantFormMode === 'duplicate' ? 'Duplicar tenant' : 'Criar novo tenant'}</p>
                <h3 className="text-2xl font-black text-white">Defina os dados do tenant</h3>
                <p className="text-slate-300 text-sm">Preencha nome e CNPJ. Os demais campos são opcionais e podem ser ajustados depois em Ajustes.</p>
              </div>
              <button
                onClick={() => { setShowTenantForm(false); setSaveError(null); }}
                className="px-3 py-2 rounded-xl bg-white/10 text-white font-bold border border-white/20 hover:border-emerald-300/50 transition"
              >
                Fechar
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">Nome*</label>
                <input
                  value={tenantFormData.name}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, name: e.target.value })}
                  placeholder="Nome do tenant"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">Razão social</label>
                <input
                  value={tenantFormData.corporateName}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, corporateName: e.target.value })}
                  placeholder="Razão social"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">CNPJ*</label>
                <input
                  value={tenantFormData.cnpj}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, cnpj: e.target.value })}
                  placeholder="00.000.000/0000-00"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">E-mail</label>
                <input
                  value={tenantFormData.companyEmail}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, companyEmail: e.target.value })}
                  placeholder="contato@empresa.com"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">Telefone</label>
                <input
                  value={tenantFormData.companyPhone}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, companyPhone: e.target.value })}
                  placeholder="(11) 99999-0000"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">Endereço</label>
                <input
                  value={tenantFormData.companyAddress}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, companyAddress: e.target.value })}
                  placeholder="Rua, número"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">Cidade/UF</label>
                <input
                  value={tenantFormData.companyCityState}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, companyCityState: e.target.value })}
                  placeholder="Cidade - UF"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">CEP</label>
                <input
                  value={tenantFormData.companyZipCode}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, companyZipCode: e.target.value })}
                  placeholder="00000-000"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-200 font-semibold">Número</label>
                <input
                  value={tenantFormData.companyNumber}
                  onChange={(e) => setTenantFormData({ ...tenantFormData, companyNumber: e.target.value })}
                  placeholder="Número"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>
            {saveError && <div className="text-red-400 text-sm font-semibold">{saveError}</div>}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowTenantForm(false); setSaveError(null); }}
                className="px-4 py-3 rounded-xl bg-slate-800 text-white font-semibold border border-white/10 hover:border-emerald-300/50 transition"
              >
                Cancelar
              </button>
              <button
                disabled={isSavingTenant}
                onClick={submitTenantForm}
                className="px-5 py-3 rounded-xl bg-emerald-500 text-emerald-950 font-black border border-emerald-400/70 shadow-lg hover:scale-[1.01] transition disabled:opacity-60"
              >
                {isSavingTenant ? 'Salvando...' : tenantFormMode === 'duplicate' ? 'Duplicar e salvar' : 'Criar tenant'}
              </button>
            </div>
          </div>
        </div>
      )}
      {showGuided && (
        <GuidedOnboarding
          step={guidedStep}
          onStepChange={setGuidedStep}
          onClose={() => setShowGuided(false)}
          onComplete={markTutorialDone}
        />
      )}
    </>
  );
};

export default App;
