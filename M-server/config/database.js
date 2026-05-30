const mongoose = require("mongoose");
if (process.env.NODE_ENV !== 'production') {
  const dotenv = require('dotenv');
  dotenv.config();
}

console.log('Attempting to connect to MongoDB with URI:', process.env.MONGO_URI ? 'URI DEFINED' : 'URI UNDEFINED');

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

module.exports = mongoose;
