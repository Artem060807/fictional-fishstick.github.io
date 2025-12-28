// Основной JavaScript файл для всего сайта

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация для всех страниц
    initNavigation();
    initTheme();
    
    // Проверяем текущую страницу и запускаем соответствующие функции
    const currentPage = window.location.pathname.split('/').pop();
    
    switch(currentPage) {
        case 'index.html':
        case '':
            initHomePage();
            break;
        case 'essay.html':
            initEssayPage();
            break;
        case 'formula.html':
            initFormulaPage();
            break;
        case 'map.html':
            initMapPage();
            break;
        case 'equation.html':
            initEquationPage();
            break;
        case 'game.html':
            initGamePage();
            break;
        case 'admin.html':
            initAdminPage();
            break;
    }
    
    // Общие инициализации
    initFileUpload();
    initProfileImageUpload();
});

// Навигация
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Закрыть меню при клике на ссылку
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Тема
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark-theme');
            const isDark = document.body.classList.contains('dark-theme');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            themeToggle.innerHTML = isDark ? 
                '<i class="fas fa-sun"></i>' : 
                '<i class="fas fa-moon"></i>';
        });
        
        // Восстановить тему из localStorage
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            if (themeToggle) {
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            }
        }
    }
}

// Главная страница
function initHomePage() {
    // Загрузка последних файлов
    loadRecentFiles();
    
    // Инициализация загрузки фото профиля
    initProfileUpload();
    
    // Анимации при скролле
    initScrollAnimations();
}

// ЭССЕ страница
function initEssayPage() {
    // Инициализация комментариев
    initComments();
    
    // Загрузка прикрепленных файлов
    loadEssayFiles();
    
    // Подсветка кода
    highlightCode();
}

// Формула жизни страница
function initFormulaPage() {
    // Калькулятор формулы
    initFormulaCalculator();
    
    // Экспорт результатов
    initFormulaExport();
    
    // История расчетов
    initFormulaHistory();
}

// Карта страница
function initMapPage() {
    // Карта будет инициализирована в map-script.js
    console.log('Map page initialized');
}

// Уравнение страница
function initEquationPage() {
    // Инициализация решателя уравнений
    initEquationSolver();
    
    // Графики
    initEquationGraphs();
    
    // История решений
    initEquationHistory();
}

// Игра страница
function initGamePage() {
    // Инициализация игры
    initGame();
    
    // Таблица рекордов
    initLeaderboard();
}

// Админ страница
function initAdminPage() {
    // Табы админ-панели
    initAdminTabs();
    
    // Управление файлами
    initFileManagement();
    
    // Настройки
    initSettings();
}

// Загрузка файлов
function initFileUpload() {
    const fileUploadZones = document.querySelectorAll('.upload-zone');
    
    fileUploadZones.forEach(zone => {
        const fileInput = zone.querySelector('input[type="file"]');
        const zoneText = zone.querySelector('span');
        
        // Клик по зоне загрузки
        zone.addEventListener('click', function(e) {
            if (e.target !== fileInput) {
                fileInput.click();
            }
        });
        
        // Клик по тексту "выберите файл"
        if (zoneText) {
            zoneText.addEventListener('click', function(e) {
                e.stopPropagation();
                fileInput.click();
            });
        }
        
        // Drag and drop
        zone.addEventListener('dragover', function(e) {
            e.preventDefault();
            zone.style.backgroundColor = 'rgba(52, 152, 219, 0.1)';
            zone.style.borderColor = 'var(--secondary-color)';
        });
        
        zone.addEventListener('dragleave', function() {
            zone.style.backgroundColor = '';
            zone.style.borderColor = '';
        });
        
        zone.addEventListener('drop', function(e) {
            e.preventDefault();
            zone.style.backgroundColor = '';
            zone.style.borderColor = '';
            
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                handleFileUpload(fileInput.files, zone.dataset.type || 'general');
            }
        });
        
        // Изменение файла через input
        fileInput.addEventListener('change', function() {
            if (this.files.length) {
                handleFileUpload(this.files, zone.dataset.type || 'general');
            }
        });
    });
}

