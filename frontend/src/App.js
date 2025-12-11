import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';
import { 
  Home, Users, FileText, Image, Settings, LogOut, Menu, X, Plus, Loader2, 
  ArrowRight, CheckCircle, Star, Sparkles, Calendar, BarChart3, Bot, MessageSquare,
  CreditCard, Zap, User, ChevronRight, Trash2, Copy, Download
} from 'lucide-react';
import './App.css';

// ==================== API CONFIG ====================
const API_URL = process.env.REACT_APP_BACKEND_URL || '';

const api = {
  async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(error.detail || 'Request failed');
    }
    
    return response.json();
  },
  
  get: (endpoint) => api.request(endpoint),
  post: (endpoint, data) => api.request(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  delete: (endpoint) => api.request(endpoint, { method: 'DELETE' }),
};

// ==================== AUTH CONTEXT ====================
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/api/auth/me')
        .then(setUser)
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await api.post('/api/auth/login', { email, password });
    localStorage.setItem('token', data.access_token);
    setUser(data.user);
    return data.user;
  };

  const signup = async (email, password, username) => {
    const data = await api.post('/api/auth/signup', { email, password, username });
    localStorage.setItem('token', data.access_token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const userData = await api.get('/api/auth/me');
      setUser(userData);
    } catch (e) {
      console.error('Failed to refresh user');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  return useContext(AuthContext);
}

// ==================== TOAST COMPONENT ====================
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type}`} data-testid="toast">
      <p>{message}</p>
    </div>
  );
}

// ==================== PROTECTED ROUTE ====================
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 loading-spinner" style={{ color: 'hsl(var(--primary))' }} />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

// ==================== PUBLIC HEADER ====================
function PublicHeader() {
  const { user } = useAuth();
  
  return (
    <header className="sticky top-0 z-50 glass-card" style={{ borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
          <Sparkles className="w-8 h-8" style={{ color: 'hsl(var(--primary))' }} />
          <span className="text-xl font-bold">Creator Surge A.I</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/features" className="text-sm hover:text-primary transition" style={{ color: 'hsl(var(--muted-foreground))' }}>Features</Link>
          <Link to="/pricing" className="text-sm hover:text-primary transition" style={{ color: 'hsl(var(--muted-foreground))' }}>Pricing</Link>
          <Link to="/about" className="text-sm hover:text-primary transition" style={{ color: 'hsl(var(--muted-foreground))' }}>About</Link>
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <Link to="/dashboard" className="btn-primary" data-testid="dashboard-btn">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary" data-testid="login-btn">Login</Link>
              <Link to="/signup" className="btn-primary" data-testid="signup-btn">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// ==================== FOOTER ====================
function Footer() {
  return (
    <footer className="border-t" style={{ borderColor: 'hsl(var(--border))', padding: '3rem 1rem' }}>
      <div className="max-w-7xl mx-auto text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className="w-6 h-6" style={{ color: 'hsl(var(--primary))' }} />
          <span className="font-bold">Creator Surge A.I</span>
        </div>
        <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.875rem' }}>
          © 2024 Creator Surge A.I. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

// ==================== SIDEBAR ====================
function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Home' },
    { path: '/dashboard/influencers', icon: Users, label: 'Influencers' },
    { path: '/dashboard/content', icon: FileText, label: 'Content' },
    { path: '/dashboard/ai-tools', icon: Sparkles, label: 'AI Tools' },
    { path: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/dashboard/credits', icon: CreditCard, label: 'Credits' },
    { path: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="flex items-center justify-between mb-8">
        <Link to="/dashboard" className="flex items-center gap-2">
          <Sparkles className="w-7 h-7" style={{ color: 'hsl(var(--primary))' }} />
          <span className="font-bold text-lg">Creator Surge</span>
        </Link>
        <button onClick={onClose} className="md:hidden" data-testid="close-sidebar">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map(({ path, icon: Icon, label }) => (
          <Link
            key={path}
            to={path}
            className={`nav-link ${location.pathname === path ? 'active' : ''}`}
            data-testid={`nav-${label.toLowerCase().replace(' ', '-')}`}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t" style={{ borderColor: 'hsl(var(--border))' }}>
        <div className="flex items-center gap-3 mb-4 p-2">
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'hsl(var(--primary))' }}>
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{user?.username}</p>
            <p className="text-xs truncate" style={{ color: 'hsl(var(--muted-foreground))' }}>
              {user?.credits} credits
            </p>
          </div>
        </div>
        <button onClick={handleLogout} className="nav-link w-full" style={{ color: 'hsl(var(--destructive))' }} data-testid="logout-btn">
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

// ==================== DASHBOARD LAYOUT ====================
function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dark">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <header className="sticky top-0 z-40 glass-card flex items-center justify-between px-4 py-3 md:hidden" style={{ borderRadius: 0 }}>
          <button onClick={() => setSidebarOpen(true)} data-testid="open-sidebar">
            <Menu className="w-6 h-6" />
          </button>
          <Sparkles className="w-6 h-6" style={{ color: 'hsl(var(--primary))' }} />
          <div className="w-6" />
        </header>
        <main className="p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

// ==================== LANDING PAGE ====================
function LandingPage() {
  const features = [
    { icon: Users, title: 'AI Influencer Creation', description: 'Design unique AI personas with distinct styles, personalities, and backstories.' },
    { icon: FileText, title: 'Generative Content Studio', description: 'Produce social media posts, blog articles, video scripts, and ad copy.' },
    { icon: Bot, title: 'AI Agent Orchestrator', description: 'Deploy autonomous AI agents to manage content and execute marketing strategies.' },
    { icon: MessageSquare, title: 'Bot & Mini-App Builder', description: 'Create interactive bots for your AI influencers to engage with audiences.' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-gradient py-16 md:py-24 lg:py-32">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div className="space-y-6">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                  Build, Manage, and Deploy AI Influencers
                </h1>
                <p className="text-lg" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  Creator Surge A.I is the all-in-one platform for creating and monetizing virtual personas. No code, no limits. Just pure creative power.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/signup" className="btn-primary inline-flex items-center justify-center" data-testid="hero-cta">
                    Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                  <Link to="/pricing" className="btn-secondary inline-flex items-center justify-center">
                    View Pricing
                  </Link>
                </div>
              </div>
              <div className="relative h-80 md:h-96 rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1557053910-d9eadeed1c58?w=800"
                  alt="AI Influencer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">A New Dimension of Content Creation</h2>
              <p style={{ color: 'hsl(var(--muted-foreground))' }} className="max-w-2xl mx-auto">
                From autonomous agents to generative content, our platform provides everything you need to build an AI empire.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map(({ icon: Icon, title, description }) => (
                <div key={title} className="glass-card p-6">
                  <Icon className="w-8 h-8 mb-4" style={{ color: 'hsl(var(--primary))' }} />
                  <h3 className="text-lg font-semibold mb-2">{title}</h3>
                  <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 lg:py-24" style={{ background: 'hsl(var(--card) / 0.3)' }}>
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Build the Future?</h2>
            <p style={{ color: 'hsl(var(--muted-foreground))' }} className="mb-8 max-w-xl mx-auto">
              Start your journey into AI-driven content creation today. Your first influencer is just a few clicks away.
            </p>
            <Link to="/signup" className="btn-primary inline-flex items-center">
              Sign Up Now <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

// ==================== AUTH PAGES ====================
function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="glass-card p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <Sparkles className="w-10 h-10 mx-auto mb-4" style={{ color: 'hsl(var(--primary))' }} />
            <h1 className="text-2xl font-bold">Welcome Back</h1>
            <p style={{ color: 'hsl(var(--muted-foreground))' }}>Enter your email to login</p>
          </div>
          
          {error && (
            <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: 'hsl(var(--destructive) / 0.1)', color: 'hsl(var(--destructive))' }}>
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="m@example.com"
                required
                data-testid="email-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                required
                data-testid="password-input"
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading} data-testid="login-submit">
              {loading ? <Loader2 className="w-5 h-5 loading-spinner mx-auto" /> : 'Login'}
            </button>
          </form>
          
          <p className="text-center mt-6 text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
            Don't have an account?{' '}
            <Link to="/signup" className="underline" style={{ color: 'hsl(var(--primary))' }}>Sign up</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function SignupPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(email, password, username);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="glass-card p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <Sparkles className="w-10 h-10 mx-auto mb-4" style={{ color: 'hsl(var(--primary))' }} />
            <h1 className="text-2xl font-bold">Create an Account</h1>
            <p style={{ color: 'hsl(var(--muted-foreground))' }}>Enter your information to get started</p>
          </div>
          
          {error && (
            <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: 'hsl(var(--destructive) / 0.1)', color: 'hsl(var(--destructive))' }}>
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                placeholder="Max"
                required
                data-testid="username-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="m@example.com"
                required
                data-testid="email-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                minLength={6}
                required
                data-testid="password-input"
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading} data-testid="signup-submit">
              {loading ? <Loader2 className="w-5 h-5 loading-spinner mx-auto" /> : 'Create Account'}
            </button>
          </form>
          
          <p className="text-center mt-6 text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
            Already have an account?{' '}
            <Link to="/login" className="underline" style={{ color: 'hsl(var(--primary))' }}>Login</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ==================== DASHBOARD HOME ====================
function DashboardHome() {
  const { user } = useAuth();
  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/influencers')
      .then(setInfluencers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome Back, {user?.username}!</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Here are your AI influencer projects.</p>
        </div>
        <Link to="/dashboard/influencers" className="btn-primary inline-flex items-center" data-testid="new-influencer-btn">
          <Plus className="w-4 h-4 mr-2" /> New Influencer
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 loading-spinner" style={{ color: 'hsl(var(--primary))' }} />
        </div>
      ) : influencers.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Users className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
          <h3 className="text-lg font-semibold mb-2">No Influencers Yet</h3>
          <p style={{ color: 'hsl(var(--muted-foreground))' }} className="mb-4">Create your first AI influencer to get started.</p>
          <Link to="/dashboard/influencers" className="btn-primary inline-flex items-center">
            <Plus className="w-4 h-4 mr-2" /> Create Influencer
          </Link>
        </div>
      ) : (
        <div className="grid-cards">
          {influencers.map((inf) => (
            <div key={inf.id} className="glass-card overflow-hidden" data-testid={`influencer-card-${inf.id}`}>
              <div className="h-48 relative" style={{ background: 'linear-gradient(135deg, hsl(var(--primary) / 0.2), hsl(var(--accent) / 0.2))' }}>
                {inf.avatar_url ? (
                  <img src={inf.avatar_url} alt={inf.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-16 h-16" style={{ color: 'hsl(var(--muted-foreground))' }} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <h3 className="absolute bottom-4 left-4 text-white font-bold text-lg">{inf.name}</h3>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-sm line-clamp-2" style={{ color: 'hsl(var(--muted-foreground))' }}>{inf.description}</p>
                <div className="flex justify-between text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  <span>Posts: <strong>{inf.posts_count}</strong></span>
                  <span>Followers: <strong>{inf.followers_count}</strong></span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {inf.niche.slice(0, 3).map((tag) => (
                    <span key={tag} className="badge">{tag}</span>
                  ))}
                </div>
                <Link to={`/dashboard/influencers/${inf.id}`} className="btn-secondary w-full inline-flex items-center justify-center">
                  Manage <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Export the App component - continued in next file due to size
export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><DashboardHome /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/influencers" element={<ProtectedRoute><DashboardLayout><InfluencersPage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/content" element={<ProtectedRoute><DashboardLayout><ContentPage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/ai-tools" element={<ProtectedRoute><DashboardLayout><AIToolsPage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/ai-tools/:toolId" element={<ProtectedRoute><DashboardLayout><AIToolDetailPage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/analytics" element={<ProtectedRoute><DashboardLayout><AnalyticsPage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/credits" element={<ProtectedRoute><DashboardLayout><CreditsPage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/settings" element={<ProtectedRoute><DashboardLayout><SettingsPage /></DashboardLayout></ProtectedRoute>} />
    </Routes>
  );
}

// ==================== FEATURES PAGE ====================
function FeaturesPage() {
  const allFeatures = [
    { icon: Users, title: 'AI Influencer Creation', description: 'Design unique AI personas with distinct styles, personalities, and backstories. Go from a simple idea to a fully-realized virtual influencer in minutes.' },
    { icon: FileText, title: 'Text Content Generation', description: 'Generate scripts, captions, bios, tweets, and threads using AI with templates for various social media platforms.' },
    { icon: Image, title: 'Image Generation', description: 'Generate multiple image variants using AI based on text prompts. Includes batch generation and style customization.' },
    { icon: Bot, title: 'AI Agent Orchestration', description: 'A central AI Agent provides content calendar planning, image/video/tweet generation, engagement analysis, and automatic execution.' },
    { icon: Calendar, title: 'Content Calendar', description: 'Plan and schedule your content across multiple platforms with AI-assisted suggestions.' },
    { icon: BarChart3, title: 'Analytics Dashboard', description: 'Track engagement, growth, and performance metrics for all your AI influencers.' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Powerful Features for Creators</h1>
            <p style={{ color: 'hsl(var(--muted-foreground))' }} className="max-w-2xl mx-auto">
              Everything you need to build, manage, and monetize AI influencers.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allFeatures.map(({ icon: Icon, title, description }) => (
              <div key={title} className="glass-card p-6">
                <Icon className="w-10 h-10 mb-4" style={{ color: 'hsl(var(--primary))' }} />
                <h3 className="text-xl font-semibold mb-2">{title}</h3>
                <p style={{ color: 'hsl(var(--muted-foreground))' }}>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ==================== PRICING PAGE ====================
function PricingPage() {
  const plans = [
    { name: 'Starter', price: 0, credits: 100, features: ['100 AI Credits', '1 AI Influencer', 'Basic Content Generation', 'Email Support'] },
    { name: 'Pro', price: 29, credits: 1000, features: ['1,000 AI Credits', '5 AI Influencers', 'Advanced Content Generation', 'Image Generation', 'Priority Support'], popular: true },
    { name: 'Enterprise', price: 99, credits: 5000, features: ['5,000 AI Credits', 'Unlimited AI Influencers', 'All AI Tools', 'Custom Integrations', 'Dedicated Support'] },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
            <p style={{ color: 'hsl(var(--muted-foreground))' }}>Choose the plan that fits your needs.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <div key={plan.name} className={`glass-card p-6 relative ${plan.popular ? 'border-2' : ''}`} style={plan.popular ? { borderColor: 'hsl(var(--primary))' } : {}}>
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'hsl(var(--primary))', color: 'white' }}>
                    Most Popular
                  </span>
                )}
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span style={{ color: 'hsl(var(--muted-foreground))' }}>/month</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4" style={{ color: 'hsl(var(--primary))' }} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link to="/signup" className={plan.popular ? 'btn-primary w-full inline-block text-center' : 'btn-secondary w-full inline-block text-center'}>
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ==================== ABOUT PAGE ====================
function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-4xl font-bold mb-6 text-center">About Creator Surge A.I</h1>
          <div className="glass-card p-8 space-y-6">
            <p className="text-lg" style={{ color: 'hsl(var(--muted-foreground))' }}>
              Creator Surge A.I is the all-in-one AI hub for creators to build, manage, and deploy AI influencers with zero code. Our platform leverages cutting-edge AI technology to help creators scale their digital presence.
            </p>
            <p style={{ color: 'hsl(var(--muted-foreground))' }}>
              Our mission is to democratize AI-powered content creation, making it accessible to creators of all sizes. Whether you're an independent creator or a large agency, our tools help you create engaging content at scale.
            </p>
            <div className="grid md:grid-cols-3 gap-6 pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold" style={{ color: 'hsl(var(--primary))' }}>10K+</div>
                <div style={{ color: 'hsl(var(--muted-foreground))' }}>Creators</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold" style={{ color: 'hsl(var(--primary))' }}>1M+</div>
                <div style={{ color: 'hsl(var(--muted-foreground))' }}>Content Generated</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold" style={{ color: 'hsl(var(--primary))' }}>50+</div>
                <div style={{ color: 'hsl(var(--muted-foreground))' }}>Countries</div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ==================== INFLUENCERS PAGE ====================
function InfluencersPage() {
  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    style: 'photorealistic',
    age: '25',
    personality: '',
    niche: '',
  });

  const loadInfluencers = () => {
    api.get('/api/influencers')
      .then(setInfluencers)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInfluencers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/api/influencers', {
        ...formData,
        niche: formData.niche.split(',').map(s => s.trim()).filter(Boolean),
      });
      setShowCreate(false);
      setFormData({ name: '', description: '', style: 'photorealistic', age: '25', personality: '', niche: '' });
      loadInfluencers();
    } catch (err) {
      alert(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this influencer?')) return;
    try {
      await api.delete(`/api/influencers/${id}`);
      loadInfluencers();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">AI Influencers</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Manage your virtual personas</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center" data-testid="create-influencer-btn">
          <Plus className="w-4 h-4 mr-2" /> Create Influencer
        </button>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="glass-card p-6 w-full max-w-md max-h-[90vh] overflow-y-auto" style={{ background: 'hsl(var(--card))' }}>
            <h2 className="text-xl font-bold mb-4">Create New Influencer</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  required
                  data-testid="influencer-name-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  rows={3}
                  required
                  data-testid="influencer-description-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Style</label>
                  <select
                    value={formData.style}
                    onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                    className="input-field"
                  >
                    <option value="photorealistic">Photorealistic</option>
                    <option value="cartoon">Cartoon</option>
                    <option value="anime">Anime</option>
                    <option value="artistic">Artistic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Age</label>
                  <input
                    type="text"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Personality</label>
                <input
                  type="text"
                  value={formData.personality}
                  onChange={(e) => setFormData({ ...formData, personality: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Friendly, Professional, Witty"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Niche (comma-separated)</label>
                <input
                  type="text"
                  value={formData.niche}
                  onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Fashion, Tech, Fitness"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1" disabled={creating} data-testid="submit-influencer-btn">
                  {creating ? <Loader2 className="w-5 h-5 loading-spinner mx-auto" /> : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 loading-spinner" style={{ color: 'hsl(var(--primary))' }} />
        </div>
      ) : influencers.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Users className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
          <h3 className="text-lg font-semibold mb-2">No Influencers Yet</h3>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Create your first AI influencer to get started.</p>
        </div>
      ) : (
        <div className="grid-cards">
          {influencers.map((inf) => (
            <div key={inf.id} className="glass-card overflow-hidden" data-testid={`influencer-${inf.id}`}>
              <div className="h-40 relative" style={{ background: 'linear-gradient(135deg, hsl(var(--primary) / 0.2), hsl(var(--accent) / 0.2))' }}>
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-16 h-16" style={{ color: 'hsl(var(--muted-foreground))' }} />
                </div>
                <button
                  onClick={() => handleDelete(inf.id)}
                  className="absolute top-2 right-2 p-2 rounded-lg" 
                  style={{ background: 'hsl(var(--destructive))', color: 'white' }}
                  data-testid={`delete-influencer-${inf.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-bold">{inf.name}</h3>
                <p className="text-sm line-clamp-2" style={{ color: 'hsl(var(--muted-foreground))' }}>{inf.description}</p>
                <div className="flex flex-wrap gap-1">
                  {inf.niche.map((tag) => (
                    <span key={tag} className="badge text-xs">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== CONTENT PAGE ====================
function ContentPage() {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const endpoint = filter === 'all' ? '/api/content' : `/api/content?content_type=${filter}`;
    api.get(endpoint)
      .then(setContent)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this content?')) return;
    try {
      await api.delete(`/api/content/${id}`);
      setContent(content.filter(c => c.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Generated Content</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>View and manage your AI-generated content</p>
        </div>
        <Link to="/dashboard/ai-tools" className="btn-primary inline-flex items-center">
          <Sparkles className="w-4 h-4 mr-2" /> Generate New
        </Link>
      </div>

      <div className="flex gap-2">
        {['all', 'text', 'image'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={filter === f ? 'btn-primary' : 'btn-secondary'}
            data-testid={`filter-${f}`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 loading-spinner" style={{ color: 'hsl(var(--primary))' }} />
        </div>
      ) : content.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <FileText className="w-12 h-12 mx-auto mb-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
          <h3 className="text-lg font-semibold mb-2">No Content Yet</h3>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Generate your first content using AI tools.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {content.map((item) => (
            <div key={item.id} className="glass-card p-4" data-testid={`content-${item.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="badge">{item.type}</span>
                    <span className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {item.type === 'text' ? (
                    <p className="whitespace-pre-wrap">{item.content}</p>
                  ) : (
                    <img src={item.content} alt="Generated" className="max-w-md rounded-lg" />
                  )}
                </div>
                <div className="flex gap-2">
                  {item.type === 'text' && (
                    <button onClick={() => copyToClipboard(item.content)} className="btn-secondary p-2">
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                  {item.type === 'image' && (
                    <a href={item.content} download className="btn-secondary p-2">
                      <Download className="w-4 h-4" />
                    </a>
                  )}
                  <button onClick={() => handleDelete(item.id)} className="p-2" style={{ background: 'hsl(var(--destructive))', color: 'white', borderRadius: '8px' }}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== AI TOOLS PAGE ====================
function AIToolsPage() {
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/ai-tools')
      .then(setTools)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const iconMap = {
    FileText: FileText,
    Image: Image,
    User: User,
    Calendar: Calendar,
    BarChart: BarChart3,
  };

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">AI Tools</h1>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Powerful AI-powered tools for content creation</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 loading-spinner" style={{ color: 'hsl(var(--primary))' }} />
        </div>
      ) : (
        <div className="grid-cards">
          {tools.map((tool) => {
            const Icon = iconMap[tool.icon] || Sparkles;
            return (
              <Link
                key={tool.id}
                to={`/dashboard/ai-tools/${tool.id}`}
                className="glass-card p-6 tool-card transition-all"
                data-testid={`tool-${tool.id}`}
              >
                <Icon className="w-10 h-10 mb-4" style={{ color: 'hsl(var(--primary))' }} />
                <h3 className="text-lg font-semibold mb-2">{tool.name}</h3>
                <p className="text-sm mb-4" style={{ color: 'hsl(var(--muted-foreground))' }}>{tool.description}</p>
                <div className="flex items-center justify-between">
                  <span className="badge">{tool.credits_cost} credits</span>
                  <ChevronRight className="w-5 h-5" style={{ color: 'hsl(var(--muted-foreground))' }} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ==================== AI TOOL DETAIL PAGE ====================
function AIToolDetailPage() {
  const { toolId } = useParams();
  const { user, refreshUser } = useAuth();
  const [tool, setTool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    api.get(`/api/ai-tools/${toolId}`)
      .then(setTool)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [toolId]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setResult(null);
    
    try {
      let endpoint = '';
      let payload = {};
      
      if (toolId === 'text-content') {
        endpoint = '/api/ai/generate-text';
        payload = {
          template_name: formData.template || 'Social Media Post',
          topic: formData.topic || '',
          additional_instructions: formData.instructions || '',
        };
      } else if (toolId === 'image-generator' || toolId === 'headshot-generator') {
        endpoint = '/api/ai/generate-image';
        payload = {
          prompt: formData.prompt || '',
          style: formData.style || 'photorealistic',
          emotion: formData.emotion || 'neutral',
          age: formData.age || '25',
        };
      } else {
        // Generic text generation for other tools
        endpoint = '/api/ai/generate-text';
        payload = {
          template_name: tool?.name || 'General',
          topic: formData.topic || formData.prompt || '',
          additional_instructions: formData.instructions || '',
        };
      }
      
      const data = await api.post(endpoint, payload);
      setResult(data);
      await refreshUser();
    } catch (err) {
      alert(err.message);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 loading-spinner" style={{ color: 'hsl(var(--primary))' }} />
      </div>
    );
  }

  if (!tool) {
    return <div>Tool not found</div>;
  }

  return (
    <div className="space-y-6 fade-in max-w-3xl mx-auto">
      <div>
        <Link to="/dashboard/ai-tools" className="text-sm mb-4 inline-flex items-center" style={{ color: 'hsl(var(--muted-foreground))' }}>
          ← Back to AI Tools
        </Link>
        <h1 className="text-2xl font-bold">{tool.name}</h1>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>{tool.description}</p>
        <div className="flex items-center gap-4 mt-2">
          <span className="badge">{tool.credits_cost} credits per use</span>
          <span className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>Your balance: {user?.credits} credits</span>
        </div>
      </div>

      <div className="glass-card p-6">
        <form onSubmit={handleGenerate} className="space-y-4">
          {(toolId === 'text-content' || toolId === 'content-calendar' || toolId === 'engagement-analyzer') && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Template Type</label>
                <select
                  value={formData.template || ''}
                  onChange={(e) => setFormData({ ...formData, template: e.target.value })}
                  className="input-field"
                  data-testid="template-select"
                >
                  <option value="Social Media Post">Social Media Post</option>
                  <option value="Tweet Thread">Tweet Thread</option>
                  <option value="Instagram Caption">Instagram Caption</option>
                  <option value="YouTube Script">YouTube Script</option>
                  <option value="Bio">Bio</option>
                  <option value="Blog Post">Blog Post</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Topic</label>
                <input
                  type="text"
                  value={formData.topic || ''}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Morning routine tips for productivity"
                  required
                  data-testid="topic-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Additional Instructions (optional)</label>
                <textarea
                  value={formData.instructions || ''}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Any specific requirements or tone..."
                  data-testid="instructions-input"
                />
              </div>
            </>
          )}

          {(toolId === 'image-generator' || toolId === 'headshot-generator') && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Image Prompt</label>
                <textarea
                  value={formData.prompt || ''}
                  onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder={toolId === 'headshot-generator' ? 'Describe the AI influencer headshot you want...' : 'Describe the image you want to generate...'}
                  required
                  data-testid="prompt-input"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Style</label>
                  <select
                    value={formData.style || 'photorealistic'}
                    onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                    className="input-field"
                    data-testid="style-select"
                  >
                    <option value="photorealistic">Photorealistic</option>
                    <option value="cartoon">Cartoon</option>
                    <option value="anime">Anime</option>
                    <option value="artistic">Artistic</option>
                    <option value="3d render">3D Render</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Emotion</label>
                  <select
                    value={formData.emotion || 'neutral'}
                    onChange={(e) => setFormData({ ...formData, emotion: e.target.value })}
                    className="input-field"
                    data-testid="emotion-select"
                  >
                    <option value="neutral">Neutral</option>
                    <option value="happy">Happy</option>
                    <option value="confident">Confident</option>
                    <option value="serious">Serious</option>
                    <option value="friendly">Friendly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Age</label>
                  <input
                    type="text"
                    value={formData.age || '25'}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="input-field"
                    data-testid="age-input"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={generating || (user?.credits || 0) < tool.credits_cost}
            data-testid="generate-btn"
          >
            {generating ? (
              <span className="inline-flex items-center">
                <Loader2 className="w-5 h-5 loading-spinner mr-2" /> Generating...
              </span>
            ) : (
              <span className="inline-flex items-center">
                <Zap className="w-5 h-5 mr-2" /> Generate ({tool.credits_cost} credits)
              </span>
            )}
          </button>
        </form>
      </div>

      {result && (
        <div className="glass-card p-6" data-testid="generation-result">
          <h3 className="font-semibold mb-4">Generated Result</h3>
          {result.content ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg" style={{ background: 'hsl(var(--muted))' }}>
                <p className="whitespace-pre-wrap">{result.content}</p>
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(result.content)}
                className="btn-secondary inline-flex items-center"
              >
                <Copy className="w-4 h-4 mr-2" /> Copy to Clipboard
              </button>
            </div>
          ) : result.image_url ? (
            <div className="space-y-4">
              <img src={result.image_url} alt="Generated" className="max-w-full rounded-lg" />
              <a href={result.image_url} download className="btn-secondary inline-flex items-center">
                <Download className="w-4 h-4 mr-2" /> Download Image
              </a>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

// ==================== ANALYTICS PAGE ====================
function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/analytics')
      .then(setAnalytics)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 loading-spinner" style={{ color: 'hsl(var(--primary))' }} />
      </div>
    );
  }

  const stats = [
    { label: 'Total Influencers', value: analytics?.total_influencers || 0, icon: Users },
    { label: 'Total Content', value: analytics?.total_content || 0, icon: FileText },
    { label: 'Text Content', value: analytics?.text_content || 0, icon: FileText },
    { label: 'Image Content', value: analytics?.image_content || 0, icon: Image },
    { label: 'Credits Used', value: analytics?.credits_used || 0, icon: Zap },
    { label: 'Credits Remaining', value: analytics?.credits_remaining || 0, icon: CreditCard },
  ];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Track your content and usage metrics</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg" style={{ background: 'hsl(var(--primary) / 0.1)' }}>
                <Icon className="w-5 h-5" style={{ color: 'hsl(var(--primary))' }} />
              </div>
              <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== CREDITS PAGE ====================
function CreditsPage() {
  const { user, refreshUser } = useAuth();
  const [adding, setAdding] = useState(false);

  const creditPackages = [
    { amount: 100, price: 9.99 },
    { amount: 500, price: 39.99 },
    { amount: 1000, price: 69.99 },
  ];

  const handleAddCredits = async (amount) => {
    setAdding(true);
    try {
      await api.post('/api/credits/add', { amount });
      await refreshUser();
      alert(`Added ${amount} credits!`);
    } catch (err) {
      alert(err.message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Credits</h1>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Manage your AI credits</p>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>Current Balance</p>
            <p className="text-4xl font-bold" style={{ color: 'hsl(var(--primary))' }}>{user?.credits || 0}</p>
            <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>credits</p>
          </div>
          <CreditCard className="w-16 h-16" style={{ color: 'hsl(var(--muted-foreground))' }} />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Buy More Credits</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {creditPackages.map((pkg) => (
            <div key={pkg.amount} className="glass-card p-6">
              <p className="text-3xl font-bold mb-1">{pkg.amount}</p>
              <p className="text-sm mb-4" style={{ color: 'hsl(var(--muted-foreground))' }}>credits</p>
              <p className="text-xl font-semibold mb-4">${pkg.price}</p>
              <button
                onClick={() => handleAddCredits(pkg.amount)}
                className="btn-primary w-full"
                disabled={adding}
                data-testid={`buy-${pkg.amount}-credits`}
              >
                {adding ? <Loader2 className="w-5 h-5 loading-spinner mx-auto" /> : 'Buy Now'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4">Credit Usage</h3>
        <ul className="space-y-2 text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
          <li className="flex justify-between"><span>Text Content Generation</span><span>5 credits</span></li>
          <li className="flex justify-between"><span>Image Generation</span><span>10 credits</span></li>
          <li className="flex justify-between"><span>AI Headshot Generation</span><span>15 credits</span></li>
          <li className="flex justify-between"><span>Content Calendar Planning</span><span>5 credits</span></li>
          <li className="flex justify-between"><span>Engagement Analysis</span><span>5 credits</span></li>
        </ul>
      </div>
    </div>
  );
}

// ==================== SETTINGS PAGE ====================
function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Manage your account settings</p>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4">Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Username</label>
            <input type="text" value={user?.username || ''} className="input-field" readOnly />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input type="email" value={user?.email || ''} className="input-field" readOnly />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Account Created</label>
            <input type="text" value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : ''} className="input-field" readOnly />
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-semibold mb-4">Subscription</h3>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>You are currently on the <strong>Free</strong> plan.</p>
        <Link to="/pricing" className="btn-primary inline-block mt-4">Upgrade Plan</Link>
      </div>
    </div>
  );
}
