const express = require("express")
const authRouter = require("./routers/auth")
const cors = require("cors")
const adminRouter = require("./routers/admin")
const studentRouter = require("./routers/student")
const videoRouter = require("./routers/videos")
const courseRouter = require("./routers/course")
const { authUser } = require("./utils/auth")

const app = express()
app.use(express.json())
app.use(cors())

// public
app.use("/auth", authRouter)

// protected
app.use(authUser)
app.use("/admin", adminRouter)
app.use("/student", studentRouter)
app.use("/videos", videoRouter)
app.use("/courses", courseRouter)


app.listen(4000, () => {
  console.log("Server running at port 4000")
})