// Обработка загрузки файлов
function handleFileUpload(files, type) {
    console.log(`Загрузка ${files.length} файлов типа: ${type}`);
    
    // Показываем прогресс
    const progressContainer = document.getElementById('uploadProgress');
    if (progressContainer) {
        progressContainer.style.display = 'block';
        const progressBar = progressContainer.querySelector('.progress-fill');
        const progressText = progressContainer.querySelector('.progress-text');
        
        // Симуляция загрузки
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            progressBar.style.width = `${progress}%`;
            progressText.textContent = `${progress}%`;
            
            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    progressContainer.style.display = 'none';
                    showNotification('Файлы успешно загружены!', 'success');
                    updateFilesList();
                }, 500);
            }
        }, 100);
    }
}

// Обновление списка файлов
function updateFilesList() {
    // Здесь должна быть логика загрузки списка файлов с сервера
    // Для демонстрации используем локальные данные
    const files = [
        { name: 'Презентация_ИИ.pdf', type: 'pdf', size: '2.4 MB', date: '15.10.2024' },
        { name: 'Исходный_код.zip', type: 'zip', size: '1.1 MB', date: '14.10.2024' },
        { name: 'Фотография.jpg', type: 'image', size: '850 KB', date: '13.10.2024' }
    ];
    
    // Обновляем список на главной странице
    const recentFilesContainer = document.getElementById('recentFiles');
    if (recentFilesContainer) {
        recentFilesContainer.innerHTML = '';
        
        files.slice(0, 3).forEach(file => {
            const fileElement = createFileElement(file);
            recentFilesContainer.appendChild(fileElement);
        });
    }
}

// Создание элемента файла
function createFileElement(file) {
    const div = document.createElement('div');
    div.className = 'file-item';
    
    const icon = getFileIcon(file.type);
    
    div.innerHTML = `
        ${icon}
        <div class="file-info">
            <h4>${file.name}</h4>
            <p>${file.size} • ${file.date}</p>
        </div>
        <div class="file-actions">
            <button class="btn btn-small"><i class="fas fa-download"></i></button>
            <button class="btn btn-small btn-outline"><i class="fas fa-trash"></i></button>
        </div>
    `;
    
    return div;
}

// Получение иконки для типа файла
function getFileIcon(type) {
    const icons = {
        pdf: 'fas fa-file-pdf',
        zip: 'fas fa-file-archive',
        image: 'fas fa-file-image',
        document: 'fas fa-file-word',
        spreadsheet: 'fas fa-file-excel',
        presentation: 'fas fa-file-powerpoint',
        code: 'fas fa-file-code',
        default: 'fas fa-file'
    };
    
    const iconClass = icons[type] || icons.default; 
    return `<i class="${iconClass}"></i>`;
}

// Загрузка фото профиля
function initProfileUpload() {
    const profileImageContainer = document.querySelector('.profile-image-container');
    const imageUpload = document.getElementById('imageUpload');
    
    if (profileImageContainer && imageUpload) {
        profileImageContainer.addEventListener('click', function() {
            imageUpload.click(); 
        });
        
        imageUpload.addEventListener('change', function(e) {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                
                reader.onload = function(event) {
                    // Обновляем фото на главной странице
                    const profileImage = document.getElementById('profileImage');
                    if (profileImage) {
                        profileImage.src = event.target.result;
                    }
                    
                    // Обновляем фото на других страницах
                    document.querySelectorAll('#currentProfileImage, #aboutProfileImage').forEach(img => {
                        img.src = event.target.result;
                    });
                    
                    // Сохраняем в localStorage
                    localStorage.setItem('profileImage', event.target.result);
                    
                    showNotification('Фотография профиля обновлена!', 'success');
                };
                
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }
    
    // Восстановление фото из localStorage
    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) {
        document.querySelectorAll('#profileImage, #currentProfileImage, #aboutProfileImage').forEach(img => {
            if (img) img.src = savedImage;
        });
    }
}

// Уведомления
function showNotification(message, type = 'info') {
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Добавляем в тело документа
    document.body.appendChild(notification);
    
    // Анимация появления
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Закрытие по кнопке
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', function() {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    });
    
    // Автоматическое закрытие через 5 секунд
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }
    }, 5000);
}

