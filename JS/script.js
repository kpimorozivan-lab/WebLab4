// ==================== КЛАСИ ПИТАНЬ (OOP PATTERN) ====================

/**
 * Базовий клас Question.
 * Всі інші типи питань наслідуються від нього (extends Question).
 * Він визначає загальний інтерфейс: текст питання, метод рендерингу (відображення) та перевірки.
 */
class Question {
  constructor(text) {
    this.text = text; // Текст самого запитання
  }

  // Метод для створення HTML розмітки питання
  render() {
    return `<div class="question-text">${this.text}</div>`;
  }

  // Базовий метод перевірки (перевизначається у дочірніх класах)
  checkAnswer(userValue) {
    return false;
  }
}

/**
 * Клас для питань з однією правильною відповіддю (Radio buttons).
 */
class RadioQuestion extends Question {
  constructor(text, options, correctAnswer) {
    super(text); // Виклик конструктора батька
    this.options = options; // Масив варіантів відповідей
    this.correctAnswer = correctAnswer; // Правильна відповідь (string)
  }

  render() {
    // Створюємо копію масиву і перемішуємо варіанти відповідей випадковим чином
    const shuffled = [...this.options].sort(() => Math.random() - 0.5);
    
    // Отримуємо базову розмітку (текст питання)
    let html = super.render();
    html += `<div class="options-container">`;
    
    // Генеруємо радіо-кнопки
    shuffled.forEach((opt) => {
      html += `
        <label class="option-label">
          <input type="radio" name="answer" value="${opt}"> ${opt}
        </label>`;
    });
    html += `</div>`;
    return html;
  }

  // Перевірка: чи співпадає вибір користувача з правильною відповіддю
  checkAnswer(userValue) {
    return userValue === this.correctAnswer;
  }
}

/**
 * Клас для питань з множинним вибором (Checkboxes).
 */
class CheckboxQuestion extends Question {
  constructor(text, options, correctAnswers) {
    super(text);
    this.options = options;
    // Сортуємо правильні відповіді, щоб порядок не впливав на перевірку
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

  // Перевірка масиву відповідей
  checkAnswer(userValues) {
    if (!Array.isArray(userValues) || userValues.length === 0) return false;
    
    // Лайфхак для порівняння масивів: перетворюємо їх в JSON-рядки.
    // Попередньо сортуємо вибір користувача, щоб ['A', 'B'] дорівнювало ['B', 'A']
    return JSON.stringify(userValues.sort()) === JSON.stringify(this.correctAnswers);
  }
}

/**
 * Клас для текстових питань (відкрита форма).
 */
class TextQuestion extends Question {
  constructor(text, correctAnswer, isCodeArea = false) {
    super(text);
    // Нормалізуємо правильну відповідь (прибираємо пробіли, нижній регістр)
    this.correctAnswer = this.normalize(correctAnswer);
    this.isCodeArea = isCodeArea; // Прапорець: чи це поле для коду (textarea) чи звичайний input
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
    // Нормалізуємо відповідь користувача перед порівнянням
    return this.normalize(userValue) === this.correctAnswer;
  }

  // Допоміжний метод: видаляє всі пробіли та переводить у lowerCase
  // Це дозволяє зарахувати "Value " як "value"
  normalize(str) {
    return str ? str.replace(/\s+/g, "").toLowerCase() : "";
  }
}

/**
 * Клас для питань на відповідність (Dropdown select).
 */
class MatchingQuestion extends Question {
  constructor(text, pairs) {
    super(text);
    this.pairs = pairs; // Масив об'єктів {key: "Питання", value: "Відповідь"}
  }

  render() {
    // Витягуємо тільки значення (праву колонку) і перемішуємо їх
    const values = this.pairs.map((p) => p.value).sort(() => Math.random() - 0.5);
    let html = super.render();

    // Для кожного ключа створюємо випадаючий список з перемішаними значеннями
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
    // userMap - це об'єкт, де ключ - це питання, а значення - вибір користувача
    for (let pair of this.pairs) {
      if (userMap[pair.key] !== pair.value) return false;
    }
    return true;
  }
}

/**
 * Простий клас для вибору із випадаючого списку (одна відповідь).
 */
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

/**
 * Складний клас для перетягування (Drag & Drop).
 * Використовує нативний HTML5 Drag and Drop API.
 */
class DragDropQuestion extends Question {
  constructor(text, items, correctOrder) {
    super(text);
    this.items = items; // Елементи для сортування
    this.correctOrder = correctOrder; // Правильний порядок масиву
  }

