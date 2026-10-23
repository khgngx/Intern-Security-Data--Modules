const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const Category = require('../src/models/Category');
const Order = require('../src/models/Order');

const API_KEY = 'test-api-key-0123456789';
const auth = { Authorization: `Bearer ${API_KEY}` };

let category;
let skuCounter = 0;
const newProduct = (overrides = {}) => ({
  name: 'Áo thun',
  sku: `sku-${++skuCounter}`,
  category: String(category._id),
  price: 100,
  stock: 10,
  ...overrides,
});
const create = (overrides) => request(app).post('/api/products').set(auth).send(newProduct(overrides));

beforeAll(async () => {
  process.env.API_KEY = API_KEY;
  // Jest's VM sandbox rejects the driver's dynamic `import('os')`, which breaks the handshake
  // metadata; passing the adapter explicitly avoids that.
  await mongoose.connect(process.env.TEST_MONGODB_URI, { runtimeAdapters: { os: require('os') } });
  await Promise.all([Product.init(), Category.init(), Order.init()]); // build indexes (unique, text)
});

beforeEach(async () => {
  await Promise.all([Product.deleteMany({}), Category.deleteMany({}), Order.deleteMany({})]);
  category = await Category.create({ name: 'Thời trang' });
});

afterAll(() => mongoose.disconnect());

describe('auth', () => {
  it('rejects writes without a token', async () => {
    const res = await request(app).post('/api/products').send(newProduct());
    expect(res.status).toBe(401);
  });

  it('rejects writes with a wrong token', async () => {
    const res = await request(app).post('/api/products').set('Authorization', 'Bearer nope').send(newProduct());
    expect(res.status).toBe(401);
  });

  it('keeps reads public', async () => {
    expect((await request(app).get('/api/products')).status).toBe(200);
  });
});

describe('POST /api/products', () => {
  it('creates a product and uppercases the SKU', async () => {
    const res = await create({ sku: 'abc-1' });
    expect(res.status).toBe(201);
    expect(res.body.data.sku).toBe('ABC-1');
    expect(res.body.data.status).toBe('active');
  });

  it('returns 400 with field errors for invalid input', async () => {
    const res = await create({ name: '', price: -5, sku: 'bad sku!' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.path)).toEqual(expect.arrayContaining(['name', 'price', 'sku']));
  });

  it('returns 409 on duplicate SKU', async () => {
    await create({ sku: 'dup-1' });
    const res = await create({ sku: 'DUP-1' });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/SKU/);
  });

  it('returns 400 when the category does not exist', async () => {
    const res = await create({ category: String(new mongoose.Types.ObjectId()) });
    expect(res.status).toBe(400);
  });

  it('ignores client-supplied isDeleted (no mass assignment)', async () => {
    const res = await create({ isDeleted: true });
    expect(res.status).toBe(201);
    const found = await Product.findById(res.body.data._id).select('+isDeleted');
    expect(found.isDeleted).toBe(false);
  });

  it('returns 400 on malformed JSON', async () => {
    const res = await request(app)
      .post('/api/products')
      .set(auth)
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/products', () => {
  beforeEach(async () => {
    const other = await Category.create({ name: 'Điện tử' });
    await Product.create([
      { name: 'Áo thun trắng', sku: 'A1', category: category._id, price: 100, stock: 5 },
      { name: 'Áo sơ mi', sku: 'A2', category: category._id, price: 300, stock: 5, status: 'inactive' },
      { name: 'Tai nghe', sku: 'B1', category: other._id, price: 500, stock: 1 },
    ]);
  });

  it('paginates and reports totals', async () => {
    const res = await request(app).get('/api/products?limit=2&page=2');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination).toEqual({ total: 3, page: 2, totalPages: 2, limit: 2 });
  });

  it('filters by category, status and price range', async () => {
    const byCat = await request(app).get(`/api/products?category=${category._id}`);
    expect(byCat.body.pagination.total).toBe(2);

    const byStatus = await request(app).get('/api/products?status=inactive');
    expect(byStatus.body.data.map((p) => p.sku)).toEqual(['A2']);

    const byPrice = await request(app).get('/api/products?minPrice=200&maxPrice=400');
    expect(byPrice.body.data.map((p) => p.sku)).toEqual(['A2']);
  });

  it('sorts by whitelisted fields and rejects others', async () => {
    const asc = await request(app).get('/api/products?sort=price');
    expect(asc.body.data.map((p) => p.sku)).toEqual(['A1', 'A2', 'B1']);
    const bad = await request(app).get('/api/products?sort=isDeleted');
    expect(bad.status).toBe(400);
  });

  it('supports full-text search', async () => {
    const res = await request(app).get('/api/products?q=tai');
    expect(res.body.data.map((p) => p.sku)).toEqual(['B1']);
  });

  it('caps limit and validates page', async () => {
    expect((await request(app).get('/api/products?limit=101')).status).toBe(400);
    expect((await request(app).get('/api/products?page=0')).status).toBe(400);
  });

  it('populates category name and hides isDeleted', async () => {
    const res = await request(app).get('/api/products?limit=1&sort=price');
    expect(res.body.data[0].category.name).toBe('Thời trang');
    expect(res.body.data[0]).not.toHaveProperty('isDeleted');
  });
});

