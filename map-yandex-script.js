// JavaScript для Яндекс Карт
// Яндекс Карта: маршрут от пр. Дзержинского д.55 до ул. Кобозева д.17
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('yandex-map')) {
        initializeYandexMap();
        setupRouteControls();
        setupPlanner();
        initializeWeatherTraffic();
    }
});

// Глобальные переменные
let yandexMap = null;
let route = null;
let trafficLayer = null;
let publicTransportLayer = null;

// Адреса маршрута
const START_ADDRESS = "Россия, Донецк, проспект Дзержинского, 55";
const END_ADDRESS = "Россия, Донецк, улица Кобозева, 17";

// Геокоординаты (примерные для Донецка)
const DONETSK_COORDINATES = {
    center: [48.002, 37.805],
    zoom: 13
};

// Инициализация Яндекс Карты
function initializeYandexMap() {
    ymaps.ready(() => {
        // Создаем карту
        yandexMap = new ymaps.Map('yandex-map', {
            center: DONETSK_COORDINATES.center,
            zoom: DONETSK_COORDINATES.zoom,
            controls: ['zoomControl', 'fullscreenControl', 'typeSelector']
        });
        
        // Настраиваем элементы управления
        yandexMap.controls.get('zoomControl').options.set({
            size: 'small',
            position: { right: 10, top: 100 }
        });
        
        yandexMap.controls.get('fullscreenControl').options.set({
            position: { right: 10, top: 150 }
        });
        
        yandexMap.controls.get('typeSelector').options.set({
            position: { right: 10, top: 200 }
        });
        
        // Добавляем геокодирование для получения точных координат
        Promise.all([
            geocodeAddress(START_ADDRESS),
            geocodeAddress(END_ADDRESS)
        ]).then(([startCoords, endCoords]) => {
            if (startCoords && endCoords) {
                // Добавляем маркеры
                addPlacemarks(startCoords, endCoords);
                // Строим маршрут по умолчанию (автомобиль)
                buildRoute(startCoords, endCoords, 'auto');
                // Центрируем карту на маршруте
                centerMapOnRoute(startCoords, endCoords);
            } else {
                // Используем запасные координаты
                const fallbackStart = [47, 37.800];
                const fallbackEnd = [48.023, 37.802];
                addPlacemarks(fallbackStart, fallbackEnd);
                buildRoute(fallbackStart, fallbackEnd, 'auto');
                centerMapOnRoute(fallbackStart, fallbackEnd);
            }
        }).catch(error => {
            console.error('Ошибка геокодирования:', error);
            // Используем запасные координаты
            const fallbackStart = [47.994287, 37.832093];
            const fallbackEnd = [47.994129, 37.802482];
            addPlacemarks(fallbackStart, fallbackEnd);
            buildRoute(fallbackStart, fallbackEnd, 'auto');
            centerMapOnRoute(fallbackStart, fallbackEnd);
        });
        
        // Инициализируем слои
        initializeLayers();
    });
}

// Геокодирование адреса
function geocodeAddress(address) {
    return new Promise((resolve, reject) => {
        ymaps.geocode(address, {
            results: 1
        }).then(res => {
            const firstGeoObject = res.geoObjects.get(0);
            if (firstGeoObject) {
                resolve(firstGeoObject.geometry.getCoordinates());
            } else {
                reject(new Error('Адрес не найден'));
            }
        }).catch(reject);
    });
}

// Добавление маркеров на карту
function addPlacemarks(startCoords, endCoords) {
    // Маркер начальной точки
    const startPlacemark = new ymaps.Placemark(startCoords, {
        balloonContentHeader: 'Начало маршрута',
        balloonContentBody: `
            <strong>Адрес:</strong> ${START_ADDRESS}<br>
            <strong>Описание:</strong> Место проживания<br>
            <strong>Время выезда:</strong> 7:30
        `,
        hintContent: 'Дом'
    }, {
        preset: 'islands#blueHomeIcon',
        iconColor: '#3498db'
    });
    
    // Маркер конечной точки
    const endPlacemark = new ymaps.Placemark(endCoords, {
        balloonContentHeader: 'Конец маршрута',
        balloonContentBody: `
            <strong>Адрес:</strong> ${END_ADDRESS}<br>
            <strong>Описание:</strong> Донецкий национальный технический университет<br>
            <strong>Факультет:</strong> Интеллектуальных систем и программирования<br>
            <strong>Группа:</strong> СП-25б
        `,
        hintContent: 'ДонНТУ'
    }, {
        preset: 'islands#blueEducationIcon',
        iconColor: '#e74c3c'
    });
    
    // Добавляем маркеры на карту
    yandexMap.geoObjects.add(startPlacemark);
    yandexMap.geoObjects.add(endPlacemark);
}

