(() => {
    const button = document.getElementById('back-to-top');
    if (!button) return;

    const scrollThreshold = 320;

    function updateVisibility() {
        const isVisible = window.scrollY > scrollThreshold;
        button.classList.toggle('is-visible', isVisible);
        button.setAttribute('aria-hidden', String(!isVisible));
        button.tabIndex = isVisible ? 0 : -1;
    }

    function scrollToTop() {
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        window.scrollTo({ top: 0, behavior });
    }

    window.addEventListener('scroll', updateVisibility, { passive: true });
    button.addEventListener('click', scrollToTop);
    updateVisibility();
})();
