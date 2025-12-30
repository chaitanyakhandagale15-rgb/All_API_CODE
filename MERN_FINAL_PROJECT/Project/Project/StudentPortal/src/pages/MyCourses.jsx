import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { coursesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { extractResponseError, extractCatchError } from '../utils/errorHandler';
import './MyCourses.css';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedCourses, setExpandedCourses] = useState(new Set());
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'expanded'
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.email) {
    fetchMyCourses();
    }
  }, [user]);

  const fetchMyCourses = async () => {
    try {
      setLoading(true);
      const response = await coursesAPI.getMyCoursesWithVideos(user?.email);
      if (response.data.status === 'success') {
        const data = response.data.data || [];
        // Group videos by course_id
        const groupedCourses = groupCoursesWithVideos(data);
        setCourses(groupedCourses);
        // Start with table view (no courses expanded)
        setViewMode('table');
        setExpandedCourses(new Set());
      } else {
        const errorMsg = extractResponseError(response, 'Failed to load your courses');
        setError(errorMsg);
      }
    } catch (err) {
      const errorMsg = extractCatchError(err, 'Error loading courses. Please try again.');
      setError(errorMsg);
      console.error('MyCourses error:', err);
    } finally {
      setLoading(false);
    }
  };

  const groupCoursesWithVideos = (data) => {
    const courseMap = new Map();

    data.forEach((row) => {
      const courseId = row.course_id;
      
      if (!courseMap.has(courseId)) {
        // First time seeing this course, add it
        courseMap.set(courseId, {
          course_id: row.course_id,
          course_name: row.course_name,
          description: row.description,
          start_date: row.start_date,
          end_date: row.end_date,
          fees: row.fees,
          video_expire_days: row.video_expire_days,
          videos: []
        });
      }

      // Add video if it exists (video fields might be null if course has no videos)
      // Check if video fields are present and not null
      if (row.title !== null && row.title !== undefined && row.youtube_url) {
        const course = courseMap.get(courseId);
        // Check if this video is not already added (avoid duplicates by video_id)
        const videoExists = course.videos.some(v => v.video_id === row.video_id);
        if (!videoExists && row.video_id) {
          course.videos.push({
            video_id: row.video_id,
            title: row.title,
            description: row.video_description || null,
            youtube_url: row.youtube_url,
            added_at: row.added_at
          });
        }
      }
    });

    return Array.from(courseMap.values());
  };

  const toggleCourse = (courseId) => {
    const newExpanded = new Set();
      newExpanded.add(courseId);
    setExpandedCourses(newExpanded);
    setViewMode('expanded');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('en-GB', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const handleVideoClick = (video) => {
    if (video && video.video_id) {
      navigate(`/video/${video.video_id}`);
    }
  };

  if (loading) {
    return (
      <div className="my-courses-container">
        <div className="loading">Loading your courses...</div>
      </div>
    );
  }

  return (
    <div className="my-courses-container">
      <h1 className="page-title">My Registered Courses</h1>
      {error && <div className="error-message">{error}</div>}
      {courses.length === 0 ? (
        <div className="no-courses">
          <p>You haven't enrolled in any courses yet.</p>
          <p>Visit the Home page to browse available courses.</p>
        </div>
      ) : (
        <>
          {/* Table View - Collapsed State */}
          {viewMode === 'table' && (
            <div className="courses-table-container">
              <table className="courses-table">
                <thead>
                  <tr>
                    <th>Course Name</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr 
                      key={course.course_id} 
                      className="course-row"
                      onClick={() => toggleCourse(course.course_id)}
                    >
                      <td>{course.course_name}— {course.description || 'N/A'}</td>
                      <td>✓</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Expanded View */}
          {viewMode === 'expanded' && (
        <div className="courses-list">
          {courses.map((course) => {
            const isExpanded = expandedCourses.has(course.course_id);
                if (!isExpanded) return null;
                
            return (
              <div key={course.course_id} className="course-item">
                    <div className="course-item-header">
                      <h3>{course.course_name}— {course.description || 'N/A'}</h3>
                      <button 
                        className="collapse-btn"
                        onClick={() => {
                          setViewMode('table');
                          setExpandedCourses(new Set());
                        }}
                      >
                        Collapse
                      </button>
                </div>
                  <div className="course-item-body">
                    <div className="course-dates">
                      Start: {formatDate(course.start_date)} | End: {formatDate(course.end_date)}
                    </div>
                    {course.videos.length > 0 && (
                      <div className="videos-section">
                        <h4 className="videos-heading">Videos</h4>
                        <ul className="videos-list">
                          {course.videos.map((video, index) => (
                            <li key={index} className="video-item">
                              <button
                                className="video-link"
                                  onClick={() => handleVideoClick(video)}
                              >
                                {video.title}
                              </button>
                              <div className="video-date">
                                Added: {formatDate(video.added_at)}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {course.videos.length === 0 && (
                      <div className="no-videos">No videos available yet.</div>
                    )}
                  </div>
              </div>
            );
          })}
        </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyCourses;
