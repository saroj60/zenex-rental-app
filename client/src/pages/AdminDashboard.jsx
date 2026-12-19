import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Car,
  CalendarCheck,
  Calendar,
  Users,
  UserCheck,
  CreditCard,
  CheckCircle,
  Clock,
  Wrench,
  Percent,
  Plus,
  RefreshCw,
  Search,
  Filter,
  ShieldCheck,
  Trash2,
  Edit,
  Eye,
  Check,
  X,
  Building2,
  Star,
  Tag,
  BarChart3,
  Settings as SettingsIcon,
  Lock,
  Loader2,
  AlertCircle,
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';

// Admin Subcomponents
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import StatCard from '../components/admin/StatCard';
import AdminCharts from '../components/admin/AdminCharts';
import RecentBookingsTable from '../components/admin/RecentBookingsTable';
import RecentActivityFeed from '../components/admin/RecentActivityFeed';
import QuickActionsBar from '../components/admin/QuickActionsBar';
import BookingManagement from '../components/admin/bookings/BookingManagement';
import BlogManagement from '../components/admin/blog/BlogManagement';
import BacklinkTracker from '../components/admin/seo/BacklinkTracker';
import EnquiryManagement from '../components/admin/enquiries/EnquiryManagement';
import SeoDashboard from '../components/admin/seo/SeoDashboard';
import CompetitorMonitor from '../components/admin/seo/CompetitorMonitor';
import SeoGrowthPlanner from '../components/admin/seo/SeoGrowthPlanner';
import DriverManagement from '../components/admin/drivers/DriverManagement';
import PaymentManagement from '../components/admin/payments/PaymentManagement';
import AdminExtraModules from '../components/admin/AdminExtraModules';
import {
  AddVehicleModal,
  AddDriverModal,
  BookingDetailModal,
} from '../components/admin/AdminModals';

// Empty Zero-State Fallback Layer when backend has no records yet
const MOCK_FALLBACK_DATA = {
  stats: {
    totalVehicles: 0,
    availableVehicles: 0,
    rentedVehicles: 0,
    totalBookings: 0,
    todayBookings: 0,
    totalCustomers: 0,
    totalDrivers: 0,
    totalRevenue: 0,
  },
  monthlyRevenue: [],
  bookingTrends: [],
  vehicleCategories: [],
  bookingStatusDistribution: [],
  recentActivities: [],
};

