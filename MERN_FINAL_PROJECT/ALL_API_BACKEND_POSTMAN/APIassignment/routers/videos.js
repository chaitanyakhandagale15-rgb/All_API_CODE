const express = require("express")
const pool = require("../db/pool")
const result = require("../utils/result")
const { checkAuthorization } = require("../utils/auth")

const router=express.Router();


//toget all videos
router.get("/all-videos",checkAuthorization, (req, res) => {
  const { courseId } = req.query;

  let sql = "SELECT * FROM videos";
  let params = [];

  if (courseId) {
    sql += " WHERE course_id=?";
    params.push(courseId);
  }

  pool.query(sql, params, (err, data) => {
    res.send(result.createResult(err, data));
  });
});

//add video
router.post("/add", checkAuthorization,(req, res) => {
  const { courseId, title, description, youtubeURL} = req.body;

  // Validate required fields
  if (!courseId || !title) {
    return res.send(result.createResult("Course ID and title are required"));
  }

  // Convert courseId to integer
  const courseIdInt = parseInt(courseId, 10);
  if (isNaN(courseIdInt)) {
    return res.send(result.createResult("Invalid course ID"));
  }

  // Note: description column doesn't exist in the actual database table
  const sql = `
    INSERT INTO videos(course_id,title,youtube_url,added_at)
    VALUES (?,?,?,CURDATE())
  `;

  pool.query(
    sql,
    [courseIdInt, title, youtubeURL || null],
    (err, data) => {
      if (err) {
        console.error("Error adding video:", err);
        return res.send(result.createResult(err.message || "Database error"));
      }
      res.send(result.createResult(null, data));
    }
  );
});


//update video
router.put("/update/:videoId", checkAuthorization, (req, res) => {
  const { videoId } = req.params;
  const { courseId, title, youtubeURL, description } = req.body;

  // Note: description column doesn't exist in the actual database table
  const sql = `
    UPDATE videos 
    SET course_id=?, title=?, youtube_url=?
    WHERE video_id=?
  `;

  // Convert courseId to integer
  const courseIdInt = parseInt(courseId, 10);
  if (isNaN(courseIdInt)) {
    return res.send(result.createResult("Invalid course ID"));
  }

  pool.query(
    sql,
    [courseIdInt, title, youtubeURL || null, videoId],
    (err, data) => {
      if (err) {
        console.error("Error updating video:", err);
        return res.send(result.createResult(err.message || "Database error"));
      }
      res.send(result.createResult(null, data));
    }
  );
});


//delete video
router.delete("/delete/:videoId",checkAuthorization,  (req, res) => {
  const { videoId } = req.params;

  pool.query(
    "DELETE FROM videos WHERE video_id=?",
    [videoId],
    (err, data) => res.send(result.createResult(err, data))
  );
});



module.exports = router;
