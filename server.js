const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const userRoutes = require("./user/userRoutes");
const registerRoutes = require("./register/registerRoutes");
const technologyRoutes = require("./technology/technologyRoutes");
const paymentRoutes = require("./payment/paymentRoutes");
const createDefaultAdmin = require("./utils/createAdmin");

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));


app.use("/api/user", userRoutes);
app.use("/api/register", registerRoutes);
app.use("/api/technology", technologyRoutes);
app.use("/api/payment", paymentRoutes);

createDefaultAdmin();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "localhost:",
  },
});
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error("No token"));
    }
    const decoded = jwt.verify(token, "mySecretKey");
    socket.user = decoded; 
    next();
  } catch (err) {
    next(new Error("Unauthorized socket"));
  }
});
io.on("connection", (socket) => {
  console.log("Socket Connected:", socket.id);

  socket.on("join", (userId) => {
    if (userId) {
      socket.join(userId.toString());
      console.log(`socket ${socket.id} joined room ${userId}`);
    }
  });

  if (socket.user?.role === "admin") {
    socket.join("admins");
    console.log("Admin joined admin room");
  }
  socket.on("disconnect", () => {
    console.log("Socket Disconnected:", socket.id);
  });
});
app.set("io", io);
const PORT = process.env.PORT || 3500;
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.log("Port 3500 already in use. Retrying...");
    setTimeout(() => {
      server.close();
      server.listen(PORT);
    }, 1000);
  } else {
    console.error(err);
  }
});
server.listen(PORT, () => {
  console.log(`Server + Socket.IO running on port ${PORT}`);
});