const express = require("express");

const courseRouter = require("./routes/course");
const videosRouter = require("./routes/video");
const adminRouter = require("./routes/admin");

const app = express();

// Middleware to parse JSON
app.use(express.json());

// Routes
app.use("/courses", courseRouter);
app.use("/videos", videosRouter);
app.use("/admin", adminRouter);

// Server
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
