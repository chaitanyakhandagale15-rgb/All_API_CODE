import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import './Students.css';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (courses.length > 0) {
      fetchStudents();
    }
  }, [selectedCourse, courses]);

  const fetchCourses = async () => {
    try {
      const response = await adminAPI.getAllCourses(null, null);
      if (response.data.status === 'success') {
        setCourses(response.data.data || []);
      }
    } catch (err) {
      console.error('Error loading courses:', err);
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      
      if (selectedCourse === 'all') {
        // Fetch students from all courses
        const allStudents = [];
        for (const course of courses) {
          try {
            const response = await adminAPI.getEnrolledStudents(course.course_id);
            if (response.data.status === 'success' && response.data.data) {
              allStudents.push(...response.data.data);
            }
          } catch (err) {
            console.error(`Error fetching students for course ${course.course_id}:`, err);
          }
        }
        setStudents(allStudents);
      } else {
        // Fetch students for selected course
        const response = await adminAPI.getEnrolledStudents(selectedCourse);
        if (response.data.status === 'success') {
          setStudents(response.data.data || []);
        } else {
          const errorMsg = response.data.data || 'Failed to load students';
          setError(errorMsg);
        }
      }
    } catch (err) {
      const errorMsg = err.response?.data?.data || 
                      err.response?.data?.error || 
                      'Error loading students. Please try again.';
      setError(errorMsg);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="students-admin-container">
        <div className="loading">Loading students...</div>
      </div>
    );
  }

  return (
    <div className="students-admin-container">
      <div className="page-header">
        <h1 className="page-title">All Students</h1>
        <div className="filter-controls">
          <label>Filter by Course:</label>
          <select 
            value={selectedCourse} 
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="course-filter"
          >
            <option value="all">All Courses</option>
            {courses.map((course) => (
              <option key={course.course_id} value={course.course_id}>
                {course.course_name}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <div className="error-message">{error}</div>}
      <div className="students-table-container">
        {loading ? (
          <div className="loading">Loading students...</div>
        ) : students.length === 0 ? (
          <div className="no-students">No students found.</div>
        ) : (
          <table className="students-table">
            <thead>
              <tr>
                <th>Reg No</th>
                <th>Name</th>
                <th>Email</th>
                <th>Course</th>
                <th>Mobile No</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, index) => (
                <tr key={student.reg_no || student.email || index}>
                  <td>{student.reg_no || 'N/A'}</td>
                  <td>{student.name || 'N/A'}</td>
                  <td>{student.email}</td>
                  <td>{student.course_name || `Course ${student.course_id}`}</td>
                  <td>{student.mobile_no || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Students;

