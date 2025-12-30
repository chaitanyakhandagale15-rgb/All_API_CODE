import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import './Videos.css';

const Videos = () => {
  const [videos, setVideos] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    description: '',
    youtubeURL: ''
  });

  useEffect(() => {
    fetchVideos();
    fetchCourses();
  }, []);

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

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAllVideos(null);
      if (response.data.status === 'success') {
        setVideos(response.data.data || []);
      } else {
        const errorMsg = response.data.data || 'Failed to load videos';
        setError(errorMsg);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.data || 
                      err.response?.data?.error || 
                      'Error loading videos. Please try again.';
      setError(errorMsg);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingVideo(null);
    setFormData({
      courseId: '',
      title: '',
      description: '',
      youtubeURL: ''
    });
    setShowModal(true);
  };

  const handleEdit = (video) => {
    setEditingVideo(video);
    setFormData({
      courseId: video.course_id || '',
      title: video.title || '',
      description: video.description || '',
      youtubeURL: video.youtube_url || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (videoId) => {
    if (!window.confirm('Are you sure you want to delete this video?')) {
      return;
    }

    try {
      const response = await adminAPI.deleteVideo(videoId);
      if (response.data.status === 'success') {
        fetchVideos();
      } else {
        alert(response.data.data || 'Failed to delete video');
      }
    } catch (err) {
      alert(err.response?.data?.data || 'Error deleting video');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.courseId || !formData.title) {
      alert('Please fill in all required fields (Course and Title)');
      return;
    }

    try {
      if (editingVideo) {
        // Update video
        const response = await adminAPI.updateVideo(
          editingVideo.video_id,
          formData.courseId,
          formData.title,
          formData.description,
          formData.youtubeURL
        );
        if (response.data.status === 'success') {
          setShowModal(false);
          fetchVideos();
        } else {
          const errorMsg = response.data.data || 'Failed to update video';
          alert(errorMsg);
          console.error('Update video error:', response.data);
        }
      } else {
        // Add video
        const response = await adminAPI.addVideo(
          formData.courseId,
          formData.title,
          formData.description,
          formData.youtubeURL
        );
        if (response.data.status === 'success') {
          setShowModal(false);
          fetchVideos();
        } else {
          const errorMsg = response.data.data || 'Failed to add video';
          alert(errorMsg);
          console.error('Add video error:', response.data);
        }
      }
    } catch (err) {
      const errorMsg = err.response?.data?.data || err.message || 'Error saving video';
      alert(errorMsg);
      console.error('Video save error:', err);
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
      <div className="videos-admin-container">
        <div className="loading">Loading videos...</div>
      </div>
    );
  }

  return (
    <div className="videos-admin-container">
      <div className="page-header">
        <h1 className="page-title">All Videos</h1>
        <button className="add-btn" onClick={handleAdd}>
          + Add Video
        </button>
      </div>
      {error && <div className="error-message">{error}</div>}
      <div className="videos-table-container">
        {videos.length === 0 ? (
          <div className="no-videos">No videos found.</div>
        ) : (
          <table className="videos-table">
            <thead>
              <tr>
                <th>Video ID</th>
                <th>Course ID</th>
                <th>Title</th>
                <th>Description</th>
                <th>YouTube URL</th>
                <th>Added Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((video) => (
                <tr key={video.video_id}>
                  <td>{video.video_id}</td>
                  <td>{video.course_id}</td>
                  <td>{video.title}</td>
                  <td>{video.description || 'N/A'}</td>
                  <td>
                    {video.youtube_url ? (
                      <a href={video.youtube_url} target="_blank" rel="noopener noreferrer">
                        View
                      </a>
                    ) : 'N/A'}
                  </td>
                  <td>{formatDate(video.added_at)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="edit-btn" onClick={() => handleEdit(video)}>
                        Edit
                      </button>
                      <button className="delete-btn" onClick={() => handleDelete(video.video_id)}>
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
            <h2>{editingVideo ? 'Edit Video' : 'Add New Video'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Course *</label>
                <select
                  value={formData.courseId}
                  onChange={(e) => setFormData({...formData, courseId: e.target.value})}
                  required
                >
                  <option value="">Select Course</option>
                  {courses.map((course) => (
                    <option key={course.course_id} value={course.course_id}>
                      {course.course_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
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
              <div className="form-group">
                <label>YouTube URL *</label>
                <input
                  type="url"
                  value={formData.youtubeURL}
                  onChange={(e) => setFormData({...formData, youtubeURL: e.target.value})}
                  placeholder="https://www.youtube.com/watch?v=..."
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="save-btn">
                  {editingVideo ? 'Update' : 'Add'} Video
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Videos;

