const mogoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mogoose.connect(
      "mongodb://localhost:27017/pulsework" ||
        "mongodb+srv://vlajusha_db_user:GzpD3V9aRMMFYLWD@cluster0.yjesddw.mongodb.net/pulseworks-ai",
    );
    console.log(`MongoDB connected: ${conn.connection.db.databaseName}`);
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
  }
};

module.exports = connectDB;
