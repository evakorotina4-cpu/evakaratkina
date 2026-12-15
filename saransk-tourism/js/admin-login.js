(function () {
    const ADMIN_NAME = 'Ева';
    const ADMIN_PASS = '111_eVa_222';

    const style = document.createElement('style');
    style.textContent = `
        .admin-modal{position:fixed;inset:0;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;z-index:9999;padding:20px}
        .admin-modal.open{display:flex}
        .admin-modal-box{position:relative;width:100%;max-width:380px;padding:30px;border-radius:20px;background:rgba(255,255,255,.92);font-family:Montserrat,sans-serif}
        .admin-modal-box h2{margin-top:0}
        .admin-modal-box input{width:100%;padding:10px;border-radius:10px;border:1px solid #ccc;box-sizing:border-box;margin-top:5px}
        .admin-modal-box .form-group{margin-bottom:14px}
        .admin-close{position:absolute;top:10px;right:14px;border:none;background:none;font-size:22px;cursor:pointer}
        .admin-error{color:#d33;min-height:1.2em;margin:0 0 10px}
    `;
    document.head.appendChild(style);

    const modal = document.createElement('div');
    modal.className = 'admin-modal';
    modal.innerHTML = `
        <form class="admin-modal-box" id="adminLoginForm">
            <button type="button" class="admin-close">✕</button>
            <h2>🔐 Вход для администратора</h2>
            <div class="form-group"><label>Имя</label><input type="text" id="adminName" required></div>
            <div class="form-group"><label>Пароль</label><input type="password" id="adminPass" required></div>
            <p class="admin-error" id="adminError"></p>
            <button type="submit" class="btn-primary btn-block">Войти</button>
        </form>`;
    document.body.appendChild(modal);

    const btn = document.getElementById('adminBtn');
    if (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            if (sessionStorage.getItem('isAdmin') === 'true') {
                location.href = 'admin.html';
                return;
            }
            modal.classList.add('open');
        });
    }

    modal.querySelector('.admin-close').onclick = () => modal.classList.remove('open');
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

    document.getElementById('adminLoginForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const name = document.getElementById('adminName').value.trim();
        const pass = document.getElementById('adminPass').value;
        if (name === ADMIN_NAME && pass === ADMIN_PASS) {
            sessionStorage.setItem('isAdmin', 'true');
            location.href = 'admin.html';
        } else {
            document.getElementById('adminError').textContent = 'Неверное имя или пароль';
        }
    });
})();