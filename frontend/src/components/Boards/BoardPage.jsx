import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import { BASE_URL } from "../../utils/constants";
import Column from "../../components/Columns/Column";
import InviteModal from "../../components/Collaborators/InviteModal";
import CollaboratorList from "../../components/Collaborators/CollaboratorList";
import { useSocket } from "../../context/SocketContext";

export default function BoardPage() {
  const { boardId } = useParams();
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const socket = useSocket();

  // Fetch board details
  useEffect(() => {
    const fetchBoard = async () => {
      try {
        const res = await fetch(`${BASE_URL}/boards/${boardId}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok) {
          setBoard(data.board);
        }
      } catch (err) {
        console.error("Failed to load board:", err);
      } finally {
        setLoading(false);
      }
    };
    if (boardId) fetchBoard();
  }, [boardId]);

  // 🔌 Socket listeners
  useEffect(() => {
    if (!socket || !boardId) return;

    socket.emit("join-board", boardId);

    socket.on("board-updated", (updated) => {
      if (updated.id === boardId) setBoard(updated);
    });

    socket.on("board-deleted", (deletedId) => {
      if (deletedId === boardId) {
        setBoard(null);
      }
    });

    socket.on("column-created", (col) => {
      setBoard((prev) => ({ ...prev, columns: [...prev.columns, col] }));
    });

    socket.on("column-updated", (col) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((c) => (c.id === col.id ? col : c)),
      }));
    });

    socket.on("column-deleted", (colId) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.filter((c) => c.id !== colId),
      }));
    });

    socket.on("columns-reordered", (cols) => {
      setBoard((prev) => ({ ...prev, columns: cols }));
    });

    socket.on("card-created", (card) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((c) =>
          c.id === card.columnId ? { ...c, cards: [...c.cards, card] } : c
        ),
      }));
    });

    socket.on("card-updated", (card) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((c) =>
          c.id === card.columnId
            ? { ...c, cards: c.cards.map((cc) => (cc.id === card.id ? card : cc)) }
            : c
        ),
      }));
    });

    socket.on("card-deleted", (cardId) => {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((c) => ({
          ...c,
          cards: c.cards.filter((cc) => cc.id !== cardId),
        })),
      }));
    });

    socket.on("card-moved", (card) => {
      setBoard((prev) => {
        // Remove from old column
        const updatedCols = prev.columns.map((c) =>
          c.id === card.oldColumnId
            ? { ...c, cards: c.cards.filter((cc) => cc.id !== card.id) }
            : c
        );
        // Add to new column
        return {
          ...prev,
          columns: updatedCols.map((c) =>
            c.id === card.newColumnId ? { ...c, cards: [...c.cards, card] } : c
          ),
        };
      });
    });

    socket.on("collaborator-added", (collab) => {
      setBoard((prev) => ({
        ...prev,
        collaborators: [...(prev.collaborators || []), collab],
      }));
    });

    socket.on("collaborator-removed", (userId) => {
      setBoard((prev) => ({
        ...prev,
        collaborators: prev.collaborators.filter((c) => c.id !== userId),
      }));
    });

    socket.on("board-invitation", (invite) => {
      console.log("Board invitation received:", invite);
      // could show a notification
    });

    return () => {
      socket.off("board-updated");
      socket.off("board-deleted");
      socket.off("column-created");
      socket.off("column-updated");
      socket.off("column-deleted");
      socket.off("columns-reordered");
      socket.off("card-created");
      socket.off("card-updated");
      socket.off("card-deleted");
      socket.off("card-moved");
      socket.off("collaborator-added");
      socket.off("collaborator-removed");
      socket.off("board-invitation");
    };
  }, [socket, boardId]);

  // Drag and drop
  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    // Reorder columns
    if (result.type === "COLUMN") {
      const newColumns = Array.from(board.columns);
      const [moved] = newColumns.splice(result.source.index, 1);
      newColumns.splice(result.destination.index, 0, moved);

      setBoard({ ...board, columns: newColumns });

      try {
        await fetch(`${BASE_URL}/boards/${boardId}/columns/reorder`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ columnSequence: newColumns.map((c) => c.id) }),
        });
      } catch (err) {
        console.error("Failed to reorder columns:", err);
      }
    }
  };

  if (loading) return <div className="p-4">Loading board...</div>;
  if (!board) return <div className="p-4">Board not found.</div>;

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">{board.title}</h1>
        {board.role === "editor" && (
          <button
            onClick={() => setInviteOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Invite
          </button>
        )}
      </div>

      {/* Columns */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="board" direction="horizontal" type="COLUMN">
          {(provided) => (
            <div
              className="flex gap-4 overflow-x-auto"
              ref={provided.innerRef}
              {...provided.droppableProps}
            >
              {board.columns.map((col, index) => (
                <Column
                  key={col.id}
                  column={col}
                  index={index}
                  role={board.role}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Collaborators */}
      <CollaboratorList boardId={boardId} role={board.role} />

      {/* Invite Modal */}
      {inviteOpen && (
        <InviteModal
          boardId={boardId}
          onClose={() => setInviteOpen(false)}
          onInvited={(collab) =>
            setBoard((prev) => ({
              ...prev,
              collaborators: [...(prev.collaborators || []), collab],
            }))
          }
        />
      )}
    </div>
  );
}
