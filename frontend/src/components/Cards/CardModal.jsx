import React, { useState } from "react";
import { BASE_URL } from "../../utils/constants";

export default function CardModal({ card, columnId, onClose, onSaved }) {
  const isNew = !card;
  const [title, setTitle] = useState(card?.title || "");
  const [description, setDescription] = useState(card?.description || "");
  const [dueDate, setDueDate] = useState(card?.dueDate || "");
  const [labels, setLabels] = useState(card?.labels || []);
  const [assigneeId, setAssigneeId] = useState(card?.assigneeId || "");

  // Save or update card
  const handleSave = async () => {
    try {
      if (isNew) {
        // Create new card
        const res = await fetch(`${BASE_URL}/columns/${columnId}/cards`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, description, dueDate, labels, assigneeId }),
        });
        const data = await res.json();
        if (res.ok) {
          onSaved(data.card);
          onClose();
        }
      } else {
        // Update existing card
        const res = await fetch(`${BASE_URL}/cards/${card.id}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, description, dueDate, labels, assigneeId }),
        });
        const data = await res.json();
        if (res.ok) {
          onSaved(data.card);
          onClose();
        }
      }
    } catch (err) {
      console.error("Failed to save card:", err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96">
        <h2 className="text-xl font-bold mb-4">
          {isNew ? "Create Card" : "Edit Card"}
        </h2>

        {/* Title */}
        <input
          type="text"
          placeholder="Card title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border px-3 py-2 rounded mb-3"
        />

        {/* Description */}
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border px-3 py-2 rounded mb-3"
        />

        {/* Due Date */}
        <label className="block text-sm mb-1">Due Date</label>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="w-full border px-3 py-2 rounded mb-3"
        />

        {/* Labels */}
        <label className="block text-sm mb-1">Labels (comma separated)</label>
        <input
          type="text"
          value={labels.join(", ")}
          onChange={(e) => setLabels(e.target.value.split(",").map((l) => l.trim()))}
          className="w-full border px-3 py-2 rounded mb-3"
        />

        {/* Assignee */}
        <label className="block text-sm mb-1">Assignee ID</label>
        <input
          type="text"
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          className="w-full border px-3 py-2 rounded mb-3"
        />

        {/* Actions */}
        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded bg-blue-600 text-white"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
