// ==================== КЛАСИ ПИТАНЬ ====================

class Question {
  constructor(text) {
    this.text = text;
  }

  render() {
    return `<div class="question-text">${this.text}</div>`;
  }

  checkAnswer(userValue) {
    return false;
  }
}

class RadioQuestion extends Question {
  constructor(text, options, correctAnswer) {
    super(text);
    this.options = options;
    this.correctAnswer = correctAnswer;
  }

  render() {
    const shuffled = [...this.options].sort(() => Math.random() - 0.5);
    let html = super.render();
    html += `<div class="options-container">`;
    shuffled.forEach((opt) => {
      html += `
        <label class="option-label">
          <input type="radio" name="answer" value="${opt}"> ${opt}
        </label>`;
    });
    html += `</div>`;
    return html;
  }

  checkAnswer(userValue) {
    return userValue === this.correctAnswer;
  }
}

class CheckboxQuestion extends Question {
  constructor(text, options, correctAnswers) {
    super(text);
    this.options = options;
    this.correctAnswers = correctAnswers.sort();
  }

  render() {
    const shuffled = [...this.options].sort(() => Math.random() - 0.5);
    let html = super.render();
    html += `<div class="options-container">`;
    shuffled.forEach((opt) => {
      html += `
        <label class="option-label">
          <input type="checkbox" name="answer" value="${opt}"> ${opt}
        </label>`;
    });
    html += `</div>`;
    return html;
  }

  checkAnswer(userValues) {
    if (!Array.isArray(userValues) || userValues.length === 0) return false;
    return JSON.stringify(userValues.sort()) === JSON.stringify(this.correctAnswers);
  }
}

class TextQuestion extends Question {
  constructor(text, correctAnswer, isCodeArea = false) {
    super(text);
    this.correctAnswer = this.normalize(correctAnswer);
    this.isCodeArea = isCodeArea;
  }

  render() {
    let html = super.render();
    if (this.isCodeArea) {
      html += `<textarea id="text-answer" class="code-area" placeholder="Ваш код..."></textarea>`;
    } else {
      html += `<input type="text" id="text-answer" placeholder="Введіть відповідь...">`;
    }
    return html;
  }

  checkAnswer(userValue) {
    return this.normalize(userValue) === this.correctAnswer;
  }

  normalize(str) {
    return str ? str.replace(/\s+/g, "").toLowerCase() : "";
  }
}

class MatchingQuestion extends Question {
  constructor(text, pairs) {
    super(text);
    this.pairs = pairs;
  }

  render() {
    const values = this.pairs.map((p) => p.value).sort(() => Math.random() - 0.5);
    let html = super.render();

    this.pairs.forEach((p) => {
      html += `
        <div style="margin-bottom: 10px; border:1px solid #eee; padding:10px; border-radius:4px;">
          <strong>${p.key}</strong>
          <select class="match-select" data-key="${p.key}" style="width:100%; padding:8px; margin-top:5px;">
            <option value="">-- Оберіть --</option>
            ${values.map((v) => `<option value="${v}">${v}</option>`).join("")}
          </select>
        </div>`;
    });
    return html;
  }

  checkAnswer(userMap) {
    for (let pair of this.pairs) {
      if (userMap[pair.key] !== pair.value) return false;
    }
    return true;
  }
}

class SelectQuestion extends Question {
  constructor(text, options, correctAnswer) {
    super(text);
    this.options = options;
    this.correctAnswer = correctAnswer;
  }

  render() {
    const shuffled = [...this.options].sort(() => Math.random() - 0.5);
    let html = super.render();
    html += `<select id="select-answer" style="width:100%; padding:10px; font-size:1rem;">
      <option value="">-- Оберіть відповідь --</option>`;
    shuffled.forEach((opt) => {
      html += `<option value="${opt}">${opt}</option>`;
    });
    html += `</select>`;
    return html;
  }