// Анимации при скролле
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Наблюдаем за элементами с анимацией
    document.querySelectorAll('.project-card, .stat-card, .feature-card').forEach(el => {
        observer.observe(el);
    });
}

// Подсветка кода
function highlightCode() {
    const codeBlocks = document.querySelectorAll('pre code');
    if (codeBlocks.length > 0 && typeof hljs !== 'undefined') {
        codeBlocks.forEach(block => {
            hljs.highlightElement(block);
        });
    }
}

// Калькулятор формулы
function initFormulaCalculator() {
    const calculateBtn = document.getElementById('calculateBtn');
    if (!calculateBtn) return;
    
    // Обновление значений ползунков
    const sliders = document.querySelectorAll('input[type="range"]');
    sliders.forEach(slider => {
        const valueSpan = document.getElementById(slider.id + 'Value');
        if (valueSpan) {
            slider.addEventListener('input', function() {
                let value = this.value;
                if (this.id === 'motivation') {
                    value = (value / 100).toFixed(2);
                }
                valueSpan.textContent = value;
            });
        }
    });
    
    // Расчет формулы
    calculateBtn.addEventListener('click', function() {
        const knowledge = parseInt(document.getElementById('knowledge').value);
        const skills = parseInt(document.getElementById('skills').value);
        const motivation = parseFloat(document.getElementById('motivation').value);
        const time = parseInt(document.getElementById('time').value);
        const discipline = parseFloat(document.getElementById('discipline').value);
        
        // Формула: ((Знания × Умения) + Мотивация) / Время × Дисциплина
        const result = ((knowledge * skills) + motivation) / time * discipline;
        
        // Округляем до 2 знаков
        const roundedResult = result.toFixed(2);
        
        // Обновляем отображение
        const resultElement = document.getElementById('successResult');
        const barElement = document.getElementById('successBar');
        
        if (resultElement) {
            resultElement.textContent = roundedResult;
        }
        
        if (barElement) {
            // Нормализуем значение для шкалы (максимум 10)
            const normalizedValue = Math.min(result, 10) / 10 * 100;
            barElement.style.width = `${normalizedValue}%`;
        }
        
        // Добавляем в историю
        addToHistory(knowledge, skills, roundedResult);
        
        showNotification(`Результат расчета: ${roundedResult}`, 'success');
    });
}

// История расчетов формулы
function initFormulaHistory() {
    // Загрузка истории из localStorage
    loadFormulaHistory();
}

function addToHistory(knowledge, skills, result) {
    const history = JSON.parse(localStorage.getItem('formulaHistory') || '[]');
    
    history.push({
        date: new Date().toLocaleDateString('ru-RU'),
        knowledge: knowledge,
        skills: skills,
        result: result
    });
    
    // Храним только последние 10 записей
    if (history.length > 10) {
        history.shift();
    }
    
    localStorage.setItem('formulaHistory', JSON.stringify(history));
    updateHistoryTable(history);
}

function loadFormulaHistory() {
    const history = JSON.parse(localStorage.getItem('formulaHistory') || '[]');
    updateHistoryTable(history);
}

