import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { coursesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './VideoDetail.css';

const VideoDetail = () => {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (videoId) {
      fetchVideo();
    }
  }, [videoId, user]);

  const fetchVideo = async () => {
    try {
      setLoading(true);
      // Get video from student's courses (which includes videos)
      const response = await coursesAPI.getMyCoursesWithVideos(user?.email);
      if (response.data.status === 'success') {
        const data = response.data.data || [];
        // Find the video with matching video_id
        const foundVideo = data.find(v => v.video_id == videoId);
        if (foundVideo) {
          setVideo({
            video_id: foundVideo.video_id,
            title: foundVideo.title,
            description: foundVideo.description,
            youtube_url: foundVideo.youtube_url,
            added_at: foundVideo.added_at
          });
        } else {
          setError('Video not found in your courses');
        }
      } else {
        setError('Failed to load video');
      }
    } catch (err) {
      setError('Error loading video. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDateWithTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const dateStr = date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    const timeStr = date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    return `${dateStr}, ${timeStr}`;
  };

  const extractYouTubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  if (loading) {
    return (
      <div className="video-detail-container">
        <div className="loading">Loading video...</div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="video-detail-container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back to Courses
        </button>
        <div className="error-message">{error || 'Video not found'}</div>
      </div>
    );
  }

  const youtubeId = extractYouTubeId(video.youtube_url);

  return (
    <div className="video-detail-container">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back to Courses
      </button>
      
      <div className="video-detail-content">
        <h1 className="video-title">{video.title}</h1>
        
        {video.description && (
          <div className="video-description">
            <p>{video.description}</p>
          </div>
        )}

        <div className="video-date-info">
          Added: {formatDateWithTime(video.added_at)}
        </div>

        <div className="video-player-container">
          {youtubeId ? (
            <iframe
              className="video-player"
              src={`https://www.youtube.com/embed/${youtubeId}`}
              title={video.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          ) : (
            <div className="video-placeholder">
              <p>Video URL: <a href={video.youtube_url} target="_blank" rel="noopener noreferrer">{video.youtube_url}</a></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoDetail;

