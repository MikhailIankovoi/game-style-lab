import { mix, polygon, ellipse, line, rect, pixelRect, pixelDisc, drawShape } from './scene-drawing.js';

export function drawCity(ctx, settings, theme) {
    drawSkyline(ctx, settings, theme);
    // Центр улицы остаётся открытым, чтобы персонаж читался во всех стилях.
    for (const [x, width, height] of [[18, 135, 210], [160, 100, 154], [696, 105, 163], [812, 148, 234]]) {
        drawBuilding(ctx, settings, theme, x, 400, width, height);
    }
    drawStreet(ctx, settings, theme);
    for (const x of [277, 670, 925]) drawLamp(ctx, settings, theme, x, 400);
}

function drawSkyline(ctx, settings, theme) {
    for (const [count, base, color] of [[16, 348, mix(theme.far, theme.sky[1], .2)], [12, 400, theme.hill]]) {
        for (let i = 0; i < count; i++) {
            const x = i * 960 / count;
            const width = 960 / count - 6;
            const height = 60 + (i * 43 % 100);
            if (settings.style === 'silhouette') {
                drawSilhouetteBuilding(ctx, settings, theme, x, base, width, height, color, i, true);
                continue;
            }
            const points = [[x, base], [x, base - height], [x + width * .22, base - height],
                [x + width * .22, base - height - 18], [x + width * .7, base - height - 18],
                [x + width * .7, base - height], [x + width, base - height], [x + width, base]];
            drawShape(ctx, settings.style, points, color, null, 6);
            if (settings.style === 'minimal' || settings.style === 'silhouette') continue;
            const lit = settings.lighting === 'day' ? mix(color, theme.shade, .3) : mix(theme.accent, '#fff1bb', .4);
            for (let row = 0; row < 3; row++) {
                for (let column = 0; column < 2; column++) {
                    if ((i + row + column) % 3 === 0) continue;
                    const wx = x + 12 + column * 19;
                    const wy = base - height + 17 + row * 24;
                    if (settings.style === 'pixel') pixelRect(ctx, wx, wy, 6, 9, lit);
                    else rect(ctx, wx, wy, 6, 9, lit);
                }
            }
        }
    }
}

function drawBuilding(ctx, settings, theme, x, base, width, height) {
    if (settings.style === 'silhouette') {
        drawSilhouetteBuilding(ctx, settings, theme, x, base, width, height, theme.ink,
            [18, 160, 696, 812].indexOf(x), false);
        return;
    }
    const top = base - height;
    const silhouette = settings.style === 'silhouette';
    const minimal = settings.style === 'minimal';
    const body = silhouette ? theme.ink : theme.shade;
    const face = [[x, base], [x, top], [x + width, top], [x + width, base]];
    drawShape(ctx, settings.style, face, body, theme.dark, 9);
    if (!silhouette) {
        drawShape(ctx, settings.style, [[x + width * .78, top], [x + width, top], [x + width, base], [x + width * .78, base]], theme.dark, null, 3);
    }
    const roof = [[x - 6, top + 9], [x - 6, top - 4], [x + width + 6, top - 4], [x + width + 6, top + 9]];
    drawShape(ctx, settings.style, roof, silhouette ? theme.ink : theme.dark, null, 5);
    if (!minimal) {
        drawShape(ctx, settings.style, [[x + 15, top], [x + 15, top - 21], [x + 34, top - 21], [x + 34, top]], silhouette ? theme.ink : theme.dark, null, 4);
        if (x > 800) {
            drawShape(ctx, settings.style, [[x + 60, top - 5], [x + 63, top - 38], [x + 101, top - 38], [x + 105, top - 5]], body, theme.dark, 5);
            line(ctx, [[x + 82, top - 40], [x + 82, top - 58]], body, 3);
        }
    }
    // В силуэтном стиле днём фасад сплошной; ночью видны редкие огни.
    if (silhouette && settings.lighting === 'day') return;
    const columns = minimal ? 2 : Math.floor((width - 24) / 25);
    const rows = minimal ? 2 : Math.floor((height - 48) / 33);
    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
            const isLit = settings.lighting !== 'day' && (row + column) % 3 !== 0;
            if (silhouette && !isLit) continue;
            const wx = x + 15 + column * (width - 30) / columns;
            const wy = top + 23 + row * 33;
            const color = isLit ? mix(theme.accent, '#fff1bb', .45) : mix(theme.light, theme.sky[0], .25);
            drawShape(ctx, settings.style, [[wx, wy], [wx + 13, wy], [wx + 13, wy + 20], [wx, wy + 20]], color, null, 5);
            if (minimal || silhouette) continue;
            if (settings.style === 'pixel') {
                pixelRect(ctx, wx - 3, wy + 20, 19, 3, theme.dark);
                pixelRect(ctx, wx + 6, wy, 3, 20, theme.shade);
            } else {
                line(ctx, [[wx - 2, wy + 22], [wx + 15, wy + 22]], theme.dark, 3);
                line(ctx, [[wx + 6, wy + 1], [wx + 6, wy + 18]], theme.shade, 2);
            }
        }
    }
    if (minimal || silhouette) return;
    const doorX = x + width * .45;
    drawShape(ctx, settings.style, [[doorX, base], [doorX, base - 35], [doorX + 22, base - 35], [doorX + 22, base]], theme.ink, null, 7);
    if (settings.style === 'pixel') {
        pixelRect(ctx, doorX + 16, base - 18, 3, 3, theme.accent);
        for (let row = 0; row < 5; row++) {
            pixelRect(ctx, x + 4 + row % 2 * 9, top + 38 + row * 30, 9, 3, theme.middle);
        }
    } else {
        ellipse(ctx, doorX + 17, base - 17, 1.5, 1.5, theme.accent);
        drawShape(ctx, settings.style, [[x + 8, base - 44], [x + width - 8, base - 44], [x + width - 1, base - 34], [x + 2, base - 34]], theme.middle, theme.dark, 5);
    }
}

