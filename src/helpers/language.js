const translations = {
  en: {
    welcome: 'Welcome',
    login: 'Login',
  },
  es: {
    welcome: 'Bienvenido',
    login: 'Iniciar sesión',
  },
};

let currentLanguage = 'en';

export const setLanguage = (lang) => {
  currentLanguage = lang;
};

export const translate = (key) => {
  return translations[currentLanguage][key] || key;
};
