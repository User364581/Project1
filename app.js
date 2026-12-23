const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 8110;
const DATA_FILE = path.join(__dirname, 'data', 'feedback.json');

// Middleware для чтения JSON и раздачи статических файлов из папки public
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Чтение сохранённых отзывов из JSON-файла
function readFeedback() {
    if (!fs.existsSync(DATA_FILE)) {
        return [];
    }
    const content = fs.readFileSync(DATA_FILE, 'utf8').trim();
    if (!content) {
        return [];
    }
    return JSON.parse(content);
}

// Запись отзывов в JSON-файл
function writeFeedback(items) {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

// GET /api/feedback — получить все сохранённые отзывы
app.get('/api/feedback', (req, res) => {
    const items = readFeedback();
    res.json(items);
});

// POST /api/feedback — принять новую заявку с формы и сохранить
app.post('/api/feedback', (req, res) => {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim();
    const comment = (req.body.comment || '').trim();

    if (!name || !email || !comment) {
        return res.status(400).json({
            ok: false,
            message: 'Пожалуйста, заполните все поля.'
        });
    }

    const items = readFeedback();
    items.push({
        name,
        email,
        comment,
        createdAt: new Date().toISOString()
    });
    writeFeedback(items);

    res.json({
        ok: true,
        message: 'Спасибо! Отзыв успешно сохранён.'
    });
});

app.listen(port, () => {
    console.log('Сервер запущен: http://localhost:' + port);
});
