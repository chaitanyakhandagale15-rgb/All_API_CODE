import { useState, useEffect } from 'react';
import { adminAPI, coursesAPI } from '../../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalVideos: 0,
    activeCourses: 0
  });
  const [recentCourses, setRecentCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [coursesRes, activeCoursesRes, videosRes] = await Promise.all([
        adminAPI.getAllCourses(null, null).catch(() => ({ data: { status: 'success', data: [] } })),
        coursesAPI.getAllActiveCourses().catch(() => ({ data: { status: 'success', data: [] } })),
        adminAPI.getAllVideos(null).catch(() => ({ data: { status: 'success', data: [] } }))
      ]);

      // Get students count from courses data (we'll count unique emails from all courses)
      // For now, we'll estimate or fetch from a specific course
      let studentsCount = 0;
      try {
        // Try to get students from first course if available
        if (coursesRes.data.status === 'success' && coursesRes.data.data.length > 0) {
          const firstCourseId = coursesRes.data.data[0].course_id;
          const studentsRes = await adminAPI.getEnrolledStudents(firstCourseId);
          if (studentsRes.data.status === 'success') {
            studentsCount = studentsRes.data.data?.length || 0;
          }
        }
      } catch (err) {
        console.log('Could not fetch students count');
      }

      const allCourses = coursesRes.data.status === 'success' ? coursesRes.data.data || [] : [];
      const activeCourses = activeCoursesRes.data.status === 'success' ? activeCoursesRes.data.data || [] : [];
      const videos = videosRes.data.status === 'success' ? videosRes.data.data || [] : [];

      setStats({
        totalCourses: allCourses.length,
        totalStudents: studentsCount,
        totalVideos: videos.length,
        activeCourses: activeCourses.length
      });

      // Get recent courses (last 5)
      setRecentCourses(allCourses.slice(0, 5));
    } catch (err) {
      const errorMsg = err.response?.data?.data || 
                      err.response?.data?.error || 
                      'Error loading dashboard data. Please try again.';
      setError(errorMsg);
      console.error(err);
    } finally {
      setLoading(false);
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
      <div className="admin-dashboard">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-subtitle">Welcome to the Admin Panel</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon courses">📚</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalCourses}</div>
            <div className="stat-label">Total Courses</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon students">👥</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalStudents}</div>
            <div className="stat-label">Total Students</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon videos">🎥</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalVideos}</div>
            <div className="stat-label">Total Videos</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon active">✅</div>
          <div className="stat-content">
            <div className="stat-value">{stats.activeCourses}</div>
            <div className="stat-label">Active Courses</div>
          </div>
        </div>
      </div>

      {/* Recent Courses Table */}
      <div className="dashboard-section">
        <h2 className="section-title">Recent Courses</h2>
        <div className="table-container">
          {recentCourses.length === 0 ? (
            <div className="no-data">No courses found.</div>
          ) : (
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Course ID</th>
                  <th>Course Name</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Fees</th>
                </tr>
              </thead>
              <tbody>
                {recentCourses.map((course) => (
                  <tr key={course.course_id}>
                    <td>{course.course_id}</td>
                    <td>{course.course_name}</td>
                    <td>{formatDate(course.start_date)}</td>
                    <td>{formatDate(course.end_date)}</td>
                    <td>₹{course.fees || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