// Построение маршрута
function buildRoute(startCoords, endCoords, routeType = 'auto') {
    // Удаляем предыдущий маршрут, если есть
    if (route) {
        yandexMap.geoObjects.remove(route);
    }
    
    // Создаем маршрут
    route = new ymaps.multiRouter.MultiRoute({
        referencePoints: [startCoords, endCoords],
        params: {
            routingMode: routeType,
            results: 2
        }
    }, {
        boundsAutoApply: true,
        routeActiveStrokeWidth: 6,
        routeActiveStrokeColor: getRouteColor(routeType),
        routeStrokeWidth: 4,
        routeStrokeColor: '#666666',
        pinIconFillColor: '#3498db'
    });
    
    // Добавляем маршрут на карту
    yandexMap.geoObjects.add(route);
    
    // Обновляем информацию о маршруте
    updateRouteInfo(route);
    
    // Центрируем карту на маршруте
    yandexMap.setBounds(route.getBounds(), {
        checkZoomRange: true,
        zoomMargin: 50
    });
}

// Получение цвета маршрута в зависимости от типа
function getRouteColor(routeType) {
    const colors = {
        'auto': '#3498db',      // Синий для автомобиля
        'masstransit': '#27ae60', // Зеленый для общественного транспорта
        'pedestrian': '#e74c3c',  // Красный для пешехода
        'bicycle': '#f39c12'      // Оранжевый для велосипеда
    };
    return colors[routeType] || '#3498db';
}

// Обновление информации о маршруте
function updateRouteInfo(multiRoute) {
    multiRoute.model.events.add('requestsuccess', function() {
        const activeRoute = multiRoute.getActiveRoute();
        if (activeRoute) {
            const properties = activeRoute.properties.getAll();
            
            // Обновляем значения на панели
            document.getElementById('distanceValue').textContent = 
                formatDistance(properties.distance.value);
            document.getElementById('timeValue').textContent = 
                formatDuration(properties.duration.value);
            
            // Рассчитываем дополнительные параметры
            const distanceKm = properties.distance.value / 1000;
            const fuelConsumption = (distanceKm * 8).toFixed(1); // 8л/100км
            const fuelCost = (fuelConsumption * 50).toFixed(0); // 50 руб/литр
            
            document.getElementById('fuelValue').textContent = `${fuelConsumption} л`;
            document.getElementById('costValue').textContent = `${fuelCost} ₽`;
        }
    });
}

// Инициализация слоев карты
function initializeLayers() {
    // Слой пробок
    trafficLayer = new ymaps.layer.TrafficLayer({
        trafficImageZIndex: 1
    });
    yandexMap.layers.add(trafficLayer);
    
    // Слой общественного транспорта
    publicTransportLayer = new ymaps.layer.PublicTransport();
    yandexMap.layers.add(publicTransportLayer);
}

// Центрирование карты на маршруте
function centerMapOnRoute(startCoords, endCoords) {
    const bounds = [
        [Math.min(startCoords[0], endCoords[0]), Math.min(startCoords[1], endCoords[1])],
        [Math.max(startCoords[0], endCoords[0]), Math.max(startCoords[1], endCoords[1])]
    ];
    
    yandexMap.setBounds(bounds, {
        checkZoomRange: true,
        zoomMargin: 50
    });
}

