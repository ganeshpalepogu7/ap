// AURA CUSTOM CLIENT-SIDE HASH ROUTER

export class Router {
  constructor(routes, mountPoint) {
    this.routes = routes;
    this.mountPoint = mountPoint;
    
    // Bind hash change listener
    window.addEventListener('hashchange', () => this.route());
    window.addEventListener('load', () => this.route());
  }

  // Parse path string to route path template and parameters map
  parseHash(hash) {
    const rawPath = hash.replace(/^#/, '') || '/';
    const pathParts = rawPath.split('/').filter(p => p !== '');
    
    // Search matching route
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
    
    // Fallback: Default to Home route or first registered route
    return { route: this.routes[0], params: {} };
  }

  // Resolve matching route and render UI view
  async route() {
    const hash = window.location.hash;
    const { route, params } = this.parseHash(hash);
    
    // Highlight active link in navigation
    this.updateActiveNavLinks(hash);

    try {
      // Execute page renderer
      const html = await route.view(params);
      
      // Update browser viewport
      this.mountPoint.innerHTML = html;
      
      // Execute mounting lifecycle hook if provided
      if (route.afterRender) {
        route.afterRender(params);
      }
      
      // Scroll to top of viewport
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

  // Update navigation visual indicators
  updateActiveNavLinks(hash) {
    const navLinks = document.querySelectorAll('.navbar__link');
    const path = hash.replace(/^#/, '') || '/';
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace(/^#/, '') || '/';
      
      // Match active routes (exact or root prefix for nesting)
      if (href === path || (href !== '/' && path.startsWith(href))) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  // Trigger navigation programmatically
  navigate(path) {
    window.location.hash = path;
  }
}
export default Router;