  checkAnswer(userValue) {
    return userValue === this.correctAnswer;
  }
}

class DragDropQuestion extends Question {
  constructor(text, items, correctOrder) {
    super(text);
    this.items = items;
    this.correctOrder = correctOrder;
  }

  render() {
    const shuffled = [...this.items].sort(() => Math.random() - 0.5);
    let html = super.render();
    html += `<div class="drag-container">`;
    html += `<p style="margin:0 0 10px; color:#666; font-size:0.9rem;">Перетягніть елементи у правильному порядку:</p>`;
    html += `<div class="drag-items" id="drag-source">`;
    shuffled.forEach((item) => {
      html += `<div class="drag-item" draggable="true" data-value="${item}">${item}</div>`;
    });
    html += `</div>`;
    html += `<div class="drop-zone" id="drop-zone"></div>`;
    html += `</div>`;
    
    setTimeout(() => this.initDragDrop(), 50);
    return html;
  }

  initDragDrop() {
    const items = document.querySelectorAll('.drag-item');
    const dropZone = document.getElementById('drop-zone');
    const dragSource = document.getElementById('drag-source');
    
    if (!dropZone) return;
    
    let draggedElement = null;
    
    const handleDragStart = (e) => {
      draggedElement = e.target;
      e.target.style.opacity = '0.4';
      e.dataTransfer.effectAllowed = 'move';
    };
    
    const handleDragEnd = (e) => {
      e.target.style.opacity = '1';
    };
    
    const handleDragOver = (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      return false;
    };
    
    const handleDragEnter = function(e) {
      this.classList.add('drag-over');
    };
    
    const handleDragLeave = function(e) {
      this.classList.remove('drag-over');
    };
    
    const handleDrop = function(e) {
      e.preventDefault();
      e.stopPropagation();
      this.classList.remove('drag-over');
      
      if (draggedElement) {
        this.appendChild(draggedElement);
      }
      return false;
    };
    
    items.forEach(item => {
      item.addEventListener('dragstart', handleDragStart);
      item.addEventListener('dragend', handleDragEnd);
    });
    
    [dropZone, dragSource].forEach(zone => {
      zone.addEventListener('dragover', handleDragOver);
      zone.addEventListener('dragenter', handleDragEnter);
      zone.addEventListener('dragleave', handleDragLeave);
      zone.addEventListener('drop', handleDrop);
    });
  }

  checkAnswer() {
    const dropZone = document.getElementById('drop-zone');
    if (!dropZone) return false;
    
    const droppedItems = Array.from(dropZone.querySelectorAll('.drag-item'));
    const userOrder = droppedItems.map(item => item.dataset.value);
    
    return JSON.stringify(userOrder) === JSON.stringify(this.correctOrder);
  }
}

// ==================== КЛАС QUIZ ====================

class Quiz {
  constructor(questions) {
    this.allQuestions = questions;
    this.activeQuestions = [];
    this.score = 0;
    this.currentIndex = 0;
    this.student = null;
    this.currentLevel = null;
  }

  setStudent(name, group) {
    this.student = { name, group };
    document.getElementById("header-student").textContent = `Студент: ${name}`;
    document.getElementById("header-group").textContent = `Група: ${group}`;
  }

  start(difficulty) {
    this.currentLevel = difficulty;
    this.activeQuestions = [...this.allQuestions[difficulty] || []];
    
    // Перемішуємо питання
    this.activeQuestions.sort(() => Math.random() - 0.5);
    // Беремо перші 10
    this.activeQuestions = this.activeQuestions.slice(0, 10);

    this.score = 0;
    this.currentIndex = 0;

    this.showScreen("quiz-screen");
    this.renderCurrentQuestion();
  }

