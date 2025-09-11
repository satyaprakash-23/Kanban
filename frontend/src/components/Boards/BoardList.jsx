import React, { useEffect, useState } from "react";
import { BASE_URL } from "../../utils/constants";
import BoardItem from "./BoardItem";
import { useSelector } from "react-redux";

export default function BoardList({ onSelectBoard, onBoardCreated, onBoardDeleted }) {
  const [boards, setBoards] = useState([]);
  const [title, setTitle] = useState("");
  const user = useSelector((state) => state.user);

  // Fetch user boards
  useEffect(() => {
    const fetchBoards = async () => {
      try {
        const res = await fetch(`${BASE_URL}/boards/my-boards`, {
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok) {
          setBoards(data.boards || []);
        }
      } catch (err) {
        console.error("Failed to fetch boards:", err);
      }
    };
    if (user?.id) fetchBoards();
  }, [user]);

  // Create new board
  const handleCreateBoard = async () => {
    if (!title.trim()) return;
    try {
      const res = await fetch(`${BASE_URL}/boards`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: "" }),
      });
      const data = await res.json();
      if (res.ok) {
        setBoards((prev) => [...prev, data.board]);
        onBoardCreated(data.board);
        setTitle("");
      }
    } catch (err) {
      console.error("Failed to create board:", err);
    }
  };

  // Delete board
  const handleDeleteBoard = async (boardId) => {
    try {
      const res = await fetch(`${BASE_URL}/boards/${boardId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setBoards((prev) => prev.filter((b) => b.id !== boardId));
        onBoardDeleted(boardId);
      }
    } catch (err) {
      console.error("Failed to delete board:", err);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Your Boards</h1>

      {/* Create Board Form */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Enter board title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 border rounded-lg px-3 py-2"
        />
        <button
          onClick={handleCreateBoard}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Create
        </button>
      </div>

      {/* Board List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {boards.map((board) => (
          <BoardItem
            key={board.id}
            board={board}
            onSelect={() => onSelectBoard(board.id)}
            onDelete={() => handleDeleteBoard(board.id)}
          />
        ))}
      </div>
    </div>
  );
}
