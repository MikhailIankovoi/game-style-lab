export const styles = [
    {
        id: 'pixel',
        name: 'Pixel Art',
        ru: 'Пиксельная графика',
        category: 'Ретро',
        group: 'retro',
        description: 'Ступенчатые контуры, ограниченная детализация и выразительные цветовые пятна.',
        examples: 'Celeste, Stardew Valley'
    },
    {
        id: 'cartoon',
        name: 'Cartoon',
        ru: 'Мультяшная графика',
        category: 'Иллюстрация',
        group: 'illustration',
        description: 'Округлые формы, насыщенные цвета, мягкое освещение и выразительные детали.',
        examples: 'Cuphead, Rayman Legends'
    },
    {
        id: 'minimal',
        name: 'Minimalism',
        ru: 'Минимализм',
        category: 'Абстракция',
        group: 'abstract',
        description: 'Простая геометрия, чистые контуры и небольшой набор визуальных элементов.',
        examples: 'Thomas Was Alone, Monument Valley'
    },
    {
        id: 'silhouette',
        name: 'Silhouette',
        ru: 'Силуэтная графика',
        category: 'Атмосфера',
        group: 'atmosphere',
        description: 'Контрастные тёмные силуэты на фоне светлой среды, акцент на форме и глубине.',
        examples: 'LIMBO, Badland'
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
