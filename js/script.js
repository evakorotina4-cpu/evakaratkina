// ====== РАНДОМАЙЗЕР ======
const places = [
    "🥞 Блинная в Пушкинском парке — настоящие мордовские блины!",
    "🎖 Музей военной техники — танки, пушки и самолёты под открытым небом.",
    "⛪ Храм Фёдора Ушакова — единственный в мире собор в честь адмирала.",
    "🖼 Музей изобразительных искусств им. Эрьзи — уникальная коллекция.",
    "⛲ Фонтанный спуск — красивое место для прогулок вечером.",
    "🍲 Ресторан «Мордовское подворье» — национальная кухня и колорит.",
    "🌳 Парк им. Пушкина — идеально для прогулок с семьёй.",
    "🏟 Стадион «Мордовия Арена» — символ ЧМ-2018.",
    "🎭 Мордовский драматический театр — культурный вечер гарантирован.",
    "🦊 Памятник лисе — символ Мордовии!",
    "🍯 Магазин мордовской сгущёнки — попробуйте ту самую!",
    "🏛 Монумент «Навеки с Россией» — узнаваемый символ города."
];

const randomBtn = document.getElementById('randomBtn');
const randomResult = document.getElementById('randomResult');

if (randomBtn && randomResult) {
    randomBtn.addEventListener('click', () => {
        const randomIndex = Math.floor(Math.random() * places.length);
        randomResult.style.opacity = 0;
        setTimeout(() => {
            randomResult.textContent = places[randomIndex];
            randomResult.style.opacity = 1;
        }, 150);
    });
}

// ====== ТЕСТ ======
const testForm = document.getElementById('testForm');
if (testForm) {
    testForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(testForm);
        let score = 0;
        let total = 0;

        for (let value of formData.values()) {
            total++;
            if (value === 'yes') score++;
        }

        const percent = Math.round((score / total) * 100);
        const resultBox = document.getElementById('testResult');
        resultBox.style.display = 'block';

        let text = `Ты мордвин на ${percent}%! `;
        if (percent >= 80) text += "🎉 Настоящий эрзя/мокша!";
        else if (percent >= 50) text += "👍 Есть мордовские корни!";
        else if (percent >= 20) text += "🤔 Немного, но уже что-то!";
        else text += "😅 Похоже, ты просто турист!";

        resultBox.textContent = text;
    });
}

// ====== ОТЗЫВЫ ======
const reviewForm = document.getElementById('reviewForm');
const reviewsList = document.getElementById('reviewsList');

if (reviewForm && reviewsList) {
    reviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reviewName').value;
        const text = document.getElementById('reviewText').value;

        const newReview = document.createElement('div');
        newReview.className = 'review-item glass';
        newReview.innerHTML = `<h4>${name}</h4><p>${text}</p>`;
        reviewsList.prepend(newReview);

        reviewForm.reset();
        alert('Спасибо за отзыв!');
    });
}

// ====== БРОНИРОВАНИЕ ======
function bookHotel(hotelName) {
    alert(`Вы забронировали номер в отеле "${hotelName}". Наш менеджер свяжется с вами!`);
}

// Если guide-tracker.js не загрузился — хотя бы показываем сообщение
function selectGuide(guideName) {
    alert(`Вы выбрали гида: ${guideName}. Мы свяжемся с вами для уточнения деталей!`);
}

// ====== ЗАПАСНЫЕ КАРТИНКИ ======
// Если фото не загрузилось, вместо «сломанной иконки» показываем аватар с инициалами
(function () {
    function avatarUrl(name) {
        const initials = (name || '?').trim().split(/\s+/).map(w => w[0] || '').slice(0, 2).join('').toUpperCase();
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
            <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#7c3aed"/>
            </linearGradient></defs>
            <rect width="600" height="400" fill="url(#g)"/>
            <circle cx="300" cy="130" r="58" fill="rgba(255,255,255,.35)"/>
            <path d="M190 400c0-75 50-120 110-120s110 45 110 120z" fill="rgba(255,255,255,.35)"/>
            <text x="300" y="268" font-family="Montserrat,Arial,sans-serif" font-size="64" font-weight="700" fill="#fff" text-anchor="middle">${initials}</text>
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    function setup(img) {
        if (img.dataset.fallbackReady) return;
        img.dataset.fallbackReady = '1';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () {
            img.src = avatarUrl(img.alt);
        }, { once: true });
        // Картинка могла не загрузиться до того, как мы повесили обработчик
        if (img.complete && img.naturalWidth === 0) img.src = avatarUrl(img.alt);
    }

    function setupAll() {
        document.querySelectorAll('.card img').forEach(setup);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupAll);
    else setupAll();
})();

// ====== БУРГЕР ======
const burgerBtn = document.getElementById('burgerBtn');
const navMenu = document.getElementById('navMenu');

if (burgerBtn && navMenu) {
    burgerBtn.addEventListener('click', () => {
        burgerBtn.classList.toggle('active');
        navMenu.classList.toggle('open');
    });

    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            burgerBtn.classList.remove('active');
            navMenu.classList.remove('open');
        });
    });
}

// ====== ВКЛАДКИ РЕГИСТРАЦИИ/ВХОДА ======
const authTabs = document.querySelectorAll('.auth-tab');
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');

if (authTabs.length && registerForm && loginForm) {
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const target = tab.dataset.tab;
            if (target === 'register') {
                registerForm.classList.add('active');
                loginForm.classList.remove('active');
            } else {
                loginForm.classList.add('active');
                registerForm.classList.remove('active');
            }
        });
    });
}

