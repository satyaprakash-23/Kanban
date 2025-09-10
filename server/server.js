const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const boardRoutes = require("./routes/boardRoutes");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");


const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());



// create HTTP + socket.io server
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // allow frontend
  },
});

// make io available inside controllers
app.set("io", io);

// routes
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  console.log('Content-Type:', req.get('Content-Type'));
  next();
});
app.use("/boards", boardRoutes);
app.use("/auth", authRoutes);

// socket.io connection
io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  // join board room
  socket.on("join-board", ({ boardId, userId }) => {
    socket.join(boardId);
    console.log(`👤 User ${userId} joined room ${boardId}`);

    io.to(boardId).emit("user-joined", { userId, boardId });
  });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
