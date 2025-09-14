import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiUpload, FiX } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/api';

const MentorCreateCoursePage = () => {
  const { getUserId } = useAuth();
  const navigate = useNavigate();
  
  const [courseData, setCourseData] = useState({
    name: '',
    description: '',
    category: '',
    level: 'BEGINNER', // Default to BEGINNER to match enum
    price: 0,
    thumbnail: null,
    thumbnailPreview: '',
    modulesDto: [] ,
    cart_id: 0 // Initialize cartId to 0
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCourseData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCourseData(prev => ({
        ...prev,
        thumbnail: file,
        thumbnailPreview: URL.createObjectURL(file)
      }));
    }
  };

  const removeThumbnail = () => {
    setCourseData(prev => ({
      ...prev,
      thumbnail: null,
      thumbnailPreview: ''
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!courseData.name.trim()) newErrors.name = 'Name is required';
    if (!courseData.description.trim()) newErrors.description = 'Description is required';
    if (!courseData.category) newErrors.category = 'Category is required';
    if (courseData.price < 0) newErrors.price = 'Price must be positive';
    if (!courseData.thumbnail) newErrors.thumbnail = 'Thumbnail is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const hostId = getUserId();
      console.log('Creating course with hostId:', hostId); // Debug log
      
      if (!hostId) {
        throw new Error('User ID not found - please ensure you are logged in');
      }
      
      // Prepare the course DTO
      const courseDto = {
        name: courseData.name,
        description: courseData.description,
        category: courseData.category.toUpperCase(), // Convert to uppercase to match enum
        level: courseData.level,
        price: courseData.price,
        modulesDto: courseData.modulesDto,
        cart_id : 0
      };
      
      // Create the course
      const createResponse = await api.post(`/api/courses/createCourse/${hostId}`, courseDto);
      const createdCourse = createResponse.data;
      console.log('Course created successfully:', createdCourse);
      
      // // Upload thumbnail if it exists
      // if (courseData.thumbnail) {
      //   const formData = new FormData();
      //   formData.append('file', courseData.thumbnail);
        
      //   await api.post(`/api/courses/${createdCourse.id}/upload-image`, formData, {
      //     headers: {
      //       'Content-Type': 'multipart/form-data'
      //     }
      //   });
      // }
      
      // Success - redirect to courses page
      navigate('/mentor/courses');
    } catch (error) {
      console.error('Error creating course:', error);
      setSubmitError(error.message || 'Failed to create course. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <Link to="/mentor/courses" className="inline-flex items-center text-teal-600 hover:text-teal-800">
            <FiArrowLeft className="mr-2" /> Back to Courses
          </Link>
        </div>
        
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-teal-700 px-6 py-8 sm:py-12 sm:px-10">
            <h1 className="text-3xl font-bold text-white">Create New Course</h1>
            <p className="mt-2 text-teal-100">Fill in the details to create your new course</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 sm:p-10">
            {submitError && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
                <p>{submitError}</p>
              </div>
            )}
            
            <div className="space-y-8">
              {/* Course Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Course Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={courseData.name}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full border ${errors.name ? 'border-red-300' : 'border-gray-300'} rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500`}
                />
                {errors.name && <p className="mt-2 text-sm text-red-600">{errors.name}</p>}
              </div>
              
              {/* Course Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Course Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="4"
                  value={courseData.description}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full border ${errors.description ? 'border-red-300' : 'border-gray-300'} rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500`}
                ></textarea>
                {errors.description && <p className="mt-2 text-sm text-red-600">{errors.description}</p>}
              </div>
              
              {/* Course Category and Level */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={courseData.category}
                    onChange={handleInputChange}
                    className={`mt-1 block w-full border ${errors.category ? 'border-red-300' : 'border-gray-300'} rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500`}
                  >
                    <option value="">Select a category</option>
             
                    <option value="DATA">Data</option>
                    <option value="DEVELOPMENT">Development</option>
                    <option value="BUSINESS">Business</option>
                    <option value="CLOUD">Cloud</option>
                    <option value="NETWORK">Network</option>
                  </select>
                  {errors.category && <p className="mt-2 text-sm text-red-600">{errors.category}</p>}
                </div>
                <div>
                  <label htmlFor="level" className="block text-sm font-medium text-gray-700">
                    Level *
                  </label>
                  <select
                    id="level"
                    name="level"
                    value={courseData.level}
                    onChange={handleInputChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  >
                    {/* These should match your Level enum values */}
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                </div>
              </div>
              
              {/* Course Price */}
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                  Price (TND) *
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  min="0"
                  value={courseData.price}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full border ${errors.price ? 'border-red-300' : 'border-gray-300'} rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500`}
                />
                {errors.price && <p className="mt-2 text-sm text-red-600">{errors.price}</p>}
              </div>
              
              {/* Course Thumbnail */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Course Thumbnail *
                </label>
                {courseData.thumbnailPreview ? (
                  <div className="mt-2 relative">
                    <img src={courseData.thumbnailPreview} alt="Course thumbnail preview" className="h-48 w-full object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={removeThumbnail}
                      className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                    >
                      <FiX className="h-5 w-5 text-gray-600" />
                    </button>
                  </div>
                ) : (
                  <div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 ${errors.thumbnail ? 'border-red-300' : 'border-gray-300'} border-dashed rounded-md`}>
                    <div className="space-y-1 text-center">
                      <div className="flex text-sm text-gray-600 justify-center">
                        <label
                          htmlFor="thumbnail"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-teal-600 hover:text-teal-500 focus-within:outline-none"
                        >
                          <span>Upload a file</span>
                          <input
                            id="thumbnail"
                            name="thumbnail"
                            type="file"
                            className="sr-only"
                            accept="image/*"
                            onChange={handleThumbnailChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  </div>
                )}
                {errors.thumbnail && <p className="mt-2 text-sm text-red-600">{errors.thumbnail}</p>}
              </div>
              
              {/* Form Actions */}
              <div className="pt-6 border-t border-gray-200 flex justify-end">
                <Link
                  to="/mentor/courses"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 mr-3"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                >
                  {isSubmitting ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MentorCreateCoursePage;