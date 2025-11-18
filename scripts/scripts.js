// Ждем, пока весь HTML-документ будет загружен
document.addEventListener('DOMContentLoaded', function() {
    // Находим форму по ID
    const form = document.getElementById('registrationForm');

    // Добавляем обработчик события "submit" на форму
    form.addEventListener('submit', function(event) {
        // Останавливаем стандартную отправку формы (перезагрузку страницы)
        event.preventDefault();

        // Сбрасываем предыдущие сообщения об ошибках и успехе
        clearErrors();
        hideSuccess();

        // Получаем значения из полей, обрезая лишние пробелы
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();

        // Флаг, который останется true, если все проверки пройдены
        let isValid = true;

        // Валидация имени (минимум 2 символа)
        if (name.length < 2) {
            showError('nameError', 'Имя должно содержать минимум 2 символа.');
            isValid = false;
        }

        // Простая валидация email с помощью регулярного выражения
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError('emailError', 'Пожалуйста, введите корректный email.');
            isValid = false;
        }

        // Валидация пароля (минимум 6 символов)
        if (password.length < 6) {
            showError('passwordError', 'Пароль должен содержать минимум 6 символов.');
            isValid = false;
        }

        // Если все проверки пройдены
        if (isValid) {
            // В реальном приложении здесь был бы AJAX-запрос на сервер
            console.log('Данные для отправки:');
            console.log('Имя:', name);
            console.log('Email:', email);
            console.log('Пароль:', password);

            // Показываем сообщение об успехе
            showSuccess('Регистрация прошла успешно!');
            // Очищаем форму
            form.reset();
        }
    });

    // Функция для отображения ошибки в нужном span
    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        errorElement.textContent = message;
    }

    // Функция для очистки всех сообщений об ошибках
    function clearErrors() {
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(element => {
            element.textContent = '';
        });
    }

    // Функция для отображения сообщения об успехе
    function showSuccess(message) {
        const successElement = document.getElementById('successMessage');
        successElement.textContent = message;
        successElement.style.display = 'block';
    }

    // Функция для скрытия сообщения об успехе
    function hideSuccess() {
        const successElement = document.getElementById('successMessage');
        successElement.style.display = 'none';
    }
});