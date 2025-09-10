require("dotenv").config();
const { Sequelize } = require("sequelize");

async function testSupabaseConnection() {
  console.log("🔍 Testing Supabase PostgreSQL connection...\n");
  console.log("SUPABASE_DB_URL:", process.env.SUPABASE_DB_URL);

  try {
    const sequelize = new Sequelize(process.env.SUPABASE_DB_URL, {
      dialect: "postgres",
      dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
    });

    await sequelize.authenticate();
    console.log("✅ PostgreSQL (Supabase) connection successful!");
    await sequelize.close();
  } catch (error) {
    console.error("❌ PostgreSQL (Supabase) connection failed:");
    console.error(error);
  }

  console.log("\n🎉 Connection test completed!");
  process.exit(0);
}

testSupabaseConnection();
