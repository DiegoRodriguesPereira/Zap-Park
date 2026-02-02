# Frontend Integration - Park Master SaaS

Este documento descreve como integrar o frontend com a API backend do Park Master.

## 📦 Setup Inicial

### 1. Instalar Dependências

```bash
npm install axios zustand react-query
```

### 2. Criar Cliente HTTP

```typescript
// src/services/api.ts
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Adicionar token aos headers
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
```

### 3. Store com Zustand

```typescript
// src/store/useAuthStore.ts
import create from 'zustand';
import apiClient from '../services/api';

interface AuthStore {
  token: string | null;
  user: any;
  tenantId: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  token: localStorage.getItem('token'),
  user: null,
  tenantId: localStorage.getItem('tenantId'),
  
  login: async (email, password) => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    set({ token: data.token, user: data.user });
  },
  
  register: async (email, password, firstName) => {
    const { data } = await apiClient.post('/auth/register', {
      email,
      password,
      firstName,
    });
    localStorage.setItem('token', data.token);
    set({ token: data.token, user: data.user });
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tenantId');
    set({ token: null, user: null, tenantId: null });
  },
}));
```

## 🎯 Fluxos Principais

### 1. Registro e Trial

```typescript
// Componente de Registro
const handleRegisterTrial = async (email: string, companyName: string) => {
  try {
    // 1. Registrar usuário
    const registerRes = await apiClient.post('/auth/register', {
      email,
      password: generateSecurePassword(),
      firstName: companyName,
    });
    
    const token = registerRes.data.token;
    localStorage.setItem('token', token);
    
    // 2. Criar tenant
    const tenantRes = await apiClient.post(
      '/auth/tenants',
      {
        name: companyName,
        slug: companyName.toLowerCase().replace(/\s+/g, '-'),
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    const tenantId = tenantRes.data.tenant.id;
    localStorage.setItem('tenantId', tenantId);
    
    // 3. Redirecionar para dashboard
    window.location.href = '/dashboard';
  } catch (error) {
    console.error('Registration error:', error);
  }
};
```

### 2. Upgrade de Plano com Pagamento

```typescript
// Componente de Pagamento
const handleUpgradePlan = async (planId: string, paymentMethod: string) => {
  try {
    const tenantId = localStorage.getItem('tenantId');
    const token = localStorage.getItem('token');
    
    // 1. Criar pagamento
    const paymentRes = await apiClient.post(
      '/payments/payments',
      {
        tenantId,
        amount: getPlanPrice(planId),
        paymentMethod,
        planId,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    // 2. Processar pagamento baseado no método
    if (paymentMethod === 'paypal') {
      window.location.href = paymentRes.data.approvalUrl;
    } else if (paymentMethod === 'pix') {
      showPixQRCode(paymentRes.data.pixKey);
    } else if (paymentMethod === 'boleto') {
      downloadBoleto(paymentRes.data.boletoCode);
    } else {
      // Stripe
      initializeStripeCheckout(paymentRes.data.clientSecret);
    }
  } catch (error) {
    console.error('Payment error:', error);
  }
};
```

### 3. Gerenciamento de Recursos

```typescript
// Adicionar recurso
const addFeature = async (name: string, limit?: number) => {
  const tenantId = localStorage.getItem('tenantId');
  const response = await apiClient.post('/features', {
    tenantId,
    name,
    description: '',
    limit,
  });
  return response.data.feature;
};

// Listar recursos
const getFeatures = async () => {
  const tenantId = localStorage.getItem('tenantId');
  const response = await apiClient.get(`/features/${tenantId}`);
  return response.data.features;
};

// Remover recurso
const deleteFeature = async (featureId: string) => {
  await apiClient.delete(`/features/${featureId}`);
};
```

## 🔗 Roteamento com React Router

```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import SalesPage from './pages/SalesPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/ClientDashboard';

const App = () => {
  const { token } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={token ? <Navigate to="/dashboard" /> : <SalesPage />} />
        <Route path="/login" element={token ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={token ? <Navigate to="/dashboard" /> : <Register />} />
        <Route
          path="/dashboard"
          element={token ? <Dashboard /> : <Navigate to="/" />}
        />
        <Route
          path="/client"
          element={token ? <ClientDashboard /> : <Navigate to="/" />}
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
```

## 🌐 Variáveis de Ambiente

```env
# .env
VITE_API_URL=http://localhost:3000/api

# Produção
VITE_API_URL=https://api.parkmaster.com/api

# Stripe
VITE_STRIPE_PUBLIC_KEY=pk_test_...

# PayPal
VITE_PAYPAL_CLIENT_ID=...
```

## 🔄 Tratamento de Erros

```typescript
// src/services/errorHandler.ts
import apiClient from './api';

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado
      localStorage.removeItem('token');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      // Acesso negado
      console.error('Access denied');
    } else if (error.response?.status === 500) {
      // Erro do servidor
      console.error('Server error');
    }
    return Promise.reject(error);
  }
);
```

## 📡 Websocket (Opcional para Real-time)

```typescript
// src/services/websocket.ts
export const useWebSocket = (url: string) => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const ws = new WebSocket(url);
    ws.onmessage = (event) => setData(JSON.parse(event.data));
    return () => ws.close();
  }, [url]);
  
  return data;
};
```

## 🧪 Exemplo Completo - Componente

```typescript
// src/pages/ClientDashboard.tsx
import { useEffect, useState } from 'react';
import apiClient from '../services/api';

export default function ClientDashboard() {
  const [subscription, setSubscription] = useState(null);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const tenantId = localStorage.getItem('tenantId');
      try {
        const [subRes, featsRes] = await Promise.all([
          apiClient.get(`/payments/subscriptions/${tenantId}`),
          apiClient.get(`/features/${tenantId}`),
        ]);
        
        setSubscription(subRes.data.subscription);
        setFeatures(featsRes.data.features);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div>Carregando...</div>;

  return (
    <div>
      <h1>Painel do Cliente</h1>
      {subscription && (
        <div>
          <h2>Plano: {subscription.plan}</h2>
          <p>Status: {subscription.status}</p>
        </div>
      )}
      <div>
        <h3>Recursos: {features.length}</h3>
        {features.map((feat) => (
          <div key={feat.id}>
            <h4>{feat.name}</h4>
            <p>Uso: {feat.usage_count} / {feat.limit || 'Ilimitado'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## 📚 Referências

- Documentação da API: [/DEPLOY_GUIDE.md](/DEPLOY_GUIDE.md)
- Backend README: [backend/README.md](backend/README.md)
- Exemplos de teste: [test-api.sh](test-api.sh)
