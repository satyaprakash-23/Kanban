import React from "react";
import { Draggable, Droppable } from "@hello-pangea/dnd";
import CardList from "../Cards/CardList";

export default function Column({ column, index, onDelete }) {
  return (
    <Draggable draggableId={String(column.id)} index={index}>
      {(provided) => (
        <div
          className="bg-gray-100 rounded-lg p-4 w-72 flex-shrink-0"
          ref={provided.innerRef}
          {...provided.draggableProps}
        >
          {/* Column Header */}
          <div className="flex justify-between items-center mb-2" {...provided.dragHandleProps}>
            <h2 className="font-bold">{column.title}</h2>
            <button
              onClick={onDelete}
              className="text-red-600 text-sm"
            >
              ✕
            </button>
          </div>

          {/* Cards List */}
          <Droppable droppableId={`column-${column.id}`} type="CARD">
            {(dropProvided) => (
              <div
                ref={dropProvided.innerRef}
                {...dropProvided.droppableProps}
                className="flex flex-col gap-2"
              >
                <CardList cards={column.cards || []} columnId={column.id} />
                {dropProvided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      )}
    </Draggable>
  );
}
