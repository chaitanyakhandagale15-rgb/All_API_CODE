import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import './Courses.css';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    course_name: '',
    description: '',
    fees: '',
    start_date: '',
    end_date: '',
    video_expire_days: ''
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      // Get all courses (no date filter)
      const response = await adminAPI.getAllCourses(null, null);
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

  const handleAdd = () => {
    setEditingCourse(null);
    setFormData({
      course_name: '',
      description: '',
      fees: '',
      start_date: '',
      end_date: '',
      video_expire_days: ''
    });
    setShowModal(true);
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      course_name: course.course_name || '',
      description: course.description || course.descrip || '',
      fees: course.fees || '',
      start_date: course.start_date ? course.start_date.split('T')[0] : '',
      end_date: course.end_date ? course.end_date.split('T')[0] : '',
      video_expire_days: course.video_expire_days || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }

    try {
      const response = await adminAPI.deleteCourse(courseId);
      if (response.data.status === 'success') {
        fetchCourses();
      } else {
        alert(response.data.data || 'Failed to delete course');
      }
    } catch (err) {
      alert(err.response?.data?.data || 'Error deleting course');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        // Update course
        const response = await adminAPI.updateCourse(
          editingCourse.course_id,
          formData.course_name,
          formData.description,
          formData.fees,
          formData.start_date,
          formData.end_date,
          formData.video_expire_days
        );
        if (response.data.status === 'success') {
          setShowModal(false);
          fetchCourses();
        } else {
          alert(response.data.data || 'Failed to update course');
        }
      } else {
        // Add course
        const response = await adminAPI.addCourse(
          formData.course_name,
          formData.description,
          formData.fees,
          formData.start_date,
          formData.end_date,
          formData.video_expire_days
        );
        if (response.data.status === 'success') {
          setShowModal(false);
          fetchCourses();
        } else {
          alert(response.data.data || 'Failed to add course');
        }
      }
    } catch (err) {
      alert(err.response?.data?.data || 'Error saving course');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="courses-admin-container">
        <div className="loading">Loading courses...</div>
      </div>
    );
  }

  return (
    <div className="courses-admin-container">
      <div className="page-header">
        <h1 className="page-title">All Courses</h1>
        <button className="add-btn" onClick={handleAdd}>
          + Add Course
        </button>
      </div>
      {error && <div className="error-message">{error}</div>}
      <div className="courses-table-container">
        {courses.length === 0 ? (
          <div className="no-courses">No courses found.</div>
        ) : (
          <table className="courses-table">
            <thead>
              <tr>
                <th>Course ID</th>
                <th>Course Name</th>
                <th>Description</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Fees</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.course_id}>
                  <td>{course.course_id}</td>
                  <td>{course.course_name}</td>
                  <td>{course.description || course.descrip || 'N/A'}</td>
                  <td>{formatDate(course.start_date)}</td>
                  <td>{formatDate(course.end_date)}</td>
                  <td>₹{course.fees || 'N/A'}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="edit-btn" onClick={() => handleEdit(course)}>
                        Edit
                      </button>
                      <button className="delete-btn" onClick={() => handleDelete(course.course_id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            <h2>{editingCourse ? 'Edit Course' : 'Add New Course'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Course Name *</label>
                <input
                  type="text"
                  value={formData.course_name}
                  onChange={(e) => setFormData({...formData, course_name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Fees (₹) *</label>
                  <input
                    type="number"
                    value={formData.fees}
                    onChange={(e) => setFormData({...formData, fees: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Video Expire Days *</label>
                  <input
                    type="number"
                    value={formData.video_expire_days}
                    onChange={(e) => setFormData({...formData, video_expire_days: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Start Date *</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date *</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="save-btn">
                  {editingCourse ? 'Update' : 'Add'} Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;

