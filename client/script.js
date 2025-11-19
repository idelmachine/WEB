document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const submitBtn = document.getElementById('submitBtn');

    form.addEventListener('submit', async function(event) {
        event.preventDefault();

        clearMessages();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();

        let isValid = true;

        if (name.length < 2) {
            showError('nameError', 'Имя должно содержать минимум 2 символа');
            isValid = false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError('emailError', 'Введите корректный email адрес');
            isValid = false;
        }

        if (password.length < 6) {
            showError('passwordError', 'Пароль должен содержать минимум 6 символов');
            isValid = false;
        }

        if (!isValid) return;

        setLoading(true);

        try {
            const response = await fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password })
            });

            const result = await response.json();

            if (result.success) {
                showSuccess(result.message);
                form.reset();
            } else {
                showError('emailError', result.message);
            }

        } catch (error) {
            console.error('Ошибка:', error);
            showError('nameError', 'Ошибка соединения с сервером');
        } finally {
            setLoading(false);
        }
    });

    function showError(elementId, message) {
        const element = document.getElementById(elementId);
        element.textContent = message;
    }

    function showSuccess(message) {
        const element = document.getElementById('successMessage');
        element.textContent = message;
        element.style.display = 'block';

        // Показываем список пользователей через 2 секунды после успешной регистрации
        setTimeout(showUsers, 2000);
    }

    function clearMessages() {
        const errors = document.querySelectorAll('.error-message');
        errors.forEach(error => {
            error.textContent = '';
        });
        document.getElementById('successMessage').style.display = 'none';
    }

    function setLoading(loading) {
        submitBtn.disabled = loading;
    }
});

function showUsers() {
    window.open('/users', '_blank');
}