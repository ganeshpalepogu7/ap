export class Router {
constructor(routes, mountPoint) {
this.routes = routes;
this.mountPoint = mountPoint;
window.addEventListener('hashchange', () => this.route());
window.addEventListener('load', () => this.route());
}
parseHash(hash) {
const rawPath = hash.replace(/^#/, '') || '/';
const pathParts = rawPath.split('/').filter(p => p !== '');
for (const route of this.routes) {
const routeParts = route.path.split('/').filter(p => p !== '');
if (routeParts.length !== pathParts.length) continue;
const params = {};
let matches = true;
for (let i = 0; i < routeParts.length; i++) {
if (routeParts[i].startsWith(':')) {
const paramName = routeParts[i].substring(1);
params[paramName] = pathParts[i];
} else if (routeParts[i] !== pathParts[i]) {
matches = false;
break;
}
}
if (matches) {
return { route, params };
}
}
return { route: this.routes[0], params: {} };
}
async route() {
const hash = window.location.hash;
const { route, params } = this.parseHash(hash);
this.updateActiveNavLinks(hash);
try {
const html = await route.view(params);
this.mountPoint.innerHTML = html;
if (route.afterRender) {
route.afterRender(params);
}
window.scrollTo(0, 0);
} catch (error) {
console.error(`Router error rendering route: ${route.path}`, error);
this.mountPoint.innerHTML = `
<div style="text-align:center; padding: 100px 24px;">
<h2>Route Render Error</h2>
<p style="color:var(--text-secondary); margin: 16px 0;">Something went wrong trying to display this view.</p>
<a href="#/" class="btn btn--primary">Return Home</a>
</div>
`;
}
}
updateActiveNavLinks(hash) {
const navLinks = document.querySelectorAll('.navbar__link');
const path = hash.replace(/^#/, '') || '/';
navLinks.forEach(link => {
const href = link.getAttribute('href').replace(/^#/, '') || '/';
if (href === path || (href !== '/' && path.startsWith(href))) {
link.classList.add('active');
} else {
link.classList.remove('active');
}
});
}
navigate(path) {
window.location.hash = path;
}
}
export default Router;