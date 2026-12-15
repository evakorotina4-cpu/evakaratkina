(function () {
    const original = window.selectGuide;

    function getCurrentUserName() {
        const keys = ['currentUser', 'user', 'loggedUser', 'loggedInUser', 'authUser'];
        for (const key of keys) {
            const raw = localStorage.getItem(key);
            if (!raw) continue;
            try {
                const u = JSON.parse(raw);
                return (u && (u.name || u.email)) || String(u);
            } catch (e) {
                return raw;
            }
        }
        return 'Гость';
    }

    window.selectGuide = function (guideName) {
        const bookings = JSON.parse(localStorage.getItem('guideBookings') || '[]');
        bookings.push({
            id: Date.now(),
            guide: guideName,
            user: getCurrentUserName(),
            date: new Date().toLocaleString('ru-RU'),
            active: true
        });
        localStorage.setItem('guideBookings', JSON.stringify(bookings));
        if (typeof original === 'function') return original.apply(this, arguments);
    };
})();