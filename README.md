# 🥑 ConAmigos

Мобільний соціальний додаток для організації та пошуку заходів за інтересами.

## 📱 Про проєкт
**ConAmigos** допомагає молоді (15–35 років) знаходити компанію для дозвілля, створювати власні події (спорт, ігри, вечірки) та бачити їх на мапі міста.

## 🛠 Технологічний стек

### Backend (Server)
* **Node.js** + **Express** — серверна частина.
* **MongoDB** — база даних (NoSQL).
* **Mongoose** — робота з моделями даних.
* **JWT** — авторизація та захист маршрутів.

### Frontend (Mobile App)
* **React Native** — кросплатформна розробка.
* **Expo** — швидкий запуск та тестування.

---

## 🚀 Як запустити проєкт

### 1. Клонування репозиторію
```bash
git clone [https://github.com/expeopial-max/ConAmigos.git](https://github.com/expeopial-max/ConAmigos.git)
cd ConAmigos

2. Налаштування Бекенду
cd backend
npm install
# Створіть файл .env і додайте:
# MONGO_URI=ваше_посилання_на_базу
# PORT=5000
npm run dev

3. Запуск Мобільного додатку
cd frontend
npm install
npx expo start