// Настройка управления маршрутами
function setupRouteControls() {
    // Кнопки выбора типа маршрута
    const routeButtons = document.querySelectorAll('.route-type-btn');
    routeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const routeType = this.dataset.type;
            
            // Обновляем активную кнопку
            routeButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Перестраиваем маршрут
            rebuildRouteWithCurrentPoints(routeType);
        });
    });
    
    // Переключатели настроек карты
    document.getElementById('trafficToggle').addEventListener('change', function() {
        if (trafficLayer) {
            this.checked ? trafficLayer.show() : trafficLayer.hide();
        }
    });
    
    document.getElementById('transportToggle').addEventListener('change', function() {
        if (publicTransportLayer) {
            this.checked ? publicTransportLayer.show() : publicTransportLayer.hide();
        }
    });
    
    document.getElementById('labelsToggle').addEventListener('change', function() {
        if (yandexMap) {
            yandexMap.options.set('suppressMapOpenBlock', !this.checked);
        }
    });
    
    // Кнопки экспорта
    document.getElementById('btnPrint').addEventListener('click', printRoute);
    document.getElementById('btnSave').addEventListener('click', saveRoute);
    document.getElementById('btnShare').addEventListener('click', shareRoute);
}

// Перестроение маршрута с текущими точками
function rebuildRouteWithCurrentPoints(routeType) {
    if (!route) return;
    
    const referencePoints = route.model.getReferencePoints();
    if (referencePoints.length >= 2) {
        buildRoute(referencePoints[0], referencePoints[1], routeType);
    }
}

// Показ альтернативного маршрута
function showAlternativeRoute(routeType) {
    // Для демонстрации используем разные наборы точек
    let viaPoints = [];
    
    switch(routeType) {
        case 'short':
            viaPoints = [
                [47.994287, 37.832093], // Старт
                [47.994129, 37.802482]  // Финиш
            ];
            break;
        case 'scenic':
            viaPoints = [
                [47.994287, 37.832093], // Старт
                [47.994287, 37.802482]  // Финиш
            ];
            break;
        case 'express':
            viaPoints = [
                [47.994287, 37.832093], // Старт
                [47.994129, 37.802482]  // Финиш
            ];
            break;
        default:
            return;
    }
    
    // Удаляем текущий маршрут
    if (route) {
        yandexMap.geoObjects.remove(route);
    }
    
    // Создаем новый маршрут с промежуточными точками
    route = new ymaps.multiRouter.MultiRoute({
        referencePoints: viaPoints,
        params: {
            routingMode: 'auto'
        }
    }, {
        boundsAutoApply: true,
        routeActiveStrokeColor: '#9b59b6' // Фиолетовый для альтернативных маршрутов
    });
    
    yandexMap.geoObjects.add(route);
    yandexMap.setBounds(route.getBounds());
    
    // Показываем уведомление
    showNotification(`Показан альтернативный маршрут: "${getRouteDescription(routeType)}"`, 'info');
}

// Настройка планировщика
function setupPlanner() {
    document.getElementById('calculateTrip').addEventListener('click', calculateTrip);
}

// Расчет поездки
function calculateTrip() {
    const departureTime = document.getElementById('departureTime').value;
    const transportType = document.getElementById('transportType').value;
    const trafficFactor = document.getElementById('trafficFactor').value;
    
    // Расчет дополнительного времени в зависимости от пробок
    let trafficMultiplier = 1.0;
    switch(trafficFactor) {
        case 'heavy':
            trafficMultiplier = 1.5;
            break;
        case 'normal':
            trafficMultiplier = 1.2;
            break;
        case 'no':
            trafficMultiplier = 1.0;
            break;
    }
    
    // Базовые значения для разных типов транспорта
    const baseTimes = {
        'auto': { min: 25, max: 40 },
        'masstransit': { min: 50, max: 65 },
        'pedestrian': { min: 100, max: 120 },
        'bicycle': { min: 35, max: 50 }
    };
    
    const baseTime = baseTimes[transportType] || baseTimes.auto;
    const minTime = Math.round(baseTime.min * trafficMultiplier);
    const maxTime = Math.round(baseTime.max * trafficMultiplier);
    
    // Расчет стоимости
    const costs = {
        'auto': `120-180 ₽ (топливо + парковка)`,
        'masstransit': `40 ₽ (проездной)`,
        'pedestrian': `0 ₽`,
        'bicycle': `0 ₽ (обслуживание ~20 ₽/день)`
    };
    
    // Расчет времени прибытия
    const departure = new Date(`2000-01-01T${departureTime}`);
    const arrivalMin = new Date(departure.getTime() + minTime * 60000);
    const arrivalMax = new Date(departure.getTime() + maxTime * 60000);
    
    const formatTime = (date) => date.toTimeString().substring(0, 5);
    
    // Отображение результатов
    const resultsContainer = document.getElementById('plannerResults');
    resultsContainer.innerHTML = `
        <div class="trip-results">
            <h4><i class="fas fa-calendar-check"></i> Результаты планирования</h4>
            <div class="result-item">
                <i class="fas fa-clock"></i>
                <div class="result-content">
                    <strong>Время в пути:</strong> ${minTime}-${maxTime} минут
                </div>
            </div>
            <div class="result-item">
                <i class="fas fa-money-bill-wave"></i>
                <div class="result-content">
                    <strong>Стоимость:</strong> ${costs[transportType]}
                </div>
            </div>
            <div class="result-item">
                <i class="fas fa-flag-checkered"></i>
                <div class="result-content">
                    <strong>Прибытие:</strong> ${formatTime(arrivalMin)} - ${formatTime(arrivalMax)}
                </div>
            </div>
            <div class="result-item">
                <i class="fas fa-lightbulb"></i>
                <div class="result-content">
                    <strong>Рекомендация:</strong> ${getRecommendation(transportType, trafficFactor)}
                </div>
            </div>
        </div>
    `;
    
    showNotification('Поездка успешно рассчитана!', 'success');
}

