import { normalize, palettes } from './data.js';

const WIDTH = 960;
const HEIGHT = 540;

// Опорные точки общие для всех стилей: меняется рисунок, а не композиция.
const mountainRidge = [[0, 218], [96, 138], [182, 232], [312, 78], [455, 244], [568, 153], [663, 238], [811, 140], [960, 248]];
const hillRidge = [[0, 275], [85, 250], [195, 310], [295, 262], [410, 321], [515, 234], [620, 310], [736, 265], [840, 315], [960, 258]];
const trees = [[55, 408, 1.2], [130, 408, .8], [228, 398, .63], [697, 416, .76], [830, 398, 1.1], [931, 398, 1.45]];
const platforms = [[0, 408, 180], [180, 398, 115], [295, 421, 115], [410, 400, 164], [574, 416, 146], [720, 398, 240]];
const groundOutline = [[0, 408], [180, 408], [180, 398], [295, 398], [295, 421], [410, 421], [410, 400], [574, 400], [574, 416], [720, 416], [720, 398], [960, 398], [960, 540], [0, 540]];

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
    drawMountains(ctx, settings, theme);
    drawDistantForest(ctx, settings, theme);
    drawTrees(ctx, settings, theme);
    drawGround(ctx, settings, theme);
    if (settings.hero) drawHero(ctx, settings, theme);
    drawAtmosphere(ctx, settings);

    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const output = canvas.getContext('2d');
    output.imageSmoothingEnabled = settings.style !== 'pixel';
    output.drawImage(layer, 0, 0, WIDTH, HEIGHT);
}

// Производные оттенки сохраняют связь с выбранной палитрой.
function mix(color, other, amount) {
    return '#' + [1, 3, 5].map(offset => {
        const a = parseInt(color.slice(offset, offset + 2), 16);
        const b = parseInt(other.slice(offset, offset + 2), 16);
        return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0');
    }).join('');
}

function createTheme(settings) {
    const [light, middle, shade, dark, accent] = palettes[settings.palette].colors;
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

function polygon(ctx, points, color, stroke) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.5;
        ctx.stroke();
    }
}

function ellipse(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
}

function line(ctx, points, color, width = 2) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
}

