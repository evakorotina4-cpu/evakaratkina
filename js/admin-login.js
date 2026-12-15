// ====== ВХОД АДМИНИСТРАТОРА ======
// Пароль администратора НЕ хранится в коде сайта: его проверяет база Supabase
// (функция admin_check из файла supabase-setup.sql).
// Чтобы поменять пароль — измените его в supabase-setup.sql и выполните файл заново.
(function () {
    const ADMIN_NAME = 'Ева';

    const style = document.createElement('style');
    style.textContent = `
        .admin-modal{position:fixed;inset:0;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;z-index:9999;padding:20px}
        .admin-modal.open{display:flex}
        .admin-modal-box{position:relative;width:100%;max-width:380px;padding:30px;border-radius:20px;background:rgba(255,255,255,.95);font-family:Montserrat,sans-serif}
        .admin-modal-box h2{margin-top:0}
        .admin-modal-box input{width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;box-sizing:border-box;margin-top:5px}
        .admin-modal-box .form-group{margin-bottom:14px}
        .admin-close{position:absolute;top:10px;right:14px;border:none;background:none;font-size:22px;cursor:pointer}
        .admin-error{color:#d33;min-height:1.2em;margin:0 0 10px;font-size:14px}
    `;
    document.head.appendChild(style);

    const modal = document.createElement('div');
    modal.className = 'admin-modal';
    modal.innerHTML = `
        <form class="admin-modal-box" id="adminLoginForm">
            <button type="button" class="admin-close">✕</button>
            <h2>🔐 Вход для администратора</h2>
            <div class="form-group"><label>Имя</label><input type="text" id="adminName" autocomplete="username" required></div>
            <div class="form-group"><label>Пароль</label><input type="password" id="adminPass" autocomplete="current-password" required></div>
            <p class="admin-error" id="adminError"></p>
            <button type="submit" class="btn-primary btn-block" id="adminSubmit">Войти</button>
        </form>`;
    document.body.appendChild(modal);

    const btn = document.getElementById('adminBtn');
    if (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            if (getAdminPass()) {
                location.href = 'admin.html';
                return;
            }
            modal.classList.add('open');
        });
    }

    const close = () => modal.classList.remove('open');
    modal.querySelector('.admin-close').onclick = close;
    modal.addEventListener('click', e => { if (e.target === modal) close(); });

    const form = document.getElementById('adminLoginForm');
    const errorP = document.getElementById('adminError');
    const submit = document.getElementById('adminSubmit');

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        const name = document.getElementById('adminName').value.trim();
        const pass = document.getElementById('adminPass').value;

        if (name !== ADMIN_NAME) {
            errorP.textContent = 'Неверное имя или пароль';
            return;
        }

        submit.disabled = true;
        submit.textContent = 'Проверяем...';
        errorP.textContent = '';

        try {
            const { data, error } = await sb.rpc('admin_check', { p_pass: pass });

            if (error) {
                // Функции admin_check ещё нет в базе — не выполнен supabase-setup.sql
                if (error.code === 'PGRST202' || (error.message || '').includes('Could not find the function')) {
                    errorP.innerHTML = 'В базе Supabase ещё нет входа для админа.<br>Выполните файл <b>supabase-setup.sql</b> в SQL Editor.';
                } else {
                    errorP.textContent = 'Ошибка базы: ' + error.message;
                }
                return;
            }

            if (data === true) {
                sessionStorage.setItem('adminPass', pass);
                location.href = 'admin.html';
            } else {
                errorP.textContent = 'Неверное имя или пароль';
            }
        } catch (err) {
            errorP.textContent = 'Ошибка соединения: ' + err.message;
        } finally {
            submit.disabled = false;
            submit.textContent = 'Войти';
        }
    });
})();
