import { FiDollarSign, FiDownload, FiCreditCard, FiPieChart } from 'react-icons/fi';

const AdminEarnings = () => {
  // Mock data
  const transactions = [
    { id: 1, date: '2023-06-15', user: 'Ahmed Ben Salah', amount: 'TND 120', type: 'Course Purchase', status: 'completed' },
    { id: 2, date: '2023-06-14', user: 'Fatma Ben Ammar', amount: 'TND 85', type: 'Subscription', status: 'completed' },
    { id: 3, date: '2023-06-14', user: 'Mohamed Trabelsi', amount: 'TND 60', type: 'Course Purchase', status: 'pending' },
    { id: 4, date: '2023-06-13', user: 'Samira Dridi', amount: 'TND 150', type: 'Bundle Purchase', status: 'completed' },
  ];

  const earningsStats = [
    { name: 'Total Revenue', value: 'TND 12,450' },
    { name: 'This Month', value: 'TND 3,250' },
    { name: 'Pending Payouts', value: 'TND 1,120' },
    { name: 'Avg. per User', value: 'TND 42' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <FiDollarSign className="mr-2" /> Earnings & Reports
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {earningsStats.map((stat, index) => (
          <div key={index} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <h3 className="text-sm font-medium text-gray-500 truncate">{stat.name}</h3>
              <p className="mt-1 text-2xl font-semibold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Transactions */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
            <FiCreditCard className="mr-2" /> Recent Transactions
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(transaction.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {transaction.user}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transaction.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transaction.amount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      transaction.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reports */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
            <FiPieChart className="mr-2" /> Generate Reports
          </h3>
        </div>
        <div className="px-4 py-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="bg-white border border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50">
              <FiDownload className="mx-auto h-8 w-8 text-gray-400" />
              <p className="mt-2 text-sm font-medium text-gray-900">Monthly Earnings</p>
            </button>
            <button className="bg-white border border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50">
              <FiDownload className="mx-auto h-8 w-8 text-gray-400" />
              <p className="mt-2 text-sm font-medium text-gray-900">User Growth</p>
            </button>
            <button className="bg-white border border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50">
              <FiDownload className="mx-auto h-8 w-8 text-gray-400" />
              <p className="mt-2 text-sm font-medium text-gray-900">Course Performance</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEarnings;