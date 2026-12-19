// Функция показа/скрытия дополнительного текста на главной странице.
window.toggleMore = function () {
    const moreText = document.getElementById("moreText");
    const showMoreButton = document.getElementById("showMore");

    if (!moreText || !showMoreButton) return;

    const isVisible = moreText.style.display !== "none";
    moreText.style.display = isVisible ? "none" : "block";
    showMoreButton.textContent = isVisible ? "Подробнее" : "Скрыть";
    showMoreButton.setAttribute("aria-expanded", String(!isVisible));
};

// JavaScript для сайта кофейни SOVA

document.addEventListener("DOMContentLoaded", () => {
    // 1. Динамическое создание карточек на главной
    const projectsList = document.getElementById("projectsList");

    if (projectsList) {
        const projects = [
            {
                title: "Ароматный кофе",
                description: "Напитки из свежесваренного кофе на любой вкус."
            },
            {
                title: "Уютная атмосфера",
                description: "Спокойное место для отдыха, встреч и работы."
            },
            {
                title: "Дружелюбный сервис",
                description: "Мы хотим, чтобы каждому гостю было комфортно."
            }
        ];

        projects.forEach((project) => {
            const card = document.createElement("article");
            card.className = "project-card";

            const title = document.createElement("h3");
            title.textContent = project.title;

            const description = document.createElement("p");
            description.textContent = project.description;

            card.append(title, description);
            projectsList.appendChild(card);
        });
    }

    // 2. Форма обратной связи и загрузка отзывов через backend API
    const feedbackForm = document.getElementById("feedbackForm");
    const resultMessage = document.getElementById("result");
    const feedbackList = document.getElementById("feedbackList");

    async function loadFeedback() {
        if (!feedbackList) return;

        try {
            const response = await fetch("/api/feedback");
            if (!response.ok) {
                throw new Error("Ошибка загрузки отзывов");
            }
            const items = await response.json();

            feedbackList.innerHTML = "";

            if (items.length === 0) {
                const empty = document.createElement("li");
                empty.className = "feedback-empty";
                empty.textContent = "Пока нет отзывов. Будьте первым!";
                feedbackList.appendChild(empty);
                return;
            }

            items.slice().reverse().forEach((item) => {
                const li = document.createElement("li");
                li.className = "feedback-item";

                const author = document.createElement("strong");
                author.textContent = item.name;

                const text = document.createElement("p");
                text.textContent = item.comment;

                li.append(author, text);
                feedbackList.appendChild(li);
            });
        } catch (err) {
            feedbackList.innerHTML = "";
            const errorItem = document.createElement("li");
            errorItem.className = "feedback-empty";
            errorItem.textContent = "Не удалось загрузить отзывы (проверьте, запущен ли сервер Node.js).";
            feedbackList.appendChild(errorItem);
        }
    }

    async function sendFeedback(formData) {
        try {
            const response = await fetch("/api/feedback", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok || !data.ok) {
                resultMessage.textContent = data.message || "Ошибка при отправке формы.";
                resultMessage.className = "form-message error";
                return false;
            }

            resultMessage.textContent = data.message || "Спасибо! Отзыв сохранён.";
            resultMessage.className = "form-message success";
            return true;
        } catch (err) {
            resultMessage.textContent = "Сервер недоступен. Запустите node app.js.";
            resultMessage.className = "form-message error";
            return false;
        }
    }

    if (feedbackForm && resultMessage) {
        feedbackForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const formData = Object.fromEntries(new FormData(event.target));
            const name = (formData.name || "").trim();
            const email = (formData.email || "").trim();
            const comment = (formData.comment || "").trim();

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!name || !email || !comment) {
                resultMessage.textContent = "Пожалуйста, заполните все поля.";
                resultMessage.className = "form-message error";
                return;
            }

            if (!emailPattern.test(email)) {
                resultMessage.textContent = "Введите корректный адрес электронной почты.";
                resultMessage.className = "form-message error";
                return;
            }

            const ok = await sendFeedback({ name, email, comment });
            if (ok) {
                feedbackForm.reset();
                await loadFeedback();
            }
        });
    }

    if (feedbackList) {
        loadFeedback();
    }
});
