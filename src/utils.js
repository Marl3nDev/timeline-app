/**
 * Парсит координаты из строки в различных форматах
 * @param {string} input - Строка с координатами
 * @returns {Object} - Объект с latitude и longitude
 * @throws {Error} - Если формат координат неверный
 */
export function parseCoordinates(input) {
    if (!input || typeof input !== 'string') {
        throw new Error('Входные данные должны быть строкой');
    }

    // Удаляем лишние пробелы, квадратные скобки и заменяем различные символы минуса
    const cleaned = input.trim()
        .replace(/^\[|\]$/g, '')
        .replace(/[\u2212\u2013\u2014]/g, '-'); // Заменяем различные символы минуса на обычный -
    
    // Разделяем по запятой
    const parts = cleaned.split(',');
    
    if (parts.length !== 2) {
        throw new Error('Неверный формат координат. Ожидается: широта, долгота');
    }
    
    // Парсим числа, удаляя пробелы
    const lat = parseFloat(parts[0].trim());
    const lng = parseFloat(parts[1].trim());
    
    // Проверяем, что это числа
    if (isNaN(lat) || isNaN(lng)) {
        throw new Error('Координаты должны быть числами');
    }
    
    // Проверяем диапазоны
    if (lat < -90 || lat > 90) {
        throw new Error('Широта должна быть в диапазоне от -90 до 90');
    }
    
    if (lng < -180 || lng > 180) {
        throw new Error('Долгота должна быть в диапазоне от -180 до 180');
    }
    
    return {
        latitude: lat,
        longitude: lng
    };
}

/**
 * Форматирует координаты для отображения
 * @param {number} lat - Широта
 * @param {number} lng - Долгота
 * @returns {string} - Отформатированная строка
 */
export function formatCoordinates(lat, lng) {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

/**
 * Получает геолокацию пользователя
 * @returns {Promise<Object>} - Promise с координатами
 */
export function getUserLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Геолокация не поддерживается вашим браузером'));
            return;
        }
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });
            },
            (error) => {
                let errorMessage = 'Не удалось получить геолокацию';
                
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Доступ к геолокации запрещен';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Информация о геолокации недоступна';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Время ожидания геолокации истекло';
                        break;
                }
                
                reject(new Error(errorMessage));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    });
}