function drawStreet(ctx, settings, theme) {
    const pixel = settings.style === 'pixel';
    const simple = settings.style === 'minimal' || settings.style === 'silhouette';
    const road = mix(theme.ink, theme.shade, .2);
    rect(ctx, 0, 400, 960, 24, theme.dark);
    rect(ctx, 0, 400, 960, 8, theme.middle);
    rect(ctx, 0, 424, 960, 116, road);
    if (!simple) {
        for (let x = 0; x < 960; x += 54) {
            if (pixel) pixelRect(ctx, x, 409, 48, 12, theme.shade);
            else rect(ctx, x, 410, 50, 11, theme.shade);
        }
        for (let i = 0; i < 60; i++) {
            const x = (i * 83 + 12) % 956;
            const y = 438 + (i * 37 % 98);
            if (pixel) pixelRect(ctx, x, y, 3 + i % 2 * 3, 3, mix(road, theme.light, .12));
            else ellipse(ctx, x, y, 1.5, .8, mix(road, theme.light, .12));
        }
    }
    const marking = mix(theme.accent, road, settings.style === 'silhouette' ? .65 : .1);
    for (let x = 22; x < 960; x += 150) {
        if (pixel) pixelRect(ctx, x, 478, 81, 6, marking);
        else rect(ctx, x, 478, 81, 6, marking);
    }
    if (settings.style === 'silhouette') {
        // Решётки, швы бордюра и неровный край ближнего тротуара дают масштаб улице.
        for (let x = 8; x < 960; x += 72) line(ctx, [[x, 409], [x + 4, 422]], theme.ink, 2);
        for (const x of [114, 755]) {
            polygon(ctx, [[x, 438], [x + 37, 438], [x + 44, 446], [x - 7, 446]], theme.ink);
            for (let i = 0; i < 5; i++) line(ctx, [[x + i * 7, 440], [x + i * 7 + 2, 444]], mix(road, theme.light, .18), 1.5);
        }
        polygon(ctx, [[0, 528], [85, 523], [160, 529], [238, 525], [316, 532], [420, 527],
            [566, 531], [689, 525], [815, 530], [917, 522], [960, 526], [960, 540], [0, 540]], theme.ink);
        return;
    }
    if (simple) return;
    const cover = [[744, 447], [756, 441], [786, 441], [801, 447], [789, 455], [756, 455]];
    drawShape(ctx, settings.style, cover, theme.dark, theme.ink, 8);
    for (let i = 0; i < 3; i++) {
        if (pixel) pixelRect(ctx, 759 + i * 9, 445, 3, 6, theme.shade);
        else line(ctx, [[758 + i * 10, 445], [760 + i * 10, 452]], theme.shade, 2);
    }
}

function drawLamp(ctx, settings, theme, x, base) {
    const pixel = settings.style === 'pixel';
    const top = base - 142;
    const color = theme.ink;
    if (settings.lighting !== 'day' && settings.style !== 'minimal') {
        if (pixel) {
            pixelDisc(ctx, x, top + 4, 45, '#ffe6a311');
            pixelDisc(ctx, x, top + 4, 24, '#ffe6a322');
        } else {
            const glow = ctx.createRadialGradient(x, top + 4, 3, x, top + 4, 65);
            glow.addColorStop(0, '#ffe6a366');
            glow.addColorStop(1, '#ffe6a300');
            rect(ctx, x - 65, top - 61, 130, 130, glow);
        }
    }
    if (settings.style === 'silhouette') {
        // Чугунная опора с изогнутыми распорками и отдельными стёклами фонаря.
        polygon(ctx, [[x - 11, base], [x - 8, base - 9], [x - 6, base - 12],
            [x - 4, top + 30], [x + 4, top + 30], [x + 6, base - 12], [x + 8, base - 9], [x + 11, base]], color);
        for (const direction of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(x, top + 56);
            ctx.bezierCurveTo(x + direction * 24, top + 49, x + direction * 24, top + 31, x + direction * 11, top + 28);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }
        polygon(ctx, [[x - 10, top + 28], [x - 16, top], [x + 16, top], [x + 10, top + 28]], color);
        const glass = settings.lighting === 'day' ? mix(theme.light, theme.sky[1], .5) : mix(theme.accent, '#fff1bb', .55);
        polygon(ctx, [[x - 11, top + 4], [x - 3, top + 4], [x - 3, top + 22], [x - 7, top + 22]], glass);
        polygon(ctx, [[x + 3, top + 4], [x + 11, top + 4], [x + 7, top + 22], [x + 3, top + 22]], glass);
        polygon(ctx, [[x - 20, top], [x - 10, top - 6], [x - 5, top - 15], [x + 5, top - 15], [x + 10, top - 6], [x + 20, top]], color);
        ellipse(ctx, x, top - 19, 3, 4, color);
        rect(ctx, x - 7, top + 31, 14, 4, color);
        return;
    }
    const pole = [[x - 4, base], [x - 3, top + 25], [x + 3, top + 25], [x + 4, base]];
    drawShape(ctx, settings.style, pole, color);
    drawShape(ctx, settings.style, [[x - 10, base], [x - 7, base - 10], [x + 7, base - 10], [x + 10, base]], color);
    drawShape(ctx, settings.style, [[x - 11, top + 25], [x - 15, top - 1], [x + 15, top - 1], [x + 11, top + 25]], color, null, 5);
    const glass = settings.lighting === 'day' ? theme.light : mix(theme.accent, '#fff1bb', .55);
    drawShape(ctx, settings.style, [[x - 7, top + 4], [x + 7, top + 4], [x + 5, top + 18], [x - 5, top + 18]], glass, null, 3);
    drawShape(ctx, settings.style, [[x - 19, top], [x, top - 15], [x + 19, top]], color, null, 6);
}

