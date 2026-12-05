import { mix, ellipse, line, pixelRect, drawShape } from './scene-drawing.js';

export function drawDesert(ctx, settings, theme) {
    const silhouette = settings.style === 'silhouette';
    // Песок и скалы получают оттенки выбранной палитры, не переключают её.
    const sand = mix(theme.accent, theme.light, .25);
    const rock = silhouette ? theme.hill : mix(theme.middle, theme.accent, .45);
    drawMesa(ctx, settings, theme, 40, 337, 145, 145, rock);
    drawMesa(ctx, settings, theme, 260, 325, 125, 192, rock);
    drawMesa(ctx, settings, theme, 766, 340, 168, 157, rock);
    drawDunes(ctx, settings, theme, sand);
    drawSand(ctx, settings, theme, sand);
    for (const [x, size] of [[68, 1.1], [207, .65], [705, .75], [882, 1.3]]) {
        drawCactus(ctx, settings, theme, x, 400, size);
    }
    for (const [x, size] of [[298, 1], [603, .65], [790, .8]]) {
        const points = [[x - 20 * size, 400], [x - 12 * size, 383], [x + 8 * size, 380], [x + 23 * size, 400]];
        drawShape(ctx, settings.style, points, silhouette ? theme.ink : rock, theme.dark, 6);
        if (settings.style === 'pixel') pixelRect(ctx, x - 6, 386, 12 * size, 3, sand);
        else if (settings.style === 'cartoon') line(ctx, [[x - 7, 387], [x + 6, 385]], sand, 3);
    }
}

function drawMesa(ctx, settings, theme, x, base, width, height, color) {
    const top = base - height;
    const points = [[x, base], [x + width * .16, top + height * .5], [x + width * .23, top + 13],
        [x + width * .36, top + 13], [x + width * .38, top], [x + width * .76, top],
        [x + width * .8, top + height * .56], [x + width, base]];
    drawShape(ctx, settings.style, points, color, mix(color, theme.dark, .35), 13);
    if (settings.style === 'minimal' || settings.style === 'silhouette') return;
    ctx.save();
    ctx.clip();
    // Вертикальная грань и слои выветривания.
    drawShape(ctx, settings.style, [[x + width * .62, top], [x + width, top], [x + width, base], [x + width * .7, base]], mix(color, theme.shade, .45));
    for (let i = 1; i < 6; i++) {
        const y = top + i * height / 6;
        if (settings.style === 'pixel') pixelRect(ctx, x, y, width, i % 2 ? 3 : 6, mix(color, theme.accent, .4));
        else line(ctx, [[x, y], [x + width * .45, y + 4], [x + width, y - 3]], mix(color, theme.accent, .35), 3);
    }
    ctx.restore();
}

function drawDunes(ctx, settings, theme, sand) {
    const silhouette = settings.style === 'silhouette';
    const ridges = [
        [[0, 328], [175, 253], [326, 320], [515, 273], [720, 327], [960, 257]],
        [[0, 345], [220, 365], [415, 302], [610, 362], [790, 310], [960, 354]]
    ];
    ridges.forEach((ridge, index) => {
        const color = silhouette ? (index ? theme.forest : theme.hill) : mix(sand, theme.shade, index ? .3 : .12);
        drawShape(ctx, settings.style, [...ridge, [960, 440], [0, 440]], color, null, 120);
        if (settings.style === 'minimal' || silhouette) return;
        const [x, y] = ridge[2];
        drawShape(ctx, settings.style, [[x, y], [x + 175, y + 55], [x + 84, y + 32], [x - 80, y + 28]], mix(color, sand, .45), null, 40);
    });
}

function drawSand(ctx, settings, theme, sand) {
    const silhouette = settings.style === 'silhouette';
    const ground = [[0, 400], [180, 400], [300, 406], [410, 400], [574, 400], [720, 405], [960, 400], [960, 540], [0, 540]];
    drawShape(ctx, settings.style, ground, silhouette ? theme.ink : sand, null, 20);
    if (settings.style === 'minimal' || silhouette) return;
    ctx.save();
    ctx.clip();
    for (let row = 0; row < 6; row++) {
        const y = 416 + row * 22;
        const ripple = mix(sand, theme.shade, .14 + row % 2 * .08);
        for (let column = 0; column < 7; column++) {
            const x = column * 155 - (row % 2) * 63;
            if (settings.style === 'pixel') {
                pixelRect(ctx, x, y, 45, 3, ripple);
                pixelRect(ctx, x + 45, y + 3, 30, 3, ripple);
            } else {
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.quadraticCurveTo(x + 38, y - 9, x + 80, y);
                ctx.strokeStyle = ripple;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        }
    }
    for (let i = 0; i < 65; i++) {
        const x = (i * 71 + 12) % 954;
        const y = 414 + (i * 37 % 120);
        if (settings.style === 'pixel') pixelRect(ctx, x, y, 3, 3, mix(sand, theme.shade, .25));
        else ellipse(ctx, x, y, 1.4, 1, mix(sand, theme.shade, .3));
    }
    ctx.restore();
    for (const x of [135, 352, 647, 825]) {
        const plant = [[x - 15, 400], [x - 11, 386], [x, 397], [x + 4, 379], [x + 9, 396], [x + 19, 389], [x + 14, 400]];
        drawShape(ctx, settings.style, plant, mix(theme.dark, theme.accent, .35), null, 3);
    }
}

function drawCactus(ctx, settings, theme, x, y, size) {
    const points = [[-10, 0], [-10, -48], [-34, -48], [-43, -58], [-43, -97], [-29, -97],
        [-29, -66], [-10, -66], [-10, -139], [0, -147], [11, -139], [11, -87],
        [29, -87], [29, -115], [43, -115], [43, -77], [34, -69], [11, -69], [11, 0]];
    const world = points.map(([dx, dy]) => [x + dx * size, y + dy * size]);
    const color = settings.style === 'silhouette' ? theme.ink : theme.dark;
    drawShape(ctx, settings.style, world, color, theme.ink, 9 * size);
    if (settings.style === 'minimal' || settings.style === 'silhouette') return;
    if (settings.style === 'pixel') {
        pixelRect(ctx, x - 6 * size, y - 133 * size, 3, 129 * size, theme.middle);
        pixelRect(ctx, x - 38 * size, y - 91 * size, 3, 30 * size, theme.shade);
        pixelRect(ctx, x + 33 * size, y - 109 * size, 3, 30 * size, theme.shade);
        for (let i = 0; i < 6; i++) pixelRect(ctx, x + 5 * size, y - (16 + i * 18) * size, 3, 3, theme.light);
    } else {
        line(ctx, [[x - 4 * size, y - 8], [x - 4 * size, y - 132 * size]], theme.shade, 4 * size);
        line(ctx, [[x + 4 * size, y - 8], [x + 4 * size, y - 132 * size]], theme.middle, 2 * size);
        for (let i = 0; i < 5; i++) {
            const top = y - (22 + i * 22) * size;
            line(ctx, [[x - 10 * size, top], [x - 15 * size, top - 4]], theme.middle, 2);
            line(ctx, [[x + 11 * size, top - 3], [x + 16 * size, top - 7]], theme.middle, 2);
        }
    }
}
