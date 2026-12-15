const SUPABASE_URL = 'https://faxulttotvpqjquualzr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DwYF2kWEjXq5BMpDqjV-kA_xIsn0kDz';
const ADMIN_EMAIL  = 'evakorotina4@gmail.com';

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function getCurrentUser() {
    const { data } = await sb.auth.getSession();
    return data.session ? data.session.user : null;
}

function userName(user) {
    return (user.user_metadata && user.user_metadata.name) || user.email;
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