// У дальних домов читается только контур, у ближних — карнизы и редкие проёмы.
function drawSilhouetteBuilding(ctx, settings, theme, x, base, width, height, color, variant, distant) {
    const top = base - height;
    const roofHeight = distant ? 14 : 25;
    const roofTypes = [
        [[0, 0], [.12, 0], [.12, -.35], [.25, -.35], [.25, -.7], [.38, -.7], [.38, -1], [.65, -1], [.65, -.7], [.8, -.7], [.8, 0], [1, 0]],
        [[0, 0], [.48, -1], [.56, -1], [1, 0]],
        [[0, 0], [0, -.3], [.18, -.3], [.18, 0], [.36, 0], [.36, -.3], [.57, -.3], [.57, 0], [.78, 0], [.78, -.3], [1, -.3], [1, 0]],
        [[0, 0], [.12, 0], [.12, -.45], [.3, -.45], [.3, -1.2], [.7, -1.2], [.7, -.45], [.88, -.45], [.88, 0], [1, 0]]
    ];
    const roof = roofTypes[variant % roofTypes.length].map(([dx, dy]) => [x + dx * width, top + dy * roofHeight]);
    polygon(ctx, [[x, base], ...roof, [x + width, base]], color);
    const chimneyX = x + width * .77;
    rect(ctx, chimneyX, top - roofHeight - 5, distant ? 6 : 12, roofHeight + 8, color);
    rect(ctx, chimneyX - 2, top - roofHeight - 7, distant ? 10 : 16, 4, color);
    if (variant % 3 === 0) {
        const antennaX = x + width * .48;
        line(ctx, [[antennaX, top - roofHeight], [antennaX, top - roofHeight - 28]], color, distant ? 1.5 : 2);
        line(ctx, [[antennaX - 12, top - roofHeight - 20], [antennaX + 12, top - roofHeight - 20]], color, 1.5);
        line(ctx, [[antennaX - 7, top - roofHeight - 26], [antennaX + 7, top - roofHeight - 26]], color, 1.5);
    }
    if (distant) return;
    rect(ctx, x - 5, top + 4, width + 10, 5, color);
    rect(ctx, x - 3, top + 15, width + 6, 3, color);
    // Пожарная лестница выступает за край фасада, не закрывая центр сцены.
    const ladderX = x < 400 ? x + width + 2 : x - 10;
    line(ctx, [[ladderX, top + 35], [ladderX, base - 15]], color, 2);
    line(ctx, [[ladderX + 8, top + 35], [ladderX + 8, base - 15]], color, 2);
    for (let y = top + 42; y < base - 15; y += 13) line(ctx, [[ladderX, y], [ladderX + 8, y]], color, 1.5);
    const opening = mix(color, theme.hill, settings.lighting === 'day' ? .3 : .18);
    for (let row = 0; row < Math.floor((height - 48) / 38); row++) {
        for (let column = 0; column < 3; column++) {
            if ((row + column + variant) % 3 !== 1) continue;
            const wx = x + 17 + column * (width - 36) / 3;
            const wy = top + 33 + row * 38;
            const lit = settings.lighting !== 'day' && (row + variant) % 2 === 0;
            rect(ctx, wx, wy, 10, 17, lit ? mix(theme.accent, '#fff1bb', .45) : opening);
            line(ctx, [[wx + 5, wy], [wx + 5, wy + 17]], color, 2);
            line(ctx, [[wx, wy + 7], [wx + 10, wy + 7]], color, 2);
        }
    }
    polygon(ctx, [[x + 10, base - 33], [x + width - 10, base - 33], [x + width, base - 25], [x + 3, base - 25]], color);
}
