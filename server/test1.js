require("dotenv").config();
const { sequelize, User, Board, BoardCollaborator } = require("./models");

(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Connected to DB");

    // Generate unique emails using timestamp
    const timestamp = Date.now();

    // Create users
    const userA = await User.create({
      email: `userA+${timestamp}@test.com`,
      password: "123",
      userName: "UserA",
    });

    const userB = await User.create({
      email: `userB+${timestamp}@test.com`,
      password: "123",
      userName: "UserB",
    });

    // Create a board by userA
    const board = await Board.create({
      title: "Project Board",
      description: "Test Board",
      ownerId: userA.id, // maps to owner_id
    });

    // Invite userB as collaborator
    await BoardCollaborator.create({
      board_id: board.id, // note snake_case column
      user_id: userB.id,  // note snake_case column
      role: "editor",
    });

    console.log("✅ Board and collaborators added successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
})();
