// ====== РЕГИСТРАЦИЯ И ВХОД ======
(function () {
    const regForm   = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    if (!regForm || !loginForm) return;

    const regBtn = regForm.querySelector('button[type="submit"]');
    const regEmailInput = document.getElementById('regEmail');
    const startText = regBtn.textContent;
    let waitingCode = false, sentEmail = '', resendTimer = null;

    // Поле для кода из письма
    const box = document.createElement('div');
    box.className = 'form-group';
    box.style.display = 'none';
    box.innerHTML = `
        <label>Код из письма</label>
        <input type="text" id="regCode" maxlength="10" inputmode="numeric" autocomplete="one-time-code" placeholder="Код из письма">
        <p id="codeMsg" style="margin:6px 0;font-size:14px"></p>
        <button type="button" id="resendCode"
            style="background:none;border:none;color:inherit;text-decoration:underline;cursor:pointer;padding:0">
            Отправить код ещё раз
        </button>`;
    regBtn.before(box);
    const codeInput = box.querySelector('#regCode');
    const resendBtn = box.querySelector('#resendCode');

    function msg(text, ok) {
        const p = box.querySelector('#codeMsg');
        p.textContent = text;
        p.style.color = ok ? '#2ecc71' : '#e74c3c';
    }

    function busy(on, text) {
        regBtn.disabled = on;
        if (text) regBtn.textContent = text;
    }

    // Кнопку "отправить ещё раз" можно нажать раз в 60 секунд
    function startCooldown(sec) {
        let left = sec;
        clearInterval(resendTimer);
        resendBtn.disabled = true;
        const tick = () => {
            resendBtn.textContent = `Отправить код ещё раз (${left} с)`;
            if (left-- <= 0) {
                clearInterval(resendTimer);
                resendBtn.disabled = false;
                resendBtn.textContent = 'Отправить код ещё раз';
            }
        };
        tick();
        resendTimer = setInterval(tick, 1000);
    }

    function showCodeBox(email) {
        waitingCode = true;
        sentEmail = email;
        box.style.display = 'block';
        busy(false, 'Подтвердить код');
    }

    function friendlyError(err) {
        const m = (err.message || '').toLowerCase();
        if (m.includes('rate limit') || m.includes('too many')) return 'Слишком много писем. Подождите несколько минут.';
        if (m.includes('invalid email')) return 'Некорректный email.';
        return err.message;
    }

    // Сохраняем профиль в таблицу profiles (для админ-панели)
    async function saveProfile(user, name) {
        try {
            await sb.from('profiles').upsert({ id: user.id, name: name, email: user.email }, { onConflict: 'id' });
        } catch (e) { /* не мешаем входу, профиль создаст триггер в Supabase */ }
    }

    // РЕГИСТРАЦИЯ
    regForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const name  = document.getElementById('regName').value.trim();
        const email = regEmailInput.value.trim().toLowerCase();
        const p1 = document.getElementById('regPassword').value;
        const p2 = document.getElementById('regPassword2').value;

        // Шаг 2: проверяем код
        if (waitingCode && email === sentEmail) {
            const token = codeInput.value.trim();
            if (!token) { msg('Введите код из письма'); return; }
            busy(true, 'Проверяем...');
            const { data, error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
            busy(false, 'Подтвердить код');
            if (error) { msg('Неверный или просроченный код'); return; }
            if (data && data.user) await saveProfile(data.user, name);
            alert('✅ Почта подтверждена! Добро пожаловать, ' + name + '!');
            location.href = nextPage('index.html');
            return;
        }

        // Шаг 1: создаём аккаунт — Supabase присылает код на почту
        if (p1 !== p2) { alert('❌ Пароли не совпадают!'); return; }
        if (p1.length < 6) { alert('❌ Пароль должен быть минимум 6 символов!'); return; }

        busy(true, 'Отправляем код...');
        const { data, error } = await sb.auth.signUp({
            email,
            password: p1,
            options: {
                data: { name },
                emailRedirectTo: location.origin + '/index.html'
            }
        });
        if (error) { busy(false, startText); alert('Ошибка: ' + friendlyError(error)); return; }

        // Email уже есть в базе (Supabase так делает, чтобы не раскрывать данные)
        if (data.user && data.user.identities && data.user.identities.length === 0) {
            // Пробуем отправить код повторно — вдруг почта так и не была подтверждена
            const res = await sb.auth.resend({ type: 'signup', email });
            busy(false, startText);
            if (res.error) {
                alert('Этот email уже зарегистрирован. Войдите во вкладку «Вход».');
            } else {
                showCodeBox(email);
                msg('Этот email уже зарегистрирован, но почта не подтверждена. Мы отправили новый код на ' + email + '.', true);
                startCooldown(60);
            }
            return;
        }

        if (data.session && data.user) {
            // В проекте выключено подтверждение почты — сразу входим
            await saveProfile(data.user, name);
            location.href = nextPage('index.html');
            return;
        }

        showCodeBox(email);
        msg('Код отправлен на ' + email + '. Проверьте почту и папку «Спам».', true);
        startCooldown(60);
        codeInput.focus();
    });

    // ВХОД
    loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
            const m = (error.message || '').toLowerCase();
            if (m.includes('confirm')) {
                alert('Почта не подтверждена. Перейдите во вкладку «Регистрация», введите этот email и пройдите проверку кодом.');
            } else if (m.includes('rate limit')) {
                alert('Слишком много попыток. Подождите немного.');
            } else {
                alert('❌ Неверный email или пароль');
            }
            return;
        }
        if (data && data.user) await saveProfile(data.user, userName(data.user));
        location.href = nextPage('index.html');
    });

    // Отправить код ещё раз
    resendBtn.addEventListener('click', async function () {
        if (!sentEmail) return;
        resendBtn.disabled = true;
        const { error } = await sb.auth.resend({ type: 'signup', email: sentEmail });
        if (error) {
            msg(friendlyError(error));
            resendBtn.disabled = false;
        } else {
            msg('Новый код отправлен на ' + sentEmail, true);
            startCooldown(60);
        }
    });

    // Если почту поменяли — начинаем сначала
    regEmailInput.addEventListener('input', function () {
        if (regEmailInput.value.trim().toLowerCase() === sentEmail) return;
        waitingCode = false;
        box.style.display = 'none';
        regBtn.textContent = startText;
        clearInterval(resendTimer);
        resendBtn.disabled = false;
        resendBtn.textContent = 'Отправить код ещё раз';
    });
})();
