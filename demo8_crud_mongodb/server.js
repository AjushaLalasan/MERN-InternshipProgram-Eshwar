const express = require("express");
const app = express();
const employeeRoutes = require("./routes/employeeRoutes");
const helmetConfig = require("./config/helmetConfig");
const corsConfig = require("./config/corsConfig");
let port = process.env.PORT || 3000;

const connectDB = require("./config/dbConfig");

connectDB();
app.use(express.json());
app.use(helmetConfig);
app.use(corsConfig);
app.use("/api/employees", employeeRoutes);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
//CRUD MongoDb
