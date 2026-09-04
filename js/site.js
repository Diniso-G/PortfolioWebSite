var Module = {
    canvas: document.getElementById('canvas'), 
    print: function (text) {console.log(text); }, 
    printErr: function (text) { console.error(text); },
};

(function () {
    var hero = document.getElementById('hero');
    var canvas = document.getElementById('canvas');

    function resizeCanvasToViewport() {

        if (!canvas) return;

        var dpr = window.devicePixelRatio || 1;
        var cssWidth = window.innerWidth;
        var cssHeight = window.innerHeight;

        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);

        if (Module.ccall) {
            Module.ccall('app_resize', null, ['number', 'number'], [canvas.width, canvas.height]);
        }
    }

    window.addEventListener('resize', resizeCanvasToViewport);

    Module.onRuntimeInitialized = function () {
        resizeCanvasToViewport();

        Module.ccall('app_set_particle_count', null, ['number'], [200]);
        Module.ccall('app_set_speed', null, ['number'], [0.20]);

        var countEl = document.getElementById('hud-count');
        var turbulenceEl = document.getElementById('hud-turbulence');
        var speedEl = document.getElementById('hud-speed');
        var modeBtn = document.getElementById('hud-mode-btn');
        var umbrellaUp = true;

        if (countEl && turbulenceEl && speedEl && modeBtn) {
            countEl.addEventListener('input', function () {
                document.getElementById('hud-count-val').textContent = countEl.value;
                Module.ccall('app_set_particle_count', null, ['number'], [parseInt(countEl.value, 10)]);
            });

            turbulenceEl.addEventListener('input', function () {
                document.getElementById('hud-turbulence-val').textContent = parseFloat(turbulenceEl.value).toFixed(2);
                Module.ccall('app_set_turbulence', null, ['number'], [parseFloat(turbulenceEl.value)]);
            });

            speedEl.addEventListener('input', function () {
                document.getElementById('hud-speed-val').textContent = parseFloat(speedEl.value).toFixed(2);
                Module.ccall('app_set_speed', null, ['number'], [parseFloat(speedEl.value)]);
            });

            modeBtn.addEventListener('click', function () {
                umbrellaUp = !umbrellaUp;
                Module.ccall('app_set_mode', null, ['number'], [umbrellaUp ? 1 : 0]);
                modeBtn.textContent = umbrellaUp ? 'umbrella: tap to lower' : 'umbrella: tap to raise';
            });
        }
    };

    var hudToggle = document.getElementById('hud-toggle');
    var rainHud = document.getElementById('rain-hud');

    if (hudToggle && rainHud) {
        hudToggle.addEventListener('click', function () {
            if (rainHud.hidden) {
                rainHud.hidden = false;
                hudToggle.textContent = "X CLOSE SETTINGS";
            } else {
                rainHud.hidden = true;
                hudToggle.textContent = "O RAIN SETTINGS";
            }
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            var target = document.querySelector(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start'});
            }
        });
    });
})();