describe('GET/PATCH/DELETE /api/products/:id', () => {
  it('gets one product, 404s for unknown id, 400s for malformed id', async () => {
    const { body } = await create();
    expect((await request(app).get(`/api/products/${body.data._id}`)).status).toBe(200);
    expect((await request(app).get(`/api/products/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
    expect((await request(app).get('/api/products/not-an-id')).status).toBe(400);
  });

  it('patches a subset of fields and validates them', async () => {
    const { body } = await create({ price: 100 });
    const ok = await request(app).patch(`/api/products/${body.data._id}`).set(auth).send({ price: 150 });
    expect(ok.status).toBe(200);
    expect(ok.body.data.price).toBe(150);
    expect(ok.body.data.name).toBe('Áo thun');

    const bad = await request(app).patch(`/api/products/${body.data._id}`).set(auth).send({ price: -1 });
    expect(bad.status).toBe(400);
  });

  it('returns 409 when patching to an existing SKU', async () => {
    await create({ sku: 'taken' });
    const { body } = await create({ sku: 'free' });
    const res = await request(app).patch(`/api/products/${body.data._id}`).set(auth).send({ sku: 'taken' });
    expect(res.status).toBe(409);
  });

  it('soft-deletes: hidden from reads, not patchable, not deletable twice, row kept', async () => {
    const { body } = await create();
    const id = body.data._id;

    expect((await request(app).delete(`/api/products/${id}`).set(auth)).status).toBe(200);
    expect((await request(app).get(`/api/products/${id}`)).status).toBe(404);
    expect((await request(app).get('/api/products')).body.pagination.total).toBe(0);
    expect((await request(app).patch(`/api/products/${id}`).set(auth).send({ price: 1 })).status).toBe(404);
    expect((await request(app).delete(`/api/products/${id}`).set(auth)).status).toBe(404);

    const raw = await Product.findById(id).select('+isDeleted');
    expect(raw.isDeleted).toBe(true);
    expect(raw.status).toBe('inactive');
  });
});

describe('GET /api/products/stats', () => {
  it('aggregates per category and excludes soft-deleted products', async () => {
    await create({ price: 100, stock: 2 });
    await create({ price: 300, stock: 3 });
    const gone = await create({ price: 9999, stock: 99 });
    await request(app).delete(`/api/products/${gone.body.data._id}`).set(auth);

    const res = await request(app).get('/api/products/stats');
    expect(res.body.data).toEqual([
      { _id: String(category._id), totalProducts: 2, avgPrice: 200, totalStock: 5 },
    ]);
  });
});

describe('POST /api/orders', () => {
  const order = (productId, quantity) =>
    request(app).post('/api/orders').set(auth).send({ productId: String(productId), quantity });

  it('decrements stock and snapshots the price', async () => {
    const { body } = await create({ stock: 10, price: 250 });
    const res = await order(body.data._id, 3);
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ quantity: 3, unitPrice: 250 });
    expect((await Product.findById(body.data._id)).stock).toBe(7);
  });

  it('marks the product out_of_stock when stock reaches zero', async () => {
    const { body } = await create({ stock: 2 });
    expect((await order(body.data._id, 2)).status).toBe(201);
    const product = await Product.findById(body.data._id);
    expect(product).toMatchObject({ stock: 0, status: 'out_of_stock' });
  });

  it('rejects insufficient stock and leaves data untouched (no order, no decrement)', async () => {
    const { body } = await create({ stock: 1 });
    const res = await order(body.data._id, 2);
    expect(res.status).toBe(409);
    expect((await Product.findById(body.data._id)).stock).toBe(1);
    expect(await Order.countDocuments()).toBe(0);
  });

  it('rejects soft-deleted products', async () => {
    const { body } = await create();
    await request(app).delete(`/api/products/${body.data._id}`).set(auth);
    expect((await order(body.data._id, 1)).status).toBe(409);
  });

  it('validates input', async () => {
    const { body } = await create();
    expect((await order(body.data._id, 0)).status).toBe(400);
    expect((await order(body.data._id, 1.5)).status).toBe(400);
    expect((await order('bad-id', 1)).status).toBe(400);
  });

  it('requires auth', async () => {
    const { body } = await create();
    const res = await request(app).post('/api/orders').send({ productId: body.data._id, quantity: 1 });
    expect(res.status).toBe(401);
  });

  it('never oversells under concurrent orders', async () => {
    const { body } = await create({ stock: 5 });
    const results = await Promise.all(Array.from({ length: 12 }, () => order(body.data._id, 1)));

    const created = results.filter((r) => r.status === 201).length;
    expect(created).toBe(5);
    expect(results.every((r) => [201, 409].includes(r.status))).toBe(true);
    expect((await Product.findById(body.data._id)).stock).toBe(0);
    expect(await Order.countDocuments()).toBe(5);
  });
});
