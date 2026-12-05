// src/utils/themeHelper.js
export const getThemeColors = (isDark) => {
  return {
    bg: isDark ? 'bg-darkBg' : 'bg-lightBg',
    card: isDark ? 'bg-darkCard' : 'bg-white',
    text: isDark ? 'text-white' : 'text-gray-900',
    subText: isDark ? 'text-gray-400' : 'text-gray-600',
    border: isDark ? 'border-gray-800' : 'border-gray-200',
    input: isDark ? 'bg-darkCard text-white' : 'bg-white text-black',
  };
};