function rect(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function pixelRect(ctx, x, y, width, height, color) {
    rect(ctx, Math.round(x / 3) * 3, Math.round(y / 3) * 3,
        Math.max(3, Math.round(width / 3) * 3), Math.max(3, Math.round(height / 3) * 3), color);
}

// Ступеньки и привязка к сетке исключают сглаженные диагонали в Pixel Art.
function stepped(points) {
    const result = [];
    for (let i = 0; i < points.length; i++) {
        const [x, y] = points[i];
        const [nextX, nextY] = points[(i + 1) % points.length];
        const steps = Math.max(1, Math.ceil(Math.abs(nextX - x) / 9));
        for (let j = 0; j < steps; j++) {
            const px = Math.round((x + (nextX - x) * j / steps) / 3) * 3;
            const py = Math.round((y + (nextY - y) * j / steps) / 3) * 3;
            const nx = Math.round((x + (nextX - x) * (j + 1) / steps) / 3) * 3;
            result.push([px, py], [nx, py]);
        }
    }
    return result;
}

function pixelDisc(ctx, x, y, radius, color) {
    for (let dy = -radius; dy < radius; dy += 3) {
        const half = Math.sqrt(Math.max(0, radius * radius - dy * dy));
        pixelRect(ctx, x - half, y + dy, half * 2, 3, color);
    }
}

// Скругление углов для мультяшных гор, уступов и небольших объектов.
function roundedPolygon(ctx, points, color, stroke, radius = 9) {
    ctx.beginPath();
    points.forEach(([x, y], i) => {
        const previous = points[(i + points.length - 1) % points.length];
        const next = points[(i + 1) % points.length];
        const before = Math.min(.4, radius / Math.hypot(previous[0] - x, previous[1] - y));
        const after = Math.min(.4, radius / Math.hypot(next[0] - x, next[1] - y));
        const entry = [x + (previous[0] - x) * before, y + (previous[1] - y) * before];
        if (i === 0) ctx.moveTo(...entry);
        else ctx.lineTo(...entry);
        ctx.quadraticCurveTo(x, y, x + (next[0] - x) * after, y + (next[1] - y) * after);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 3;
        ctx.stroke();
    }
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

function drawMountains(ctx, settings, theme) {
    const pixel = settings.style === 'pixel';
    const cartoon = settings.style === 'cartoon';
    const minimal = settings.style === 'minimal';
    const ridge = minimal ? [[0, 248], [96, 138], [182, 232], [312, 78], [520, 300], [811, 140], [960, 248]] : mountainRidge;
    const shape = [...ridge, [WIDTH, 430], [0, 430]];
    if (cartoon) roundedPolygon(ctx, shape, theme.far, mix(theme.middle, theme.dark, .2), 35);
    else polygon(ctx, pixel ? stepped(shape) : shape, theme.far);
    for (const [x, y, size] of [[96, 138, 80], [312, 78, 150], [811, 140, 125]]) {
        const face = [[x, y + (cartoon ? 8 : 0)], [x + size, y + size * 1.08], [x + size * .22, y + size * .95]];
        const shadow = mix(theme.far, theme.hill, .48);
        if (cartoon) roundedPolygon(ctx, face, shadow, null, 10);
        else polygon(ctx, pixel ? stepped(face) : face, shadow);
        if (minimal || settings.style === 'silhouette') continue;
        const snow = [[x, y + (cartoon ? 8 : 0)], [x + size * .34, y + size * .38], [x + size * .12, y + size * .28], [x - size * .05, y + size * .4], [x - size * .25, y + size * .32]];
        if (cartoon) roundedPolygon(ctx, snow, '#f5efcf', null, 8);
        else polygon(ctx, stepped(snow), '#e2e3bf');
    }
    const hills = [...(minimal ? [[0, 300], [190, 290], [515, 234], [735, 300], [960, 258]] : hillRidge), [WIDTH, 440], [0, 440]];
    if (cartoon) roundedPolygon(ctx, hills, theme.hill, null, 75);
    else polygon(ctx, pixel ? stepped(hills) : hills, theme.hill);
}

function drawDistantForest(ctx, settings, theme) {
    if (settings.style === 'minimal') return;
    const pixel = settings.style === 'pixel';
    // Два лесных плана оставляют просвет вокруг персонажа.
    for (const [count, base, color, height] of [[30, 354, mix(theme.hill, theme.forest, .5), 58], [24, 389, theme.forest, 74]]) {
        for (let i = 0; i < count; i++) {
            const x = i * WIDTH / (count - 1);
            const valley = Math.max(0, 1 - Math.abs(x - 485) / 260);
            const y = base + valley * 25;
            const h = height + (i * 19 % 35) - valley * 32;
            if (settings.style === 'cartoon') {
                rect(ctx, x - 2, y - h * .3, 4, h * .3, color);
                ellipse(ctx, x, y - h * .5, 19 + i % 3 * 3, h * .5, color);
            } else {
                const points = [[x - 21, y], [x - 13, y - h * .43], [x - 17, y - h * .43], [x - 7, y - h * .72], [x - 11, y - h * .72], [x, y - h], [x + 11, y - h * .72], [x + 7, y - h * .72], [x + 17, y - h * .43], [x + 13, y - h * .43], [x + 21, y]];
                polygon(ctx, pixel ? stepped(points) : points, color);
            }
        }
    }
}

function drawTrees(ctx, settings, theme) {
    for (const [x, y, size] of trees) {
        if (settings.style === 'pixel') {
            drawPixelTree(ctx, x, y, size, theme);
            continue;
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size, size);
        if (settings.style === 'cartoon') drawCartoonTree(ctx, theme);
        else if (settings.style === 'minimal') {
            rect(ctx, -4, -85, 8, 85, theme.tree);
            polygon(ctx, [[0, -153], [-37, -54], [37, -54]], theme.tree);
            polygon(ctx, [[0, -153], [0, -54], [37, -54]], theme.shade);
        } else drawSilhouetteTree(ctx, theme);
        ctx.restore();
    }
}

function drawPixelTree(ctx, x, y, size, theme) {
    pixelRect(ctx, x - 7 * size, y - 118 * size, 15 * size, 118 * size, theme.bark);
    pixelRect(ctx, x + 2 * size, y - 68 * size, 3, 62 * size, theme.soilLight);
    for (let tier = 0; tier < 4; tier++) {
        const top = y + (-157 + tier * 28) * size;
        const half = (23 + tier * 9) * size;
        const crown = [[x, top], [x + half, top + 55 * size], [x + half * .5, top + 51 * size], [x + half * .7, top + 63 * size], [x - half, top + 63 * size]];
        polygon(ctx, stepped(crown), theme.tree);
        polygon(ctx, stepped([[x, top + 6 * size], [x, top + 46 * size], [x - half * .8, top + 54 * size]]), theme.shade);
        pixelRect(ctx, x - half * .5, top + 40 * size, half * .6, 3, theme.middle);
        for (let j = 0; j < 3; j++) {
            pixelRect(ctx, x + (j - 1) * half * .45, top + (48 + j % 2 * 6) * size, 6 * size, 3, theme.shade);
        }
    }
    pixelRect(ctx, x - 13 * size, y - 3, 30 * size, 6, theme.bark);
}

function drawCartoonTree(ctx, theme) {
    const outline = mix(theme.dark, '#152d30', .35);
    roundedPolygon(ctx, [[-12, 0], [-7, -115], [8, -115], [11, -10], [22, 0]], theme.bark, outline, 6);
    line(ctx, [[0, -44], [-26, -85]], theme.bark, 13);
    line(ctx, [[2, -62], [26, -99]], theme.bark, 12);
    ctx.beginPath();
    ctx.moveTo(-41, -66);
    ctx.bezierCurveTo(-75, -69, -71, -111, -48, -119);
    ctx.bezierCurveTo(-64, -154, -23, -175, -2, -157);
    ctx.bezierCurveTo(24, -186, 62, -157, 48, -132);
    ctx.bezierCurveTo(82, -116, 65, -77, 43, -79);
    ctx.bezierCurveTo(35, -53, 5, -58, 0, -73);
    ctx.bezierCurveTo(-10, -56, -33, -52, -41, -66);
    ctx.fillStyle = theme.tree;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.stroke();
    ellipse(ctx, -21, -128, 29, 27, theme.shade);
    ellipse(ctx, 13, -137, 27, 25, theme.middle);
    ellipse(ctx, 35, -106, 18, 17, theme.shade);
    line(ctx, [[-2, -10], [-2, -43], [6, -55]], theme.soilLight, 3);
    for (const [x, y] of [[-25, -138], [10, -148], [28, -115], [-39, -103]]) {
        ellipse(ctx, x, y, 7, 3, mix(theme.middle, theme.light, .6));
    }
}

function drawSilhouetteTree(ctx, theme) {
    polygon(ctx, [[-13, 2], [-6, -71], [-12, -104], [-3, -167], [5, -117], [3, -76], [10, -4], [23, 3]], theme.tree);
    for (let tier = 0; tier < 5; tier++) {
        const y = -153 + tier * 23;
        const spread = 16 + tier * 8;
        polygon(ctx, [[0, y - 17], [-spread * .5, y + 5], [-spread, y + 16], [-spread * .55, y + 13], [-spread - 7, y + 25], [-6, y + 14], [0, y + 23], [spread + 4, y + 22], [spread * .6, y + 11], [spread, y + 13]], theme.tree);
        line(ctx, [[-3, y + 18], [-spread, y + 24], [-spread - 8, y + 19]], theme.tree, 3);
    }
    line(ctx, [[2, -61], [31, -76], [44, -93]], theme.tree, 5);
    line(ctx, [[31, -76], [46, -73]], theme.tree, 3);
    polygon(ctx, [[-2, -8], [-28, 4], [-8, 1], [5, -4], [32, 5], [14, -5]], theme.tree);
}

function groundHeight(x) {
    return platforms.find(([start, , width]) => x >= start && x < start + width)?.[1] ?? 398;
}

function drawGround(ctx, settings, theme) {
    const pixel = settings.style === 'pixel';
    const cartoon = settings.style === 'cartoon';
    if (cartoon) roundedPolygon(ctx, groundOutline, theme.soil, theme.tree, 8);
    else polygon(ctx, pixel ? stepped(groundOutline) : groundOutline, theme.soil);
    if (settings.style === 'minimal') {
        for (const [x, y, width] of platforms) rect(ctx, x, y, width, 9, theme.tree);
        return;
    }
    ctx.save();
    ctx.clip();
    if (pixel || cartoon) {
        for (let layer = 0; layer < 3; layer++) {
            const y = 449 + layer * 36;
            const band = [[0, y], [140, y - 8], [320, y + 9], [520, y - 5], [750, y + 7], [960, y - 7], [960, y + 20], [0, y + 20]];
            if (pixel) polygon(ctx, stepped(band), layer % 2 ? theme.soilLight : mix(theme.soil, theme.ink, .25));
            else roundedPolygon(ctx, band, mix(theme.soil, theme.soilLight, layer % 2 ? .4 : .2), null, 35);
        }
        for (let i = 0; i < 72; i++) {
            const x = (i * 73 + 17) % 956;
            const y = 435 + (i * 37 % 103);
            const color = i % 3 ? mix(theme.soil, theme.soilLight, .5) : mix(theme.soil, theme.ink, .35);
            if (pixel) pixelRect(ctx, x, y, 3 + i % 3 * 3, 3, color);
            else ellipse(ctx, x, y, 2 + i % 4, 1.5, color);
        }
    }
    ctx.restore();
    for (const [x, y, width] of platforms) {
        if (pixel) {
            pixelRect(ctx, x, y, width, 9, theme.tree);
            pixelRect(ctx, x, y + 9, width, 6, theme.shade);
            for (let dx = 3; dx < width - 3; dx += 12) {
                pixelRect(ctx, x + dx, y - (dx % 4 + 1) * 3, 3, 9, theme.tree);
                pixelRect(ctx, x + dx + 3, y + 12, 6, dx % 3 * 3 + 3, theme.shade);
                pixelRect(ctx, x + dx, y + 3, 3, 3, theme.middle);
            }
        } else if (cartoon) {
            line(ctx, [[x + 5, y + 3], [x + width - 5, y + 3]], theme.tree, 12);
            line(ctx, [[x + 8, y], [x + width - 8, y]], theme.middle, 4);
        }
    }
    drawGroundPlants(ctx, settings, theme);
}

function drawGroundPlants(ctx, settings, theme) {
    for (const x of [25, 157, 267, 365, 628, 754, 882]) {
        const y = groundHeight(x);
        if (settings.style === 'pixel') {
            polygon(ctx, stepped([[x - 15, y], [x - 18, y - 9], [x - 3, y - 6], [x, y - 21], [x + 6, y - 6], [x + 18, y - 12], [x + 12, y]]), theme.tree);
            pixelRect(ctx, x - 9, y - 6, 6, 3, theme.middle);
            if (x % 2) pixelRect(ctx, x + 18, y - 6, 6, 6, theme.accent);
        } else if (settings.style === 'cartoon') {
            for (const [dx, dy, tilt] of [[-12, -8, -.5], [0, -12, .2], [12, -7, .7]]) {
                ctx.save();
                ctx.translate(x + dx, y + dy);
                ctx.rotate(tilt);
                ellipse(ctx, 0, 0, 7, 13, theme.shade);
                ctx.restore();
            }
            if (x % 2) {
                rect(ctx, x + 20, y - 14, 4, 14, '#e9d7af');
                ellipse(ctx, x + 22, y - 15, 10, 6, theme.accent);
                ellipse(ctx, x + 25, y - 17, 2, 1.5, '#fff2d4');
            }
        } else {
            for (let j = -2; j <= 2; j++) {
                line(ctx, [[x, y + 2], [x + j * 7, y - 15 - (2 - Math.abs(j)) * 6]], theme.tree, 2);
            }
        }
    }
    if (settings.style === 'silhouette') return;
    for (const [x, size] of [[325, 1], [594, .65], [787, .8]]) {
        const y = groundHeight(x);
        const rock = [[x - 18 * size, y], [x - 13 * size, y - 12 * size], [x + 5 * size, y - 18 * size], [x + 21 * size, y - 8 * size], [x + 22 * size, y]];
        if (settings.style === 'pixel') {
            polygon(ctx, stepped(rock), theme.shade);
            pixelRect(ctx, x - 6 * size, y - 12 * size, 9 * size, 3, theme.light);
        } else {
            roundedPolygon(ctx, rock, theme.shade, theme.tree, 6);
            line(ctx, [[x - 7 * size, y - 11 * size], [x + 3 * size, y - 14 * size]], theme.light, 2);
        }
    }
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
