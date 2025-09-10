import React, { useEffect, useState } from "react";
import socket from "./socket";
import CreateBoard from "./components/CreateBoard";
import BoardList from "./components/BoardList";

export default function App() {
  const [boards, setBoards] = useState([]);
  const [userId] = useState("user-123"); // fake logged-in user

  useEffect(() => {
    // ✅ listen for board-created event
    socket.on("board-created", (data) => {
      console.log("🎉 Board created:", data);
      joinBoardRoom(data.boardId);
    });

    // ✅ listen for when a user joins a board room
    socket.on("user-joined", (data) => {
      console.log(`👥 User ${data.userId} joined board ${data.boardId}`);
    });

    return () => {
      socket.off("board-created");
      socket.off("user-joined");
    };
  }, []);

  // 🔹 Socket: join room
  const joinBoardRoom = (boardId) => {
    socket.emit("join-board", { boardId, userId });
  };

  // 🔹 API: create board
  const createBoard = async (title) => {
    if (!title) return alert("Enter a board title");

    const res = await fetch("http://localhost:3000/boards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: "My first board",
        ownerId: userId,
      }),
    });

    const board = await res.json();
    setBoards((prev) => [...prev, board]);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6">Kanban Boards</h1>

      {/* Create Board */}
      <CreateBoard onCreate={createBoard} />

      {/* Boards List */}
      <BoardList boards={boards} onJoin={joinBoardRoom} />
    </div>
  );
}
