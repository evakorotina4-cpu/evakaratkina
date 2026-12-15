// ====== ЗАПИСЬ К ГИДУ (сохраняется в Supabase, админ видит в админ-панели) ======
(function () {
    const MAX_VISITORS = 10;

    function setSlots(name, count) {
        const el = document.querySelector('.guide-slots[data-guide="' + name + '"]');
        if (!el) return;
        const free = Math.max(0, MAX_VISITORS - count);
        el.textContent = free > 0
            ? `Свободно мест: ${free} из ${MAX_VISITORS}`
            : 'Мест нет 😔';
        el.style.color = free > 0 ? '#2e7d32' : '#e74c3c';
    }

    // Показываем свободные места у каждого гида
    async function refreshSlots() {
        try {
            const { data, error } = await sb.rpc('guide_load');
            if (error || !data) {
                // Настройка Supabase ещё не выполнена — показываем, что места есть
                document.querySelectorAll('.guide-slots').forEach(el => setSlots(el.dataset.guide, 0));
                return;
            }
            const byGuide = {};
            data.forEach(row => { byGuide[row.guide] = Number(row.active_count) || 0; });
            document.querySelectorAll('.guide-slots').forEach(el => setSlots(el.dataset.guide, byGuide[el.dataset.guide] || 0));
        } catch (e) {
            document.querySelectorAll('.guide-slots').forEach(el => setSlots(el.dataset.guide, 0));
        }
    }

    window.selectGuide = async function (guideName) {
        const user = await getCurrentUser();

        if (!user) {
            if (confirm('Чтобы выбрать гида, нужно войти или зарегистрироваться.\nПерейти на страницу входа?')) {
                location.href = 'register.html?next=guides.html';
            }
            return;
        }

        // Уже есть активная запись?
        const { data: mine } = await sb.from('guide_bookings')
            .select('guide').eq('user_id', user.id).eq('active', true).limit(1);
        if (mine && mine.length) {
            alert('У вас уже есть запись к гиду: ' + mine[0].guide + '.\nЕсли хотите записаться к другому — попросите администратора завершить текущую экскурсию.');
            return;
        }

        // Свободные места
        let active = 0;
        try {
            const { data } = await sb.rpc('guide_load');
            const row = (data || []).find(r => r.guide === guideName);
            active = row ? Number(row.active_count) || 0 : 0;
        } catch (e) {}
        if (active >= MAX_VISITORS) {
            alert('У гида «' + guideName + '» сейчас нет свободных мест. Выберите другого гида.');
            return;
        }

        const { error } = await sb.from('guide_bookings').insert({
            user_id: user.id,
            user_name: userName(user),
            guide: guideName,
            active: true
        });

        if (error) {
            console.error(error);
            alert('Не удалось записаться к гиду: ' + error.message);
            return;
        }

        alert('✅ Вы записались к гиду: ' + guideName + '. Мы свяжемся с вами для уточнения деталей!');
        refreshSlots();
    };

    document.addEventListener('DOMContentLoaded', refreshSlots);
    if (document.readyState !== 'loading') refreshSlots();
})();
