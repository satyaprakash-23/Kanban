import BoardList from "./components/Boards/BoardList";
import BoardPage from "./pages/BoardPage";

function Home() {
  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-64 border-r p-4 bg-gray-50">
        <BoardList />
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <Routes>
          <Route path="/boards/:boardId" element={<BoardPage />} />
          <Route path="/" element={<div className="p-4">Select a board</div>} />
        </Routes>
      </div>
    </div>
  );
}

export default Home;
