const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB підключено: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Помилка підключення: ${error.message}`);
        process.exit(1); // Зупинити процес, якщо немає зв'язку з БД
    }
};

module.exports = connectDB;