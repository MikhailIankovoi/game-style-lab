import { mix, polygon, ellipse, line, pixelRect, drawShape } from './scene-drawing.js';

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
        if (silhouette) {
            polygon(ctx, [[x - 23 * size, 400], [x - 18 * size, 391], [x - 8 * size, 388],
                [x - 3 * size, 379], [x + 9 * size, 382], [x + 13 * size, 392], [x + 25 * size, 400]], theme.ink);
            continue;
        }
        const points = [[x - 20 * size, 400], [x - 12 * size, 383], [x + 8 * size, 380], [x + 23 * size, 400]];
        drawShape(ctx, settings.style, points, silhouette ? theme.ink : rock, theme.dark, 6);
        if (settings.style === 'pixel') pixelRect(ctx, x - 6, 386, 12 * size, 3, sand);
        else if (settings.style === 'cartoon') line(ctx, [[x - 7, 387], [x + 6, 385]], sand, 3);
    }
}

function drawMesa(ctx, settings, theme, x, base, width, height, color) {
    const top = base - height;
    if (settings.style === 'silhouette') {
        // Изломы уступов и осыпь меняют контур, сохраняя место и размер скалы.
        const points = [[0, 1], [.09, .88], [.13, .65], [.2, .61], [.18, .47], [.24, .38],
            [.25, .13], [.34, .13], [.37, .02], [.47, .04], [.51, 0], [.69, .02], [.72, .1],
            [.77, .1], [.78, .35], [.83, .43], [.8, .53], [.87, .61], [.9, .84], [1, 1]];
        polygon(ctx, points.map(([dx, dy]) => [x + dx * width, top + dy * height]), color);
        polygon(ctx, [[x + width * .57, top + 4], [x + width * .62, top + height * .33],
            [x + width * .57, top + height * .46], [x + width * .73, base], [x + width, base],
            [x + width * .78, top + height * .35], [x + width * .77, top + height * .1]], mix(color, theme.forest, .45));
        line(ctx, [[x + width * .32, top + height * .18], [x + width * .3, top + height * .4],
            [x + width * .35, top + height * .48]], mix(color, theme.forest, .6), 2);
        return;
    }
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
    if (silhouette) {
        // Плавный наветренный склон и крутой подветренный край каждого гребня.
        const layers = [
            [313, [[65, 286, 101, 264, 132, 267], [215, 278, 262, 316, 326, 306], [410, 283, 465, 253, 501, 260], [603, 277, 664, 316, 720, 309], [820, 283, 902, 247, 960, 244]], mix(theme.hill, theme.sky[1], .45)],
            [328, [[85, 302, 143, 258, 175, 253], [217, 267, 263, 323, 326, 320], [423, 307, 474, 273, 515, 273], [587, 291, 649, 334, 720, 327], [832, 302, 913, 264, 960, 257]], theme.hill],
            [345, [[93, 340, 163, 370, 220, 365], [306, 345, 369, 307, 415, 302], [475, 313, 553, 361, 610, 362], [693, 353, 746, 316, 790, 310], [850, 322, 911, 353, 960, 354]], theme.forest]
        ];
        for (const [start, curves, color] of layers) {
            ctx.beginPath();
            ctx.moveTo(0, start);
            for (const curve of curves) ctx.bezierCurveTo(...curve);
            ctx.lineTo(960, 440);
            ctx.lineTo(0, 440);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
        }
        // Узкие теневые склоны подчёркивают перекрытие дюн без текстуры песка.
        polygon(ctx, [[415, 302], [478, 327], [550, 354], [480, 340], [438, 320]], mix(theme.forest, theme.ink, .25));
        polygon(ctx, [[790, 310], [852, 333], [907, 352], [848, 343], [810, 328]], mix(theme.forest, theme.ink, .25));
        return;
    }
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
    if (silhouette) {
        // Ветки выступают над передним планом и остаются читаемыми в уменьшении.
        for (const [x, size] of [[135, 1], [352, .75], [647, .85], [825, 1.1]]) {
            const branches = [ [[0, 0], [-2, -17], [3, -33]], [[-2, -14], [-12, -21], [-16, -31]],
                [[-9, -19], [-19, -18]], [[0, -22], [12, -29], [16, -39]], [[10, -28], [20, -27]],
                [[-1, -9], [13, -15], [22, -14]] ];
            for (const branch of branches) line(ctx, branch.map(([dx, dy]) => [x + dx * size, 402 + dy * size]), theme.ink, 2.5 * size);
            polygon(ctx, [[x - 22, 403], [x - 15, 397], [x - 6, 399], [x + 2, 395], [x + 17, 403]], theme.ink);
        }
        return;
    }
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
    if (settings.style === 'silhouette') {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size, size);
        // Округлые живые стволы, несимметричные изгибы рук и колючки по краям.
        line(ctx, [[0, 1], [-1, -56], [1, -104], [0, -137]], theme.ink, 20);
        ctx.beginPath();
        ctx.moveTo(-4, -55);
        ctx.bezierCurveTo(-34, -51, -38, -60, -36, -90);
        ctx.moveTo(5, -77);
        ctx.bezierCurveTo(34, -73, 38, -86, 35, -108);
        ctx.strokeStyle = theme.ink;
        ctx.lineWidth = 14;
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
            const top = -19 - i * 20;
            line(ctx, [[-9, top], [-14, top - 5]], theme.ink, 1.5);
            line(ctx, [[9, top - 6], [14, top - 10]], theme.ink, 1.5);
        }
        for (const [cx, cy] of [[-36, -83], [-35, -68], [36, -97], [35, -84]]) {
            line(ctx, [[cx - 5, cy], [cx - 10, cy - 4]], theme.ink, 1.5);
            line(ctx, [[cx + 5, cy - 3], [cx + 10, cy - 7]], theme.ink, 1.5);
        }
        ctx.restore();
        return;
    }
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