  renderCurrentQuestion() {
    if (this.currentIndex >= this.activeQuestions.length) {
      this.finish();
      return;
    }

    const q = this.activeQuestions[this.currentIndex];
    const container = document.getElementById("answer-container");

    // Оновлюємо номер питання
    document.getElementById("question-number").textContent = 
      `Питання ${this.currentIndex + 1}/${this.activeQuestions.length}`;
    
    // Оновлюємо прогрес-бар
    const progress = ((this.currentIndex) / this.activeQuestions.length) * 100;
    document.getElementById("progress-fill").style.width = `${progress}%`;
    
    // Показуємо тип питання
    const typeName = q.constructor.name.replace('Question', '');
    document.getElementById("question-type-label").textContent = typeName;

    // Рендеримо питання
    container.innerHTML = q.render();
  }

  handleNext() {
    const q = this.activeQuestions[this.currentIndex];
    let userAnswer;

    // Збираємо відповідь користувача залежно від типу питання
    if (q instanceof RadioQuestion) {
      const el = document.querySelector('input[name="answer"]:checked');
      userAnswer = el ? el.value : null;
    } else if (q instanceof CheckboxQuestion) {
      userAnswer = Array.from(
        document.querySelectorAll('input[name="answer"]:checked')
      ).map((el) => el.value);
    } else if (q instanceof TextQuestion) {
      const el = document.getElementById("text-answer");
      userAnswer = el ? el.value : "";
    } else if (q instanceof MatchingQuestion) {
      userAnswer = {};
      document.querySelectorAll(".match-select").forEach((sel) => {
        userAnswer[sel.dataset.key] = sel.value;
      });
    } else if (q instanceof SelectQuestion) {
      const el = document.getElementById("select-answer");
      userAnswer = el ? el.value : "";
    } else if (q instanceof DragDropQuestion) {
      userAnswer = true; // DragDropQuestion перевіряє відповідь сам
    }

    // Перевіряємо відповідь
    if (userAnswer && q.checkAnswer(userAnswer)) {
      this.score++;
    }

    // Переходимо до наступного питання
    this.currentIndex++;
    this.renderCurrentQuestion();
  }

  finish() {
    this.showScreen("result-screen");
    document.getElementById("final-score").textContent = this.score;
    
    // Виводимо повідомлення залежно від результату
    const messageEl = document.getElementById("result-message");
    const percent = (this.score / this.activeQuestions.length) * 100;
    
    if (percent >= 90) {
      messageEl.textContent = "Відмінно! Ви чудово знаєте матеріал!";
      messageEl.style.color = "#2ecc71";
    } else if (percent >= 70) {
      messageEl.textContent = "Добре! Але є над чим попрацювати.";
      messageEl.style.color = "#3498db";
    } else if (percent >= 50) {
      messageEl.textContent = "Задовільно. Рекомендується повторити матеріал.";
      messageEl.style.color = "#f39c12";
    } else {
      messageEl.textContent = "Незадовільно. Потрібно краще вивчити тему.";
      messageEl.style.color = "#e74c3c";
    }
    
    this.saveHistory();
  }

  saveHistory() {
    const history = JSON.parse(localStorage.getItem("quizHistory")) || [];
    const levelNames = {
      easy: "Початковий",
      medium: "Середній",
      hard: "Складний"
    };
    
    history.unshift({
      date: new Date().toLocaleString('uk-UA'),
      name: this.student.name,
      group: this.student.group,
      level: levelNames[this.currentLevel] || this.currentLevel,
      score: this.score,
    });
    
    // Зберігаємо максимум 50 записів
    localStorage.setItem("quizHistory", JSON.stringify(history.slice(0, 50)));
    this.renderHistory(history);
  }

  renderHistory(history) {
    const tbody = document.getElementById("history-table-body");
    if (!tbody) return;
    
    if (history.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:#999;">Історія порожня</td></tr>';
      return;
    }
    
    tbody.innerHTML = history
      .map((h) => 
        `<tr>
          <td>${h.date}</td>
          <td>${h.name}</td>
          <td>${h.level || '-'}</td>
          <td><strong>${h.score}/10</strong></td>
        </tr>`
      )
      .join("");
  }

