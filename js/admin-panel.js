// ====== АДМИН-ПАНЕЛЬ ======
(function () {
    const GUIDES = ['Арсен Маркарян', 'Константин Воронин', 'Екатерина Смирнова',
                    'Сергей Ключкин', 'Анатолий Махалов', 'Галина Хлебова'];
    const MAX_VISITORS = 10;

    const pass = getAdminPass();
    let mode = pass ? 'pass' : null; // 'pass' — вход через окно, 'session' — вход Supabase под админским email

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g,
            c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function fmt(d) {
        if (!d) return '—';
        return new Date(d).toLocaleString('ru-RU');
    }

    function isMissingFunction(error) {
        return error && (error.code === 'PGRST202' || (error.message || '').includes('Could not find the function'));
    }

    function renderUsers(users, bookings) {
        users = users.filter(u => u.email !== ADMIN_EMAIL);
        document.getElementById('statUsers').textContent = users.length;
        const block = document.getElementById('usersBlock');
        if (!users.length) {
            block.innerHTML = '<p class="empty">Пока никто не зарегистрировался.</p>';
            return;
        }
        block.innerHTML = `
            <div class="admin-table-wrap">
            <table class="admin-table">
                <tr><th>№</th><th>Имя</th><th>Email</th><th>Дата регистрации</th><th>Активных записей</th></tr>
                ${users.map((u, i) => `
                    <tr>
                        <td>${i + 1}</td>
                        <td>${esc(u.name || '—')}</td>
                        <td>${esc(u.email)}</td>
                        <td>${fmt(u.created_at)}</td>
                        <td>${bookings.filter(b => b.user_id === u.id).length}</td>
                    </tr>`).join('')}
            </table>
            </div>`;
    }

    function renderGuides(bookings) {
        let free = 0;
        document.getElementById('guidesBlock').innerHTML = GUIDES.map(name => {
            const active = bookings.filter(b => b.guide === name);
            const percent = Math.min(100, Math.round(active.length / MAX_VISITORS * 100));
            let status, color;
            if (percent === 0)      { status = 'Свободен';   color = '#2ecc71'; free++; }
            else if (percent < 50)  { status = 'Есть места'; color = '#2ecc71'; }
            else if (percent < 100) { status = 'Загружен';   color = '#f39c12'; }
            else                    { status = 'Мест нет';   color = '#e74c3c'; }
            return `
                <div class="guide-row">
                    <div class="guide-head">
                        <b>${esc(name)}</b>
                        <span>${active.length} / ${MAX_VISITORS} посетителей · <b style="color:${color}">${status}</b></span>
                    </div>
                    <div class="load-bar"><div class="load-fill" style="width:${percent}%;background:${color}"></div></div>
                    ${active.length ? `<ul class="guide-visitors">${active.map(b =>
                        `<li>${esc(b.user_name)} — ${fmt(b.created_at)}<button data-finish="${esc(b.id)}">Завершить</button></li>`
                    ).join('')}</ul>` : ''}
                </div>`;
        }).join('');
        document.getElementById('statActive').textContent = bookings.length;
        document.getElementById('statFree').textContent = free;
    }

    function showBlockError(blockId, text) {
        document.getElementById(blockId).innerHTML = '<p class="empty" style="color:#c0392b">' + esc(text) + '</p>';
    }

    function authLost() {
        alert('Доступ к админ-панели потерян. Войдите заново.');
        sessionStorage.removeItem('adminPass');
        location.replace('index.html');
    }

    async function loadData() {
        if (mode === 'pass') {
            const { data, error } = await sb.rpc('admin_get_data', { p_pass: pass });
            if (error) {
                if (isMissingFunction(error)) {
                    const t = 'В Supabase не выполнена настройка. Откройте Supabase → SQL Editor и выполните файл supabase-setup.sql.';
                    showBlockError('usersBlock', t);
                    showBlockError('guidesBlock', t);
                    return;
                }
                if (error.code === '28000' || (error.message || '').includes('пароль')) { authLost(); return; }
                showBlockError('usersBlock', 'Ошибка загрузки: ' + error.message);
                showBlockError('guidesBlock', 'Ошибка загрузки: ' + error.message);
                return;
            }
            const payload = data || {};
            renderUsers(payload.users || [], payload.bookings || []);
            renderGuides(payload.bookings || []);
            return;
        }

        // Вход через обычный Supabase-аккаунт администратора
        const [u, b] = await Promise.all([
            sb.from('profiles').select('*').order('created_at', { ascending: false }),
            sb.from('guide_bookings').select('*').eq('active', true).order('created_at')
        ]);
        if (u.error || b.error) {
            const t = 'Ошибка загрузки: ' + (u.error || b.error).message;
            showBlockError('usersBlock', t);
            showBlockError('guidesBlock', t);
            return;
        }
        renderUsers(u.data, b.data);
        renderGuides(b.data);
    }

    async function finishBooking(id) {
        if (!confirm('Завершить экскурсию этого посетителя?')) return;
        if (mode === 'pass') {
            const { error } = await sb.rpc('admin_finish_booking', { p_pass: pass, p_id: Number(id) });
            if (error) { alert('Ошибка: ' + error.message); return; }
        } else {
            const { error } = await sb.from('guide_bookings').update({ active: false }).eq('id', id);
            if (error) { alert('Ошибка: ' + error.message); return; }
        }
        loadData();
    }

    document.getElementById('guidesBlock').addEventListener('click', function (e) {
        const btn = e.target.closest('button[data-finish]');
        if (btn) finishBooking(btn.getAttribute('data-finish'));
    });

    document.getElementById('adminRefresh').addEventListener('click', function () {
        document.getElementById('usersBlock').innerHTML = '<p class="empty">Загрузка...</p>';
        document.getElementById('guidesBlock').innerHTML = '<p class="empty">Загрузка...</p>';
        loadData();
    });

    document.getElementById('adminLogout').addEventListener('click', async function (e) {
        e.preventDefault();
        sessionStorage.removeItem('adminPass');
        try { await sb.auth.signOut(); } catch (err) {}
        location.href = 'index.html';
    });

    // Смена пароля (только при входе через окно администратора)
    const passSection = document.getElementById('passwordSection');
    const passForm = document.getElementById('changePassForm');
    if (passSection && passForm) {
        if (mode === 'pass') passSection.style.display = '';

        passForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const oldP = document.getElementById('oldPass').value;
            const n1 = document.getElementById('newPass').value;
            const n2 = document.getElementById('newPass2').value;
            const m = document.getElementById('passMsg');

            if (n1 !== n2) { m.style.color = '#e74c3c'; m.textContent = 'Новые пароли не совпадают'; return; }
            if (n1.length < 6) { m.style.color = '#e74c3c'; m.textContent = 'Пароль должен быть минимум 6 символов'; return; }

            const btn = passForm.querySelector('button[type="submit"]');
            btn.disabled = true; btn.textContent = 'Сохраняем...';

            try {
                const { error } = await sb.rpc('admin_change_password', { p_old: oldP, p_new: n1 });
                if (error) {
                    if ((error.message || '').includes('Неверный пароль')) {
                        m.style.color = '#e74c3c'; m.textContent = 'Старый пароль неверный';
                    } else if (isMissingFunction(error)) {
                        m.style.color = '#e74c3c'; m.textContent = 'Выполните supabase-setup.sql в SQL Editor';
                    } else {
                        m.style.color = '#e74c3c'; m.textContent = 'Ошибка: ' + error.message;
                    }
                    return;
                }
                sessionStorage.setItem('adminPass', n1);
                m.style.color = '#2ecc71'; m.textContent = '✅ Пароль изменён!';
                passForm.reset();
            } catch (err) {
                m.style.color = '#e74c3c'; m.textContent = 'Ошибка соединения: ' + err.message;
            } finally {
                btn.disabled = false; btn.textContent = 'Сохранить пароль';
            }
        });
    }

    // Пускаем только администратора
    (async function () {
        const user = await getCurrentUser();
        if (!pass && !(user && user.email === ADMIN_EMAIL)) {
            if (user && user.email === ADMIN_EMAIL) { mode = 'session'; }
            else { location.replace('index.html'); return; }
        }
        document.getElementById('adminMain').style.display = '';
        loadData();
    })();
})();
