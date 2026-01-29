const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  // 1. Отримуємо токен із заголовка запиту
  const token = req.header('x-auth-token');

  // 2. Якщо токена немає — не пускаємо
  if (!token) {
    return res.status(401).json({ msg: 'Немає токена, авторизація відхилена' });
  }

  // 3. Перевіряємо токен
  try {
    // Розшифровуємо (використовуємо секретний ключ з .env або запасний)
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secrettoken');
    
    // Додаємо ID користувача до запиту
    req.user = decoded.user;
    next(); // Дозволяємо йти далі
  } catch (err) {
    res.status(401).json({ msg: 'Токен недійсний' });
  }
};