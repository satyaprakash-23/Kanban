import React from "react";
import BoardItem from "./BoardItem";

export default function BoardList({ boards, onJoin }) {
  return (
    <div className="space-y-4">
      {boards.map((board) => (
        <BoardItem key={board.id} board={board} onJoin={onJoin} />
      ))}
    </div>
  );
}
