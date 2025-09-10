import React, { useState } from "react";

export default function CreateBoard({ onCreate }) {
  const [title, setTitle] = useState("");

  const handleCreate = () => {
    onCreate(title);
    setTitle("");
  };

  return (
    <div className="mb-6 p-4 bg-white rounded-xl shadow-md">
      <h2 className="text-xl font-semibold mb-2">Create New Board</h2>
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Board title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 p-2 border rounded-lg"
        />
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Create
        </button>
      </div>
    </div>
  );
}