// Инициализация виджетов погоды и пробок
function initializeWeatherTraffic() {
    // Обновляем информацию каждые 5 минут
    updateWeatherTrafficInfo();
    setInterval(updateWeatherTrafficInfo, 300000);
}

// Обновление информации о погоде и пробках
function updateWeatherTrafficInfo() {
    // Для демонстрации используем случайные данные
    const weatherConditions = ['Ясно', 'Облачно', 'Небольшой дождь', 'Дождь', 'Гроза'];
    const trafficLevels = [
        { level: 1, text: 'Свободно', desc: 'Движение свободное' },
        { level: 2, text: 'Загружено', desc: 'Небольшие затруднения' },
        { level: 3, text: 'Пробки', desc: 'Значительные затруднения' },
        { level: 4, text: 'Сильные пробки', desc: 'Движение очень медленное' },
        { level: 5, text: 'Затор', desc: 'Движение практически остановлено' }
    ];
    
    // Случайная погода
    const randomCondition = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
    const randomTemp = Math.floor(Math.random() * 15) + 10; // 10-24°C
    const randomHumidity = Math.floor(Math.random() * 40) + 50; // 50-90%
    const randomWind = Math.floor(Math.random() * 5) + 1; // 1-5 м/с
    
    // Случайные пробки
    const traffic = trafficLevels[Math.floor(Math.random() * trafficLevels.length)];
    
    // Обновляем погоду
    document.getElementById('weatherInfo').innerHTML = `
        <div class="weather-main">
            <div class="weather-icon">
                <i class="fas fa-${getWeatherIcon(randomCondition)}"></i>
            </div>
            <div class="weather-details">
                <div class="temperature">+${randomTemp}°C</div>
                <div class="condition">${randomCondition}</div>
            </div>
        </div>
        <div class="weather-extra">
            <div class="extra-item">
                <i class="fas fa-wind"></i>
                <span>${randomWind} м/с</span>
            </div>
            <div class="extra-item">
                <i class="fas fa-tint"></i>
                <span>${randomHumidity}%</span>
            </div>
            <div class="extra-item">
                <i class="fas fa-temperature-high"></i>
                <span>+${randomTemp + 4}°C</span>
            </div>
        </div>
    `;
    
    // Обновляем пробки
    document.getElementById('trafficValue').textContent = traffic.level + ' балла';
    document.querySelector('.traffic-label').textContent = traffic.text;
    document.querySelector('.traffic-description p').textContent = traffic.desc;
}

// Получение иконки погоды
function getWeatherIcon(condition) {
    const icons = {
        'Ясно': 'sun',
        'Облачно': 'cloud',
        'Небольшой дождь': 'cloud-rain',
        'Дождь': 'cloud-showers-heavy',
        'Гроза': 'bolt'
    };
    return icons[condition] || 'sun';
}