  showScreen(id) {
    // Ховаємо всі секції
    document.querySelectorAll("section").forEach((s) => {
      s.classList.add("hidden");
      s.classList.remove("active");
    });
    
    // Показуємо потрібну
    const screen = document.getElementById(id);
    if (screen) {
      screen.classList.remove("hidden");
      screen.classList.add("active");
    }
  }
}

// ==================== БАНК ПИТАНЬ ====================
// ТЕМА: Форми - валідація та обробка даних

const questionBase = {
  easy: [
    new RadioQuestion(
      "Який атрибут робить поле форми обов'язковим для заповнення?",
      ["mandatory", "required", "validate", "important"],
      "required"
    ),
    new RadioQuestion(
      "Який метод використовується для запобігання стандартної відправки форми?",
      ["stopSubmit()", "preventDefault()", "cancelSubmit()", "stopDefault()"],
      "preventDefault()"
    ),
    new TextQuestion(
      "Допишіть код для отримання значення input поля:<br><code>let value = input.______;</code>",
      "value"
    ),
    new CheckboxQuestion(
      "Які HTML5 атрибути використовуються для валідації?",
      ["required", "validate", "minlength", "check"],
      ["required", "minlength"]
    ),
    new TextQuestion(
      "Виправте помилку в коді (отримання форми):<br><code>let form = document.getForm('myForm');</code>",
      "let form = document.getElementById('myForm');",
      true
    ),
    new RadioQuestion(
      "Яка подія спрацьовує при відправці форми?",
      ["send", "submit", "post", "dispatch"],
      "submit"
    ),
    new SelectQuestion(
      "Який атрибут input встановлює мінімальну довжину тексту?",
      ["min", "minlength", "minimum", "minsize"],
      "minlength"
    ),
    new RadioQuestion(
      "Як отримати всі елементи форми?",
      ["form.items", "form.elements", "form.inputs", "form.fields"],
      "form.elements"
    ),
    new CheckboxQuestion(
      "Які типи input існують в HTML5?",
      ["email", "phone", "number", "password"],
      ["email", "number", "password"]
    ),
    new TextQuestion(
      "Напишіть код для перевірки, чи checkbox відмічений:",
      "checkbox.checked"
    ),
    new RadioQuestion(
      "Яка подія спрацьовує при зміні значення поля?",
      ["modify", "change", "update", "alter"],
      "change"
    ),
    new SelectQuestion(
      "Який метод перевіряє валідність поля форми?",
      ["isValid()", "validate()", "checkValidity()", "verify()"],
      "checkValidity()"
    ),
    new DragDropQuestion(
      "Розташуйте події форми в порядку їх виникнення:",
      ["focus", "input", "blur"],
      ["focus", "input", "blur"]
    ),
    new RadioQuestion(
      "Як отримати значення вибраного radio button?",
      ["radio.selected", "radio.value", "radio.checked.value", "radio.selectedValue"],
      "radio.value"
    ),
    new TextQuestion(
      "Допишіть код для очищення значення поля:<br><code>input.value = ______;</code>",
      "''"
    ),
    new CheckboxQuestion(
      "Які події використовуються для валідації в реальному часі?",
      ["input", "submit", "change", "click"],
      ["input", "change"]
    ),
  ],
  
  medium: [
    new RadioQuestion(
      "Що повертає метод form.checkValidity()?",
      ["Об'єкт з помилками", "true або false", "Масив невалідних полів", "undefined"],
      "true або false"
    ),
    new MatchingQuestion("Встановіть відповідність між атрибутом та його функцією:", [
      { key: "pattern", value: "Регулярний вираз для перевірки" },
      { key: "maxlength", value: "Максимальна довжина тексту" },
      { key: "required", value: "Обов'язкове поле" },
    ]),
    new TextQuestion(
      "Напишіть код для встановлення власного повідомлення про помилку:",
      "input.setCustomValidity('текст')"
    ),
    new CheckboxQuestion(
      "Які властивості об'єкта validity існують?",
      ["valid", "valueMissing", "invalidType", "patternMismatch"],
      ["valid", "valueMissing", "patternMismatch"]
    ),
    new SelectQuestion(
      "Який API використовується для роботи з даними форми?",
      ["FormHandler", "FormData", "FormAPI", "DataForm"],
      "FormData"
    ),
    new RadioQuestion(
      "Що таке FormData?",
      ["HTML елемент", "JavaScript клас для роботи з даними форми", "CSS властивість", "Атрибут форми"],
      "JavaScript клас для роботи з даними форми"
    ),
    new DragDropQuestion(
      "Розташуйте етапи обробки форми в правильному порядку:",
      ["Отримання події", "Валідація", "Відправка"],
      ["Отримання події", "Валідація", "Відправка"]
    ),
    new TextQuestion(
      "Допишіть код для створення об'єкта FormData:<br><code>const data = new ______(form);</code>",
      "FormData"
    ),
    new RadioQuestion(
      "Яка властивість показує, чи є поле валідним?",
      ["input.isValid", "input.validity.valid", "input.valid", "input.checkValid"],
      "input.validity.valid"
    ),
    new CheckboxQuestion(
      "Які методи FormData використовуються для роботи з даними?",
      ["append()", "get()", "push()", "set()"],
      ["append()", "get()", "set()"]
    ),
    new SelectQuestion(
      "Який атрибут дозволяє відключити HTML5 валідацію?",
      ["nocheck", "novalidate", "skipvalidation", "disablecheck"],
      "novalidate"
    ),
    new TextQuestion(
      "Напишіть код для отримання всіх даних форми як об'єкта:",
      "Object.fromEntries(new FormData(form))"
    ),
    new RadioQuestion(
      "Що означає помилка validity.typeMismatch?",
      ["Порожнє поле", "Невідповідність типу (email, url)", "Занадто коротке значення", "Невідповідність pattern"],
      "Невідповідність типу (email, url)"
    ),
    new MatchingQuestion("Встановіть відповідність між подією та її призначенням:", [
      { key: "input", value: "Спрацьовує при кожній зміні" },
      { key: "change", value: "Спрацьовує після завершення редагування" },
      { key: "submit", value: "Спрацьовує при відправці форми" },
    ]),
    new TextQuestion(
      "Напишіть метод для перевірки, чи поле не порожнє:",
      "input.validity.valueMissing"
    ),
    new DragDropQuestion(
      "Розташуйте типи валідації за складністю (від простої до складної):",
      ["HTML5 атрибути", "JavaScript перевірка", "Серверна валідація"],
      ["HTML5 атрибути", "JavaScript перевірка", "Серверна валідація"]
    ),
  ],
  
  hard: [
    new TextQuestion(
      "Код не блокує відправку форми. Виправте помилку:<br><code>form.addEventListener('submit', (e) => { validateForm(); });</code>",
      "form.addEventListener('submit', (e) => { e.preventDefault(); validateForm(); });",
      true
    ),
    new TextQuestion(
      "Заповніть пропуск для перевірки регулярного виразу:<br><code>if (input.validity.______) { ... }</code>",
      "patternMismatch"
    ),
    new TextQuestion(
      "Створіть FormData і додайте поле 'name' зі значенням 'John':",
      "const fd = new FormData(); fd.append('name', 'John');"
    ),
    new DragDropQuestion(
      "Розташуйте кроки валідації email у правильному порядку:",
      ["Перевірка наявності", "Перевірка формату", "Перевірка на сервері"],
      ["Перевірка наявності", "Перевірка формату", "Перевірка на сервері"]
    ),
    new SelectQuestion(
      "Який спосіб найкраще підходить для асинхронної валідації?",
      ["setInterval", "setTimeout", "fetch + async/await", "XMLHttpRequest синхронний"],
      "fetch + async/await"
    ),
    new TextQuestion(
      "Напишіть регулярний вираз для перевірки email (pattern атрибут):",
      "[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$"
    ),
    new RadioQuestion(
      "Що таке делегування подій у контексті форм?",
      ["Передача даних на сервер", "Обробка подій на батьківському елементі", "Валідація полів", "Створення форми динамічно"],
      "Обробка подій на батьківському елементі"
    ),
    new CheckboxQuestion(
      "Які підходи використовуються для кастомної валідації?",
      ["setCustomValidity()", "validity API", "autocomplete", "addEventListener"],
      ["setCustomValidity()", "validity API", "addEventListener"]
    ),
    new TextQuestion(
      "Виправте помилку (отримання вибраного radio):<br><code>const value = form.querySelector('input[type=radio]').value;</code>",
      "const value = form.querySelector('input[type=radio]:checked').value;",
      true
    ),
    new MatchingQuestion("Складність валідації за місцем виконання:", [
      { key: "HTML5", value: "Найшвидша, базова" },
      { key: "JavaScript", value: "Середня, гнучка" },
      { key: "Сервер", value: "Повільна, найнадійніша" },
    ]),
    new RadioQuestion(
      "Який метод використовується для програмної відправки форми?",
      ["form.send()", "form.submit()", "form.post()", "form.dispatch()"],
      "form.submit()"
    ),
    new TextQuestion(
      "Напишіть код для скидання всіх полів форми:",
      "form.reset()"
    ),
    new SelectQuestion(
      "Який підхід найкращий для валідації паролів?",
      ["Тільки minlength", "Регулярний вираз + перевірка співпадіння", "Тільки required", "maxlength"],
      "Регулярний вираз + перевірка співпадіння"
    ),
    new DragDropQuestion(
      "Розташуйте рівні захисту форми за важливістю:",
      ["Клієнтська валідація", "CSRF токен", "Серверна валідація"],
      ["Серверна валідація", "CSRF токен", "Клієнтська валідація"]
    ),
    new TextQuestion(
      "Допишіть код для отримання файлу з input[type=file]:<br><code>const file = input.______[0];</code>",
      "files"
    ),
    new CheckboxQuestion(
      "Які проблеми може вирішити валідація форм?",
      ["XSS атаки", "Некоректні дані", "SQL ін'єкції", "Покращення UX"],
      ["Некоректні дані", "Покращення UX"]
    ),
  ],
};

