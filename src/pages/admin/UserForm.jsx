import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave, FiArrowLeft, FiUser, FiMail, FiLock, FiShield } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';

const UserForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { signup, getUserData, updateProfile } = useAuth();
  const [successMessage, setSuccessMessage] = useState('');

  const [user, setUser] = useState({
    fullname: '',
    username: '',
    email: '',
    role: 'user',
    status: 'active',
    password: '',
    confirmPassword: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const fetchUserData = async () => {
        try {
          const userData = await getUserData();
          setUser({
            fullname: userData.fullName || '',
            username: userData.username || '',
            email: userData.email || '',
            role: userData.role || 'user',
            status: userData.status || 'active',
            phone: userData.phone || '',
            password: '',
            confirmPassword: ''
          });
        } catch (error) {
          console.error('Error fetching user data:', error);
          // Handle error (maybe redirect or show message)
        }
      };
      fetchUserData();
    }
  }, [id, isEditMode, getUserData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!user.fullname) newErrors.fullname = 'Full name is required';
    if (!user.username) newErrors.username = 'Username is required';
    if (!user.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(user.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!isEditMode && !user.password) {
      newErrors.password = 'Password is required';
    } else if (!isEditMode && user.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!isEditMode && user.password !== user.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!user.phone) newErrors.phone = 'Phone number is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      if (isEditMode) {
        // Update existing user
        const profileData = {
          full_name: user.fullname,
          email: user.email,
          phone: user.phone,
          // Add other fields as needed
        };
        await updateProfile(profileData);
      } else {
        // Create new user
        const result = await signup({
          fullname: user.fullname,
          username: user.username,
          password: user.password,
          email: user.email,
          phone: user.phone,
          role: user.role
        });

        if (!result.success) {
          throw new Error(result.error || 'Signup failed');
        }
      }
      setSuccessMessage('User created successfully!');
      // navigate('/admin/users');
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors(prev => ({
        ...prev,
        form: error.message || 'An error occurred. Please try again.'
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditMode ? 'Edit User' : 'Create New User'}
        </h1>
        <button
          onClick={() => navigate('/admin/users')}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
        >
          <FiArrowLeft className="mr-2" /> Back to Users
        </button>
      </div>
      {successMessage && (
  <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-md">
    {successMessage}
  </div>
)}
      {errors.form && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-md">
          {errors.form}
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <form onSubmit={handleSubmit} className="divide-y divide-gray-200">
          <div className="px-4 py-5 sm:p-6">
            <div className="space-y-6">
              <div>
                <label htmlFor="fullname" className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="fullname"
                    id="fullname"
                    className={`focus:ring-teal-500 focus:border-teal-500 block w-full pl-10 sm:text-sm border ${
                      errors.fullname ? 'border-red-300' : 'border-gray-300'
                    } rounded-md p-2`}
                    value={user.fullname}
                    onChange={handleChange}
                  />
                </div>
                {errors.fullname && <p className="mt-2 text-sm text-red-600">{errors.fullname}</p>}
              </div>

              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                  Username
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="username"
                    id="username"
                    className={`focus:ring-teal-500 focus:border-teal-500 block w-full pl-10 sm:text-sm border ${
                      errors.username ? 'border-red-300' : 'border-gray-300'
                    } rounded-md p-2`}
                    value={user.username}
                    onChange={handleChange}
                    disabled={isEditMode}
                  />
                </div>
                {errors.username && <p className="mt-2 text-sm text-red-600">{errors.username}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    className={`focus:ring-teal-500 focus:border-teal-500 block w-full pl-10 sm:text-sm border ${
                      errors.email ? 'border-red-300' : 'border-gray-300'
                    } rounded-md p-2`}
                    value={user.email}
                    onChange={handleChange}
                  />
                </div>
                {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <input
                    type="tel"
                    name="phone"
                    id="phone"
                    className={`focus:ring-teal-500 focus:border-teal-500 block w-full sm:text-sm border ${
                      errors.phone ? 'border-red-300' : 'border-gray-300'
                    } rounded-md p-2`}
                    value={user.phone}
                    onChange={handleChange}
                  />
                </div>
                {errors.phone && <p className="mt-2 text-sm text-red-600">{errors.phone}</p>}
              </div>

              {!isEditMode && (
                <>
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiLock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="password"
                        name="password"
                        id="password"
                        className={`focus:ring-teal-500 focus:border-teal-500 block w-full pl-10 sm:text-sm border ${
                          errors.password ? 'border-red-300' : 'border-gray-300'
                        } rounded-md p-2`}
                        value={user.password}
                        onChange={handleChange}
                      />
                    </div>
                    {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                      Confirm Password
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiLock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="password"
                        name="confirmPassword"
                        id="confirmPassword"
                        className={`focus:ring-teal-500 focus:border-teal-500 block w-full pl-10 sm:text-sm border ${
                          errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                        } rounded-md p-2`}
                        value={user.confirmPassword}
                        onChange={handleChange}
                      />
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-2 text-sm text-red-600">{errors.confirmPassword}</p>
                    )}
                  </div>
                </>
              )}

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                  Role
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiShield className="h-5 w-5 text-gray-400" />
                  </div>
                  <select
                    name="role"
                    id="role"
                    className="focus:ring-teal-500 focus:border-teal-500 block w-full pl-10 sm:text-sm border border-gray-300 rounded-md p-2"
                    value={user.role}
                    onChange={handleChange}
                    disabled={isEditMode}
                  >
                    <option value="admin">Admin</option>
                    <option value="mentor">Host</option>
                    <option value="user">Candidate</option>
                  </select>
                </div>
              </div>

              {isEditMode && (
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <div className="mt-1">
                    <select
                      name="status"
                      id="status"
                      className="focus:ring-teal-500 focus:border-teal-500 block w-full sm:text-sm border border-gray-300 rounded-md p-2"
                      value={user.status}
                      onChange={handleChange}
                    >
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="px-4 py-4 sm:px-6 bg-gray-50 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <FiSave className="mr-2" />
              {isSubmitting ? 'Saving...' : isEditMode ? 'Update User' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;