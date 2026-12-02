
function showSection(id) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById(id).classList.add("active");
}

const questions = {
    html: [
        {
            q: "Что такое HTML?",
            a: ["Язык разметки", "Язык дизайна", "База данных"],
            correct: 0
        },
        {
            q: "Какой тег создаёт заголовок?",
            a: ["<p>", "<h1>", "<img>"],
            correct: 1
        }
    ],

    css: [
        {
            q: "За что отвечает CSS?",
            a: ["Дизайн сайта", "База данных", "Сервер"],
            correct: 0
        },
        {
            q: "Как изменить цвет текста?",
            a: ["background", "font", "color"],
            correct: 2
        }
    ],

    js: [
        {
            q: "Что такое JavaScript?",
            a: ["Язык программирования", "Браузер", "Операционная система"],
            correct: 0
        },
        {
            q: "Как объявить переменную?",
            a: ["var", "color", "style"],
            correct: 0
        }
    ]
};

function loadQuestions(type) {
    const container = document.getElementById(type + "Questions");

    container.innerHTML = "";

    questions[type].forEach((item, index) => {
        const div = document.createElement("div");
        div.className = "question";

        div.innerHTML = `<h3>${index + 1}. ${item.q}</h3>`;

        item.a.forEach((answer, i) => {
            const button = document.createElement("button");
            button.textContent = answer;

            button.onclick = () => {
                const result = document.createElement("p");

                if (i === item.correct) {
                    result.textContent = "Правильно! Отличная работа!";
                    result.className = "correct";
                } else {
                    result.textContent = "Неправильно. Попробуй ещё раз!";
                    result.className = "wrong";
                }

                div.appendChild(result);
                div.querySelectorAll("button").forEach(b => b.disabled = true);
            };

            div.appendChild(button);
        });

        container.appendChild(div);
    });
}

loadQuestions("html");
loadQuestions("css");
loadQuestions("js");

const allQuestions = [
    ...questions.html,
    ...questions.css,
    ...questions.js
];

function startExam() {
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 5);

    let score = 0;
    let current = 0;

    const box = document.getElementById("examBox");

    function showQuestion() {
        if (current >= selected.length) {
            box.innerHTML = `
                <h2>Экзамен завершён!</h2>
                <h3>Твой результат: ${score} из ${selected.length}</h3>
                <p>${score >= 4 ? "Отлично! 🎉" : "Продолжай тренироваться!"}</p>
            `;
            return;
        }

        const item = selected[current];

        box.innerHTML = `
            <h3>Вопрос ${current + 1} из ${selected.length}</h3>
            <div class="question">
                <p>${item.q}</p>
                ${item.a.map((answer, i) =>
                    `<button onclick="answerExam(${i})">${answer}</button>`
                ).join("")}
            </div>
        `;
    }

    window.answerExam = function(index) {
        if (index === selected[current].correct) {
            score++;
        }

        current++;
        showQuestion();
    };

    showQuestion();
}

function runCode() {
    const code = document.getElementById("code").value;

    const frame = document.getElementById("result");

    frame.srcdoc = code;
}

