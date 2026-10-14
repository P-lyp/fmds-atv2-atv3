import { createVuetify } from 'vuetify'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

export default createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#0D47A1',
          secondary: '#546E7A',
          accent: '#00897B',
          error: '#D32F2F',
          warning: '#F57C00',
          info: '#1976D2',
          success: '#388E3C',
        },
      },
    },
  },
})

