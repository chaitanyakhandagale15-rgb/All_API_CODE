import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './AdminNavbar.css';

const AdminNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [coursesDropdown, setCoursesDropdown] = useState(false);
  const [videosDropdown, setVideosDropdown] = useState(false);
  const [studentsDropdown, setStudentsDropdown] = useState(false);

  const handleNavigation = (path) => {
    navigate(path);
    setCoursesDropdown(false);
    setVideosDropdown(false);
    setStudentsDropdown(false);
  };

  return (
    <nav className="admin-navbar">
      <div className="admin-navbar-content">
        <button
          className={`nav-item ${location.pathname === '/admin/dashboard' ? 'active' : ''}`}
          onClick={() => handleNavigation('/admin/dashboard')}
        >
          Dashboard
        </button>
        <div 
          className={`nav-item dropdown ${location.pathname.startsWith('/admin/courses') ? 'active' : ''}`}
          onMouseEnter={() => setCoursesDropdown(true)}
          onMouseLeave={() => setCoursesDropdown(false)}
        >
          <button>
            Courses
            <span className="dropdown-arrow">▼</span>
          </button>
          {coursesDropdown && (
            <div className="dropdown-menu">
              <button onClick={() => handleNavigation('/admin/courses')}>
                All Courses
              </button>
              <button onClick={() => handleNavigation('/admin/courses/add')}>
                Add Course
              </button>
            </div>
          )}
        </div>
        <div 
          className={`nav-item dropdown ${location.pathname.startsWith('/admin/videos') ? 'active' : ''}`}
          onMouseEnter={() => setVideosDropdown(true)}
          onMouseLeave={() => setVideosDropdown(false)}
        >
          <button>
            Videos
            <span className="dropdown-arrow">▼</span>
          </button>
          {videosDropdown && (
            <div className="dropdown-menu">
              <button onClick={() => handleNavigation('/admin/videos')}>
                All Videos
              </button>
              <button onClick={() => handleNavigation('/admin/videos/add')}>
                Add Video
              </button>
            </div>
          )}
        </div>
        <div 
          className={`nav-item dropdown ${location.pathname.startsWith('/admin/students') ? 'active' : ''}`}
          onMouseEnter={() => setStudentsDropdown(true)}
          onMouseLeave={() => setStudentsDropdown(false)}
        >
          <button>
            Students
            <span className="dropdown-arrow">▼</span>
          </button>
          {studentsDropdown && (
            <div className="dropdown-menu">
              <button onClick={() => handleNavigation('/admin/students')}>
                All Students
              </button>
              <button onClick={() => handleNavigation('/admin/students/enrolled')}>
                Enrolled Students
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;

