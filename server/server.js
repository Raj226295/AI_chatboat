const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
require("dotenv").config();
const { OpenAI } = require("openai");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  socket.on("join_room", (room, username) => {
    socket.join(room);

    io.to(room).emit("receive_message", {
      user: "System",
      message: `${username} joined the room`,
      time: new Date().toLocaleTimeString(),
    });
  });

  socket.on("send_message", async (data) => {
    console.log("Message received:", data);

    // Send normal message
    io.to(data.room).emit("receive_message", data);

    if (!data.message) return;

    const messageText = data.message.trim().toLowerCase();

    // 🤖 AI Reply
    if (messageText.startsWith("@ai")) {
      console.log("AI triggered ✅");

      try {
        const userPrompt = data.message.replace(/@ai/i, "").trim();

        if (!userPrompt) return;

        console.log("Prompt:", userPrompt);

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: userPrompt,
            },
          ],
        });

        const aiMessage = response.choices[0].message.content;

        io.to(data.room).emit("receive_message", {
          user: "AI Bot",
          message: aiMessage,
          time: new Date().toLocaleTimeString(),
        });

      } catch (error) {
        console.log("🔥 AI ERROR FULL:", error);
      }
    }
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected:", socket.id);
  });
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});
