export default {
  config: {
    theme: {
      light: {
        colors: {
          primary100: '#FAF9F6',
          primary200: '#E8E5DC',
          primary500: '#C5A880',
          primary600: '#A38760',
          primary700: '#8A9A86',
          buttonPrimary500: '#C5A880',
          buttonPrimary600: '#A38760',
        }
      },
      dark: {
        colors: {
          primary100: '#2A2A2A',
          primary200: '#3A3A3A',
          primary500: '#C5A880',
          primary600: '#A38760',
          primary700: '#8A9A86',
          buttonPrimary500: '#C5A880',
          buttonPrimary600: '#A38760',
        }
      }
    },
    translations: {
      en: {
        "app.components.LeftMenu.navbrand.title": "Craftera Admin",
        "app.components.LeftMenu.navbrand.workplace": "Dashboard",
      },
    },
    tutorials: false,
    notifications: { release: false },
  },
  bootstrap(app) {
    console.log(app);
  },
};
