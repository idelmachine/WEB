const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../client')));

// Путь к файлу с пользователями
const USERS_FILE = path.join(__dirname, '../data/users.txt');

// Функция для создания кликабельной ссылки в консоли
function createClickableLink() {
    const url = `http://localhost:${PORT}`;
    // Для терминалов, которые поддерживают ссылки
    console.log(`🚀 Сервер запущен на: \x1b[34m\x1b[4m${url}\x1b[0m`);
    console.log('📎 \x1b[32mКликните по ссылке выше чтобы открыть сайт\x1b[0m');
    console.log('═'.repeat(50));
}

// Функция для чтения пользователей из файла
function readUsersFromFile() {
    try {
        if (!fs.existsSync(USERS_FILE)) {
            // Создаем папку data если её нет
            const dataDir = path.dirname(USERS_FILE);
            if (!fs.existsSync(dataDir)) {
                fs.mkdirSync(dataDir, { recursive: true });
            }
            return [];
        }
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        return data.split('\n').filter(line => line.trim() !== '');
    } catch (error) {
        console.error('Ошибка чтения файла:', error);
        return [];
    }
}

// Функция для записи пользователя в файл
function writeUserToFile(userData) {
    try {
        const userString = JSON.stringify(userData);
        fs.appendFileSync(USERS_FILE, userString + '\n', 'utf8');
        return true;
    } catch (error) {
        console.error('Ошибка записи в файл:', error);
        return false;
    }
}

// Маршрут для главной страницы
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Маршрут для регистрации
app.post('/register', (req, res) => {
    const { name, email, password } = req.body;

    // Простая валидация
    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Все поля обязательны для заполнения'
        });
    }

    if (name.length < 2) {
        return res.status(400).json({
            success: false,
            message: 'Имя должно содержать минимум 2 символа'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: 'Пароль должен содержать минимум 6 символов'
        });
    }

    // Проверяем email на простую валидность
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Введите корректный email'
        });
    }

    // Проверяем, не зарегистрирован ли уже такой email
    const existingUsers = readUsersFromFile();
    for (let userLine of existingUsers) {
        try {
            const user = JSON.parse(userLine);
            if (user.email === email) {
                return res.status(400).json({
                    success: false,
                    message: 'Пользователь с таким email уже зарегистрирован'
                });
            }
        } catch (e) {
            console.error('Ошибка парсинга пользователя:', e);
        }
    }

    // Создаем объект пользователя
    const userData = {
        name: name.trim(),
        email: email.trim(),
        password: password,
        registrationDate: new Date().toISOString()
    };

    // Записываем пользователя в файл
    if (writeUserToFile(userData)) {
        res.json({
            success: true,
            message: 'Регистрация прошла успешно!'
        });
    } else {
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера при сохранении данных'
        });
    }
});

// Маршрут для получения списка пользователей (для проверки)
app.get('/users', (req, res) => {
    const users = readUsersFromFile();
    const usersData = users.map(userLine => {
        try {
            const user = JSON.parse(userLine);
            // Не возвращаем пароль для безопасности
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        } catch (e) {
            return null;
        }
    }).filter(user => user !== null);

    res.json(usersData);
});

// Запуск сервера
app.listen(PORT, () => {
    console.log('═'.repeat(50));
    console.log('🌟 \x1b[1mСервер регистрации пользователей\x1b[0m');
    console.log('═'.repeat(50));
    createClickableLink();
    console.log('📊 \x1b[33mДля просмотра всех пользователей:\x1b[0m http://localhost:3000/users');
    console.log('🛑 \x1b[31mДля остановки сервера нажмите Ctrl+C\x1b[0m');
    console.log('═'.repeat(50));
});