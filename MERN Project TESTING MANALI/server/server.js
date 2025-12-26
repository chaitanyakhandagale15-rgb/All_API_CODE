const express = require("express");
const app = express();

// middleware
app.use(express.json());

// ✅ CORRECT PATH
const courseRouter = require("./routes/course");

// ✅ CORRECT BASE ROUTE (plural)
app.use("/courses", courseRouter);

// ✅ TEST ROUTE
app.get("/test", (req, res) => {
  res.send("SERVER OK");
});

// ✅ START SERVER (no 'localhost')
app.listen(4000, () => {
  console.log("Server is running on 4000");
});