// Функции экспорта
function printRoute() {
    window.print();
    showNotification('Готово к печати', 'info');
}

function saveRoute() {
    if (!route) {
        showNotification('Нет активного маршрута для сохранения', 'error');
        return;
    }
    
    const routeData = {
        start: START_ADDRESS,
        end: END_ADDRESS,
        date: new Date().toLocaleString('ru-RU'),
        points: route.model.getReferencePoints()
    };
    
    // Сохраняем в localStorage
    const savedRoutes = JSON.parse(localStorage.getItem('savedRoutes') || '[]');
    savedRoutes.push(routeData);
    localStorage.setItem('savedRoutes', JSON.stringify(savedRoutes));
    
    // Создаем файл для скачивания
    const dataStr = JSON.stringify(routeData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `маршрут_${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Маршрут сохранен!', 'success');
}

function shareRoute() {
    if (!route) {
        showNotification('Нет активного маршрута', 'error');
        return;
    }
    
    const bounds = route.getBounds();
    const centerLat = (bounds[0][0] + bounds[1][0]) / 2;
    const centerLon = (bounds[0][1] + bounds[1][1]) / 2;
    
    const shareText = `Мой маршрут: ${START_ADDRESS} → ${END_ADDRESS}`;
    const shareUrl = `https://yandex.ru/maps/?ll=${centerLon},${centerLat}&z=13&mode=routes&rtext=${encodeURIComponent(START_ADDRESS)}~${encodeURIComponent(END_ADDRESS)}`;
    
    if (navigator.share) {
        // Используем Web Share API, если доступен
        navigator.share({
            title: 'Мой маршрут до университета',
            text: shareText,
            url: shareUrl
        }).then(() => {
            showNotification('Маршрут успешно отправлен!', 'success');
        }).catch(error => {
            console.error('Ошибка при отправке:', error);
            copyToClipboard(shareUrl);
        });
    } else {
        // Копируем в буфер обмена
        copyToClipboard(shareUrl);
    }
}

// Вспомогательные функции
function formatDistance(meters) {
    if (meters < 1000) {
        return `${meters} м`;
    } else {
        return `${(meters / 1000).toFixed(1)} км`;
    }
}

function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
        return `${hours} ч ${minutes} мин`;
    } else {
        return `${minutes} мин`;
    }
}

function getRouteDescription(routeType) {
    const descriptions = {
        'short': 'Кратчайший путь через центр',
        'scenic': 'Живописный маршрут через парк',
        'express': 'Скоростной маршрут по магистралям'
    };
    return descriptions[routeType] || 'Альтернативный маршрут';
}

function getRecommendation(transportType, trafficFactor) {
    if (transportType === 'auto' && trafficFactor === 'heavy') {
        return 'Рекомендуется выехать на 15-20 минут раньше или использовать общественный транспорт';
    } else if (transportType === 'pedestrian') {
        return 'Возьмите с собой воду и наденьте удобную обувь';
    } else if (transportType === 'bicycle') {
        return 'Проверьте давление в шинах и наличие запасной камеры';
    } else {
        return 'Путь свободен, приятной поездки!';
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Ссылка на маршрут скопирована в буфер обмена!', 'success');
    }).catch(err => {
        // Fallback для старых браузеров
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification('Ссылка на маршрут скопирована!', 'success');
    });
}

function showNotification(message, type = 'info') {
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.className = `yandex-notification yandex-notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    document.body.appendChild(notification);
    
    // Анимация
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Закрытие
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    });
    
    // Автоматическое закрытие
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) notification.remove();
            }, 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'info': 'info-circle',
        'warning': 'exclamation-triangle'
    };
    return icons[type] || 'info-circle';
}

// CSS для Яндекс Карты и компонентов
const yandexMapStyles = document.createElement('style');
yandexMapStyles.textContent = `
/* Контейнер карты */
.map-yandex-container {
    display: grid;
    grid-template-columns: 1fr 350px;
    gap: 20px;
    margin-bottom: 30px;
    height: 500px;
}

.yandex-map {
    width: 100%;
    height: 100%;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

/* Панель управления */
.route-controls-panel {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    display: flex;
    flex-direction: column;
    gap: 25px;
    overflow-y: auto;
}

.panel-section h3 {
    color: #2c3e50;
    margin-bottom: 15px;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    gap: 8px;
}

/* Кнопки типа маршрута */
.route-type-buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}

.route-type-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 12px 10px;
    background: #f8f9fa;
    border: 2px solid #e9ecef;
    border-radius: 8px;
    color: #6c757d;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    min-height: 70px;
}

