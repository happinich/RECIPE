(function () {
    const savedTheme = localStorage.getItem('recipe-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    window.addEventListener('DOMContentLoaded', () => {
        const themeTriggers = document.querySelectorAll('.theme-btn');

        // Mark active theme
        themeTriggers.forEach(btn => {
            if (btn.dataset.theme === savedTheme) {
                btn.classList.add('active');
            }

            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                document.documentElement.setAttribute('data-theme', theme);
                localStorage.setItem('recipe-theme', theme);

                // Update active state
                themeTriggers.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    });
})();
