export function useTabToSkipLinkAfterNavigation() {
  const location = useLocation();
  const previousKey = useRef(location.key);

  useEffect(() => {
    let stop = () => {};

    // Only after a navigation: not on first load, and not on StrictMode's second run.
    if (previousKey.current !== location.key) {
      previousKey.current = location.key;
      const focusedAfterNavigation = document.activeElement;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (
          event.key === 'Tab' &&
          !event.shiftKey &&
          document.activeElement === focusedAfterNavigation
        ) {
          event.preventDefault();
          scrollToSkipNavLink();
        }
        stop();
      };

      stop = () => {
        document.removeEventListener('keydown', handleKeyDown, true);
        document.removeEventListener('pointerdown', stop, true);
      };

      document.addEventListener('keydown', handleKeyDown, true);
      document.addEventListener('pointerdown', stop, true);
    }

    return stop;
  }, [location.key]);
}
