document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const submitBtn = document.getElementById('submitBtn');

    form.addEventListener('submit', async function(event) {
        event.preventDefault();

        // Очищаем предыдущие сообщения
        clearMessages();

        // Получаем значения полей
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();

        // Базовая клиентская валидация
        let isValid = true;

        if (name.length < 2) {
            showError('nameError', 'Имя должно содержать минимум 2 символа');
            isValid = false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError('emailError', 'Введите корректный email');
            isValid = false;
        }

        if (password.length < 6) {
            showError('passwordError', 'Пароль должен содержать минимум 6 символов');
            isValid = false;
        }

        if (!isValid) return;

        // Блокируем кнопку отправки
        submitBtn.disabled = true;
        submitBtn.textContent = 'Регистрация...';

        try {
            // Отправляем данные на сервер
            const response = await fetch('http://localhost:3000/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            });

            const result = await response.json();

            if (result.success) {
                showSuccess(result.message);
                form.reset();
            } else {
                showError('errorMessage', result.message);
            }

        } catch (error) {
            console.error('Ошибка:', error);
            showError('errorMessage', 'Ошибка соединения с сервером');
        } finally {
            // Разблокируем кнопку
            submitBtn.disabled = false;
            submitBtn.textContent = 'Зарегистрироваться';
        }
    });

    function showError(elementId, message) {
        const element = document.getElementById(elementId);
        element.textContent = message;
        element.style.display = 'block';
    }

    function showSuccess(message) {
        const element = document.getElementById('successMessage');
        element.textContent = message;
        element.style.display = 'block';
    }

    function clearMessages() {
        const errors = document.querySelectorAll('.error-message');
        errors.forEach(error => {
            error.textContent = '';
            error.style.display = 'none';
        });
        document.getElementById('successMessage').style.display = 'none';
    }
});