function updateHistoryTable(history) {
    const tbody = document.getElementById('historyBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    history.reverse().forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.date}</td>
            <td>${item.knowledge}</td>
            <td>${item.skills}</td>
            <td><strong>${item.result}</strong></td>
        `;
        tbody.appendChild(row);
    });
}

// Табы админ-панели
function initAdminTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Убираем активный класс у всех кнопок и контента
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Добавляем активный класс текущей кнопке и соответствующему контенту
            this.classList.add('active');
            document.getElementById(tabId + 'Tab').classList.add('active');
        });
    });
}

// Инициализация загрузки фото профиля на админ странице
function initProfileImageUpload() {
    const profileUploadZone = document.getElementById('profileUploadZone');
    const profileImageInput = document.getElementById('profileImageInput');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const previewImage = document.getElementById('previewImage');
    
    if (profileUploadZone && profileImageInput) {
        // Drag and drop для фото
        profileUploadZone.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.backgroundColor = 'rgba(52, 152, 219, 0.1)';
        });
        
        profileUploadZone.addEventListener('dragleave', function() {
            this.style.backgroundColor = '';
        });
        
        profileUploadZone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.backgroundColor = '';
            
            if (e.dataTransfer.files.length) {
                const file = e.dataTransfer.files[0];
                if (file.type.startsWith('image/')) {
                    handleImagePreview(file);
                }
            }
        });
        
        // Клик по зоне загрузки
        profileUploadZone.addEventListener('click', function() {
            profileImageInput.click();
        });
        
        // Изменение input
        profileImageInput.addEventListener('change', function() {
            if (this.files.length) {
                handleImagePreview(this.files[0]);
            }
        });
    }
    
    // Кнопка сохранения
    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', function() {
            if (previewImage.src) {
                // Сохраняем фото
                localStorage.setItem('profileImage', previewImage.src);
                
                // Обновляем все фото на сайте
                document.querySelectorAll('#profileImage, #currentProfileImage, #aboutProfileImage').forEach(img => {
                    img.src = previewImage.src;
                });
                
                showNotification('Фотография профиля сохранена!', 'success');
            }
        });
    }
}

// Предпросмотр изображения
function handleImagePreview(file) {
    const reader = new FileReader();
    const previewImage = document.getElementById('previewImage');
    const previewContainer = document.getElementById('profilePreview');
    
    reader.onload = function(event) {
        if (previewImage) {
            previewImage.src = event.target.result;
        }
        if (previewContainer) {
            previewContainer.style.display = 'block';
        }
    };
    
    reader.readAsDataURL(file);
}

// Управление файлами в админке
function initFileManagement() {
    // Загрузка списка файлов
    loadAdminFiles();
    
    // Удаление файлов
    document.addEventListener('click', function(e) {
        if (e.target.closest('.delete-file')) {
            const fileName = e.target.closest('.delete-file').dataset.file;
            if (confirm(`Удалить файл "${fileName}"?`)) {
                // Здесь должна быть логика удаления файла с сервера
                showNotification(`Файл "${fileName}" удален`, 'success');
                loadAdminFiles(); // Перезагружаем список
            }
        }
    });
}

// Загрузка файлов для админки
function loadAdminFiles() {
    // Для демонстрации используем статические данные
    const files = [
        { name: 'Дипломная работа.pdf', type: 'pdf', size: '5.2 MB', date: '20.10.2024', id: 1 },
        { name: 'Фото с конференции.jpg', type: 'image', size: '3.1 MB', date: '18.10.2024', id: 2 },
        { name: 'Исходники проекта.zip', type: 'zip', size: '12.4 MB', date: '15.10.2024', id: 3 },
        { name: 'Резюме.docx', type: 'document', size: '245 KB', date: '10.10.2024', id: 4 }
    ];
    
    const tbody = document.getElementById('filesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    files.forEach(file => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <i class="${getFileIcon(file.type)}"></i>
                ${file.name}
            </td>
            <td>${getFileTypeText(file.type)}</td>
            <td>${file.size}</td>
            <td>${file.date}</td>
            <td>
                <button class="btn btn-small"><i class="fas fa-download"></i></button>
                <button class="btn btn-small btn-outline delete-file" data-file="${file.name}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Получение текстового описания типа файла
function getFileTypeText(type) {
    const types = {
        pdf: 'PDF документ',
        image: 'Изображение',
        zip: 'Архив',
        document: 'Документ Word',
        spreadsheet: 'Таблица Excel',
        presentation: 'Презентация',
        code: 'Исходный код',
        default: 'Файл'
    };
    
    return types[type] || types.default;
}

// Настройки
function initSettings() {
    const settingsForm = document.getElementById('settingsForm');
    if (!settingsForm) return;
    
    // Загрузка сохраненных настроек
    loadSettings();
    
    // Сохранение настроек
    settingsForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const settings = {
            siteTitle: document.getElementById('siteTitle').value,
            siteDescription: document.getElementById('siteDescription').value,
            adminEmail: document.getElementById('adminEmail').value,
            maxFileSize: document.getElementById('maxFileSize').value
        };
        
        localStorage.setItem('siteSettings', JSON.stringify(settings));
        showNotification('Настройки сохранены!', 'success');
    });
}

// Загрузка настроек
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
    
    if (settings.siteTitle) document.getElementById('siteTitle').value = settings.siteTitle;
    if (settings.siteDescription) document.getElementById('siteDescription').value = settings.siteDescription;
    if (settings.adminEmail) document.getElementById('adminEmail').value = settings.adminEmail;
    if (settings.maxFileSize) document.getElementById('maxFileSize').value = settings.maxFileSize;
}

// Загрузка последних файлов для главной страницы
function loadRecentFiles() {
    const files = [
        { name: 'Отчет по практике.pdf', type: 'pdf', size: '3.2 MB', date: 'Сегодня' },
        { name: 'Фото группы.jpg', type: 'image', size: '1.8 MB', date: 'Вчера' },
        { name: 'Проект по ИИ.zip', type: 'zip', size: '8.5 MB', date: '18.10.2024' }
    ];
    
    const container = document.getElementById('recentFiles');
    if (!container) return;
    
    container.innerHTML = '';
    
    files.forEach(file => {
        const fileElement = createFileElement(file);
        container.appendChild(fileElement);
    });
}

// Инициализация комментариев для эссе
function initComments() {
    const commentForm = document.querySelector('.comment-form');
    if (!commentForm) return;
    
    const textarea = commentForm.querySelector('textarea');
    const submitBtn = commentForm.querySelector('button');
    
    if (submitBtn) {
        submitBtn.addEventListener('click', function() {
            if (textarea.value.trim()) {
                addComment(textarea.value);
                textarea.value = '';
                showNotification('Комментарий добавлен!', 'success');
            }
        });
    }
}

// Добавление комментария
function addComment(text) {
    // Здесь должна быть логика сохранения комментария на сервере
    // Для демонстрации просто выводим в консоль
    console.log('Новый комментарий:', text);
}

// Загрузка файлов для эссе
function loadEssayFiles() {
    // Файлы уже встроены в HTML, можно добавить динамическую загрузку
}

// Добавляем стили для уведомлений
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border-radius: var(--border-radius);
    padding: 15px 20px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    transform: translateX(120%);
    transition: transform 0.3s ease;
    z-index: 10000;
    max-width: 400px;
    border-left: 4px solid var(--secondary-color);
}

.notification.show {
    transform: translateX(0);
}

.notification-success {
    border-left-color: var(--success-color);
}

.notification-error {
    border-left-color: var(--accent-color);
}

.notification-content {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
}

.notification-content i {
    font-size: 1.2rem;
}

.notification-success .notification-content i {
    color: var(--success-color);
}

.notification-error .notification-content i {
    color: var(--accent-color);
}

.notification-close {
    background: none;
    border: none;
    color: var(--gray-color);
    cursor: pointer;
    font-size: 1rem;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    transition: var(--transition);
}

.notification-close:hover {
    background: var(--light-color);
    color: var(--dark-color);
}

.animate-in {
    animation: fadeInUp 0.6s ease forwards;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
`;
document.head.appendChild(notificationStyles);

// Функция для демонстрации работы сайта
function demo() {
    console.log('Сайт Фомичёва Артёма Денисовича загружен!');
    console.log('Факультет: Интеллектуальных систем и программирования');
    console.log('Группа: СП-25б');
    console.log('Кафедра: КИ');
}

// Запуск демо при полной загрузке
window.addEventListener('load', demo);