.route-type-btn i {
    font-size: 1.5rem;
    margin-bottom: 5px;
}

.route-type-btn span {
    font-size: 0.9rem;
}

.route-type-btn:hover {
    border-color: #3498db;
    color: #3498db;
    transform: translateY(-2px);
}

.route-type-btn.active {
    background: #3498db;
    border-color: #3498db;
    color: white;
}

/* Информация о маршруте */
.route-info-display {
    background: #f8f9fa;
    border-radius: 8px;
    padding: 15px;
}

.info-row {
    display: flex;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #e9ecef;
}

.info-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
}

.info-row:first-child {
    padding-top: 0;
}

.info-row i {
    color: #3498db;
    font-size: 1.2rem;
    width: 30px;
}

.info-label {
    flex: 1;
    color: #495057;
    font-size: 0.9rem;
}

.info-value {
    font-weight: 600;
    color: #2c3e50;
    font-size: 1rem;
}

/* Настройки карты */
.map-settings {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.setting-checkbox {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    color: #495057;
    font-weight: 500;
}

.setting-checkbox input[type="checkbox"] {
    display: none;
}

.checkmark {
    width: 20px;
    height: 20px;
    border: 2px solid #dee2e6;
    border-radius: 4px;
    position: relative;
    transition: all 0.3s ease;
}

.checkmark:after {
    content: '';
    position: absolute;
    display: none;
    left: 6px;
    top: 2px;
    width: 5px;
    height: 10px;
    border: solid white;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
}

.setting-checkbox input:checked ~ .checkmark {
    background: #3498db;
    border-color: #3498db;
}

.setting-checkbox input:checked ~ .checkmark:after {
    display: block;
}

/* Кнопки экспорта */
.export-buttons {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.export-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px;
    background: #f8f9fa;
    border: 2px solid #e9ecef;
    border-radius: 8px;
    color: #495057;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
}

.export-btn:hover {
    background: #3498db;
    border-color: #3498db;
    color: white;
    transform: translateY(-2px);
}

/* Детали маршрута */
.route-details-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 30px;
    margin-bottom: 30px;
}

