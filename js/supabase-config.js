// ====== НАСТРОЙКИ SUPABASE ======
const SUPABASE_URL = 'https://faxulttotvpqjquualzr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DwYF2kWEjXq5BMpDqjV-kA_xIsn0kDz';

// Email администратора (тот, под которым вы зарегистрированы в Supabase)
const ADMIN_EMAIL = 'evakorotina4@gmail.com';

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
    }
});

// Текущий пользователь Supabase (или null)
async function getCurrentUser() {
    try {
        const { data } = await sb.auth.getSession();
        return data.session ? data.session.user : null;
    } catch (e) {
        return null;
    }
}

// Имя пользователя (из регистрации или email)
function userName(user) {
    if (!user) return 'Гость';
    return (user.user_metadata && user.user_metadata.name) || user.email;
}

// Админ вошёл через окно "Войти как администратор"?
function getAdminPass() {
    return sessionStorage.getItem('adminPass');
}

// Куда перекинуть после входа/регистрации (параметр ?next=)
function nextPage(defaultPage) {
    const next = new URLSearchParams(location.search).get('next');
    if (next && /^[a-z0-9_-]+\.html$/i.test(next)) return next;
    return defaultPage;
}

// Кнопка «Войти» в шапке превращается в «Выйти (Имя)»
(async function () {
    const user = await getCurrentUser();
    const btn = document.getElementById('authBtn');
    if (!user || !btn || user.email === ADMIN_EMAIL) return;
    btn.textContent = 'Выйти (' + userName(user) + ')';
    btn.addEventListener('click', async function (e) {
        e.preventDefault();
        await sb.auth.signOut();
        location.reload();
    });
})();
