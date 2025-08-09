// Responsive utility for media queries
export const breakpoints = {
  mobile: '(max-width: 768px)',
  tablet: '(max-width: 1024px)',
  desktop: '(min-width: 1025px)'
};

export const useMediaQuery = (query) => {
  const [matches, setMatches] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addListener(listener);
    return () => media.removeListener(listener);
  }, [matches, query]);

  return matches;
};

// Responsive style helper
export const responsive = {
  mobile: (styles) => ({
    '@media (max-width: 768px)': styles
  }),
  tablet: (styles) => ({
    '@media (max-width: 1024px)': styles
  }),
  desktop: (styles) => ({
    '@media (min-width: 1025px)': styles
  })
};