.route-points-card,
.route-statistics-card {
    background: white;
    border-radius: 12px;
    padding: 25px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.route-points-card h2,
.route-statistics-card h2 {
    color: #2c3e50;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
}

/* Таймлайн точек */
.points-timeline {
    position: relative;
    padding-left: 30px;
}

.points-timeline::before {
    content: '';
    position: absolute;
    left: 15px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: linear-gradient(to bottom, #3498db, #e74c3c);
}

.point-item {
    position: relative;
    margin-bottom: 25px;
    display: flex;
    align-items: flex-start;
    gap: 15px;
}

.point-item:last-child {
    margin-bottom: 0;
}

.point-icon {
    position: absolute;
    left: -30px;
    top: 0;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    z-index: 2;
}

.start .point-icon {
    background: #3498db;
}

.transit .point-icon {
    background: #f39c12;
}

.end .point-icon {
    background: #e74c3c;
}

.point-content {
    flex: 1;
}

.point-content h3 {
    color: #2c3e50;
    margin-bottom: 5px;
    font-size: 1.1rem;
}

.address {
    color: #3498db;
    font-weight: 500;
    margin-bottom: 8px;
    font-size: 0.95rem;
}

.description {
    color: #6c757d;
    font-size: 0.9rem;
    line-height: 1.5;
    margin-bottom: 10px;
}

.point-meta {
    display: flex;
    gap: 15px;
    flex-wrap: wrap;
}

.meta-item {
    display: flex;
    align-items: center;
    gap: 5px;
    color: #6c757d;
    font-size: 0.85rem;
}

.meta-item i {
    color: #3498db;
}

/* Статистика */
.stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
    margin-bottom: 25px;
}

.stat-item {
    background: #f8f9fa;
    border-radius: 8px;
    padding: 15px;
    display: flex;
    align-items: center;
    gap: 15px;
}

.stat-icon {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.5rem;
}

.stat-icon.distance { background: #3498db; }
.stat-icon.time { background: #27ae60; }
.stat-icon.days { background: #f39c12; }
.stat-icon.eco { background: #2ecc71; }

.stat-value {
    font-size: 1.5rem;
    font-weight: 700;
    color: #2c3e50;
    margin-bottom: 5px;
}

.stat-label {
    color: #6c757d;
    font-size: 0.85rem;
}

/* Сравнение транспорта */
.transport-comparison {
    margin-top: 25px;
}

.transport-comparison h3 {
    color: #2c3e50;
    margin-bottom: 15px;
    font-size: 1rem;
    display: flex;
    align-items: center;
    gap: 8px;
}

.comparison-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
}

.comparison-table th {
    background: #f8f9fa;
    color: #495057;
    padding: 12px;
    text-align: left;
    font-weight: 600;
    border-bottom: 2px solid #e9ecef;
}

.comparison-table td {
    padding: 12px;
    border-bottom: 1px solid #e9ecef;
    color: #495057;
}

.comparison-table tr:hover {
    background: #f8f9fa;
}

.comparison-table td:first-child {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
}

.comparison-table td:first-child i {
    color: #3498db;
}

.rating-stars {
    color: #f39c12;
}

.eco-bad {
    color: #e74c3c;
    font-weight: 500;
}

.eco-good {
    color: #27ae60;
    font-weight: 500;
}

.eco-excellent {
    color: #2ecc71;
    font-weight: 600;
}

/* Альтернативные маршруты */
.alternative-routes-section {
    background: white;
    border-radius: 12px;
    padding: 25px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    margin-bottom: 30px;
}

.alternative-routes-section h2 {
    color: #2c3e50;
    margin-bottom: 10px;
}

.section-description {
    color: #6c757d;
    margin-bottom: 20px;
    font-size: 0.95rem;
}

.alt-routes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
}

.alt-route-card {
    background: #f8f9fa;
    border-radius: 8px;
    padding: 20px;
    border: 2px solid transparent;
    transition: all 0.3s ease;
}

.alt-route-card:hover {
    border-color: #3498db;
    transform: translateY(-5px);
}

.alt-route-header {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 15px;
}

.route-icon {
    width: 50px;
    height: 50px;
    background: #3498db;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.5rem;
}

.route-title h3 {
    color: #2c3e50;
    margin: 0 0 5px 0;
    font-size: 1.1rem;
}

.route-title p {
    color: #6c757d;
    margin: 0;
    font-size: 0.9rem;
}

.route-stats {
    display: flex;
    gap: 20px;
    margin-bottom: 15px;
}

.route-stat {
    display: flex;
    align-items: center;
    gap: 5px;
    color: #3498db;
    font-weight: 500;
}

.route-description {
    color: #6c757d;
    font-size: 0.9rem;
    line-height: 1.5;
    margin-bottom: 15px;
}

.btn-alt-route {
    width: 100%;
    padding: 10px;
    background: #3498db;
    color: white;
    border: none;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.btn-alt-route:hover {
    background: #2980b9;
    transform: translateY(-2px);
}

/* Планировщик */
.route-planner-section {
    background: white;
    border-radius: 12px;
    padding: 25px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    margin-bottom: 30px;
}

.route-planner-section h2 {
    color: #2c3e50;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.planner-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.planner-inputs {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 15px;
}

.input-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.input-group label {
    color: #495057;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
}

.input-group input,
.input-group select {
    padding: 12px 15px;
    border: 2px solid #e9ecef;
    border-radius: 8px;
    font-size: 1rem;
    transition: all 0.3s ease;
}

.input-group input:focus,
.input-group select:focus {
    outline: none;
    border-color: #3498db;
}

.btn-large {
    padding: 15px 30px;
    font-size: 1.1rem;
}

.planner-results {
    background: #f8f9fa;
    border-radius: 8px;
    padding: 20px;
    margin-top: 10px;
}

.trip-results h4 {
    color: #2c3e50;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.result-item {
    display: flex;
    align-items: flex-start;
    gap: 15px;
    padding: 10px 0;
    border-bottom: 1px solid #e9ecef;
}

.result-item:last-child {
    border-bottom: none;
}

.result-item i {
    color: #3498db;
    font-size: 1.2rem;
    margin-top: 2px;
}

.result-content {
    flex: 1;
}

.result-content strong {
    color: #2c3e50;
}

/* Погода и пробки */
.weather-traffic-section {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 40px;
}

.weather-widget,
.traffic-widget {
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.weather-widget h3,
.traffic-widget h3 {
    color: #2c3e50;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1.1rem;
}

.weather-main {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 15px;
}

.weather-icon {
    font-size: 3rem;
    color: #3498db;
}

.weather-details {
    flex: 1;
}

.temperature {
    font-size: 2rem;
    font-weight: 700;
    color: #2c3e50;
    margin-bottom: 5px;
}

.condition {
    color: #6c757d;
    font-size: 1rem;
}

.weather-extra {
    display: flex;
    justify-content: space-between;
    gap: 10px;
}

.extra-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    color: #6c757d;
    font-size: 0.9rem;
}

.extra-item i {
    color: #3498db;
    font-size: 1.2rem;
}

.traffic-info {
    text-align: center;
}

.traffic-level {
    margin-bottom: 15px;
}

.traffic-value {
    font-size: 2.5rem;
    font-weight: 700;
    color: #e74c3c;
    margin-bottom: 5px;
}

.traffic-label {
    color: #6c757d;
    font-size: 1rem;
    font-weight: 500;
}

.traffic-description p {
    color: #6c757d;
    font-size: 0.9rem;
    line-height: 1.5;
    margin: 0;
}

/* Уведомления Яндекс */
.yandex-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border-radius: 8px;
    padding: 15px 20px;
    box-shadow: 0 5px 20px rgba(0,0,0,0.15);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    transform: translateX(120%);
    transition: transform 0.3s ease;
    z-index: 10000;
    max-width: 400px;
    border-left: 4px solid #3498db;
}

.yandex-notification.show {
    transform: translateX(0);
}

.yandex-notification-success {
    border-left-color: #27ae60;
}

.yandex-notification-error {
    border-left-color: #e74c3c;
}

.yandex-notification-info {
    border-left-color: #3498db;
}

.yandex-notification-warning {
    border-left-color: #f39c12;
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

.yandex-notification-success .notification-content i {
    color: #27ae60;
}

.yandex-notification-error .notification-content i {
    color: #e74c3c;
}

.yandex-notification-info .notification-content i {
    color: #3498db;
}

.yandex-notification-warning .notification-content i {
    color: #f39c12;
}

.notification-close {
    background: none;
    border: none;
    color: #6c757d;
    cursor: pointer;
    font-size: 1rem;
    padding: 5px;
    border-radius: 4px;
    transition: all 0.3s ease;
}

.notification-close:hover {
    background: #f8f9fa;
    color: #e74c3c;
}

/* Адаптивность */
@media (max-width: 1024px) {
    .map-yandex-container {
        grid-template-columns: 1fr;
        height: auto;
    }
    
    .yandex-map {
        height: 400px;
    }
    
    .route-controls-panel {
        max-height: 400px;
    }
    
    .route-details-container {
        grid-template-columns: 1fr;
    }
    
    .weather-traffic-section {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 768px) {
    .stats-grid {
        grid-template-columns: 1fr;
    }
    
    .route-type-buttons {
        grid-template-columns: 1fr;
    }
    
    .planner-inputs {
        grid-template-columns: 1fr;
    }
    
    .alt-routes-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 480px) {
    .yandex-map {
        height: 300px;
    }
    
    .route-controls-panel {
        padding: 15px;
    }
    
    .route-points-card,
    .route-statistics-card,
    .alternative-routes-section,
    .route-planner-section {
        padding: 15px;
    }
    
    .weather-icon {
        font-size: 2rem;
    }
    
    .temperature {
        font-size: 1.5rem;
    }
    
    .traffic-value {
        font-size: 2rem;
    }
}
`;
document.head.appendChild(yandexMapStyles);

// Инициализация при полной загрузке
window.addEventListener('load', function() {
    console.log('Яндекс Карта маршрута загружена!');
    console.log('Маршрут: пр. Дзержинского д.55 → ул. Кобозева д.17');
});