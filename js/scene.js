import { normalize, palettes } from './data.js';
// Одна композиция сцены: все стили используют одинаковые позиции объектов.

export function drawScene(canvas, options) {

    // Подготовка холста и параметров сцены.
    const settings = normalize(options);
    const pixel = settings.style === 'pixel';
    const cartoon = settings.style === 'cartoon';
    const minimal = settings.style === 'minimal';
    const silhouette = settings.style === 'silhouette';
    const colors = palettes[settings.palette].colors;
    const width = 960;
    const height = 540;
    const layer = document.createElement('canvas');
    layer.width = pixel ? 240 : width;
    layer.height = pixel ? 135 : height;
    const context = layer.getContext('2d');
    context.scale(layer.width / width, layer.height / height);

    // Небо и освещение.
    const night = settings.lighting === 'night';
    const sunset = settings.lighting === 'sunset';
    const sky = night ? ['#10172e', '#64758b'] : sunset ? ['#755b91', '#f6bc89'] : ['#85bed0', '#e9e6b6'];
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, sky[0]);
    gradient.addColorStop(1, sky[1]);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    function drawPolygon(points, color, stroke) {
        context.beginPath();
        points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
        context.closePath();
        context.fillStyle = color;
        context.fill();
        if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = 3;
            context.stroke();
        }
    }

    function drawCircle(x, y, r, color) {
        context.fillStyle = color;
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fill();
    }

    function drawRectangle(x, y, a, b, color) {
        context.fillStyle = color;
        context.fillRect(x, y, a, b);
    }

    function drawLine(points, color, width = 2) {
        context.beginPath();
        points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
        context.lineWidth = width;
        context.strokeStyle = color;
        context.stroke();
    }

    // Солнце, звёзды и облака.
    const sun = night ? '#e4e9f4' : sunset ? '#ffe1a6' : '#fff2bf';
    if (!minimal) {
        const glow = context.createRadialGradient(738, 105, 15, 738, 105, 115);
        glow.addColorStop(0, night ? '#c6d9ff55' : '#fff1bb99');
        glow.addColorStop(1, '#ffffff00');
        context.fillStyle = glow;
        context.fillRect(600, 0, 280, 240);
    }
    drawCircle(738, 105, 45, sun);
    if (night) {
        for (let i = 0; i < 42; i++) {
            const x = (i * 137 + 31) % 940;
            const y = (i * 53 + 19) % 223;
            if (Math.hypot(x - 738, y - 105) > 55) {
                drawCircle(x, y, i % 4 === 0 ? 2.2 : 1.1, '#e2e9f4');
            }
        }
    } else if (!minimal) {
        for (const [x, y] of [[130, 100], [425, 65], [852, 176]]) {
            if (pixel) {
                drawRectangle(x - 35, y, 90, 12, '#ffffff45');
                drawRectangle(x - 15, y - 12, 45, 12, '#ffffff45');
            } else {
                drawCircle(x, y, 18, '#ffffff45');
                drawCircle(x + 24, y - 7, 24, '#ffffff45');
                drawCircle(x + 48, y + 4, 16, '#ffffff45');
            }
        }
    }

    // Горы и дальний план.
    const shadowPalettes = {
        forest: ['#657888', '#3b505b', '#23333c', '#111b23'],
        fantasy: ['#84748e', '#51445f', '#30283e', '#1a1625'],
        desert: ['#97806d', '#665046', '#3a302b', '#201b19']
    };
    const [far, mid, near, dark] = silhouette ? shadowPalettes[settings.palette] : colors;
    const peaks = [[0, 300], [0, 218], [96, 138], [182, 232], [312, 78], [455, 244], [568, 153], [663, 238], [811, 140], [960, 248], [960, 390], [0, 390]];

    const makeSteppedPoints = (points) => {
        const out = [points[0]];
        for (let i = 1; i < points.length; i++) {
            const [a, b] = points[i - 1], [x, y] = points[i];
            if (a !== x && b !== y) {
                const n = Math.ceil(Math.abs(x - a) / 16);
                for (let j = 1; j <= n; j++) {
                    out.push([a + (x - a) * j / n, b + (y - b) * (j - 1) / n], [a + (x - a) * j / n, b + (y - b) * j / n]);
                }
            } else {
                out.push([x, y]);
            }
        }
        return out;
    };
    drawPolygon(pixel ? makeSteppedPoints(peaks) : peaks, far);
    if (!minimal) {
        for (const [x, y, dx] of [[96, 138, 48], [312, 78, 76], [568, 153, 47], [811, 140, 55]]) {
            const p = [[x, y], [x + dx, y + dx], [x + 8, y + dx * .7], [x - 10, y + dx * .85], [x - dx * .7, y + dx]];
            drawPolygon(pixel ? makeSteppedPoints(p) : p, '#f2efdc88');
        }
    }
    const hills = [[0, 342], [0, 275], [85, 250], [195, 310], [295, 262], [410, 321], [515, 234], [620, 310], [736, 265], [840, 315], [960, 258], [960, 430], [0, 430]];
    drawPolygon(pixel ? makeSteppedPoints(hills) : hills, mid);
    if (!minimal) {
        for (let i = 0; i < 25; i++) {
            const x = i * 42 - 8;
            const y = 338 + (i * 37 % 34);
            drawPolygon([[x - 13, y], [x, y - 48 - (i % 3) * 11], [x + 13, y]], near);
        }
    }


    // Деревья переднего плана.
    function drawTree(x, y, size) {
        context.save();
        context.translate(x, y);
        context.scale(size, size);
        if (cartoon) {
            drawRectangle(-7, -95, 14, 95, '#6c4b43');
            drawCircle(0, -110, 43, dark);
            drawCircle(-30, -83, 34, near);
            drawCircle(29, -87, 35, near);
            drawCircle(-8, -124, 25, mid);
            drawCircle(25, -103, 17, mid);
            drawLine([[-3, -11], [-3, -77], [-18, -95]], '#a17c64', 3);
        } else {
            drawRectangle(-5, -82, 10, 82, silhouette ? dark : '#745543');
            for (let j = 0; j < 3; j++) {
                const top = -143 + j * 33;
                const half = 34 + j * 8;
                const p = [[-half, top + 72], [0, top], [half, top + 72]];
                drawPolygon(pixel ? makeSteppedPoints(p) : p, j % 2 ? near : dark);
                if (!minimal && !silhouette) {
                    drawLine([[0, top + 12], [-half * .6, top + 60]], mid, 3);
                }
            }
        }
        context.restore();
    }
    for (const [x, y, size] of [[55, 404, 1.2], [130, 408, .8], [228, 410, .63], [697, 407, .76], [830, 406, 1.1], [931, 410, 1.45]]) {
        drawTree(x, y, size);
    }

    // Поверхность земли и мелкие детали.
    const ground = silhouette ? '#111820' : settings.palette === 'desert' ? '#886049' : '#55483e';
    const top = silhouette ? '#111820' : dark;
    drawPolygon([[0, 408], [180, 408], [180, 398], [295, 398], [295, 421], [410, 421], [410, 400], [574, 400], [574, 416], [720, 416], [720, 398], [960, 398], [960, 540], [0, 540]], ground);
    for (const [x, y, a] of [[0, 408, 180], [180, 398, 115], [295, 421, 115], [410, 400, 164], [574, 416, 146], [720, 398, 240]]) {
        drawRectangle(x, y, a, 12, top);
    }
    if (!minimal && !silhouette) {
        for (let i = 0; i < 61; i++) {
            const x = (i * 71 + 5) % 950;
            const y = 442 + (i * 43 % 93);
            drawRectangle(x, y, pixel ? 12 : 7 + (i % 4) * 5, pixel ? 4 : 3, '#ffffff12');
        }
        for (let i = 0; i < 26; i++) {
            const x = (i * 83 + 19) % 960;
            const y = x < 180 ? 408 : x < 295 ? 398 : x < 410 ? 421 : x < 574 ? 400 : x < 720 ? 416 : 398;
            drawLine([[x, y], [x - 5, y - 9], [x + 3, y - 3]], near, pixel ? 4 : 2);
        }
    }
    // Персонаж и передний план.
    if (settings.hero) {
        const x = 485;
        const y = 400;
        const coat = silhouette ? '#0b1219' : colors[4];
        const ink = silhouette ? '#0b1219' : '#263744';
        context.save();
        context.translate(x, y);
        if (pixel) {
            drawRectangle(-12, -49, 24, 20, '#e8c59c');
            drawRectangle(-16, -57, 32, 12, ink);
            drawRectangle(-18, -49, 8, 16, ink);
            drawRectangle(-15, -29, 30, 21, coat);
            drawRectangle(-14, -9, 10, 9, ink);
            drawRectangle(4, -9, 10, 9, ink);
            drawRectangle(7, -42, 5, 5, ink);
            drawRectangle(-23, -28, 9, 14, coat);
        } else {
            drawCircle(0, -43, 13, silhouette ? ink : '#e8c59c');
            drawPolygon([[-15, -52], [0, -64], [16, -49], [-16, -48]], ink);
            drawPolygon([[-12, -31], [12, -31], [19, -9], [-18, -9]], coat);
            drawLine([[-7, -9], [-10, -2]], ink, 8);
            drawLine([[8, -9], [12, -2]], ink, 8);
            if (!silhouette) {
                drawCircle(6, -44, 2, ink);
            }
            if (cartoon) {
                drawLine([[-10, -25], [-20, -15]], coat, 8);
            }
        }
        context.restore();
    }

    // Визуальные эффекты.
    if (night) {
        drawRectangle(0, 0, width, height, '#12244940');
    }
    if (settings.fog) {
        for (const [y, alpha] of [[315, .27], [374, .22]]) {
            const fogGradient = context.createLinearGradient(0, y - 22, 0, y + 35);
            fogGradient.addColorStop(0, '#e7eef000');
            fogGradient.addColorStop(.5, `rgba(231,238,240,${alpha})`);
            fogGradient.addColorStop(1, '#e7eef000');
            context.fillStyle = fogGradient;
            context.fillRect(0, y - 22, width, 57);
        }
    }

    // Перенос готовой сцены на видимый холст.
    canvas.width = width;
    canvas.height = height;
    const outputContext = canvas.getContext('2d');
    outputContext.imageSmoothingEnabled = !pixel;
    outputContext.drawImage(layer, 0, 0, width, height);
}
