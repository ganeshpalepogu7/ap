import { Router } from './router.js';
import { stateManager } from './state.js';
import { Navbar } from './components/Navbar.js';
import { CartDrawer } from './components/CartDrawer.js';
import { HomeView } from './pages/HomeView.js';
import { CatalogView } from './pages/CatalogView.js';
import { ProductDetailsView } from './pages/ProductDetailsView.js';
import { CheckoutView } from './pages/CheckoutView.js';
document.addEventListener('DOMContentLoaded', () => {
Navbar.init();
CartDrawer.init();
const routes = [
{
path: '/',
view: () => HomeView.render(),
afterRender: () => HomeView.afterRender()
},
{
path: '/catalog',
view: () => CatalogView.render(),
afterRender: () => CatalogView.afterRender()
},
{
path: '/product/:id',
view: (params) => ProductDetailsView.render(params),
afterRender: (params) => ProductDetailsView.afterRender(params)
},
{
path: '/checkout',
view: () => CheckoutView.render(),
afterRender: () => CheckoutView.afterRender()
}
];
const appRoot = document.getElementById('app-root');
const router = new Router(routes, appRoot);
window.addEventListener('keydown', (e) => {
if (e.key === 'Escape') {
const cartDrawer = document.getElementById('cart-drawer-element');
const overlay = document.getElementById('cart-drawer-overlay');
if (cartDrawer && cartDrawer.classList.contains('open')) {
cartDrawer.classList.remove('open');
overlay?.classList.remove('open');
}
}
});
window.addEventListener('hashchange', () => {
const activeView = window.location.hash || '#/';
console.log(`[Aura Router] Routed to: ${activeView}`);
});
});