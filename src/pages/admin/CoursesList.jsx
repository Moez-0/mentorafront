import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiPlus, FiSearch, FiEdit2, FiTrash2, FiUsers, FiStar, FiFilter, FiX, FiChevronDown } from 'react-icons/fi';

const CoursesList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: 'all',
    status: 'all',
    sort: 'newest'
  });
  // Mock data - replace with API call
  const courses = Array.from({ length: 15 }, (_, i) => ({
    id: i + 1,
    title: `Course ${i + 1}: ${i % 3 === 0 ? 'Web Development' : i % 2 === 0 ? 'UX Design' : 'Business Strategy'}`,
    description: `This is a comprehensive course about`,
    category: i % 3 === 0 ? 'Development' : i % 2 === 0 ? 'Design' : 'Business',
    students: Math.floor(Math.random() * 100) + 10,
    rating: (Math.random() * 1 + 4).toFixed(1),
    status: i % 4 === 0 ? 'draft' : 'published',
    thumbnail: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    lastUpdated: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString()
  }));

  const categories = ['All', 'Development', 'Design', 'Business'];
  const statuses = ['All', 'Published', 'Draft'];
  const sortOptions = [
    { value: 'newest', label: 'Newest' },
    { value: 'oldest', label: 'Oldest' },
    { value: 'popular', label: 'Most Students' },
    { value: 'rating', label: 'Highest Rated' }
  ];

  const filteredCourses = courses
    .filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          course.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = filters.category === 'all' || 
                            course.category.toLowerCase() === filters.category.toLowerCase();
      
      const matchesStatus = filters.status === 'all' || 
                          (filters.status === 'published' && course.status === 'published') ||
                          (filters.status === 'draft' && course.status === 'draft');
      
      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      switch (filters.sort) {
        case 'oldest':
          return new Date(a.lastUpdated) - new Date(b.lastUpdated);
        case 'popular':
          return b.students - a.students;
        case 'rating':
          return b.rating - a.rating;
        default: // newest
          return new Date(b.lastUpdated) - new Date(a.lastUpdated);
      }
    });

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const FilterDropdown = ({ title, options, filterKey }) => {
    const [open, setOpen] = useState(false);
    
    return (
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className={`flex items-center justify-between px-4 py-2 rounded-lg border ${
            filters[filterKey] !== 'all' ? 'border-teal-500 bg-teal-50' : 'border-gray-200'
          } transition-colors`}
        >
          <span className="text-sm font-medium">
            {title}: {filters[filterKey] === 'all' ? 'All' : filters[filterKey]}
          </span>
          <FiChevronDown className="ml-2" />
        </button>
        
        {open && (
          <div className="absolute z-10 mt-1 w-48 bg-white rounded-md shadow-lg py-1">
            {options.map(option => (
              <button
                key={option}
                onClick={() => {
                  handleFilterChange(filterKey, option.toLowerCase());
                  setOpen(false);
                }}
                className={`block w-full text-left px-4 py-2 text-sm ${
                  filters[filterKey] === option.toLowerCase() ? 
                  'bg-teal-100 text-teal-800' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <FiBook className="mr-2" /> Course Management
        </h1>
        <Link
          to="/admin/courses/new"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700"
        >
          <FiPlus className="mr-2" /> Add Course
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          {/* Search */}
          <div className="relative rounded-md shadow-sm flex-grow max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="focus:ring-teal-500 focus:border-teal-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md p-2 border"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Mobile filter button */}
          <button
            type="button"
            className="md:hidden flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <FiFilter className="mr-2" />
            Filters
          </button>

          {/* Desktop filters */}
          <div className="hidden md:flex items-center space-x-4">
            <FilterDropdown title="Category" options={categories} filterKey="category" />
            <FilterDropdown title="Status" options={statuses} filterKey="status" />
            
            {/* Sort dropdown */}
            <div className="relative">
              <select
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="appearance-none pl-4 pr-10 py-2 rounded-lg border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <FiChevronDown className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Active filters */}
        {(filters.category !== 'all' || filters.status !== 'all') && (
          <div className="mt-4 flex flex-wrap gap-2">
            {filters.category !== 'all' && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                Category: {filters.category}
                <button
                  onClick={() => handleFilterChange('category', 'all')}
                  className="ml-1.5 inline-flex text-teal-600 hover:text-teal-900"
                >
                  <FiX className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.status !== 'all' && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                Status: {filters.status}
                <button
                  onClick={() => handleFilterChange('status', 'all')}
                  className="ml-1.5 inline-flex text-teal-600 hover:text-teal-900"
                >
                  <FiX className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Mobile filters */}
      <div className={`fixed inset-0 z-40 md:hidden ${mobileFiltersOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setMobileFiltersOpen(false)}></div>
        <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white shadow-xl overflow-y-auto">
          <div className="p-4 flex items-center justify-between border-b">
            <h2 className="text-lg font-medium text-gray-900">Filters</h2>
            <button onClick={() => setMobileFiltersOpen(false)} className="text-gray-400 hover:text-gray-500">
              <FiX className="h-6 w-6" />
            </button>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-900">Category</h3>
              <div className="mt-2 space-y-2">
                {categories.map(cat => (
                  <div key={cat} className="flex items-center">
                    <input
                      id={`mobile-category-${cat}`}
                      name="category"
                      type="radio"
                      checked={filters.category === cat.toLowerCase()}
                      onChange={() => handleFilterChange('category', cat.toLowerCase())}
                      className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300"
                    />
                    <label htmlFor={`mobile-category-${cat}`} className="ml-3 text-sm text-gray-700">
                      {cat}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-900">Status</h3>
              <div className="mt-2 space-y-2">
                {statuses.map(status => (
                  <div key={status} className="flex items-center">
                    <input
                      id={`mobile-status-${status}`}
                      name="status"
                      type="radio"
                      checked={filters.status === status.toLowerCase()}
                      onChange={() => handleFilterChange('status', status.toLowerCase())}
                      className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300"
                    />
                    <label htmlFor={`mobile-status-${status}`} className="ml-3 text-sm text-gray-700">
                      {status}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-900">Sort By</h3>
              <div className="mt-2 space-y-2">
                {sortOptions.map(option => (
                  <div key={option.value} className="flex items-center">
                    <input
                      id={`mobile-sort-${option.value}`}
                      name="sort"
                      type="radio"
                      checked={filters.sort === option.value}
                      onChange={() => handleFilterChange('sort', option.value)}
                      className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300"
                    />
                    <label htmlFor={`mobile-sort-${option.value}`} className="ml-3 text-sm text-gray-700">
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="mb-4">
        <p className="text-sm text-gray-700">
          Showing <span className="font-semibold">{filteredCourses.length}</span> courses
        </p>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => (
            <div key={course.id} className="bg-white rounded-lg shadow overflow-hidden border border-gray-200 hover:shadow-md transition-shadow duration-300">
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    course.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {course.status}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">{course.title}</h3>
                </div>
                <p className="mt-2 text-sm text-gray-600 line-clamp-2">{course.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    course.category === 'Development' ? 'bg-blue-100 text-blue-800' :
                    course.category === 'Design' ? 'bg-purple-100 text-purple-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {course.category}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex space-x-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <FiUsers className="mr-1" /> {course.students}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <FiStar className="mr-1 text-yellow-400" /> {course.rating}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Link
                      to={`/admin/courses/edit/${course.id}`}
                      className="text-teal-600 hover:text-teal-900 inline-flex items-center text-sm"
                    >
                      <FiEdit2 className="mr-1" /> Edit
                    </Link>
                    <button className="text-red-600 hover:text-red-900 inline-flex items-center text-sm">
                      <FiTrash2 className="mr-1" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-3 text-center py-12 bg-white rounded-lg shadow-sm">
            <FiBook className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">No courses found</h3>
            <p className="mt-1 text-gray-500">Try adjusting your search or filters</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setFilters({
                  category: 'all',
                  status: 'all',
                  sort: 'newest'
                });
              }}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesList;