const {test, expect} = require('@playwright/test');
const {query} = require('../helpers/db');

test.describe('Products database', () => {
    

    test('the products table is not empty', async () => {
        const rows = await query`SELECT COUNT(*)::int AS total FROM products`;
        expect(rows[0].total).toBeGreaterThan(0);
    })


    test("no two products have the same name", async () => {
        const rows = await query`
        SELECT name FROM products GROUP BY name HAVING COUNT(*) > 1`;
        expect(rows).toEqual([])
    })


    test('np products has a missing name or an invalid price', async() => {
        const rows = await query`
        SELECT id FROM products 
        WHERE name IS NULL OR price IS NULL OR price <= 0`;
        expect(rows).toEqual([])
    })


    test('the API returns the same number of products as the database', async ({request}) => {
        const rows = await query`SELECT COUNT(*)::int AS total FROM products`;
        const response = await request.get('/api/products');
        expect(response.status()).toBe(200);
        const body = await response.json()
        expect(body.length).toBe(rows[0].total)
    })


    test('an unknown product id returns 404', async ({ request }) => {
        const response = await request.get('/api/products/99999');
        expect(response.status()).toBe(404);
    });


    test('products are returned in id order 1 to 12', async ({request}) => {
        const response = await request.get('/api/products')
        const body = await response.json()
        const ids = body.map((product) => Number(product.id))
        expect(ids).toEqual([...ids].sort((a,b) => a - b))
    })


})