import { useState, useEffect } from 'react';
import { coursesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import RegisterModal from '../components/RegisterModal';
import './Home.css';

const Home = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    console.log('Home component mounted');
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await coursesAPI.getAllActiveCourses();
      if (response.data.status === 'success') {
        setCourses(response.data.data || []);
      } else {
        const errorMsg = response.data.data || 'Failed to load courses';
        setError(errorMsg);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.data || 
                      err.response?.data?.error || 
                      'Error loading courses. Please try again.';
      setError(errorMsg);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewMore = (course) => {
    setSelectedCourse(course);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedCourse(null);
  };

  const handleRegisterSuccess = () => {
    handleCloseModal();
    fetchCourses();
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  console.log('Home component rendering:', { loading, courses: courses.length, error, user });

  // Always show something visible for debugging
  if (loading) {
    return (
      <div className="home-container" style={{ padding: '40px 20px', minHeight: 'calc(100vh - 80px)' }}>
        <div className="loading" style={{ textAlign: 'center', padding: '60px 20px', fontSize: '18px' }}>
          Loading courses...
        </div>
      </div>
    );
  }

  return (
    <div className="home-container" style={{ 
      padding: '40px 20px', 
      minHeight: 'calc(100vh - 80px)',
      background: '#f5f7fa',
      width: '100%'
    }}>
      <h1 className="page-title" style={{ 
        textAlign: 'center', 
        marginBottom: '40px', 
        fontSize: '32px',
        color: '#333',
        fontWeight: '600'
      }}>
        Available Courses
      </h1>
      {error && (
        <div className="error-message" style={{ 
          maxWidth: '1200px', 
          margin: '0 auto 30px', 
          padding: '15px', 
          background: '#fee', 
          color: '#e74c3c', 
          borderRadius: '5px', 
          textAlign: 'center' 
        }}>
          {error}
        </div>
      )}
      <div className="courses-grid" style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
        gap: '30px' 
      }}>
        {courses.length === 0 ? (
          <div className="no-courses" style={{ 
            textAlign: 'center', 
            padding: '60px 20px', 
            color: '#666', 
            fontSize: '18px', 
            gridColumn: '1 / -1' 
          }}>
            No courses available at the moment.
          </div>
        ) : (
          courses.map((course) => (
            <CourseCard
              key={course.course_id}
              course={course}
              onViewMore={() => handleViewMore(course)}
              formatDate={formatDate}
            />
          ))
        )}
      </div>
      {showModal && selectedCourse && (
        <RegisterModal
          course={selectedCourse}
          userEmail={user?.email}
          onClose={handleCloseModal}
          onSuccess={handleRegisterSuccess}
        />
      )}
    </div>
  );
};

export default Home;

