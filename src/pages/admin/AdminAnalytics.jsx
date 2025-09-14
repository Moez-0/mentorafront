import { useState, useEffect } from 'react';
import { FiBarChart2, FiUsers, FiBook, FiDollarSign, FiCalendar } from 'react-icons/fi';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../../api/api';
import { useAuth } from '../../contexts/AuthContext';

const AdminAnalytics = () => {
  const { accessToken } = useAuth();
  const [currentUsers, setCurrentUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock data - you can replace these with real API calls if needed
  const userGrowthData = [
    { name: 'Jan', users: 400 },
    { name: 'Feb', users: 600 },
    { name: 'Mar', users: 800 },
    { name: 'Apr', users: 1000 },
    { name: 'May', users: 1200 },
    { name: 'Jun', users: 1500 },
  ];

  const revenueData = [
    { name: 'Jan', revenue: 2400 },
    { name: 'Feb', revenue: 3200 },
    { name: 'Mar', revenue: 4500 },
    { name: 'Apr', revenue: 3800 },
    { name: 'May', revenue: 5200 },
    { name: 'Jun', revenue: 6800 },
  ];

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await api.get('/users', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        setCurrentUsers(response.data);
        setTotalUsers(response.data.length);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch users');
        console.error('Error fetching users:', err);
      } finally {
        setLoading(false);
      }
    };

    if (accessToken) {
      fetchUsers();
    }
  }, [accessToken]);

  const stats = [
    { id: 1, name: 'Total Users', value: totalUsers, icon: FiUsers, change: '+12%', changeType: 'positive' },
    { id: 2, name: 'Active Courses', value: '48', icon: FiBook, change: '+5', changeType: 'positive' },
    { id: 3, name: 'Monthly Revenue', value: 'TND 800', icon: FiDollarSign, change: '+18%', changeType: 'positive' },
    { id: 4, name: 'Avg. Session', value: '32 mins', icon: FiCalendar, change: '+2%', changeType: 'positive' },
  ];

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">Loading analytics data...</div>;
  }

  if (error) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <FiBarChart2 className="mr-2" /> Platform Analytics
      </h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.id} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <stat.icon className="h-6 w-6 text-teal-500" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                    <dd>
                      <div className="text-lg font-medium text-gray-900">{stat.value}</div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
            <div className={`bg-gray-50 px-5 py-3 ${stat.changeType === 'positive' ? 'text-teal-700' : 'text-red-700'}`}>
              <div className="text-sm">
                <span className="font-medium">{stat.change}</span> from last month
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-medium text-gray-900 mb-4">User Growth</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="users" stroke="#0d9488" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Revenue</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#0d9488" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Platform Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-500">Avg. Course Rating</h3>
            <p className="text-2xl font-semibold text-gray-900">4.7/5</p>
          </div>
          <div className="border rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-500">Completion Rate</h3>
            <p className="text-2xl font-semibold text-gray-900">72%</p>
          </div>
          <div className="border rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-500">Active Sessions</h3>
            <p className="text-2xl font-semibold text-gray-900">143</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;