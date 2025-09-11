import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BoardList from "./components/Boards/BoardList";
import BoardPage from "./components/Boards/BoardPage";
import { SocketProvider } from "./context/SocketContext";

export default function App() {
  return (
    // <SocketProvider>
      <Router>
        <div className="flex h-screen">
          {/* Sidebar */}
          <div className="w-64 border-r p-4 bg-gray-50">
            <BoardList />
          </div>

          {/* Main content */}
          <div className="flex-1 overflow-auto">
            <Routes>
              <Route path="/boards/:boardId" element={<BoardPage />} />
              <Route
                path="/"
                element={<div className="p-4">Select a board</div>}
              />
            </Routes>
          </div>
        </div>
      </Router>
    // </SocketProvider>
  );
}