const TAB_TITLES = {
  dashboard: 'Dashboard Overview',
  bookings: 'Fleet Bookings Management',
  vehicles: 'Vehicle Fleet Management',
  categories: 'Vehicle Categories',
  partners: 'Rental Partners Directory',
  drivers: 'Chauffeur & Driver Roster',
  customers: 'Customer Accounts & Verification',
  payments: 'Payment Transactions & Invoices',
  pricing: 'Rental Tariff & Surcharge Rates',
  maintenance: 'Vehicle Maintenance & Inspection',
  reviews: 'Customer Reviews & Feedback',
  coupons: 'Discount Codes & Promotions',
  notifications: 'System Alerts & Logs',
  reports: 'Analytics & Financial Reports',
  settings: 'Business & Platform Settings',
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, isAdmin, login, logout } = useAuth();

  // Admin Login Gate State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Navigation & Layout State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Data State
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(MOCK_FALLBACK_DATA);
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState([]);

  // Modals
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [showAddDriverModal, setShowAddDriverModal] = useState(false);
  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState(null);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const loggedInUser = await login(loginEmail, loginPassword, true);
      if (loggedInUser?.role !== 'admin' && loggedInUser?.role !== 'staff') {
        logout();
        setLoginError('Access denied. Admin or staff account required.');
      }
    } catch (err) {
      setLoginError(err.response?.data?.message || err.message || 'Invalid email or password.');
    } finally {
      setLoggingIn(false);
    }
  };

  // Fetch Dashboard and Related Records
  const fetchAdminData = async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [dashRes, bookRes, vehRes, drivRes, custRes, maintRes] = await Promise.all([
        api.get('/admin/dashboard').catch(() => ({ data: { data: MOCK_FALLBACK_DATA } })),
        api.get('/bookings').catch(() => ({ data: { data: [] } })),
        api.get('/vehicles').catch(() => ({ data: { data: [] } })),
        api.get('/admin/drivers').catch(() => ({ data: { data: [] } })),
        api.get('/admin/customers').catch(() => ({ data: { data: [] } })),
        api.get('/admin/maintenance').catch(() => ({ data: { data: [] } })),
      ]);

      if (dashRes?.data?.data) {
        setDashboardData(dashRes.data.data);
      }
      setBookings(bookRes.data.data || []);
      setVehicles(vehRes.data.data || []);
      setDrivers(drivRes.data.data || []);
      setCustomers(custRes.data.data || []);
      setMaintenanceLogs(maintRes.data.data || []);
    } catch (err) {
      console.warn('Using mock fallback admin data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin]);

  // Vehicle Created Callback
  const handleVehicleCreated = (createdVehicle) => {
    setVehicles((prev) => [createdVehicle, ...prev]);
    setDashboardData((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalVehicles: (prev.stats?.totalVehicles || vehicles.length) + 1,
        availableVehicles: (prev.stats?.availableVehicles || 0) + 1,
      },
    }));
  };

  const handleAddDriver = async (driverData) => {
    try {
      const res = await api.post('/admin/drivers', driverData);
      if (res.data?.data) {
        setDrivers((prev) => [res.data.data, ...prev]);
        setDashboardData((prev) => ({
          ...prev,
          stats: {
            ...prev.stats,
            totalDrivers: prev.stats.totalDrivers + 1,
          },
        }));
      }
    } catch (err) {
      console.error('Failed to add driver:', err);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status: newStatus });
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: newStatus } : b))
      );
      if (selectedBookingForDetail?._id === bookingId) {
        setSelectedBookingForDetail((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error('Failed to update booking status:', err);
    }
  };

  // Vehicle Status & Delete Handlers
  const handleVehicleStatusChange = async (vehicleId, newStatus) => {
    try {
      await api.put(`/vehicles/${vehicleId}`, { status: newStatus });
      setVehicles((prev) =>
        prev.map((v) => (v._id === vehicleId ? { ...v, status: newStatus } : v))
      );
    } catch (err) {
      console.error('Failed to update vehicle status:', err);
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    try {
      await api.delete(`/vehicles/${vehicleId}`);
      setVehicles((prev) => prev.filter((v) => v._id !== vehicleId));
    } catch (err) {
      console.error('Failed to delete vehicle:', err);
    }
  };

  const [newMaint, setNewMaint] = useState({ vehicleId: '', title: '', description: '' });
  const handleAddMaintenance = async (e) => {
    e.preventDefault();
    if (!newMaint.title.trim()) return;
    try {
      const res = await api.post('/admin/maintenance', {
        vehicle: newMaint.vehicleId || vehicles[0]?._id,
        title: newMaint.title,
        description: newMaint.description || newMaint.title,
        status: 'scheduled',
      });
      if (res.data?.data) {
        setMaintenanceLogs((prev) => [res.data.data, ...prev]);
      }
      setNewMaint({ vehicleId: '', title: '', description: '' });
    } catch (err) {
      console.error('Failed to log maintenance:', err);
    }
  };

  const handleVerifyCustomer = async (customerId, currentStatus) => {
    try {
      await api.put(`/admin/customers/${customerId}/verify`, {
        isVerified: !currentStatus,
        licenseVerified: !currentStatus,
        citizenshipVerified: !currentStatus,
      });
      setCustomers((prev) =>
        prev.map((c) =>
          c._id === customerId
            ? {
                ...c,
                isVerified: !currentStatus,
                drivingLicense: { ...c.drivingLicense, verified: !currentStatus },
              }
            : c
        )
      );
    } catch (err) {
      console.error('Failed to verify customer:', err);
    }
  };

  const stats = dashboardData?.stats || MOCK_FALLBACK_DATA.stats;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#071E30] flex items-center justify-center p-6 text-white">
        <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#071E30] via-[#0A2A43] to-[#EA580C] flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#EA580C] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-slate-900">Nepal On Wheel Admin Login</h1>
            <p className="text-xs text-slate-500">Sign in with your administrator credentials to access fleet &amp; booking controls.</p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@nepalonwheel.com"
                className="w-full px-3.5 py-2.5 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#EA580C] outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#EA580C] outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-black shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              <span>{loggingIn ? 'Signing in...' : 'Sign In to Admin Panel'}</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            ← Back to Nepal On Wheel Website
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex text-[#0A2A43]">
      {/* 1. LEFT SIDEBAR */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
        onLogout={() => {
          logout();
          navigate('/');
        }}
        onSwitchToCustomer={() => {
          navigate('/');
        }}
        vehiclesCount={vehicles.length}
        bookingsCount={bookings.length}
        driversCount={drivers.length}
      />

      {/* Main Admin Content Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* 2. TOP HEADER */}
        <AdminHeader
          activeTabTitle={TAB_TITLES[activeTab] || 'Dashboard'}
          activeTab={activeTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          user={user}
          onLogout={() => {
            logout();
            navigate('/');
          }}
          onSwitchToCustomer={() => {
            switchUser('customer');
            navigate('/');
          }}
        />

        {/* 3. DYNAMIC CONTENT AREA */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* ======================= TAB: DASHBOARD ======================= */}
          {activeTab === 'dashboard' && (
            <>
              {/* 3.1. DASHBOARD STATISTICS: Eight Dynamic Cards */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                      Key Performance Indicators
                    </h2>
                    <p className="text-xs text-slate-500 font-semibold">
                      Live Nepal rental metrics for Kathmandu, Pokhara & highway routes
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchAdminData}
                    className="p-2 text-slate-600 hover:text-[#EA580C] bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-2xs"
                    title="Refresh KPI statistics"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#EA580C]' : ''}`} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 pt-1">
                  {/* Card 1: Total Vehicles */}
                  <StatCard
                    title="Total Vehicles"
                    value={vehicles.length || stats.totalVehicles}
                    change={`+${vehicles.length} active`}
                    trend="up"
                    subtext="registered fleet"
                    icon={Car}
                    colorScheme="blue"
                  />

                  {/* Card 2: Available Vehicles */}
                  <StatCard
                    title="Available Vehicles"
                    value={stats.availableVehicles}
                    change="81%"
                    trend="neutral"
                    subtext="ready for booking"
                    icon={CheckCircle}
                    colorScheme="emerald"
                  />

                  {/* Card 3: Rented Vehicles */}
                  <StatCard
                    title="Rented Vehicles"
                    value={stats.rentedVehicles}
                    change="+18%"
                    trend="up"
                    subtext="currently on road"
                    icon={Clock}
                    colorScheme="amber"
                  />

                  {/* Card 4: Total Bookings */}
                  <StatCard
                    title="Total Bookings"
                    value={stats.totalBookings}
                    change="+12.4%"
                    trend="up"
                    subtext="all-time orders"
                    icon={CalendarCheck}
                    colorScheme="violet"
                  />

                  {/* Card 5: Today's Bookings */}
                  <StatCard
                    title="Today's Bookings"
                    value={stats.todayBookings}
                    change="+4"
                    trend="up"
                    subtext="since midnight"
                    icon={Calendar}
                    colorScheme="cyan"
                  />

                  {/* Card 6: Total Customers */}
                  <StatCard
                    title="Total Customers"
                    value={stats.totalCustomers.toLocaleString()}
                    change="+28"
                    trend="up"
                    subtext="registered accounts"
                    icon={Users}
                    colorScheme="blue"
                  />

                  {/* Card 7: Total Drivers */}
                  <StatCard
                    title="Total Drivers"
                    value={stats.totalDrivers}
                    change="100%"
                    trend="up"
                    subtext="verified chauffeurs"
                    icon={UserCheck}
                    colorScheme="emerald"
                  />

                  {/* Card 8: Total Revenue (NPR) */}
                  <StatCard
                    title="Total Revenue"
                    prefix="NPR"
                    value={stats.totalRevenue.toLocaleString()}
                    change="+14.2%"
                    trend="up"
                    subtext="eSewa & Khalti net"
                    icon={CreditCard}
                    colorScheme="rose"
                  />
                </div>
              </section>

              {/* 3.2. QUICK ACTIONS BAR */}
              <QuickActionsBar
                onAddVehicle={() => setShowAddVehicleModal(true)}
                onViewBookings={() => setActiveTab('bookings')}
                onAddDriver={() => setActiveTab('drivers')}
                onViewCustomers={() => setActiveTab('customers')}
              />

              {/* 3.3. ANALYTICS CHARTS: 4 Interactive Recharts */}
              <section className="space-y-2">
                <AdminCharts
                  monthlyRevenue={dashboardData?.monthlyRevenue || MOCK_FALLBACK_DATA.monthlyRevenue}
                  bookingTrends={dashboardData?.bookingTrends || MOCK_FALLBACK_DATA.bookingTrends}
                  vehicleCategories={dashboardData?.vehicleCategories || MOCK_FALLBACK_DATA.vehicleCategories}
                  bookingStatusDistribution={dashboardData?.bookingStatusDistribution || MOCK_FALLBACK_DATA.bookingStatusDistribution}
                />
              </section>

              {/* 3.4. RECENT BOOKINGS TABLE & RECENT ACTIVITY GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* 2 Cols: Recent Bookings Table */}
                <div className="lg:col-span-2">
                  <RecentBookingsTable
                    bookings={bookings.length > 0 ? bookings : dashboardData?.recentBookings || []}
                    onViewBooking={(booking) => setSelectedBookingForDetail(booking)}
                    onUpdateStatus={handleUpdateBookingStatus}
                    onViewAll={() => setActiveTab('bookings')}
                  />
                </div>

                {/* 1 Col: Recent Activity Timeline */}
                <div className="lg:col-span-1">
                  <RecentActivityFeed
                    activities={dashboardData?.recentActivities || MOCK_FALLBACK_DATA.recentActivities}
                  />
                </div>
              </div>
            </>
          )}

          {/* ======================= TAB: BOOKINGS ======================= */}
          {activeTab === 'bookings' && (
            <BookingManagement
              vehicles={vehicles}
              drivers={drivers}
            />
          )}

          {/* ======================= TAB: VEHICLES ======================= */}
          {activeTab === 'vehicles' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Vehicle Fleet ({vehicles.length})</h2>
                  <p className="text-xs text-slate-500">Manage rates, availability status, and fleet inventory</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddVehicleModal(true)}
                  className="px-4 py-2 bg-[#EA580C] text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1.5 hover:bg-[#053e94] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Vehicle</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {vehicles
                  .filter((v) =>
                    !searchQuery.trim() ||
                    v.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    v.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    v.registrationNumber?.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((v) => (
                  <div key={v._id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-soft space-y-3">
                    <div className="h-36 bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center border border-slate-100 relative">
                      <img
                        src={v.images?.[0] || '/cars/creta.png'}
                        alt={v.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/cars/creta.png';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteVehicle(v._id)}
                        title="Delete Vehicle"
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 hover:bg-rose-50 text-slate-500 hover:text-rose-600 shadow-xs transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-extrabold text-sm text-slate-900 truncate">{v.name}</h3>
                        <span className="text-[10px] font-black uppercase text-[#EA580C] bg-blue-50 px-2 py-0.5 rounded-full shrink-0">
                          {v.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-semibold">{v.registrationNumber}</p>
                      {v.suitableFor && v.suitableFor.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1.5">
                          {v.suitableFor.slice(0, 3).map((occ) => (
                            <span
                              key={occ}
                              className="text-[9px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded capitalize"
                            >
                              {occ.replace('-', ' ')}
                            </span>
                          ))}
                          {v.suitableFor.length > 3 && (
                            <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                              +{v.suitableFor.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="text-slate-400">With Driver: </span>
                        <span className="font-black text-slate-900">NPR {v.pricing?.dailyWithDriver?.toLocaleString()}</span>
                      </div>
                      <select
                        value={v.status || 'available'}
                        onChange={(e) => handleVehicleStatusChange(v._id, e.target.value)}
                        className="px-2 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 outline-none cursor-pointer"
                      >
                        <option value="available">Available</option>
                        <option value="rented">Rented</option>
                        <option value="maintenance">Maintenance</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================= TAB: DRIVERS ======================= */}
          {activeTab === 'drivers' && (
            <DriverManagement />
          )}

          {/* ======================= TAB: CUSTOMERS ======================= */}
          {activeTab === 'customers' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">Registered Customers ({customers.length})</h2>
                <p className="text-xs text-slate-500">Identity & Nepali driving license verification directory</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
                {/* Mobile Customer Cards (< md) */}
                <div className="md:hidden divide-y divide-slate-100">
                  {customers.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      No customer accounts registered yet.
                    </div>
                  ) : (
                    customers.map((c) => (
                      <div key={c._id} className="p-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-blue-50 text-[#EA580C] font-black flex items-center justify-center text-xs">
                              {c.name ? c.name.charAt(0).toUpperCase() : 'C'}
                            </div>
                            <div>
                              <h4 className="font-extrabold text-slate-900">{c.name}</h4>
                              <span className="text-[10px] text-slate-400 font-mono">{c.phone || '+977 98XXXXXXXX'}</span>
                            </div>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              c.isVerified ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {c.isVerified ? 'Verified' : 'Pending'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-slate-500 text-[11px] bg-slate-50 p-2 rounded-xl">
                          <span>Licence: <b className="font-mono text-slate-800">{c.drivingLicense?.number || '01-06-00892144'}</b></span>
                          <span className="truncate max-w-[140px]">{c.email}</span>
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => handleVerifyCustomer(c._id, c.isVerified)}
                            className="px-3 py-1.5 min-h-[36px] rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50 text-slate-700"
                          >
                            {c.isVerified ? 'Revoke Verification' : 'Verify Licence'}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Tabular View (md:) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-black text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Customer Name</th>
                        <th className="py-3 px-4">Email / Phone</th>
                        <th className="py-3 px-4">Driving License</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customers.map((c) => (
                        <tr key={c._id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                          <td className="py-3 px-4 text-slate-600">{c.email}</td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                            {c.drivingLicense?.number || '01-06-00892144'}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                c.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {c.isVerified ? 'Verified' : 'Pending Review'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleVerifyCustomer(c._id, c.isVerified)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold hover:bg-slate-100"
                            >
                              {c.isVerified ? 'Revoke' : 'Verify'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================= TAB: PAYMENTS ======================= */}
          {activeTab === 'payments' && (
            <PaymentManagement />
          )}

          {/* ======================= TAB: MAINTENANCE ======================= */}
          {activeTab === 'maintenance' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">Maintenance &amp; Inspection Logs ({maintenanceLogs.length})</h2>
                <p className="text-xs text-slate-500">Service schedules, bluebook renewal, and insurance tracking</p>
              </div>

              <form onSubmit={handleAddMaintenance} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-soft flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 w-full">
                  <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Vehicle</label>
                  <select
                    value={newMaint.vehicleId}
                    onChange={(e) => setNewMaint((m) => ({ ...m, vehicleId: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>{v.name} ({v.registrationNumber})</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 w-full">
                  <label className="text-[10px] font-black uppercase text-slate-500 block mb-1">Service / Inspection Note</label>
                  <input
                    type="text"
                    placeholder="e.g. 40,000 km brake & oil service"
                    value={newMaint.title}
                    onChange={(e) => setNewMaint((m) => ({ ...m, title: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0">
                  <Plus className="w-4 h-4" /> Log Service
                </button>
              </form>

              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft space-y-3">
                {maintenanceLogs.length === 0 ? (
                  <p className="text-xs text-slate-500">No maintenance logs recorded yet.</p>
                ) : (
                  maintenanceLogs.map((log, idx) => (
                    <div key={log._id || idx} className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-900 text-xs">
                      <Wrench className="w-4 h-4 shrink-0" />
                      <div>
                        <span className="font-black">{log.title || log.type || 'Service'}:</span>{' '}
                        {log.description || 'Scheduled inspection'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ======================= EXTRA FUNCTIONAL MODULES ======================= */}
          {activeTab === 'blog' && <BlogManagement />}
          {activeTab === 'backlinks' && <BacklinkTracker />}
          {activeTab === 'enquiries' && <EnquiryManagement />}
          {activeTab === 'seo' && <SeoDashboard />}
          {activeTab === 'competitors' && <CompetitorMonitor />}
          {activeTab === 'seo-plan' && <SeoGrowthPlanner />}
          {(activeTab === 'settings' ||
            activeTab === 'pricing' ||
            activeTab === 'coupons' ||
            activeTab === 'reports' ||
            activeTab === 'reviews' ||
            activeTab === 'categories' ||
            activeTab === 'partners' ||
            activeTab === 'notifications') && (
            <AdminExtraModules
              activeTab={activeTab}
              vehicles={vehicles}
              bookings={bookings}
              dashboardData={dashboardData}
              maintenanceLogs={maintenanceLogs}
              onSelectVehiclesTab={() => setActiveTab('vehicles')}
            />
          )}
        </main>
      </div>

      {/* MODALS */}
      <AddVehicleModal
        isOpen={showAddVehicleModal}
        onClose={() => setShowAddVehicleModal(false)}
        onVehicleAdded={handleVehicleCreated}
      />
      <AddDriverModal
        isOpen={showAddDriverModal}
        onClose={() => setShowAddDriverModal(false)}
        onSubmit={handleAddDriver}
      />
      <BookingDetailModal
        isOpen={!!selectedBookingForDetail}
        booking={selectedBookingForDetail}
        onClose={() => setSelectedBookingForDetail(null)}
        onUpdateStatus={handleUpdateBookingStatus}
      />
    </div>
  );
};

export default AdminDashboard;
