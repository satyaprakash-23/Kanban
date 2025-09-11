const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const boardRoutes = require("./routes/boardRoutes");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const {authenticateToken} = require("./middleware/auth")
const cors = require("cors");


const app = express();
app.use(cors({
  origin: "http://localhost:5173", // frontend URL
  credentials: true,              // allow cookies & auth headers
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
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
  console.log("Content-Type:", req.get("Content-Type"));
  next();
});
app.use("/boards", boardRoutes);
app.use("/auth", authRoutes);
// Add this to your boardRoutes.js for testing


// socket.io connection
io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  socket.on("authenticate", ({ userId, userName }) => {
    socket.userId = userId;
    socket.userName = userName;
    socket.join(`user-${userId}`);
    console.log(`👤 ${userName} authenticated and joined personal room`);
  });

  socket.on("join-board", ({ boardId }) => {
    socket.join(`board-${boardId}`);
    console.log(`👤 ${socket.userName} joined board ${boardId}`);

    socket.to(`board-${boardId}`).emit("user-joined-board", {
      userId: socket.userId,
      userName: socket.userName,
      boardId,
    });
  });

  socket.on("leave-board", ({ boardId }) => {
    socket.leave(`board-${boardId}`);
    socket.to(`board-${boardId}`).emit("user-left-board", {
      userId: socket.userId,
      userName: socket.userName,
      boardId,
    });
  });

  // Real-time cursor tracking
  socket.on("cursor-move", ({ boardId, x, y }) => {
    socket.to(`board-${boardId}`).emit("user-cursor", {
      userId: socket.userId,
      userName: socket.userName,
      x,
      y,
    });
  });

  // Card drag preview
  socket.on("card-drag-start", ({ boardId, cardId }) => {
    socket.to(`board-${boardId}`).emit("card-being-dragged", {
      cardId,
      draggedBy: socket.userName,
    });
  });

  socket.on("card-drag-end", ({ boardId, cardId }) => {
    socket.to(`board-${boardId}`).emit("card-drag-ended", {
      cardId,
      draggedBy: socket.userName,
    });
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
