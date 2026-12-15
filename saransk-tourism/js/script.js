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

function selectGuide(guideName) {
    alert(`Вы выбрали гида: ${guideName}. Мы свяжемся с вами для уточнения деталей!`);
}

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