  render() {
    const shuffled = [...this.items].sort(() => Math.random() - 0.5);
    let html = super.render();
    html += `<div class="drag-container">`;
    html += `<p style="margin:0 0 10px; color:#666; font-size:0.9rem;">Перетягніть елементи у правильному порядку:</p>`;
    // Джерело (звідки тягнемо)
    html += `<div class="drag-items" id="drag-source">`;
    shuffled.forEach((item) => {
      // draggable="true" дозволяє перетягувати елемент
      html += `<div class="drag-item" draggable="true" data-value="${item}">${item}</div>`;
    });
    html += `</div>`;
    // Зона (куди кидаємо)
    html += `<div class="drop-zone" id="drop-zone"></div>`;
    html += `</div>`;
    
    // Ініціалізуємо події Drag&Drop після того, як HTML додано в DOM
    // setTimeout потрібен, щоб браузер встиг відрендерити елементи
    setTimeout(() => this.initDragDrop(), 50);
    return html;
  }

  // Налаштування подій Drag & Drop
  initDragDrop() {
    const items = document.querySelectorAll('.drag-item');
    const dropZone = document.getElementById('drop-zone');
    const dragSource = document.getElementById('drag-source');
    
    if (!dropZone) return;
    
    let draggedElement = null; // Змінна для зберігання елемента, який тягнуть
    
    const handleDragStart = (e) => {
      draggedElement = e.target;
      e.target.style.opacity = '0.4'; // Візуальний ефект
      e.dataTransfer.effectAllowed = 'move';
    };
    
    const handleDragEnd = (e) => {
      e.target.style.opacity = '1'; // Повертаємо прозорість
    };
    
    // Дозволяє "скидання" елемента в цю зону
    const handleDragOver = (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      return false;
    };
    
    const handleDragEnter = function(e) {
      this.classList.add('drag-over'); // Підсвітка зони
    };
    
    const handleDragLeave = function(e) {
      this.classList.remove('drag-over'); // Прибирання підсвітки
    };
    
    // Логіка "скидання" (Drop)
    const handleDrop = function(e) {
      e.preventDefault();
      e.stopPropagation();
      this.classList.remove('drag-over');
      
      if (draggedElement) {
        // Переміщуємо DOM-елемент в нову зону
        this.appendChild(draggedElement);
      }
      return false;
    };
    
    // Навішуємо слухачі подій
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
    
    // Збираємо елементи, які користувач перетягнув у зону відповіді
    const droppedItems = Array.from(dropZone.querySelectorAll('.drag-item'));
    const userOrder = droppedItems.map(item => item.dataset.value);
    
    // Порівнюємо порядок з правильним
    return JSON.stringify(userOrder) === JSON.stringify(this.correctOrder);
  }
}

// ==================== КЛАС QUIZ (МЕНЕДЖЕР ТЕСТУ) ====================

/**
 * Головний клас, що керує логікою тестування:
 * - Перемикання питань
 * - Підрахунок балів
 * - Збереження історії
 * - Керування UI (показ/приховання екранів)
 */
class Quiz {
  constructor(questions) {
    this.allQuestions = questions; // База всіх питань
    this.activeQuestions = [];     // Питання для поточної гри
    this.score = 0;
    this.currentIndex = 0;
    this.student = null;           // Об'єкт студента {name, group}
    this.currentLevel = null;
  }

  // Зберігає дані студента і оновлює хедер
  setStudent(name, group) {
    this.student = { name, group };
    document.getElementById("header-student").textContent = `Студент: ${name}`;
    document.getElementById("header-group").textContent = `Група: ${group}`;
  }

  // Запуск тесту обраної складності
  start(difficulty) {
    this.currentLevel = difficulty;
    // Копіюємо масив питань, щоб не мутувати оригінальну базу
    this.activeQuestions = [...this.allQuestions[difficulty] || []];
    
    // Перемішуємо всі питання
    this.activeQuestions.sort(() => Math.random() - 0.5);
    // Беремо тільки перші 10 (ліміт тесту)
    this.activeQuestions = this.activeQuestions.slice(0, 10);

    this.score = 0;
    this.currentIndex = 0;

    this.showScreen("quiz-screen");
    this.renderCurrentQuestion();
  }

  renderCurrentQuestion() {
    // Якщо індекс вийшов за межі масиву - кінець тесту
    if (this.currentIndex >= this.activeQuestions.length) {
      this.finish();
      return;
    }

    const q = this.activeQuestions[this.currentIndex];
    const container = document.getElementById("answer-container");

    // Оновлення UI: номер питання та прогрес-бар
    document.getElementById("question-number").textContent = 
      `Питання ${this.currentIndex + 1}/${this.activeQuestions.length}`;
    
    const progress = ((this.currentIndex) / this.activeQuestions.length) * 100;
    document.getElementById("progress-fill").style.width = `${progress}%`;
    
    // Відображаємо тип питання (беремо ім'я класу і прибираємо 'Question')
    const typeName = q.constructor.name.replace('Question', '');
    document.getElementById("question-type-label").textContent = typeName;

    // Поліморфізм у дії: викликається метод render конкретного типу питання
    container.innerHTML = q.render();
  }

