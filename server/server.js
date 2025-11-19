const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../client')));

const USERS_FILE = path.join(__dirname, '../data/users.txt');

// Автозапуск браузера (только в Windows)
if (process.platform === 'win32') {
    exec(`start http://localhost:${PORT}`);
} else if (process.platform === 'darwin') {
    exec(`open http://localhost:${PORT}`);
} else {
    exec(`xdg-open http://localhost:${PORT}`);
}

// ... остальной код сервера остается таким же ...

function readUsersFromFile() {
    try {
        if (!fs.existsSync(USERS_FILE)) {
            return [];
        }
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        return data.split('\n').filter(line => line.trim() !== '');
    } catch (error) {
        console.error('Ошибка чтения файла:', error);
        return [];
    }
}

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

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

app.post('/register', (req, res) => {
    const { name, email, password } = req.body;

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

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Введите корректный email'
        });
    }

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

    const userData = {
        name: name.trim(),
        email: email.trim(),
        password: password,
        registrationDate: new Date().toISOString()
    };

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

app.get('/users', (req, res) => {
    const users = readUsersFromFile();
    const usersData = users.map(userLine => {
        try {
            return JSON.parse(userLine);
        } catch (e) {
            return null;
        }
    }).filter(user => user !== null);

    res.json(usersData);
});

app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📁 Файл с пользователями: ${USERS_FILE}`);
    console.log(`🌐 Браузер должен открыться автоматически...`);
});