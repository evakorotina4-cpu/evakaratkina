(function () {
    const regForm   = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    if (!regForm || !loginForm) return;

    const regBtn = regForm.querySelector('button[type="submit"]');
    const regEmailInput = document.getElementById('regEmail');
    const startText = regBtn.textContent;
    let waitingCode = false, sentEmail = '';

    // Поле для кода из письма
    const box = document.createElement('div');
    box.className = 'form-group';
    box.style.display = 'none';
    box.innerHTML = `
        <label>Код из письма</label>
        <input type="text" id="regCode" maxlength="10" inputmode="numeric" placeholder="Код из письма">
        <p id="codeMsg" style="margin:6px 0;font-size:14px"></p>
        <button type="button" id="resendCode"
            style="background:none;border:none;color:inherit;text-decoration:underline;cursor:pointer;padding:0">
            Отправить код ещё раз
        </button>`;
    regBtn.before(box);
    const codeInput = box.querySelector('#regCode');

    function msg(text, ok) {
        const p = box.querySelector('#codeMsg');
        p.textContent = text;
        p.style.color = ok ? '#2ecc71' : '#e74c3c';
    }

    function busy(on, text) {
        regBtn.disabled = on;
        if (text) regBtn.textContent = text;
    }

    // РЕГИСТРАЦИЯ
    regForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const name  = document.getElementById('regName').value.trim();
        const email = regEmailInput.value.trim();
        const p1 = document.getElementById('regPassword').value;
        const p2 = document.getElementById('regPassword2').value;

        // Шаг 2: проверяем код
        if (waitingCode && email === sentEmail) {
            const token = codeInput.value.trim();
            if (!token) { msg('Введите код из письма'); return; }
            busy(true, 'Проверяем...');
            const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
            busy(false, 'Подтвердить код');
            if (error) { msg('Неверный или просроченный код'); return; }
            alert('✅ Почта подтверждена! Добро пожаловать, ' + name + '!');
            location.href = 'index.html';
            return;
        }

        // Шаг 1: создаём аккаунт, Supabase присылает код
        if (p1 !== p2) { alert('❌ Пароли не совпадают!'); return; }
        if (p1.length < 6) { alert('❌ Пароль должен быть минимум 6 символов!'); return; }

        busy(true, 'Отправляем код...');
        const { data, error } = await sb.auth.signUp({
            email, password: p1, options: { data: { name } }
        });
        if (error) { busy(false, startText); alert('Ошибка: ' + error.message); return; }
        if (data.user && data.user.identities && data.user.identities.length === 0) {
            busy(false, startText);
            alert('Этот email уже зарегистрирован. Войдите во вкладке «Вход».');
            return;
        }
        waitingCode = true;
        sentEmail = email;
        box.style.display = 'block';
        busy(false, 'Подтвердить код');
        msg('Код отправлен на ' + email + '. Проверьте почту и папку «Спам».', true);
        codeInput.focus();
    });

    // ВХОД
    loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
            if (error.message.toLowerCase().includes('confirm')) {
                alert('Почта не подтверждена. Пройдите регистрацию ещё раз с этим email, и придёт новый код.');
            } else {
                alert('❌ Неверный email или пароль');
            }
            return;
        }
        location.href = 'index.html';
    });

    // Отправить код ещё раз
    box.querySelector('#resendCode').addEventListener('click', async function () {
        const { error } = await sb.auth.resend({ type: 'signup', email: sentEmail });
        if (error) msg('Не получилось: ' + error.message);
        else msg('Новый код отправлен', true);
    });

    // Если почту поменяли, начинаем сначала
    regEmailInput.addEventListener('input', function () {
        waitingCode = false;
        box.style.display = 'none';
        regBtn.textContent = startText;
    });
})();