import { mix, ellipse, line, rect, pixelRect, pixelDisc, drawShape } from './scene-drawing.js';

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
    const pole = [[x - 4, base], [x - 3, top + 25], [x + 3, top + 25], [x + 4, base]];
    drawShape(ctx, settings.style, pole, color);
    drawShape(ctx, settings.style, [[x - 10, base], [x - 7, base - 10], [x + 7, base - 10], [x + 10, base]], color);
    drawShape(ctx, settings.style, [[x - 11, top + 25], [x - 15, top - 1], [x + 15, top - 1], [x + 11, top + 25]], color, null, 5);
    const glass = settings.lighting === 'day' ? theme.light : mix(theme.accent, '#fff1bb', .55);
    drawShape(ctx, settings.style, [[x - 7, top + 4], [x + 7, top + 4], [x + 5, top + 18], [x - 5, top + 18]], glass, null, 3);
    drawShape(ctx, settings.style, [[x - 19, top], [x, top - 15], [x + 19, top]], color, null, 6);
}
