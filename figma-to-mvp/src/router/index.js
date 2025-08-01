import { createRouter, createWebHistory } from 'vue-router';
import Lobby from '../views/Lobby.vue';
import Capture from '../views/Capture.vue';
import Results from '../views/Results.vue';

const routes = [
  {
    path: '/',
    name: 'Lobby',
    component: Lobby,
  },
  {
    path: '/capture',
    name: 'Capture',
    component: Capture,
  },
  {
    path: '/results',
    name: 'Results',
    component: Results,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
