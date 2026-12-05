import { normalize } from './data.js';
import { mix, polygon, ellipse, line, rect, pixelRect, pixelDisc, roundedPolygon } from './scene-drawing.js';
import { drawForest } from './scene-forest.js';
import { drawDesert } from './scene-desert.js';
import { drawCity } from './scene-city.js';

const WIDTH = 960;
const HEIGHT = 540;

export function drawScene(canvas, options) {
    const settings = normalize(options);
    const theme = createTheme(settings);
    const layer = document.createElement('canvas');
    // Pixel Art увеличивается ровно в три раза, без сглаживания.
    const scale = settings.style === 'pixel' ? 3 : 1;
    layer.width = WIDTH / scale;
    layer.height = HEIGHT / scale;
    const ctx = layer.getContext('2d');
    ctx.scale(1 / scale, 1 / scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    drawSky(ctx, settings, theme);
    if (settings.environment === 'desert') drawDesert(ctx, settings, theme);
    else if (settings.environment === 'city') drawCity(ctx, settings, theme);
    else drawForest(ctx, settings, theme);
    if (settings.hero) drawHero(ctx, settings, theme);
    drawAtmosphere(ctx, settings);

    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const output = canvas.getContext('2d');
    output.imageSmoothingEnabled = settings.style !== 'pixel';
    // Фильтр записывается в само изображение Canvas, включая освещение и туман.
    // При 100% пропускаем фильтрацию, чтобы сохранить прежние пиксели без изменений.
    if (settings.saturation !== 100 || settings.contrast !== 100 || settings.brightness !== 100) {
        output.filter = `saturate(${settings.saturation}%) contrast(${settings.contrast}%) brightness(${settings.brightness}%)`;
    }
    output.drawImage(layer, 0, 0, WIDTH, HEIGHT);
    output.filter = 'none';
}

function createTheme(settings) {
    const [light, middle, shade, dark, accent] = settings.colors;
    const sky = {
        day: ['#77b7ce', '#f1edce'],
        sunset: ['#665c91', '#ffc690'],
        night: ['#101a35', '#8094ac']
    }[settings.lighting];
    const silhouette = settings.style === 'silhouette';
    const ink = mix(dark, '#0b1422', .8);
    return {
        light, middle, shade, dark, accent, sky, ink,
        far: silhouette ? mix(light, sky[1], .55) : light,
        hill: silhouette ? mix(shade, sky[0], .35) : middle,
        forest: silhouette ? mix(dark, sky[0], .2) : shade,
        tree: silhouette ? ink : dark,
        bark: mix(accent, '#45322e', .7),
        soil: silhouette ? ink : mix(dark, '#694738', .65),
        soilLight: mix(accent, '#805f4a', .6)
    };
}

function drawSky(ctx, settings, theme) {
    const pixel = settings.style === 'pixel';
    const minimal = settings.style === 'minimal';
    if (pixel) {
        for (let y = 0; y < HEIGHT; y += 18) {
            rect(ctx, 0, y, WIDTH, 18, mix(theme.sky[0], theme.sky[1], y / HEIGHT));
            // Редкий дизеринг смягчает переходы без размытия пикселей.
            for (let x = (y / 18 % 2) * 6; x < WIDTH; x += 12) {
                rect(ctx, x, y, 3, 3, mix(theme.sky[0], theme.sky[1], Math.max(0, y - 18) / HEIGHT));
            }
        }
    } else {
        const sky = ctx.createLinearGradient(0, 0, 0, 420);
        sky.addColorStop(0, theme.sky[0]);
        sky.addColorStop(1, theme.sky[1]);
        rect(ctx, 0, 0, WIDTH, HEIGHT, minimal ? mix(theme.sky[0], theme.sky[1], .65) : sky);
    }
    const night = settings.lighting === 'night';
    const sun = night ? '#edf0db' : '#fff0bf';
    if (!pixel && !minimal) {
        const glow = ctx.createRadialGradient(738, 105, 30, 738, 105, 180);
        glow.addColorStop(0, night ? '#e5eafd55' : '#fff2ca88');
        glow.addColorStop(1, '#ffffff00');
        rect(ctx, 550, 0, 380, 310, glow);
    }
    if (pixel) pixelDisc(ctx, 738, 105, 39, sun);
    else ellipse(ctx, 738, 105, 39, 39, sun);
    if (night && !minimal) {
        for (let i = 0; i < 44; i++) {
            const x = (i * 137 + 31) % 948;
            const y = (i * 53 + 19) % 205;
            if (Math.hypot(x - 738, y - 105) < 55) continue;
            if (pixel) pixelRect(ctx, x, y, 3, 3, '#dfe9ef');
            else ellipse(ctx, x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, '#e4ebef');
        }
        if (pixel) pixelDisc(ctx, 753, 93, 30, theme.sky[0]);
        else ellipse(ctx, 753, 93, 30, 30, theme.sky[0]);
    }
    if (minimal) return;
    ctx.save();
    ctx.globalAlpha = night ? .09 : .45;
    for (const [x, y, size] of [[130, 100, 1], [425, 65, .85], [852, 176, .7]]) {
        if (pixel) {
            pixelRect(ctx, x - 54 * size, y, 117 * size, 9, '#fff7e4');
            pixelRect(ctx, x - 36 * size, y - 9, 81 * size, 9, '#fff7e4');
            pixelRect(ctx, x - 12 * size, y - 18, 36 * size, 9, '#fff7e4');
        } else {
            ctx.beginPath();
            ctx.moveTo(x - 65 * size, y);
            ctx.bezierCurveTo(x - 62 * size, y - 18, x - 40 * size, y - 20, x - 25 * size, y - 16);
            ctx.bezierCurveTo(x - 16 * size, y - 52 * size, x + 34 * size, y - 44 * size, x + 39 * size, y - 15);
            ctx.bezierCurveTo(x + 66 * size, y - 22, x + 88 * size, y - 2, x + 75 * size, y + 5);
            ctx.closePath();
            ctx.fillStyle = '#fff7e4';
            ctx.fill();
        }
    }
    ctx.restore();
}

function drawHero(ctx, settings, theme) {
    const x = 485;
    const y = 400;
    if (settings.style === 'pixel') {
        // Спрайт: контур, рюкзак, лицо, шарф, одежда, ботинки и посох.
        const sprite = [
            [-12, -66, 24, 9, theme.ink], [-18, -57, 39, 6, theme.ink],
            [-12, -51, 27, 21, theme.ink], [-9, -51, 21, 15, '#d8ae7e'],
            [0, -48, 12, 6, '#f1d4a0'], [9, -45, 3, 3, theme.ink],
            [-21, -33, 15, 24, theme.ink], [-18, -30, 9, 15, theme.bark],
            [-12, -33, 27, 24, theme.ink], [-9, -30, 21, 18, theme.shade],
            [-9, -33, 24, 6, theme.accent], [12, -30, 12, 6, theme.accent],
            [-9, -18, 21, 3, theme.bark], [3, -18, 3, 3, theme.accent],
            [-12, -9, 9, 9, theme.ink], [6, -9, 12, 9, theme.ink],
            [15, -24, 9, 6, '#d8ae7e'], [24, -36, 3, 36, theme.bark]
        ];
        for (const [dx, dy, width, height, color] of sprite) pixelRect(ctx, x + dx, y + dy, width, height, color);
        return;
    }
    ctx.save();
    ctx.translate(x, y);
    if (settings.style === 'minimal') {
        ellipse(ctx, 0, -48, 10, 10, theme.accent);
        polygon(ctx, [[-9, -34], [9, -34], [15, -10], [-15, -10]], theme.tree);
        rect(ctx, -10, -10, 7, 10, theme.tree);
        rect(ctx, 3, -10, 7, 10, theme.tree);
    } else if (settings.style === 'cartoon') {
        ellipse(ctx, 0, -1, 26, 4, '#172d322b');
        roundedPolygon(ctx, [[-23, -35], [-10, -37], [-8, -12], [-23, -12]], theme.bark, theme.ink, 5);
        line(ctx, [[-7, -14], [-10, -3], [-16, -3]], theme.ink, 8);
        line(ctx, [[7, -14], [12, -3], [19, -3]], theme.ink, 8);
        roundedPolygon(ctx, [[-11, -36], [11, -36], [18, -12], [-15, -12]], theme.shade, theme.ink, 5);
        ellipse(ctx, 2, -48, 14, 15, '#e9c492');
        ellipse(ctx, 9, -48, 2, 3, theme.ink);
        ellipse(ctx, 16, -43, 4, 3, '#e9c492');
        roundedPolygon(ctx, [[-14, -56], [-9, -69], [8, -68], [15, -55]], theme.ink, null, 5);
        line(ctx, [[-17, -55], [20, -55]], theme.ink, 5);
        line(ctx, [[-9, -35], [12, -35], [25, -30]], theme.accent, 7);
        line(ctx, [[12, -28], [22, -19], [28, -23]], theme.shade, 7);
        line(ctx, [[28, -39], [26, 0]], theme.bark, 3);
    } else {
        const ink = theme.ink;
        ellipse(ctx, 0, -49, 11, 13, ink);
        polygon(ctx, [[-15, -56], [-8, -70], [9, -66], [12, -56], [22, -54], [-19, -53]], ink);
        polygon(ctx, [[-10, -37], [9, -36], [18, -12], [-16, -12]], ink);
        ellipse(ctx, -15, -25, 9, 14, ink);
        polygon(ctx, [[3, -37], [29, -43], [21, -35], [8, -32]], ink);
        line(ctx, [[-6, -14], [-10, -2]], ink, 7);
        line(ctx, [[7, -14], [12, -2]], ink, 7);
        line(ctx, [[11, -29], [22, -21], [28, -25]], ink, 5);
        line(ctx, [[28, -40], [27, 0]], ink, 3);
    }
    ctx.restore();
}

function drawAtmosphere(ctx, settings) {
    if (settings.lighting === 'night') rect(ctx, 0, 0, WIDTH, HEIGHT, '#14254b33');
    if (settings.lighting === 'sunset') rect(ctx, 0, 0, WIDTH, HEIGHT, '#ed96600c');
    if (!settings.fog) return;
    for (const [y, opacity] of [[312, .22], [367, .18]]) {
        if (settings.style === 'minimal') {
            rect(ctx, 0, y, WIDTH, 15, '#e6eeeb33');
            continue;
        }
        const fog = ctx.createLinearGradient(0, y - 24, 0, y + 36);
        fog.addColorStop(0, '#e6eeeb00');
        fog.addColorStop(.5, 'rgba(230,238,235,' + opacity + ')');
        fog.addColorStop(1, '#e6eeeb00');
        rect(ctx, 0, y - 24, WIDTH, 60, fog);
    }
}