// ==================== ІНІЦІАЛІЗАЦІЯ ====================

const myQuiz = new Quiz(questionBase);

// ==================== EVENT LISTENERS ====================

// Чекаємо завантаження DOM
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM завантажено, ініціалізація квізу...');
  
  // Обробка форми входу
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("username").value.trim();
      const group = document.getElementById("groupname").value.trim();
      
      if (name && group) {
        myQuiz.setStudent(name, group);
        myQuiz.showScreen("difficulty-screen");
      }
    });
  }

  // Обробка вибору складності
  document.querySelectorAll(".diff-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const level = btn.getAttribute('data-level');
      console.log('Вибрано рівень:', level);
      myQuiz.start(level);
    });
  });

  // Кнопка "Відповісти"
  const nextBtn = document.getElementById("next-btn");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      myQuiz.handleNext();
    });
  }

  // Кнопка "Пройти ще раз"
  const restartBtn = document.getElementById("restart-btn");
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      location.reload();
    });
  }

  // Кнопка "Очистити історію"
  const clearBtn = document.getElementById("clear-history-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Ви впевнені, що хочете очистити всю історію?")) {
        localStorage.removeItem("quizHistory");
        myQuiz.renderHistory([]);
      }
    });
  }

  // Завантаження історії при старті сторінки
  const history = JSON.parse(localStorage.getItem("quizHistory")) || [];
  myQuiz.renderHistory(history);
  
  console.log('Квіз готовий до роботи');
});