  // Обробка натискання кнопки "Далі"
  handleNext() {
    const q = this.activeQuestions[this.currentIndex];
    let userAnswer;

    // Логіка збору даних з DOM залежить від типу поточного питання
    // instanceof перевіряє приналежність об'єкта до класу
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
      userAnswer = true; // DragDropQuestion перевіряє DOM самостійно всередині checkAnswer
    }

    // Перевірка правильності
    if (userAnswer && q.checkAnswer(userAnswer)) {
      this.score++;
    }

    // Наступний крок
    this.currentIndex++;
    this.renderCurrentQuestion();
  }

  // Завершення тесту
  finish() {
    this.showScreen("result-screen");
    document.getElementById("final-score").textContent = this.score;
    
    // Визначення повідомлення та кольору залежно від відсотка правильних відповідей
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

  // Збереження результату в LocalStorage (пам'ять браузера)
  saveHistory() {
    const history = JSON.parse(localStorage.getItem("quizHistory")) || [];
    const levelNames = {
      easy: "Початковий",
      medium: "Середній",
      hard: "Складний"
    };
    
    // Додаємо новий запис на початок масиву
    history.unshift({
      date: new Date().toLocaleString('uk-UA'),
      name: this.student.name,
      group: this.student.group,
      level: levelNames[this.currentLevel] || this.currentLevel,
      score: this.score,
    });
    
    // Обмежуємо історію останніми 50 записами
    localStorage.setItem("quizHistory", JSON.stringify(history.slice(0, 50)));
    this.renderHistory(history);
  }

  // Відображення таблиці історії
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

  // Допоміжний метод перемикання екранів (SPA логіка)
  showScreen(id) {
    // 1. Знаходимо всі секції і додаємо клас hidden (ховаємо)
    document.querySelectorAll("section").forEach((s) => {
      s.classList.add("hidden");
      s.classList.remove("active");
    });
    
    // 2. Знаходимо потрібну секцію і показуємо
    const screen = document.getElementById(id);
    if (screen) {
      screen.classList.remove("hidden");
      screen.classList.add("active");
    }
  }
}

// ==================== БАНК ПИТАНЬ ====================
// Тут зберігаються дані. Структура: об'єкт із ключами складності (easy, medium, hard).
// Всередині - масиви об'єктів питань різних класів.

const questionBase = {
  easy: [
    // ... (питання залишені без змін для економії місця, логіка та ж сама)
    new RadioQuestion(
      "Який атрибут робить поле форми обов'язковим для заповнення?",
      ["mandatory", "required", "validate", "important"],
      "required"
    ),
    // ... інші питання
  ],
  medium: [
     // ...
  ],
  hard: [
     // ...
  ]
};

// ==================== ІНІЦІАЛІЗАЦІЯ ====================

// Створюємо екземпляр класу Quiz
const myQuiz = new Quiz(questionBase);

// ==================== EVENT LISTENERS (ОБРОБНИКИ ПОДІЙ) ====================

// Чекаємо повного завантаження HTML сторінки перед виконанням JS
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM завантажено, ініціалізація квізу...');
  
  // 1. Обробка форми входу (Логін)
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault(); // Зупиняємо стандартне перезавантаження сторінки
      const name = document.getElementById("username").value.trim();
      const group = document.getElementById("groupname").value.trim();
      
      if (name && group) {
        myQuiz.setStudent(name, group); // Записуємо дані студента
        myQuiz.showScreen("difficulty-screen"); // Переходимо до вибору складності
      }
    });
  }

  // 2. Обробка кнопок вибору складності
  document.querySelectorAll(".diff-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const level = btn.getAttribute('data-level'); // отримуємо "easy", "medium" або "hard"
      console.log('Вибрано рівень:', level);
      myQuiz.start(level); // Запускаємо гру
    });
  });

  // 3. Кнопка "Відповісти"
  const nextBtn = document.getElementById("next-btn");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      myQuiz.handleNext(); // Перевіряємо відповідь і йдемо далі
    });
  }

  // 4. Кнопка "Пройти ще раз" (перезавантажує сторінку)
  const restartBtn = document.getElementById("restart-btn");
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      location.reload();
    });
  }

  // 5. Кнопка очищення історії
  const clearBtn = document.getElementById("clear-history-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Ви впевнені, що хочете очистити всю історію?")) {
        localStorage.removeItem("quizHistory");
        myQuiz.renderHistory([]);
      }
    });
  }

  // Завантажуємо та показуємо історію одразу при старті
  const history = JSON.parse(localStorage.getItem("quizHistory")) || [];
  myQuiz.renderHistory(history);
  
  console.log('Квіз готовий до роботи');
});