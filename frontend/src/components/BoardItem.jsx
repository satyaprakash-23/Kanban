import React from "react";

export default function BoardItem({ board, onJoin }) {
  return (
    <div className="p-4 bg-white rounded-xl shadow-md border flex justify-between items-center">
      <h3 className="text-lg font-bold">{board.title}</h3>
      <button
        onClick={() => onJoin(board.id)}
        className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700"
      >
        Join Room
      </button>
    </div>
  );
}
