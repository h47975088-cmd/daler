
// 1. Создаём карту мира
const map = L.map("map").setView([20, 0], 2);

// 2. Подключаем цветную карту Esri
L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
        maxZoom: 19,
        attribution: "Tiles © Esri"
    }
).addTo(map);

// 3. Добавляем масштаб карты
L.control.scale({
    metric: true,
    imperial: false
}).addTo(map);

// 4. Популярные страны и города
const places = [
    {
        name: "Таджикистан",
        city: "Душанбе",
        lat: 38.5598,
        lon: 68.7870,
        info: "Страна в Центральной Азии."
    },
    {
        name: "Франция",
        city: "Париж",
        lat: 48.8566,
        lon: 2.3522,
        info: "Страна в Западной Европе."
    },
    {
        name: "Япония",
        city: "Токио",
        lat: 35.6762,
        lon: 139.6503,
        info: "Островное государство в Восточной Азии."
    },
    {
        name: "США",
        city: "Вашингтон",
        lat: 38.9072,
        lon: -77.0369,
        info: "Страна в Северной Америке."
    },
    {
        name: "Великобритания",
        city: "Лондон",
        lat: 51.5072,
        lon: -0.1276,
        info: "Островное государство в Европе."
    },
    {
        name: "Германия",
        city: "Берлин",
        lat: 52.5200,
        lon: 13.4050,
        info: "Страна в Центральной Европе."
    },
    {
        name: "Италия",
        city: "Рим",
        lat: 41.9028,
        lon: 12.4964,
        info: "Страна в Южной Европе."
    },
    {
        name: "Китай",
        city: "Пекин",
        lat: 39.9042,
        lon: 116.4074,
        info: "Страна в Восточной Азии."
    },
    {
        name: "Турция",
        city: "Анкара",
        lat: 39.9334,
        lon: 32.8597,
        info: "Страна между Европой и Азией."
    },
    {
        name: "Россия",
        city: "Москва",
        lat: 55.7558,
        lon: 37.6173,
        info: "Крупнейшая по площади страна мира."
    }
];

// 5. Переменные маркеров
let searchMarker = null;
let userMarker = null;
let lastSearchTime = 0;

// 6. Показываем информацию о месте
function showInfo(title, description) {
    const panel = document.getElementById("countryInfo");

    panel.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = "🌍 " + title;

    const paragraph = document.createElement("p");
    paragraph.textContent = description;

    panel.append(heading, paragraph);
}

// 7. Добавляем страны на карту
places.forEach(place => {
    const marker = L.marker([
        place.lat,
        place.lon
    ]).addTo(map);

    marker.bindPopup(place.name);

    marker.on("click", function() {
        showInfo(
            place.name,
            "Столица: " + place.city + ". " + place.info
        );
    });
});

// 8. Ищем города и страны
async function searchCountry() {
    const input = document
        .getElementById("searchInput")
        .value.trim();

    if (!input) {
        alert("Введи название города или страны.");
        return;
    }

    // Проверяем популярные места
    const place = places.find(item =>
        item.name.toLowerCase() === input.toLowerCase() ||
        item.city.toLowerCase() === input.toLowerCase()
    );

    if (place) {
        map.setView([place.lat, place.lon], 6);

        showInfo(
            place.name,
            "Столица: " + place.city + ". " + place.info
        );

        return;
    }

    // Не отправляем слишком частые запросы
    const now = Date.now();

    if (now - lastSearchTime < 1100) {
        alert("Подожди немного перед следующим поиском.");
        return;
    }

    lastSearchTime = now;

    try {
        const url =
            "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=ru&q=" +
            encodeURIComponent(input);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Ошибка поиска");
        }

        const results = await response.json();

        if (results.length === 0) {
            alert("Место не найдено. Попробуй другое название.");
            return;
        }

        const result = results[0];

        const lat = Number(result.lat);
        const lon = Number(result.lon);

        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            throw new Error("Неверные координаты");
        }

        if (searchMarker) {
            map.removeLayer(searchMarker);
        }

        // Ставим новый маркер
        searchMarker = L.marker([lat, lon]).addTo(map);

        searchMarker
            .bindPopup(result.name || input)
            .openPopup();

        // Приближаем найденное место
        map.setView([lat, lon], 12);

        showInfo(
            result.name || input,
            result.display_name || "Место найдено на карте."
        );

    } catch (error) {
        alert("Не удалось найти место. Проверь интернет.");
        console.error(error);
    }
}

// 9. Показываем местоположение пользователя
function findMyLocation() {
    if (!navigator.geolocation) {
        alert("Браузер не поддерживает определение местоположения.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function(position) {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            map.setView([lat, lon], 13);

            if (userMarker) {
                map.removeLayer(userMarker);
            }

            userMarker = L.marker([lat, lon]).addTo(map);

            userMarker
                .bindPopup("📍 Ваше местоположение")
                .openPopup();

            showInfo(
                "Ваше местоположение",
                "Широта: " + lat.toFixed(4) +
                ", долгота: " + lon.toFixed(4)
            );
        },

        function() {
            alert("Не удалось определить местоположение. Проверь разрешение браузера.");
        }
    );
}

// 10. Поиск нажатием Enter
document
    .getElementById("searchInput")
    .addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            searchCountry();
        }
    });

