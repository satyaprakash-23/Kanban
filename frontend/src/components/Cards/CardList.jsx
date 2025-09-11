import React, { useState } from "react";
import { Draggable } from "@hello-pangea/dnd";
import CardItem from "./CardItem";
import CardModal from "./CardModal";
import { BASE_URL } from "../../utils/constants";

export default function CardList({ cards, columnId }) {
  const [cardList, setCardList] = useState(cards);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);

  // Add a new card (open modal in "new" mode)
  const handleAddCard = () => {
    setEditingCard(null);
    setModalOpen(true);
  };

  // Save (create or update)
  const handleSaveCard = (savedCard) => {
    if (editingCard) {
      // update existing
      setCardList((prev) =>
        prev.map((c) => (c.id === savedCard.id ? savedCard : c))
      );
    } else {
      // add new
      setCardList((prev) => [...prev, savedCard]);
    }
  };

  // Delete card
  const handleDeleteCard = async (cardId) => {
    try {
      const res = await fetch(`${BASE_URL}/cards/${cardId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setCardList((prev) => prev.filter((c) => c.id !== cardId));
      }
    } catch (err) {
      console.error("Failed to delete card:", err);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {cardList.map((card, index) => (
        <Draggable key={card.id} draggableId={String(card.id)} index={index}>
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.draggableProps}
              {...provided.dragHandleProps}
            >
              <CardItem
                card={card}
                onDelete={() => handleDeleteCard(card.id)}
                onClick={() => {
                  setEditingCard(card);
                  setModalOpen(true);
                }}
              />
            </div>
          )}
        </Draggable>
      ))}

      {/* Add Card Button */}
      <button
        onClick={handleAddCard}
        className="bg-green-600 text-white px-3 py-2 rounded-lg mt-2 text-sm"
      >
        + Add Card
      </button>

      {/* Card Modal */}
      {modalOpen && (
        <CardModal
          card={editingCard}
          columnId={columnId}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaveCard}
        />
      )}
    </div>
  );
}
