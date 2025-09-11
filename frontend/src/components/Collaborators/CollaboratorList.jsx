import React, { useEffect, useState } from "react";
import { BASE_URL } from "../../utils/constants";

export default function CollaboratorList({ boardId, role }) {
  const [collaborators, setCollaborators] = useState([]);

  // Fetch collaborators
  useEffect(() => {
    const fetchCollabs = async () => {
      try {
        const res = await fetch(`${BASE_URL}/boards/${boardId}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok) {
          setCollaborators(data.board.collaborators || []);
        }
      } catch (err) {
        console.error("Failed to load collaborators:", err);
      }
    };
    if (boardId) fetchCollabs();
  }, [boardId]);

  // Remove collaborator
  const handleRemove = async (userId) => {
    try {
      const res = await fetch(`${BASE_URL}/boards/${boardId}/collaborators/${userId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setCollaborators((prev) => prev.filter((c) => c.id !== userId));
      }
    } catch (err) {
      console.error("Failed to remove collaborator:", err);
    }
  };

  // Update role
  const handleUpdateRole = async (userId, newRole) => {
    try {
      const res = await fetch(`${BASE_URL}/boards/${boardId}/collaborators/${userId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json();
      if (res.ok) {
        setCollaborators((prev) =>
          prev.map((c) => (c.id === userId ? { ...c, role: data.role } : c))
        );
      }
    } catch (err) {
      console.error("Failed to update role:", err);
    }
  };

  return (
    <div className="mt-6">
      <h3 className="text-lg font-bold mb-2">Collaborators</h3>
      <ul className="space-y-2">
        {collaborators.map((collab) => (
          <li
            key={collab.id}
            className="flex justify-between items-center bg-gray-100 px-3 py-2 rounded"
          >
            <div>
              <span className="font-medium">{collab.userName || collab.email}</span>
              <span className="ml-2 text-sm text-gray-600">({collab.role})</span>
            </div>

            {role === "editor" && (
              <div className="flex gap-2">
                <select
                  value={collab.role}
                  onChange={(e) => handleUpdateRole(collab.id, e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
                <button
                  onClick={() => handleRemove(collab.id)}
                  className="text-red-600 text-sm"
                >
                  Remove
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
