import { useState } from 'react';
import { FiSettings, FiSave, FiShield, FiMail, FiGlobe, FiCreditCard } from 'react-icons/fi';

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    siteName: 'Mentora',
    siteEmail: 'admin@mentora.fr',
    currency: 'TND',
    maintenanceMode: false,
    enablePayments: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Save settings to API
    console.log('Saving settings:', settings);
    alert('Settings saved successfully!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <FiSettings className="mr-2" /> System Settings
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8 divide-y divide-gray-200">
        {/* General Settings */}
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <FiGlobe className="mr-2" /> General Settings
            </h2>
            <p className="mt-1 text-sm text-gray-500">Configure basic platform settings</p>
          </div>

          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-3">
              <label htmlFor="siteName" className="block text-sm font-medium text-gray-700">
                Site Name
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  name="siteName"
                  id="siteName"
                  value={settings.siteName}
                  onChange={handleChange}
                  className="shadow-sm focus:ring-teal-500 focus:border-teal-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="siteEmail" className="block text-sm font-medium text-gray-700">
                Admin Email
              </label>
              <div className="mt-1">
                <input
                  type="email"
                  name="siteEmail"
                  id="siteEmail"
                  value={settings.siteEmail}
                  onChange={handleChange}
                  className="shadow-sm focus:ring-teal-500 focus:border-teal-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
                Currency
              </label>
              <div className="mt-1">
                <select
                  id="currency"
                  name="currency"
                  value={settings.currency}
                  onChange={handleChange}
                  className="shadow-sm focus:ring-teal-500 focus:border-teal-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                >
                  <option>TND</option>
                  <option>USD</option>
                  <option>EUR</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-6">
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="maintenanceMode"
                    name="maintenanceMode"
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={handleChange}
                    className="focus:ring-teal-500 h-4 w-4 text-teal-600 border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="maintenanceMode" className="font-medium text-gray-700">
                    Maintenance Mode
                  </label>
                  <p className="text-gray-500">When enabled, only admins can access the site</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Settings */}
        <div className="pt-8">
          <div>
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <FiCreditCard className="mr-2" /> Payment Settings
            </h2>
            <p className="mt-1 text-sm text-gray-500">Configure payment gateway and settings</p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-6">
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="enablePayments"
                    name="enablePayments"
                    type="checkbox"
                    checked={settings.enablePayments}
                    onChange={handleChange}
                    className="focus:ring-teal-500 h-4 w-4 text-teal-600 border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="enablePayments" className="font-medium text-gray-700">
                    Enable Payments
                  </label>
                  <p className="text-gray-500">Allow users to purchase courses and subscriptions</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="pt-8">
          <div>
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <FiShield className="mr-2" /> Security Settings
            </h2>
            <p className="mt-1 text-sm text-gray-500">Configure platform security options</p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-6">
              <label htmlFor="passwordPolicy" className="block text-sm font-medium text-gray-700">
                Password Policy
              </label>
              <select
                id="passwordPolicy"
                name="passwordPolicy"
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm rounded-md"
                defaultValue="medium"
              >
                <option value="low">Low (6+ characters)</option>
                <option value="medium">Medium (8+ characters with mix)</option>
                <option value="high">High (12+ characters with complexity)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-5">
          <div className="flex justify-end">
            <button
              type="submit"
              className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <FiSave className="mr-2" /> Save Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;