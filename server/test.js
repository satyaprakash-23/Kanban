require("dotenv").config();
const { sequelize, User, Board } = require("./models");

(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Connected to Supabase DB");

    // Create a user
    const user = await User.create({
      email: "test@test.com",
      password: "123",
      userName: "Satya",
    });

    // Create a board
    const board = await Board.create({
      title: "My First Board",
      description: "Testing board",
      ownerId: user.id,
    });

    console.log("✅ User and Board created:", user.userName, board.title);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
})();
