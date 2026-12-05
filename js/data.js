export const styles = [
    {
        id: 'pixel',
        name: 'Pixel Art',
        ru: 'Пиксельная графика',
        category: 'Ретро',
        group: 'retro',
        description: 'Видимая пиксельная сетка, ступенчатые контуры и небольшие цветовые пятна. Объём передаётся несколькими тонами.',
        genres: '2D-платформеры, RPG с видом сверху, фермерские симуляторы.',
        advantages: 'Тайлы удобно переиспользовать; единая сетка помогает согласовать персонажей и окружение.',
        limitations: 'На маленьком спрайте трудно показать мелкие детали. Дробное масштабирование и сглаживание могут нарушить пиксельную сетку.',
        recommendation: 'Начните со спрайтов 16 × 16 или 32 × 32 пикселя. Выберите единый размер тайла, ограничьте палитру и увеличивайте изображение целым множителем без сглаживания.',
        examples: [
            { name: 'Celeste', note: 'пиксельные герои и уровни', url: 'https://maddymakesgamesinc.itch.io/celeste' },
            { name: 'Stardew Valley', note: 'тайловая ферма и пиксельные объекты', url: 'https://www.stardewvalley.net/media/' }
        ]
    },
    {
        id: 'cartoon',
        name: 'Cartoon',
        ru: 'Мультяшная графика',
        category: 'Иллюстрация',
        group: 'illustration',
        description: 'Упрощённые пропорции, выразительные позы и крупные цветовые пятна. Контуры и рисованные фактуры задают характер объектов.',
        genres: 'Платформеры, приключения, казуальные головоломки.',
        advantages: 'Формой и цветом можно подчеркнуть характер персонажа и назначение предмета.',
        limitations: 'Подробные фоны могут скрывать игровые объекты. Единая манера рисунка и наборы поз требуют времени.',
        recommendation: 'Задайте общие правила контуров и света. Делайте интерактивные объекты контрастнее фона; заранее оцените объём рисунков для одного героя.',
        examples: [
            { name: 'Cuphead', note: 'рисунок в духе мультфильмов 1930-х', url: 'https://cupheadgame.com/' },
            { name: 'Rayman Legends (2013)', note: 'рисованные фоны и стилизованные персонажи', url: 'https://www.ubisoft.com/en-us/games/rayman-legends' }
        ]
    },
    {
        id: 'minimal',
        name: 'Minimalism',
        ru: 'Минимализм',
        category: 'Абстракция',
        group: 'abstract',
        description: 'Простые геометрические формы, немного цветов и деталей. Положение, размер и контраст важнее фактур.',
        genres: 'Логические головоломки, абстрактные аркады, платформеры с акцентом на механике.',
        advantages: 'Меньше декоративных ассетов; правила и состояния объектов можно показать формой и расположением.',
        limitations: 'Похожие формы легко перепутать; ошибки композиции хорошо заметны. Одного цвета недостаточно для обозначения роли объекта.',
        recommendation: 'Назначьте каждой роли свою форму и контраст. Проверьте экран в оттенках серого и в малом размере; убирайте детали, которые не помогают игре.',
        examples: [
            { name: 'Thomas Was Alone', note: 'персонажи-прямоугольники', url: 'https://curvegames.com/our-games/thomas-was-alone/' },
            { name: 'Monument Valley', note: 'минималистичная 3D-архитектура', url: 'https://play.google.com/store/apps/details?id=com.ustwo.monumentvalley&hl=en_US' }
        ]
    },
    {
        id: 'silhouette',
        name: 'Silhouette',
        ru: 'Силуэтная графика',
        category: 'Атмосфера',
        group: 'atmosphere',
        description: 'Тёмные контуры на более светлом фоне, узнаваемые очертания и несколько планов с разной светлотой.',
        genres: 'Атмосферные платформеры, хоррор-приключения, головоломки с препятствиями.',
        advantages: 'Контуры и контраст задают фокус; разная светлота планов передаёт глубину без подробных фасадов и текстур.',
        limitations: 'Перекрывающиеся силуэты сливаются; мелкие предметы и внутренние детали плохо видны. Плотный туман может скрыть препятствия.',
        recommendation: 'Проверьте узнаваемость объектов как чёрных пятен. Разведите фон, игровые платформы и передний план по светлоте; сохраняйте чёткий контур опасностей.',
        examples: [
            { name: 'LIMBO', note: 'монохромные силуэты и туман', url: 'https://playdead.com/games/limbo/' },
            { name: 'BADLAND', note: 'тёмные существа на цветном фоне', url: 'https://store.steampowered.com/app/269670/BADLAND_Game_of_the_Year_Edition/' }
        ]
    }
];
export const environments = {
    forest: 'Лес',
    desert: 'Пустыня',
    city: 'Город'
};
export const paletteColorNames = ['Дальний план и блики', 'Холмы и светлые детали', 'Тени и фасады',
    'Тёмные объекты и контуры', 'Песок и акценты'];

export const palettes = {
    forest: { name: 'Лесная', colors: ['#a9c995', '#749d83', '#466c62', '#2e5147', '#d9b980'] },
    fantasy: { name: 'Фэнтези', colors: ['#b9a4da', '#967fc3', '#665a9c', '#473b70', '#e7b1c7'] },
    desert: { name: 'Песчаная', colors: ['#e3c18c', '#c59966', '#a06a50', '#724b40', '#f3d79f'] }
};
export const lights = {
    day: 'День',
    sunset: 'Закат',
    night: 'Ночь'
};
export const defaults = {
    style: 'pixel',
    environment: 'forest',
    palette: 'forest',
    lighting: 'day',
    fog: false,
    hero: true,
    colors: null,
    saturation: 100,
    contrast: 100,
    brightness: 100
};

export function normalize(value = {}) {
    if (!value || typeof value !== 'object') {
        value = {};
    }
    const palette = Object.hasOwn(palettes, value.palette) ? value.palette : defaults.palette;
    // Старые проекты и неверные HEX-значения получают цвета готовой палитры.
    const colors = palettes[palette].colors.map((color, index) => {
        const custom = Array.isArray(value.colors) ? value.colors[index] : undefined;
        return typeof custom === 'string' && /^#[0-9a-f]{6}$/i.test(custom) ? custom.toLowerCase() : color;
    });
    return {
        style: styles.some(s => s.id === value.style) ? value.style : defaults.style,
        environment: Object.hasOwn(environments, value.environment) ? value.environment : defaults.environment,
        palette,
        lighting: Object.hasOwn(lights, value.lighting) ? value.lighting : defaults.lighting,
        fog: typeof value.fog === 'boolean' ? value.fog : defaults.fog,
        hero: typeof value.hero === 'boolean' ? value.hero : defaults.hero,
        colors,
        saturation: normalizePercent(value.saturation, 0, 200),
        contrast: normalizePercent(value.contrast, 50, 150),
        brightness: normalizePercent(value.brightness, 50, 150)
    };
}

function normalizePercent(value, min, max) {
    return typeof value === 'number' && Number.isFinite(value)
        ? Math.min(max, Math.max(min, Math.round(value))) : 100;
}

export function styleName(id) {
    return styles.find(s => s.id === id).name;
}
