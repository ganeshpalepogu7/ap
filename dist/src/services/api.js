import { products, categories } from '../data.js';
export const ApiService = {
delay(ms = 500) {
return new Promise(resolve => setTimeout(resolve, ms));
},
async getProducts(filters = {}) {
await this.delay(600);
let filteredList = [...products];
if (filters.search && filters.search.trim() !== '') {
const query = filters.search.toLowerCase().trim();
filteredList = filteredList.filter(p =>
p.name.toLowerCase().includes(query) ||
p.description.toLowerCase().includes(query) ||
p.category.toLowerCase().includes(query)
);
}
if (filters.category && filters.category !== 'All') {
filteredList = filteredList.filter(p => p.category === filters.category);
}
if (filters.maxPrice) {
filteredList = filteredList.filter(p => p.price <= filters.maxPrice);
}
if (filters.sort) {
switch (filters.sort) {
case 'price-low':
filteredList.sort((a, b) => a.price - b.price);
break;
case 'price-high':
filteredList.sort((a, b) => b.price - a.price);
break;
case 'rating':
filteredList.sort((a, b) => b.rating - a.rating);
break;
case 'featured':
default:
filteredList.sort((a, b) => {
const valA = a.badgeType === 'featured' ? 1 : 0;
const valB = b.badgeType === 'featured' ? 1 : 0;
return valB - valA;
});
break;
}
}
return filteredList;
},
async getProductById(id) {
await this.delay(400);
const product = products.find(p => p.id === parseInt(id));
if (!product) {
throw new Error(`Product with ID ${id} not found.`);
}
return product;
},
async getRelatedProducts(category, excludeId) {
await this.delay(300);
return products.filter(p => p.category === category && p.id !== parseInt(excludeId)).slice(0, 4);
},
async getCategories() {
await this.delay(200);
return ['All', ...categories];
}
};
export default ApiService;