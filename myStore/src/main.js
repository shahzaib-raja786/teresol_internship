import './assets/main.css'
import router from './router/routing.js'
import { createApp } from 'vue'
import App from './App.vue'
import '@fortawesome/fontawesome-free/css/all.min.css'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import Vue3Toastify from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import api2 from './components/axios/Axios2'
const app = createApp(App)

app.use(router)
app.use(Vue3Toastify, {
  autoClose: 3000,
  theme: 'light',
  position: 'top-right'
})

app.mount('#app')
// main.js or App.vue
window.addEventListener('popstate', () => {
  console.log('User pressed browser back');
  
  // yahan FSM ko transition send karo
  api2.post('/auth', {
    transition: 'BACK',
    data: {}
  }).then(response => {
    console.log('Transition successful:', response.data);
  }).catch(error => {
    console.error('Error during transition:', error);
  });
});
