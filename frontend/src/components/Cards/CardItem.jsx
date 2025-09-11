import React from "react";

export default function CardItem({ card, onDelete, onClick }) {
  return (
    <div
      className="bg-white rounded-lg shadow p-3 cursor-pointer hover:bg-gray-50"
      onClick={onClick}
    >
      <h3 className="font-medium">{card.title}</h3>
      {card.description && (
        <p className="text-sm text-gray-600 line-clamp-2">{card.description}</p>
      )}

      <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
        {card.assigneeId && (
          <span>👤 {card.assignee?.userName || card.assigneeId}</span>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation(); // prevent opening modal
            onDelete();
          }}
          className="text-red-600"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
