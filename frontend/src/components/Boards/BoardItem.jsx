import React from "react";

export default function BoardItem({ board, onSelect, onDelete }) {
  return (
    <div
      className="border rounded-lg p-4 shadow hover:shadow-md cursor-pointer bg-white"
      onClick={onSelect}
    >
      <h2 className="text-lg font-semibold">{board.title}</h2>
      <p className="text-sm text-gray-600">{board.description}</p>
      <div className="flex justify-between items-center mt-2">
        <span className="text-xs text-gray-500">Owner: {board.User?.userName}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="text-red-600 text-sm"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
