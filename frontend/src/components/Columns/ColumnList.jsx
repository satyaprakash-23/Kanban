import React, { useState } from "react";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import Column from "./Column";
import { BASE_URL } from "../../utils/constants";

export default function ColumnList({ board }) {
  const [columns, setColumns] = useState(board.columns || []);

  // Handle drag end (reorder columns)
  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const reordered = Array.from(columns);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    setColumns(reordered);

    try {
      await fetch(`${BASE_URL}/boards/${board.id}/columns/reorder`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          columnSequence: reordered.map((c) => c.id),
        }),
      });
    } catch (err) {
      console.error("Failed to reorder columns:", err);
    }
  };

  // Add new column
  const handleAddColumn = async () => {
    const title = prompt("Enter column title");
    if (!title) return;

    try {
      const res = await fetch(`${BASE_URL}/boards/${board.id}/columns`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = await res.json();
      if (res.ok) {
        setColumns((prev) => [...prev, data.column]);
      }
    } catch (err) {
      console.error("Failed to add column:", err);
    }
  };

  // Delete column
  const handleDeleteColumn = async (columnId) => {
    try {
      const res = await fetch(`${BASE_URL}/columns/${columnId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setColumns((prev) => prev.filter((c) => c.id !== columnId));
      }
    } catch (err) {
      console.error("Failed to delete column:", err);
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto">
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="columns" direction="horizontal" type="COLUMN">
          {(provided) => (
            <div
              className="flex gap-4"
              ref={provided.innerRef}
              {...provided.droppableProps}
            >
              {columns.map((col, index) => (
                <Column
                  key={col.id}
                  column={col}
                  index={index}
                  onDelete={() => handleDeleteColumn(col.id)}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Add Column Button */}
      <button
        onClick={handleAddColumn}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg min-w-[200px] h-fit self-start"
      >
        + Add Column
      </button>
    </div>
  );
}
