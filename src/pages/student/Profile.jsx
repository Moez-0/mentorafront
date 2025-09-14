import { useState, useEffect } from 'react';
import { FiEdit, FiUser, FiMail, FiPhone, FiCalendar } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/api';

const ProfilePage = () => {
  // Configuration
  const BACKEND_URL = 'http://localhost:9009';
  const DEFAULT_AVATAR = '/avatar-default.svg';

  // State management
  const [editMode, setEditMode] = useState(false);
  const { 
    user, 
    accessToken,
    getUserProfile, 
    getUserData, 
    updateProfile 
  } = useAuth();
  const [profile, setProfile] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    avatar: null,
    urlAvatar: ''
  });
  const [avatarBlobUrl, setAvatarBlobUrl] = useState('');

  // Function to fetch image as blob with authorization
  const fetchImageAsBlob = async (imagePath) => {
    if (!imagePath) return null;
    
    try {
      // Normalize path
      const normalizedPath = imagePath.replace(/\\/g, '/').replace(/^uploads\//, '');
      const imageUrl = `${BACKEND_URL}/uploads/files/${normalizedPath}`;
      
      const response = await fetch(imageUrl, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      console.log("response "+response);
      if (!response.ok) {
        console.log(response);
        throw new Error('Failed to fetch image');
        
      }

      const blob = await response.blob();
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('Error fetching image:', error);
      return null;
    }
  };

  // Format avatar URL helper function
  const formatAvatarUrl = async (url) => {
    if (!url) return DEFAULT_AVATAR;
    
    // Check if URL is already absolute
    if (url.startsWith('http')) {
      return url;
    }

    // Try to fetch as blob if we have a token
    if (accessToken) {
      try {
        const blobUrl = await fetchImageAsBlob(url);
        console.log(blobUrl);
        if (blobUrl) return blobUrl;
      } catch (error) {
        console.error('Failed to fetch image as blob, falling back to direct URL', error);
      }
    }
    
    // Fallback to direct URL
    const normalizedPath = url.replace(/\\/g, '/').replace(/^uploads\//, '');
    return `${BACKEND_URL}/uploads/files/${normalizedPath}`;
  };

  // Fetch user data
  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const [profileData, userData] = await Promise.all([
          getUserProfile(),
          getUserData()
        ]);
        
        if (!isMounted) return;
        
        setProfile(profileData);
        setUserData(userData);
        
        // Get avatar URL
        const avatarUrl = await formatAvatarUrl(profileData.urlAvatar);
        
        setFormData({
          fullName: profileData.fullName || '',
          phone: profileData.phone || '',
          avatar: null,
          urlAvatar: avatarUrl || DEFAULT_AVATAR
        });

        // Store blob URL separately to revoke it later
        if (avatarUrl && avatarUrl.startsWith('blob:')) {
          setAvatarBlobUrl(avatarUrl);
        }
      } catch (error) {
        if (isMounted) {
          console.error("Error fetching data:", error);
          setMessage({
            text: 'Failed to load profile data',
            type: 'error'
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchData();

    // Cleanup function
    return () => {
      isMounted = false;
      if (avatarBlobUrl) {
        URL.revokeObjectURL(avatarBlobUrl);
      }
    };
  }, [getUserProfile, getUserData, accessToken]);

  // Event handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setFormData(prev => ({
        ...prev,
        avatar: file,
        urlAvatar: URL.createObjectURL(file)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedProfile = await updateProfile({
        fullName: formData.fullName,
        phone: formData.phone,
        avatar: formData.avatar
      });
      
      // Get new avatar URL
      const avatarUrl = await formatAvatarUrl(updatedProfile.urlAvatar);
      
      setProfile(updatedProfile);
      setFormData(prev => ({
        ...prev,
        urlAvatar: avatarUrl || DEFAULT_AVATAR
      }));
      
      // Clean up previous blob URL if it exists
      if (avatarBlobUrl) {
        URL.revokeObjectURL(avatarBlobUrl);
      }
      
      // Store new blob URL if it's a blob
      if (avatarUrl && avatarUrl.startsWith('blob:')) {
        setAvatarBlobUrl(avatarUrl);
      }
      
      setEditMode(false);
      setMessage({ 
        text: 'Profile updated successfully!', 
        type: 'success' 
      });
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage({
        text: error.response?.data?.message || 'Failed to update profile',
        type: 'error'
      });
    }
  };

  // Loading and error states
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile || !userData) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pt-20">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Message Alert */}
        {message.text && (
          <div className={`mb-4 p-4 rounded ${
            message.type === 'success' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {message.text}
          </div>
        )}
        
        {/* Profile Card */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-500 to-teal-700 px-6 py-8 relative">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-white">My Profile</h1>
              <button
                onClick={() => setEditMode(!editMode)}
                className="flex items-center px-4 py-2 bg-white bg-opacity-20 rounded-md text-teal-500 hover:bg-opacity-30 transition"
              >
                <FiEdit className="mr-2" />
                {editMode ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
          </div>
          
          {/* Profile Content */}
          <div className="px-6 py-8">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Left Column - Avatar */}
              <div className="md:w-1/3 flex flex-col items-center">
                <div className="relative mb-4">
                  <img
                    className="h-32 w-32 rounded-full border-4 border-white shadow-lg object-cover"
                    src={formData.urlAvatar}
                    alt="Profile"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = DEFAULT_AVATAR;
                    }}
                  />
                  {editMode && (
                    <label className="absolute bottom-0 right-0 bg-teal-500 text-white p-2 rounded-full shadow-md hover:bg-teal-600 transition cursor-pointer">
                      <FiEdit className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  {profile.fullName || 'No name'}
                </h2>
                <p className="text-gray-600">@{userData.username}</p>
              </div>

              {/* Right Column - Profile Info */}
              <div className="md:w-2/3">
                {editMode ? (
                  // Edit Form
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                      />
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setEditMode(false)}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                ) : (
                  // View Mode
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <FiUser className="h-5 w-5 text-teal-500 mt-1" />
                      <div className="ml-4">
                        <h3 className="text-sm font-medium text-gray-500">
                          Full Name
                        </h3>
                        <p className="mt-1 text-gray-900">
                          {profile.fullName || 'Not provided'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <FiMail className="h-5 w-5 text-teal-500 mt-1" />
                      <div className="ml-4">
                        <h3 className="text-sm font-medium text-gray-500">
                          Email
                        </h3>
                        <p className="mt-1 text-gray-900">
                          {userData.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <FiPhone className="h-5 w-5 text-teal-500 mt-1" />
                      <div className="ml-4">
                        <h3 className="text-sm font-medium text-gray-500">
                          Phone
                        </h3>
                        <p className="mt-1 text-gray-900">
                          {profile.phone || 'Not provided'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <FiCalendar className="h-5 w-5 text-teal-500 mt-1" />
                      <div className="ml-4">
                        <h3 className="text-sm font-medium text-gray-500">
                          Member Since
                        </h3>
                        <p className="mt-1 text-gray-900">
                          {new Date(profile.dateOfCreationAccount).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;