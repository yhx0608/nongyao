/* 炳丰农资进销存 - IndexedDB 纯浏览器静态数据层
 * 数据只写入当前浏览器的 IndexedDB，不上传任何服务器。
 */
(() => {
  "use strict";

  const DB_NAME = "bingfeng_agricultural_ledger";
  const DB_VERSION = 2;
  const STORE_NAMES = [
    "customers",
    "brands",
    "products",
    "purchases",
    "sales",
    "repayments",
    "priceCache",
    "settings"
  ];

  let databasePromise = null;

  const pad = value => String(value).padStart(2, "0");
  const todayISO = () => {
    const date = new Date();
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };
  const nowISO = () => new Date().toISOString();
  const num = value => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };
  const roundMoney = value => Math.round(num(value) * 100) / 100;
  const safeText = value => String(value ?? "").trim();
  const uniqueStrings = values => [...new Set(values.map(safeText).filter(Boolean))];

  function normalizeName(value) {
    return safeText(value)
      .toLowerCase()
      .replace(/[\s\-—_·,，。.()（）[\]【】]/g, "")
      .replace(/有限责任公司|股份有限公司|有限公司|集团|公司/g, "");
  }

  function inferRegion(address, explicitRegion = "") {
    const manual = safeText(explicitRegion);
    if (manual) return manual;
    const clean = safeText(address);
    if (!clean) return "未分组";
    const suffixes = ["村", "社区", "街道", "镇", "乡", "县", "区", "市"];
    for (const suffix of suffixes) {
      const index = clean.indexOf(suffix);
      if (index >= 0) return clean.slice(0, index + suffix.length);
    }
    return clean.slice(0, 12);
  }

  async function upsertPriceCache(productName, price) {
    const name = safeText(productName);
    const value = num(price);
    if (!name || value <= 0) return null;
    const key = normalizeName(name);
    const record = {
      key,
      productName: name,
      price: roundMoney(value),
      updatedAt: nowISO()
    };
    await putRecord("priceCache", record);
    return record;
  }

  function levenshtein(left, right) {
    const a = [...normalizeName(left)];
    const b = [...normalizeName(right)];
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const row = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let i = 1; i <= a.length; i += 1) {
      let last = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j += 1) {
        const old = row[j];
        row[j] = Math.min(
          row[j] + 1,
          row[j - 1] + 1,
          last + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
        last = old;
      }
    }
    return row[b.length];
  }

  function openDatabase() {
    if (databasePromise) return databasePromise;
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;

        if (!db.objectStoreNames.contains("customers")) {
          const store = db.createObjectStore("customers", { keyPath: "id", autoIncrement: true });
          store.createIndex("normalizedName", "normalizedName", { unique: false });
          store.createIndex("phone", "phone", { unique: false });
        }
        if (!db.objectStoreNames.contains("brands")) {
          const store = db.createObjectStore("brands", { keyPath: "id", autoIncrement: true });
          store.createIndex("normalizedName", "normalizedName", { unique: true });
        }
        if (!db.objectStoreNames.contains("products")) {
          const store = db.createObjectStore("products", { keyPath: "id", autoIncrement: true });
          store.createIndex("brandId", "brandId", { unique: false });
          store.createIndex("normalizedName", "normalizedName", { unique: false });
        }
        if (!db.objectStoreNames.contains("purchases")) {
          const store = db.createObjectStore("purchases", { keyPath: "id", autoIncrement: true });
          store.createIndex("date", "date", { unique: false });
          store.createIndex("brandId", "brandId", { unique: false });
        }
        if (!db.objectStoreNames.contains("sales")) {
          const store = db.createObjectStore("sales", { keyPath: "id", autoIncrement: true });
          store.createIndex("date", "date", { unique: false });
          store.createIndex("customerId", "customerId", { unique: false });
        }
        if (!db.objectStoreNames.contains("repayments")) {
          const store = db.createObjectStore("repayments", { keyPath: "id", autoIncrement: true });
          store.createIndex("date", "date", { unique: false });
          store.createIndex("customerId", "customerId", { unique: false });
        }
        if (!db.objectStoreNames.contains("priceCache")) {
          db.createObjectStore("priceCache", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "key" });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      request.onerror = () => reject(new Error("浏览器本地数据库打开失败"));
      request.onblocked = () => reject(new Error("请关闭其他旧版页面后重试"));
    });
    return databasePromise;
  }

  function requestToPromise(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("本地数据库操作失败"));
    });
  }

  async function getAll(storeName) {
    const db = await openDatabase();
    return requestToPromise(db.transaction(storeName, "readonly").objectStore(storeName).getAll());
  }

  async function getById(storeName, id) {
    const db = await openDatabase();
    return requestToPromise(db.transaction(storeName, "readonly").objectStore(storeName).get(Number(id)));
  }

  async function getSetting(key) {
    const db = await openDatabase();
    return requestToPromise(db.transaction("settings", "readonly").objectStore("settings").get(key));
  }

  async function putSetting(value) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("settings", "readwrite");
      transaction.objectStore("settings").put(value);
      transaction.oncomplete = () => resolve(value);
      transaction.onerror = () => reject(transaction.error || new Error("设置保存失败"));
    });
  }

  async function addRecord(storeName, value) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const request = transaction.objectStore(storeName).add(value);
      transaction.oncomplete = () => resolve(Number(request.result));
      transaction.onerror = () => reject(transaction.error || new Error("记录保存失败"));
    });
  }

  async function putRecord(storeName, value) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      transaction.objectStore(storeName).put(value);
      transaction.oncomplete = () => resolve(value);
      transaction.onerror = () => reject(transaction.error || new Error("记录更新失败"));
    });
  }

  async function deleteRecord(storeName, id) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      transaction.objectStore(storeName).delete(Number(id));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("记录删除失败"));
    });
  }

  async function putMany(storeName, records) {
    if (!records.length) return;
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      records.forEach(record => store.put(record));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("批量保存失败"));
    });
  }

  async function deleteMany(storeName, ids) {
    if (!ids.length) return;
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
      ids.forEach(id => store.delete(Number(id)));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("批量删除失败"));
    });
  }

  async function clearStore(storeName) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      transaction.objectStore(storeName).clear();
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("数据清空失败"));
    });
  }

  const BRAND_RULES = [
    { canonical: "金正大", keys: ["金正大", "kingenta"] },
    { canonical: "鲁西", keys: ["鲁西"] },
    { canonical: "史丹利", keys: ["史丹利", "stanley"] },
    { canonical: "先正达", keys: ["先正达", "syngenta"] },
    { canonical: "拜耳", keys: ["拜耳", "bayer"] },
    { canonical: "云天化", keys: ["云天化"] },
    { canonical: "新洋丰", keys: ["新洋丰", "洋丰"] }
  ];

  function canonicalBrandName(input) {
    const raw = safeText(input);
    const normalized = normalizeName(raw);
    const rule = BRAND_RULES.find(item =>
      item.keys.some(key => normalized.includes(normalizeName(key)))
    );
    if (rule) return rule.canonical;
    return raw
      .replace(/有限责任公司|股份有限公司|有限公司|集团|公司|化肥|化工|农资|股份/g, "")
      .trim() || raw;
  }

  function appendAlias(aliases, alias) {
    return uniqueStrings([...(aliases || []), alias]);
  }

  async function getOrCreateBrand(input) {
    const raw = safeText(input) || "未分类品牌";
    const canonical = canonicalBrandName(raw);
    const normalizedName = normalizeName(canonical);
    const brands = await getAll("brands");
    let brand = brands.find(item => item.normalizedName === normalizedName);
    if (!brand) {
      brand = brands.find(item =>
        (item.aliases || []).some(alias => normalizeName(alias) === normalizeName(raw))
      );
    }
    if (brand) {
      if (normalizeName(raw) !== brand.normalizedName) {
        brand.aliases = appendAlias(brand.aliases, raw);
        brand.updatedAt = nowISO();
        await putRecord("brands", brand);
      }
      return brand;
    }
    const now = nowISO();
    brand = {
      name: canonical,
      normalizedName,
      aliases: uniqueStrings([raw, canonical]),
      createdAt: now,
      updatedAt: now
    };
    brand.id = await addRecord("brands", brand);
    return brand;
  }

  async function findCustomer(name, phone, address) {
    const customers = await getAll("customers");
    const normalized = normalizeName(name);
    const cleanPhone = safeText(phone);
    if (cleanPhone) {
      const byPhone = customers.find(customer => customer.phone === cleanPhone);
      if (byPhone) return byPhone;
    }
    const exact = customers.find(customer => customer.normalizedName === normalized);
    if (exact) return exact;
    const alias = customers.find(customer =>
      (customer.aliases || []).some(item => normalizeName(item) === normalized)
    );
    if (alias) return alias;
    if (normalized.length >= 2) {
      const candidates = customers.filter(customer => {
        const other = normalizeName(customer.name);
        if (other.length < 2 || other[0] !== normalized[0]) return false;
        if (cleanPhone && customer.phone && cleanPhone !== customer.phone) return false;
        if (address && customer.address && normalizeName(address) !== normalizeName(customer.address)) return false;
        return Math.abs(other.length - normalized.length) <= 1 && levenshtein(other, normalized) <= 1;
      });
      if (candidates.length === 1) return candidates[0];
    }
    return null;
  }

  async function getOrCreateCustomer(input) {
    const name = safeText(input.name) || "散客";
    const phone = safeText(input.phone);
    const address = safeText(input.address);
    const region = safeText(input.region);
    const existing = await findCustomer(name, phone, address);
    if (existing) {
      existing.phone = existing.phone || phone;
      existing.address = existing.address || address;
      existing.region = existing.region || region || inferRegion(existing.address);
      existing.aliases = appendAlias(existing.aliases, name);
      existing.updatedAt = nowISO();
      await putRecord("customers", existing);
      return existing;
    }
    const now = nowISO();
    const customer = {
      name,
      normalizedName: normalizeName(name),
      phone,
      address,
      region: region || inferRegion(address),
      aliases: uniqueStrings([name]),
      createdAt: now,
      updatedAt: now
    };
    customer.id = await addRecord("customers", customer);
    return customer;
  }

  async function getOrCreateProduct(input) {
    const brand = await getOrCreateBrand(input.brandName || input.brand);
    const name = safeText(input.productName || input.name) || "未命名货品";
    const spec = safeText(input.spec);
    const normalizedName = normalizeName(name);
    const products = await getAll("products");
    let product = products.find(item =>
      item.brandId === brand.id && item.normalizedName === normalizedName && item.spec === spec
    );
    if (product) {
      if (input.unit && input.unit !== product.unit) {
        product.unit = input.unit;
        product.updatedAt = nowISO();
        await putRecord("products", product);
      }
      return product;
    }
    const now = nowISO();
    product = {
      name,
      normalizedName,
      brandId: brand.id,
      brandName: brand.name,
      spec,
      unit: safeText(input.unit) || "件",
      safetyStock: Math.max(0, num(input.safetyStock ?? 10)),
      createdAt: now,
      updatedAt: now
    };
    product.id = await addRecord("products", product);
    return product;
  }

  async function normalizeSaleItems(items) {
    const result = [];
    for (const item of Array.isArray(items) ? items : []) {
      const brandName = safeText(item.brandName ?? item.brand_name);
      const productName = safeText(item.productName ?? item.product_name);
      const quantity = num(item.quantity);
      if (!productName || quantity <= 0) continue;
      const brand = await getOrCreateBrand(brandName);
      const product = await getOrCreateProduct({
        productName,
        brandName,
        spec: item.spec,
        unit: item.unit
      });
      const unitPrice = num(item.unitPrice ?? item.unit_price);
      result.push({
        productId: product.id,
        brandId: brand.id,
        productName,
        brandName: brand.name,
        spec: safeText(item.spec),
        unit: safeText(item.unit) || product.unit,
        quantity,
        unitPrice,
        amount: roundMoney(item.amount || quantity * unitPrice)
      });
    }
    return result;
  }

  async function insertPurchase(input) {
    const brand = await getOrCreateBrand(input.brandName);
    const product = await getOrCreateProduct({
      productName: input.productName,
      brandName: input.brandName,
      spec: input.spec,
      unit: input.unit,
      safetyStock: input.safetyStock
    });
    const quantity = num(input.quantity);
    const unitPrice = num(input.unitPrice);
    const now = nowISO();
    const record = {
      date: safeText(input.date) || todayISO(),
      supplier: safeText(input.supplier),
      brandId: brand.id,
      brandName: brand.name,
      productId: product.id,
      productName: safeText(input.productName) || "未命名货品",
      spec: safeText(input.spec),
      unit: safeText(input.unit) || product.unit,
      unitPrice,
      quantity,
      total: roundMoney(input.total || quantity * unitPrice),
      note: safeText(input.note),
      attachments: (input.attachments || []).map(item => ({
        url: typeof item === "string" ? item : item.url,
        name: typeof item === "string" ? "" : item.name
      })),
      createdAt: now,
      updatedAt: now
    };
    const id = await addRecord("purchases", record);
    await upsertPriceCache(record.productName, unitPrice);
    return id;
  }

  async function updatePurchase(id, input) {
    const old = await getById("purchases", id);
    if (!old) throw new Error("进货记录不存在");
    const brand = await getOrCreateBrand(input.brandName);
    const product = await getOrCreateProduct({
      productName: input.productName,
      brandName: input.brandName,
      spec: input.spec,
      unit: input.unit
    });
    const quantity = num(input.quantity);
    const unitPrice = num(input.unitPrice);
    const record = {
      ...old,
      date: safeText(input.date) || old.date,
      supplier: safeText(input.supplier),
      brandId: brand.id,
      brandName: brand.name,
      productId: product.id,
      productName: safeText(input.productName) || old.productName,
      spec: safeText(input.spec),
      unit: safeText(input.unit) || "件",
      unitPrice,
      quantity,
      total: roundMoney(input.total || quantity * unitPrice),
      note: safeText(input.note),
      attachments: (input.attachments || []).map(item => ({
        url: typeof item === "string" ? item : item.url,
        name: typeof item === "string" ? "" : item.name
      })),
      updatedAt: nowISO()
    };
    await putRecord("purchases", record);
    await upsertPriceCache(record.productName, unitPrice);
  }

  async function insertSale(input) {
    const customer = await getOrCreateCustomer(input.customer || {});
    const items = await normalizeSaleItems(input.items);
    if (!items.length) throw new Error("至少添加一条有效销售货品");
    const now = nowISO();
    const record = {
      date: safeText(input.date) || todayISO(),
      customerId: customer.id,
      customerName: customer.name,
      paymentType: input.paymentType === "credit" ? "credit" : "cash",
      total: roundMoney(items.reduce((sum, item) => sum + item.amount, 0)),
      items,
      note: safeText(input.note),
      attachments: (input.attachments || []).map(item => ({
        url: typeof item === "string" ? item : item.url,
        name: typeof item === "string" ? "" : item.name
      })),
      createdAt: now,
      updatedAt: now
    };
    const id = await addRecord("sales", record);
    for (const item of items) await upsertPriceCache(item.productName, item.unitPrice);
    return id;
  }

  async function updateSale(id, input) {
    const old = await getById("sales", id);
    if (!old) throw new Error("销售记录不存在");
    const customer = await getOrCreateCustomer(input.customer || {});
    const items = await normalizeSaleItems(input.items);
    if (!items.length) throw new Error("至少添加一条有效销售货品");
    const record = {
      ...old,
      date: safeText(input.date) || old.date,
      customerId: customer.id,
      customerName: customer.name,
      paymentType: input.paymentType === "credit" ? "credit" : "cash",
      total: roundMoney(items.reduce((sum, item) => sum + item.amount, 0)),
      items,
      note: safeText(input.note),
      attachments: (input.attachments || []).map(item => ({
        url: typeof item === "string" ? item : item.url,
        name: typeof item === "string" ? "" : item.name
      })),
      updatedAt: nowISO()
    };
    await putRecord("sales", record);
    for (const item of items) await upsertPriceCache(item.productName, item.unitPrice);
  }

  function buildInventory(products, brands, purchases, sales) {
    const brandMap = new Map(brands.map(brand => [brand.id, brand.name]));
    const purchasedMap = new Map();
    const soldMap = new Map();
    purchases.forEach(record => {
      purchasedMap.set(record.productId, (purchasedMap.get(record.productId) || 0) + num(record.quantity));
    });
    sales.forEach(sale => {
      (sale.items || []).forEach(item => {
        soldMap.set(item.productId, (soldMap.get(item.productId) || 0) + num(item.quantity));
      });
    });
    return products.map(product => {
      const purchased = roundMoney(purchasedMap.get(product.id) || 0);
      const sold = roundMoney(soldMap.get(product.id) || 0);
      return {
        productId: product.id,
        productName: product.name,
        spec: product.spec,
        unit: product.unit,
        safetyStock: product.safetyStock,
        brandId: product.brandId,
        brandName: brandMap.get(product.brandId) || product.brandName || "原品牌已删除",
        purchased,
        sold,
        stock: roundMoney(purchased - sold)
      };
    }).sort((a, b) =>
      `${a.brandName}${a.productName}${a.spec}`.localeCompare(`${b.brandName}${b.productName}${b.spec}`, "zh-CN")
    );
  }

  function buildCustomerBalances(customers, sales, repayments) {
    return customers.map(customer => {
      const customerSales = sales.filter(sale => sale.customerId === customer.id);
      const customerRepayments = repayments.filter(item => item.customerId === customer.id);
      const creditTotal = roundMoney(customerSales
        .filter(sale => sale.paymentType === "credit")
        .reduce((sum, sale) => sum + num(sale.total), 0));
      const paidTotal = roundMoney(customerRepayments.reduce((sum, item) => sum + num(item.amount), 0));
      return {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        region: inferRegion(customer.address, customer.region),
        aliases: customer.aliases || [],
        totalSpent: roundMoney(customerSales.reduce((sum, sale) => sum + num(sale.total), 0)),
        saleCount: customerSales.length,
        creditTotal,
        paidTotal,
        balance: roundMoney(Math.max(0, creditTotal - paidTotal))
      };
    }).sort((a, b) => a.id - b.id);
  }

  function buildRegionGroups(customerBalances) {
    const groups = new Map();
    customerBalances.forEach(customer => {
      const region = inferRegion(customer.address, customer.region);
      if (!groups.has(region)) {
        groups.set(region, {
          region,
          customerCount: 0,
          totalSpent: 0,
          creditTotal: 0,
          paidTotal: 0,
          balance: 0,
          customers: []
        });
      }
      const group = groups.get(region);
      group.customerCount += 1;
      group.totalSpent += customer.totalSpent;
      group.creditTotal += customer.creditTotal;
      group.paidTotal += customer.paidTotal;
      group.balance += customer.balance;
      group.customers.push(customer);
    });
    return [...groups.values()].map(group => ({
      ...group,
      totalSpent: roundMoney(group.totalSpent),
      creditTotal: roundMoney(group.creditTotal),
      paidTotal: roundMoney(group.paidTotal),
      balance: roundMoney(group.balance),
      customers: group.customers.sort((a, b) => b.balance - a.balance || b.totalSpent - a.totalSpent)
    })).sort((a, b) =>
      b.balance - a.balance ||
      b.customerCount - a.customerCount ||
      a.region.localeCompare(b.region, "zh-CN")
    );
  }

  function queryRecords({ purchases, sales, repayments, customers, brands }, filters = {}) {
    const from = safeText(filters.from);
    const to = safeText(filters.to);
    const type = safeText(filters.type);
    const keyword = safeText(filters.keyword).toLowerCase();
    const debtOnly = filters.debtOnly === "true" || filters.debtOnly === true;
    const brandMap = new Map(brands.map(brand => [brand.id, brand.name]));
    const customerMap = new Map(customers.map(customer => [customer.id, customer]));
    const records = [];

    if (!type || type === "purchase") {
      purchases.forEach(record => {
        if (from && record.date < from) return;
        if (to && record.date > to) return;
        const brand = brandMap.get(record.brandId) || record.brandName || "原品牌已删除";
        const haystack = `${record.supplier} ${record.productName} ${brand}`.toLowerCase();
        if (keyword && !haystack.includes(keyword)) return;
        records.push({
          id: record.id,
          recordType: "purchase",
          typeLabel: "进货",
          date: record.date,
          party: record.supplier || "未填写供货商",
          brand,
          product: record.productName,
          spec: record.spec,
          quantity: record.quantity,
          unit: record.unit,
          unitPrice: record.unitPrice,
          amount: record.total,
          note: record.note,
          raw: record
        });
      });
    }

    if (!type || type === "sale") {
      sales.forEach(record => {
        if (from && record.date < from) return;
        if (to && record.date > to) return;
        if (debtOnly && record.paymentType !== "credit") return;
        const customer = customerMap.get(record.customerId) || {};
        const products = (record.items || []).map(item => item.productName).join("、");
        const recordBrands = uniqueStrings((record.items || []).map(item => item.brandName)).join("、");
        const haystack = `${record.customerName} ${customer.phone || ""} ${products} ${recordBrands}`.toLowerCase();
        if (keyword && !haystack.includes(keyword)) return;
        records.push({
          id: record.id,
          recordType: "sale",
          typeLabel: record.paymentType === "credit" ? "赊账销售" : "现金销售",
          date: record.date,
          party: record.customerName,
          phone: customer.phone || "",
          brand: recordBrands,
          product: products,
          quantity: roundMoney((record.items || []).reduce((sum, item) => sum + num(item.quantity), 0)),
          amount: record.total,
          paymentType: record.paymentType,
          note: record.note,
          raw: record
        });
      });
    }

    if (!type || type === "repayment") {
      repayments.forEach(record => {
        if (from && record.date < from) return;
        if (to && record.date > to) return;
        const customer = customerMap.get(record.customerId) || {};
        const haystack = `${customer.name || ""} ${customer.phone || ""} ${record.note || ""}`.toLowerCase();
        if (keyword && !haystack.includes(keyword)) return;
        records.push({
          id: record.id,
          recordType: "repayment",
          typeLabel: "还款",
          date: record.date,
          party: customer.name || "已删除客户",
          phone: customer.phone || "",
          brand: "—",
          product: record.method || "还款",
          quantity: "",
          amount: record.amount,
          note: record.note,
          raw: record
        });
      });
    }

    return records.sort((a, b) => `${b.date}-${b.id}`.localeCompare(`${a.date}-${a.id}`));
  }

  function buildTrend(sales, purchases) {
    const trend = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
      trend.push({
        date: key,
        label: `${date.getMonth() + 1}/${date.getDate()}`,
        sales: roundMoney(sales.filter(item => item.date === key).reduce((sum, item) => sum + num(item.total), 0)),
        purchases: roundMoney(purchases.filter(item => item.date === key).reduce((sum, item) => sum + num(item.total), 0))
      });
    }
    return trend;
  }

  async function getSnapshot() {
    const [customers, brands, products, purchases, sales, repayments, priceCache, profile] = await Promise.all([
      getAll("customers"),
      getAll("brands"),
      getAll("products"),
      getAll("purchases"),
      getAll("sales"),
      getAll("repayments"),
      getAll("priceCache"),
      getSetting("profile")
    ]);
    const inventory = buildInventory(products, brands, purchases, sales);
    const customerBalances = buildCustomerBalances(customers, sales, repayments);
    const records = queryRecords({ purchases, sales, repayments, customers, brands });
    const today = todayISO();
    const brandData = brands.map(brand => {
      const brandPurchases = purchases.filter(item => item.brandId === brand.id);
      const brandSaleItems = sales.flatMap(sale => sale.items || []).filter(item => item.brandId === brand.id);
      const purchaseAmount = roundMoney(brandPurchases.reduce((sum, item) => sum + num(item.total), 0));
      const saleAmount = roundMoney(brandSaleItems.reduce((sum, item) => sum + num(item.amount), 0));
      return {
        id: brand.id,
        name: brand.name,
        aliases: brand.aliases || [],
        purchaseAmount,
        saleAmount,
        stock: roundMoney(
          brandPurchases.reduce((sum, item) => sum + num(item.quantity), 0) -
          brandSaleItems.reduce((sum, item) => sum + num(item.quantity), 0)
        ),
        grossProfit: roundMoney(saleAmount - purchaseAmount)
      };
    }).sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));

    return {
      stats: {
        todaySales: roundMoney(sales.filter(item => item.date === today).reduce((sum, item) => sum + num(item.total), 0)),
        todayPurchases: roundMoney(purchases.filter(item => item.date === today).reduce((sum, item) => sum + num(item.total), 0)),
        todayNewDebt: roundMoney(sales
          .filter(item => item.date === today && item.paymentType === "credit")
          .reduce((sum, item) => sum + num(item.total), 0)),
        totalDebt: roundMoney(customerBalances.reduce((sum, item) => sum + item.balance, 0)),
        lowStock: inventory.filter(item => item.stock <= item.safetyStock),
        customerBalances,
        trend: buildTrend(sales, purchases)
      },
      products: inventory,
      customers: customerBalances,
      regions: buildRegionGroups(customerBalances),
      brands: brandData,
      priceCache: priceCache.sort((a, b) => a.productName.localeCompare(b.productName, "zh-CN")),
      recent: records.slice(0, 8),
      records,
      attachments: { purchase: [], sale: [] },
      settings: {
        storeName: profile?.storeName || "炳丰农资经营部",
        ownerName: profile?.ownerName || "李老板",
        lowStockDefault: 10
      },
      generatedAt: nowISO(),
      storageType: "IndexedDB"
    };
  }

  async function getRecordDetail(type, id) {
    const [brands, customers] = await Promise.all([getAll("brands"), getAll("customers")]);
    if (type === "purchase") {
      const record = await getById("purchases", id);
      if (!record) throw new Error("进货记录不存在");
      const brand = brands.find(item => item.id === record.brandId);
      return {
        record: { ...record, brand_name: brand?.name || "" },
        attachments: record.attachments || []
      };
    }
    if (type === "sale") {
      const record = await getById("sales", id);
      if (!record) throw new Error("销售记录不存在");
      const customer = customers.find(item => item.id === record.customerId) || {};
      return {
        record: {
          ...record,
          customer_name: record.customerName || customer.name,
          phone: customer.phone || "",
          address: customer.address || "",
          region: inferRegion(customer.address, customer.region)
        },
        items: (record.items || []).map((item, index) => ({
          id: index + 1,
          product_name: item.productName,
          brand_name: item.brandName,
          spec: item.spec,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          amount: item.amount
        })),
        attachments: record.attachments || []
      };
    }
    const record = await getById("repayments", id);
    if (!record) throw new Error("还款记录不存在");
    const customer = customers.find(item => item.id === record.customerId);
    return {
      record: { ...record, customer_name: customer?.name || "已删除客户" },
      attachments: []
    };
  }

  async function seedDemoData() {
    const [purchases, sales, profile, seedDisabled] = await Promise.all([
      getAll("purchases"),
      getAll("sales"),
      getSetting("profile"),
      getSetting("seedDisabled")
    ]);
    if (!profile) {
      await putSetting({
        key: "profile",
        storeName: "炳丰农资经营部",
        ownerName: "李老板",
        phone: "",
        updatedAt: nowISO()
      });
    }
    if (seedDisabled?.value) return;
    if (purchases.length || sales.length) return;
    const dateOffset = days => {
      const date = new Date();
      date.setDate(date.getDate() + days);
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    };
    const purchaseInputs = [
      { date: dateOffset(-8), supplier: "金正大临沂经销处", brandName: "金正大", productName: "控释肥 26-10-12", spec: "40kg/袋", unit: "袋", unitPrice: 128, quantity: 80 },
      { date: dateOffset(-7), supplier: "鲁西农资配送中心", brandName: "鲁西化肥", productName: "硫基复合肥 15-15-15", spec: "50kg/袋", unit: "袋", unitPrice: 182, quantity: 60 },
      { date: dateOffset(-5), supplier: "先正达区域代理", brandName: "先正达", productName: "苯醚甲环唑", spec: "100ml/瓶", unit: "瓶", unitPrice: 26, quantity: 120 },
      { date: dateOffset(-3), supplier: "史丹利农资站", brandName: "史丹利", productName: "高塔复合肥 18-18-18", spec: "50kg/袋", unit: "袋", unitPrice: 176, quantity: 45 },
      { date: dateOffset(-2), supplier: "拜耳作物科学", brandName: "拜耳", productName: "阿维菌素", spec: "200ml/瓶", unit: "瓶", unitPrice: 18, quantity: 90 },
      { date: dateOffset(-1), supplier: "金正大临沂经销处", brandName: "金正大化工", productName: "微生物菌剂", spec: "20kg/袋", unit: "袋", unitPrice: 48, quantity: 55 },
      { date: dateOffset(0), supplier: "鲁西化工", brandName: "鲁西化工", productName: "水溶肥 20-20-20", spec: "10kg/袋", unit: "袋", unitPrice: 68, quantity: 40 }
    ];
    for (const input of purchaseInputs) await insertPurchase(input);

    const saleInputs = [
      { date: dateOffset(-6), customer: { name: "张建国", phone: "13866553321", address: "花生种植合作社" }, paymentType: "credit", items: [
        { brandName: "金正大", productName: "控释肥 26-10-12", spec: "40kg/袋", quantity: 12, unitPrice: 145 }
      ], note: "春花生底肥" },
      { date: dateOffset(-5), customer: { name: "王秀兰", phone: "13685561234", address: "王庄村" }, paymentType: "cash", items: [
        { brandName: "先正达", productName: "苯醚甲环唑", spec: "100ml/瓶", quantity: 8, unitPrice: 32 }
      ] },
      { date: dateOffset(-4), customer: { name: "刘志强", phone: "13955447890", address: "刘楼村" }, paymentType: "credit", items: [
        { brandName: "鲁西", productName: "硫基复合肥 15-15-15", spec: "50kg/袋", quantity: 15, unitPrice: 205 },
        { brandName: "拜耳", productName: "阿维菌素", spec: "200ml/瓶", quantity: 6, unitPrice: 24 }
      ], note: "玉米追肥，月底结清" },
      { date: dateOffset(-2), customer: { name: "赵大勇", phone: "13766558812", address: "赵集村" }, paymentType: "credit", items: [
        { brandName: "史丹利", productName: "高塔复合肥 18-18-18", spec: "50kg/袋", quantity: 10, unitPrice: 198 }
      ] },
      { date: dateOffset(0), customer: { name: "陈小梅", phone: "15866551290", address: "陈庄家庭农场" }, paymentType: "credit", items: [
        { brandName: "金正大", productName: "微生物菌剂", spec: "20kg/袋", quantity: 8, unitPrice: 58 },
        { brandName: "鲁西化工", productName: "水溶肥 20-20-20", spec: "10kg/袋", quantity: 5, unitPrice: 82 }
      ], note: "花生田改良" }
    ];
    for (const input of saleInputs) await insertSale(input);

    const customers = await getAll("customers");
    const zhang = customers.find(item => item.normalizedName === normalizeName("张建国"));
    const liu = customers.find(item => item.normalizedName === normalizeName("刘志强"));
    if (zhang) {
      await addRecord("repayments", {
        date: dateOffset(-1),
        customerId: zhang.id,
        amount: 600,
        method: "微信",
        note: "先还一部分",
        createdAt: nowISO(),
        updatedAt: nowISO()
      });
    }
    if (liu) {
      await addRecord("repayments", {
        date: dateOffset(0),
        customerId: liu.id,
        amount: 1200,
        method: "现金",
        note: "当期结款",
        createdAt: nowISO(),
        updatedAt: nowISO()
      });
    }
    const products = await getAll("products");
    const microbe = products.find(item => item.normalizedName === normalizeName("微生物菌剂"));
    if (microbe) {
      microbe.safetyStock = 50;
      microbe.updatedAt = nowISO();
      await putRecord("products", microbe);
    }
  }

  async function mergeCustomers(primaryId, secondaryId) {
    if (!primaryId || !secondaryId || primaryId === secondaryId) throw new Error("合并客户参数无效");
    const [customers, sales, repayments] = await Promise.all([
      getAll("customers"),
      getAll("sales"),
      getAll("repayments")
    ]);
    const primary = customers.find(item => item.id === Number(primaryId));
    const secondary = customers.find(item => item.id === Number(secondaryId));
    if (!primary || !secondary) throw new Error("待合并客户不存在");
    primary.aliases = uniqueStrings([...(primary.aliases || []), secondary.name, ...(secondary.aliases || [])]);
    primary.phone = primary.phone || secondary.phone;
    primary.address = primary.address || secondary.address;
    primary.region = primary.region || secondary.region;
    primary.updatedAt = nowISO();
    await putRecord("customers", primary);
    const changedSales = sales.filter(item => item.customerId === secondary.id).map(item => ({
      ...item,
      customerId: primary.id,
      customerName: primary.name,
      updatedAt: nowISO()
    }));
    const changedRepayments = repayments.filter(item => item.customerId === secondary.id).map(item => ({
      ...item,
      customerId: primary.id,
      updatedAt: nowISO()
    }));
    await putMany("sales", changedSales);
    await putMany("repayments", changedRepayments);
    await deleteRecord("customers", secondary.id);
  }

  async function mergeBrands(primaryId, secondaryId) {
    if (!primaryId || !secondaryId || primaryId === secondaryId) throw new Error("合并品牌参数无效");
    const [brands, products, purchases, sales] = await Promise.all([
      getAll("brands"),
      getAll("products"),
      getAll("purchases"),
      getAll("sales")
    ]);
    const primary = brands.find(item => item.id === Number(primaryId));
    const secondary = brands.find(item => item.id === Number(secondaryId));
    if (!primary || !secondary) throw new Error("待合并品牌不存在");
    const primaryProducts = products.filter(item => item.brandId === primary.id);
    const secondaryProducts = products.filter(item => item.brandId === secondary.id);
    const productIdMap = new Map();
    for (const product of secondaryProducts) {
      const duplicate = primaryProducts.find(item =>
        item.normalizedName === product.normalizedName && item.spec === product.spec
      );
      if (duplicate) {
        productIdMap.set(product.id, duplicate.id);
        await deleteRecord("products", product.id);
      } else {
        productIdMap.set(product.id, product.id);
        product.brandId = primary.id;
        product.updatedAt = nowISO();
        await putRecord("products", product);
        primaryProducts.push(product);
      }
    }
    const changedPurchases = purchases
      .filter(item => item.brandId === secondary.id)
      .map(item => ({
        ...item,
        brandId: primary.id,
        productId: productIdMap.get(item.productId) || item.productId,
        updatedAt: nowISO()
      }));
    const changedSales = sales.map(sale => {
      let changed = false;
      const items = (sale.items || []).map(item => {
        if (item.brandId !== secondary.id) return item;
        changed = true;
        return {
          ...item,
          brandId: primary.id,
          brandName: primary.name,
          productId: productIdMap.get(item.productId) || item.productId
        };
      });
      return changed ? { ...sale, items, updatedAt: nowISO() } : null;
    }).filter(Boolean);
    await putMany("purchases", changedPurchases);
    await putMany("sales", changedSales);
    primary.aliases = uniqueStrings([...(primary.aliases || []), secondary.name, ...(secondary.aliases || [])]);
    primary.updatedAt = nowISO();
    await putRecord("brands", primary);
    await deleteRecord("brands", secondary.id);
  }

  async function deleteCustomerCascade(id) {
    const customerId = Number(id);
    const [customers, sales, repayments] = await Promise.all([
      getAll("customers"),
      getAll("sales"),
      getAll("repayments")
    ]);
    const customer = customers.find(item => item.id === customerId);
    if (!customer) throw new Error("客户不存在");
    const retainedSales = sales.filter(item => item.customerId === customerId);
    const retainedRepayments = repayments.filter(item => item.customerId === customerId);
    await deleteRecord("customers", customerId);
    return {
      retainedSales: retainedSales.length,
      retainedRepayments: retainedRepayments.length
    };
  }

  async function updateCustomerRegion(id, region) {
    const customer = await getById("customers", id);
    if (!customer) throw new Error("客户不存在");
    customer.region = safeText(region) || inferRegion(customer.address);
    customer.updatedAt = nowISO();
    await putRecord("customers", customer);
    return customer.region;
  }

  async function deleteBrandCascade(id, options = {}) {
    const brandId = Number(id);
    const [brands, products, purchases, sales] = await Promise.all([
      getAll("brands"),
      getAll("products"),
      getAll("purchases"),
      getAll("sales")
    ]);
    const brand = brands.find(item => item.id === brandId);
    if (!brand) throw new Error("品牌不存在");
    const syncRecords = options.syncRecords === true;
    const relatedPurchases = purchases.filter(item => item.brandId === brandId);
    const relatedProducts = products.filter(item => item.brandId === brandId);
    const relatedSales = sales.filter(sale => (sale.items || []).some(item => item.brandId === brandId));
    if (!syncRecords) {
      await deleteRecord("brands", brandId);
      return {
        syncedRecords: false,
        purchases: relatedPurchases.length,
        products: relatedProducts.length,
        sales: relatedSales.length,
        removedSales: 0
      };
    }
    let changedSales = 0;
    let removedSales = 0;
    for (const sale of sales) {
      if (!(sale.items || []).some(item => item.brandId === brandId)) continue;
      const remaining = sale.items.filter(item => item.brandId !== brandId);
      if (!remaining.length) {
        await deleteRecord("sales", sale.id);
        removedSales += 1;
      } else {
        await putRecord("sales", {
          ...sale,
          items: remaining,
          total: roundMoney(remaining.reduce((sum, item) => sum + num(item.amount), 0)),
          updatedAt: nowISO()
        });
        changedSales += 1;
      }
    }
    await deleteMany("purchases", relatedPurchases.map(item => item.id));
    await deleteMany("products", relatedProducts.map(item => item.id));
    await deleteRecord("brands", brandId);
    return {
      syncedRecords: true,
      purchases: relatedPurchases.length,
      products: relatedProducts.length,
      sales: changedSales,
      removedSales
    };
  }

  const ocrWorkerPromises = { normal: null, high: null };

  function optimizeOcrImage(dataUrl, highAccuracy = false) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onerror = () => reject(new Error("照片解析失败"));
      image.onload = () => {
        const maxDimension = highAccuracy ? 3600 : 2600;
        const minWidth = highAccuracy ? 1600 : 1200;
        const fitScale = Math.min(1, maxDimension / Math.max(image.width, image.height));
        const enhanceScale = Math.min(maxDimension / Math.max(image.width, image.height), minWidth / image.width);
        const scale = Math.max(fitScale, Math.min(1.5, enhanceScale));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d", { alpha: false });
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.filter = highAccuracy
          ? "grayscale(1) contrast(1.22) brightness(1.04)"
          : "grayscale(1) contrast(1.12) brightness(1.03)";
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", highAccuracy ? 0.97 : 0.94));
      };
      image.src = dataUrl;
    });
  }

  async function getOcrWorker(highAccuracy = false) {
    const workerKey = highAccuracy ? "high" : "normal";
    if (ocrWorkerPromises[workerKey]) return ocrWorkerPromises[workerKey];
    ocrWorkerPromises[workerKey] = (async () => {
      const logger = progress => {
        window.dispatchEvent(new CustomEvent("ocr-progress", {
          detail: {
            status: progress.status || "正在识别",
            progress: Number(progress.progress || 0)
          }
        }));
      };
      const createWorker = async config => {
        const module = await import(config.moduleUrl);
        const tesseract = module.default || module;
        if (typeof tesseract.createWorker !== "function") {
          throw new Error("OCR 模块导出格式不正确");
        }
        return tesseract.createWorker("chi_sim", tesseract.OEM?.LSTM_ONLY ?? 1, {
          workerPath: config.workerPath,
          corePath: config.corePath,
          langPath: config.langPath,
          logger
        });
      };
      try {
        return await createWorker({
          moduleUrl: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js",
          workerPath: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js",
          corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1",
          langPath: highAccuracy
            ? "https://cdn.jsdelivr.net/npm/@tesseract.js-data/chi_sim@1.0.0/4.0.0"
            : "https://cdn.jsdelivr.net/npm/@tesseract.js-data/chi_sim@1.0.0/4.0.0_best_int"
        });
      } catch {
        if (window.location.protocol === "file:") throw new Error("本地 OCR 组件加载失败");
        // CDN 不可用时改用同域静态 OCR 资源。
        return createWorker({
          moduleUrl: new URL("./ocr/vendor/tesseract.esm.min.js", document.baseURI).href,
          workerPath: new URL("./ocr/vendor/worker.min.js", document.baseURI).href,
          corePath: new URL("./ocr/vendor", document.baseURI).href,
          langPath: new URL("./ocr/lang", document.baseURI).href
        });
      }
    })().catch(error => {
      ocrWorkerPromises[workerKey] = null;
      throw error;
    });
    return ocrWorkerPromises[workerKey];
  }

  async function prepareOcr(highAccuracy = false) {
    return getOcrWorker(highAccuracy);
  }

  async function runOcr(dataUrl, options = {}) {
    const highAccuracy = options.highAccuracy === true;
    if ("TextDetector" in window) {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const detector = new window.TextDetector();
        const blocks = await detector.detect(blob);
        if (blocks.length) {
          return {
            text: blocks.map(block => block.rawValue).join("\n"),
            warning: ""
          };
        }
      } catch {
        // 浏览器原生识别不可用时继续尝试本地 WebAssembly OCR。
      }
    }
    try {
      const worker = await getOcrWorker(highAccuracy);
      const optimizedImage = await optimizeOcrImage(dataUrl, highAccuracy);
      const result = await worker.recognize(optimizedImage);
      const text = result?.data?.text || "";
      return {
        text,
        confidence: Number(result?.data?.confidence || 0),
        warning: text.length < 8 ? "可识别文字较少，请提高照片清晰度或使用手动文字录入" : ""
      };
    } catch (error) {
      throw new Error(`本地 OCR 组件加载失败：${error.message}`);
    }
  }

  function escapeXml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;")
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  }

  function wordRun(text, options = {}) {
    const bold = options.bold ? "<w:b/>" : "";
    const color = options.color ? `<w:color w:val="${options.color}"/>` : "";
    const size = options.size ? `<w:sz w:val="${options.size}"/><w:szCs w:val="${options.size}"/>` : "";
    return `<w:r><w:rPr>${bold}${color}${size}<w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/></w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
  }

  function wordParagraph(text, options = {}) {
    const align = options.align ? `<w:jc w:val="${options.align}"/>` : "";
    const spacing = options.spacing === false
      ? ""
      : `<w:spacing w:before="${options.before ?? 0}" w:after="${options.after ?? 100}" w:line="${options.line ?? 360}" w:lineRule="auto"/>`;
    const keepNext = options.keepNext ? "<w:keepNext/>" : "";
    const pageBreakBefore = options.pageBreakBefore ? "<w:pageBreakBefore/>" : "";
    return `<w:p><w:pPr>${keepNext}${pageBreakBefore}${spacing}${align}</w:pPr>${wordRun(text, options)}</w:p>`;
  }

  function wordCell(text, options = {}) {
    const width = options.width ? `<w:tcW w:w="${options.width}" w:type="dxa"/>` : "";
    const shade = options.background ? `<w:shd w:val="clear" w:color="auto" w:fill="${options.background}"/>` : "";
    return `<w:tc><w:tcPr>${width}${shade}<w:vAlign w:val="center"/></w:tcPr>${wordParagraph(text, {
      bold: options.bold,
      size: options.size || 18,
      align: options.align || "left",
      spacing: false,
      color: options.color
    })}</w:tc>`;
  }

  function wordTable(headers, rows, widths) {
    if (!rows.length) return wordParagraph("暂无数据", { color: "666666", after: 160 });
    const totalWidth = widths.reduce((sum, width) => sum + width, 0);
    const headerXml = headers.map((header, index) =>
      wordCell(header, {
        width: widths[index],
        bold: true,
        background: "2F4A3B",
        color: "FFFFFF",
        align: "center",
        size: 18
      })
    ).join("");
    const rowXml = rows.map(row => `<w:tr>${row.map((cell, index) =>
      wordCell(cell, { width: widths[index], size: 17, align: index === 0 ? "center" : "left" })
    ).join("")}</w:tr>`).join("");
    return `
      <w:tbl>
        <w:tblPr>
          <w:tblW w:w="${totalWidth}" w:type="dxa"/>
          <w:tblLayout w:type="fixed"/>
          <w:tblBorders>
            <w:top w:val="single" w:sz="4" w:color="B8C5B7"/>
            <w:left w:val="single" w:sz="4" w:color="B8C5B7"/>
            <w:bottom w:val="single" w:sz="4" w:color="B8C5B7"/>
            <w:right w:val="single" w:sz="4" w:color="B8C5B7"/>
            <w:insideH w:val="single" w:sz="4" w:color="D9E2D6"/>
            <w:insideV w:val="single" w:sz="4" w:color="D9E2D6"/>
          </w:tblBorders>
          <w:tblCellMar>
            <w:top w:w="80" w:type="dxa"/><w:left w:w="90" w:type="dxa"/>
            <w:bottom w:w="80" w:type="dxa"/><w:right w:w="90" w:type="dxa"/>
          </w:tblCellMar>
        </w:tblPr>
        <w:tblGrid>${widths.map(width => `<w:gridCol w:w="${width}"/>`).join("")}</w:tblGrid>
        <w:tr><w:trPr><w:tblHeader/></w:trPr>${headerXml}</w:tr>
        ${rowXml}
      </w:tbl>
    `;
  }

  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let index = 0; index < 256; index += 1) {
      let value = index;
      for (let bit = 0; bit < 8; bit += 1) {
        value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
      }
      table[index] = value >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  function concatBytes(parts) {
    const length = parts.reduce((sum, part) => sum + part.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    parts.forEach(part => {
      result.set(part, offset);
      offset += part.length;
    });
    return result;
  }

  function dosDateTime(date = new Date()) {
    return {
      time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
      date: ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
    };
  }

  function createZipBlob(entries) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    const stamp = dosDateTime();
    let offset = 0;
    entries.forEach(entry => {
      const name = encoder.encode(entry.name);
      const data = typeof entry.data === "string" ? encoder.encode(entry.data) : entry.data;
      const crc = crc32(data);
      const local = new Uint8Array(30);
      const localView = new DataView(local.buffer);
      localView.setUint32(0, 0x04034b50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, stamp.time, true);
      localView.setUint16(12, stamp.date, true);
      localView.setUint32(14, crc, true);
      localView.setUint32(18, data.length, true);
      localView.setUint32(22, data.length, true);
      localView.setUint16(26, name.length, true);
      localView.setUint16(28, 0, true);
      localParts.push(local, name, data);

      const central = new Uint8Array(46);
      const centralView = new DataView(central.buffer);
      centralView.setUint32(0, 0x02014b50, true);
      centralView.setUint16(4, 20, true);
      centralView.setUint16(6, 20, true);
      centralView.setUint16(8, 0x0800, true);
      centralView.setUint16(10, 0, true);
      centralView.setUint16(12, stamp.time, true);
      centralView.setUint16(14, stamp.date, true);
      centralView.setUint32(16, crc, true);
      centralView.setUint32(20, data.length, true);
      centralView.setUint32(24, data.length, true);
      centralView.setUint16(28, name.length, true);
      centralView.setUint16(30, 0, true);
      centralView.setUint16(32, 0, true);
      centralView.setUint16(34, 0, true);
      centralView.setUint16(36, 0, true);
      centralView.setUint32(38, 0, true);
      centralView.setUint32(42, offset, true);
      centralParts.push(central, name);
      offset += local.length + name.length + data.length;
    });
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array(22);
    const endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, entries.length, true);
    endView.setUint16(10, entries.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);
    endView.setUint16(20, 0, true);
    return new Blob([concatBytes([...localParts, ...centralParts, end])], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });
  }

  async function buildWordLedger(filters = {}) {
    const [customers, brands, products, purchases, sales, repayments, profile] = await Promise.all([
      getAll("customers"),
      getAll("brands"),
      getAll("products"),
      getAll("purchases"),
      getAll("sales"),
      getAll("repayments"),
      getSetting("profile")
    ]);
    const raw = { purchases, sales, repayments, customers, brands };
    const records = queryRecords(raw, filters);
    const purchaseRows = records.filter(item => item.recordType === "purchase");
    const saleRows = records.filter(item => item.recordType === "sale");
    const customerBalances = buildCustomerBalances(customers, sales, repayments);
    const inventory = buildInventory(products, brands, purchases, sales);
    const storeName = profile?.storeName || "炳丰农资经营部";
    const sectionValue = safeText(filters.sections);
    const sections = sectionValue
      ? sectionValue.split(",")
      : ["purchase", "sale", "debt", "customer", "region", "brand", "attachment"];
    const from = safeText(filters.from) || "起始日期";
    const to = safeText(filters.to) || todayISO();
    const totalPurchases = roundMoney(purchaseRows.reduce((sum, item) => sum + num(item.amount), 0));
    const totalSales = roundMoney(saleRows.reduce((sum, item) => sum + num(item.amount), 0));
    const totalDebt = roundMoney(customerBalances.reduce((sum, item) => sum + item.balance, 0));
    const brandMap = new Map(brands.map(item => [item.id, item.name]));
    const customerMap = new Map(customers.map(item => [item.id, item]));
    const body = [];

    body.push(wordParagraph(storeName, { bold: true, size: 44, color: "2F4A3B", align: "center", before: 900, after: 180 }));
    body.push(wordParagraph("农资进销存完整台账", { bold: true, size: 34, color: "2F4A3B", align: "center", after: 240 }));
    body.push(wordParagraph(`统计期间：${from} 至 ${to}`, { size: 22, color: "5E6F66", align: "center", after: 100 }));
    body.push(wordParagraph(`导出时间：${new Date().toLocaleString("zh-CN")}`, { size: 20, color: "5E6F66", align: "center", after: 600 }));
    body.push(wordTable(
      ["指标", "数值"],
      [
        ["进货金额", `¥ ${totalPurchases.toFixed(2)}`],
        ["销售金额", `¥ ${totalSales.toFixed(2)}`],
        ["当前客户欠款余额", `¥ ${totalDebt.toFixed(2)}`],
        ["进货记录", `${purchaseRows.length} 笔`],
        ["销售记录", `${saleRows.length} 笔`]
      ],
      [3000, 3000]
    ));

    if (sections.includes("purchase")) {
      body.push(wordParagraph("一、全部进货明细台账", { bold: true, size: 30, color: "2F4A3B", pageBreakBefore: true, after: 180 }));
      body.push(wordTable(
        ["日期", "供货商", "品牌", "货品", "规格", "数量", "单价", "金额"],
        purchaseRows.map(row => [
          row.date, row.party, row.brand, row.product, row.spec || "—",
          String(row.quantity), `¥${row.unitPrice.toFixed(2)}`, `¥${row.amount.toFixed(2)}`
        ]),
        [900, 1300, 1000, 1800, 1100, 750, 850, 1000]
      ));
    }

    if (sections.includes("sale")) {
      body.push(wordParagraph("二、全部销售出货台账", { bold: true, size: 30, color: "2F4A3B", pageBreakBefore: true, after: 180 }));
      body.push(wordTable(
        ["日期", "客户", "电话", "货品/品牌", "数量", "金额", "结算"],
        saleRows.map(row => [
          row.date, row.party, row.phone || "—", `${row.product} / ${row.brand}`,
          String(row.quantity), `¥${row.amount.toFixed(2)}`,
          row.paymentType === "credit" ? "赊账" : "现金"
        ]),
        [900, 1200, 1300, 2800, 800, 1100, 900]
      ));
    }

    if (sections.includes("debt")) {
      body.push(wordParagraph("三、全部客户欠款汇总表", { bold: true, size: 30, color: "2F4A3B", pageBreakBefore: true, after: 180 }));
      body.push(wordTable(
        ["客户", "电话", "累计消费", "赊账总额", "已还金额", "剩余欠款"],
        customerBalances.map(row => [
          row.name, row.phone || "—", `¥${row.totalSpent.toFixed(2)}`,
          `¥${row.creditTotal.toFixed(2)}`, `¥${row.paidTotal.toFixed(2)}`,
          `¥${row.balance.toFixed(2)}`
        ]),
        [1500, 1400, 1500, 1500, 1400, 1500]
      ));
    }

    if (sections.includes("customer")) {
      body.push(wordParagraph("四、客户独立欠款清单", { bold: true, size: 30, color: "2F4A3B", pageBreakBefore: true, after: 180 }));
      customerBalances.filter(row => row.creditTotal > 0 || row.paidTotal > 0).forEach(customer => {
        body.push(wordParagraph(
          `${customer.name}　剩余欠款 ¥${customer.balance.toFixed(2)}`,
          { bold: true, size: 24, color: "2F4A3B", before: 160, after: 100, keepNext: true }
        ));
        const creditRows = sales.filter(item => item.customerId === customer.id && item.paymentType === "credit");
        const repaymentRows = repayments.filter(item => item.customerId === customer.id);
        body.push(wordParagraph("赊账明细", { bold: true, size: 20, after: 60 }));
        body.push(wordTable(
          ["日期", "赊账金额", "备注"],
          creditRows.map(row => [row.date, `¥${row.total.toFixed(2)}`, row.note || "—"]),
          [1600, 1800, 4200]
        ));
        body.push(wordParagraph("还款明细", { bold: true, size: 20, before: 100, after: 60 }));
        body.push(wordTable(
          ["日期", "还款金额", "方式", "备注"],
          repaymentRows.map(row => [row.date, `¥${row.amount.toFixed(2)}`, row.method || "—", row.note || "—"]),
          [1500, 1600, 1400, 3100]
        ));
      });
    }

    if (sections.includes("region")) {
      body.push(wordParagraph("五、地区客户分组汇总", { bold: true, size: 30, color: "2F4A3B", pageBreakBefore: true, after: 180 }));
      const regionGroups = buildRegionGroups(customerBalances);
      body.push(wordTable(
        ["地区", "客户数", "累计消费", "赊账总额", "已还金额", "剩余欠款"],
        regionGroups.map(group => [
          group.region,
          String(group.customerCount),
          `¥${group.totalSpent.toFixed(2)}`,
          `¥${group.creditTotal.toFixed(2)}`,
          `¥${group.paidTotal.toFixed(2)}`,
          `¥${group.balance.toFixed(2)}`
        ]),
        [1700, 1000, 1700, 1700, 1700, 1700]
      ));
      regionGroups.forEach(group => {
        body.push(wordParagraph(
          `${group.region} · ${group.customerCount} 位客户 · 欠款 ¥${group.balance.toFixed(2)}`,
          { bold: true, size: 22, color: "2F4A3B", before: 180, after: 80, keepNext: true }
        ));
        body.push(wordTable(
          ["客户", "电话", "累计消费", "剩余欠款"],
          group.customers.map(customer => [
            customer.name,
            customer.phone || "—",
            `¥${customer.totalSpent.toFixed(2)}`,
            `¥${customer.balance.toFixed(2)}`
          ]),
          [1800, 1700, 1900, 1900]
        ));
      });
    }

    if (sections.includes("brand")) {
      body.push(wordParagraph("六、各品牌进销存汇总", { bold: true, size: 30, color: "2F4A3B", pageBreakBefore: true, after: 180 }));
      const brandData = brands.map(brand => {
        const purchaseList = purchases.filter(item => item.brandId === brand.id);
        const saleItems = sales.flatMap(item => item.items || []).filter(item => item.brandId === brand.id);
        const purchaseAmount = roundMoney(purchaseList.reduce((sum, item) => sum + num(item.total), 0));
        const saleAmount = roundMoney(saleItems.reduce((sum, item) => sum + num(item.amount), 0));
        return {
          name: brand.name,
          purchaseAmount,
          saleAmount,
          grossProfit: roundMoney(saleAmount - purchaseAmount)
        };
      });
      body.push(wordTable(
        ["品牌", "进货金额", "销售金额", "毛利参考"],
        brandData.map(row => [
          row.name, `¥${row.purchaseAmount.toFixed(2)}`,
          `¥${row.saleAmount.toFixed(2)}`, `¥${row.grossProfit.toFixed(2)}`
        ]),
        [2200, 2200, 2200, 2200]
      ));
      body.push(wordParagraph("七、货品实时库存明细", { bold: true, size: 28, color: "2F4A3B", before: 260, after: 150, keepNext: true }));
      body.push(wordTable(
        ["品牌", "货品", "规格", "进货", "出货", "剩余库存", "安全线"],
        inventory.map(row => [
          row.brandName, row.productName, row.spec || "—", String(row.purchased),
          String(row.sold), String(row.stock), String(row.safetyStock)
        ]),
        [1300, 2200, 1400, 1000, 1000, 1200, 1000]
      ));
    }

    if (sections.includes("attachment")) {
      body.push(wordParagraph("八、图片凭证附件清单", { bold: true, size: 30, color: "2F4A3B", pageBreakBefore: true, after: 180 }));
      const attachmentRows = [];
      purchases.forEach(record => {
        (record.attachments || []).forEach(file => attachmentRows.push({
          date: record.date,
          type: "进货凭证",
          id: record.id,
          name: file.name || "图片凭证"
        }));
      });
      sales.forEach(record => {
        (record.attachments || []).forEach(file => attachmentRows.push({
          date: record.date,
          type: "销售凭证",
          id: record.id,
          name: file.name || "图片凭证"
        }));
      });
      body.push(wordTable(
        ["日期", "业务类型", "单据编号", "附件文件"],
        attachmentRows.map(row => [row.date, row.type, String(row.id), row.name]),
        [1500, 1800, 1500, 4500]
      ));
    }

    body.push(wordParagraph(
      "本台账由浏览器本地数据自动生成，原始数据和图片凭证保存在当前设备 IndexedDB 中。",
      { size: 18, color: "6B756F", before: 300, align: "center" }
    ));

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
        xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
        <w:body>
          ${body.join("")}
          <w:sectPr>
            <w:pgSz w:w="11906" w:h="16838"/>
            <w:pgMar w:top="900" w:right="850" w:bottom="900" w:left="850" w:header="500" w:footer="500" w:gutter="0"/>
            <w:cols w:space="720"/>
            <w:docGrid w:linePitch="312"/>
          </w:sectPr>
        </w:body>
      </w:document>`;
    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:docDefaults>
          <w:rPrDefault><w:rPr>
            <w:rFonts w:ascii="Microsoft YaHei" w:eastAsia="Microsoft YaHei" w:hAnsi="Microsoft YaHei"/>
            <w:sz w:val="21"/><w:szCs w:val="21"/>
          </w:rPr></w:rPrDefault>
          <w:pPrDefault><w:pPr><w:spacing w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault>
        </w:docDefaults>
        <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
          <w:name w:val="Normal"/><w:qFormat/>
        </w:style>
      </w:styles>`;
    const entries = [
      {
        name: "[Content_Types].xml",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
          <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
          <Default Extension="xml" ContentType="application/xml"/>
          <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
          <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
          <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
          <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
          <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
        </Types>`
      },
      {
        name: "_rels/.rels",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
          <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
          <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
          <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
        </Relationships>`
      },
      {
        name: "word/_rels/document.xml.rels",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
          <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
          <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
        </Relationships>`
      },
      { name: "word/document.xml", data: documentXml },
      { name: "word/styles.xml", data: stylesXml },
      {
        name: "word/settings.xml",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
          <w:defaultTabStop w:val="420"/><w:characterSpacingControl w:val="doNotCompress"/>
        </w:settings>`
      },
      {
        name: "docProps/core.xml",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
          xmlns:dc="http://purl.org/dc/elements/1.1/"
          xmlns:dcterms="http://purl.org/dc/terms/"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
          <dc:title>农资进销存完整台账</dc:title>
          <dc:creator>炳丰农资进销存</dc:creator>
          <dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString()}</dcterms:created>
        </cp:coreProperties>`
      },
      {
        name: "docProps/app.xml",
        data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
          <Application>炳丰农资进销存</Application>
        </Properties>`
      }
    ];
    return {
      blob: createZipBlob(entries),
      filename: `炳丰农资台账-${todayISO()}.docx`
    };
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadWord(filters = {}) {
    const result = await buildWordLedger(filters);
    triggerDownload(result.blob, result.filename);
    return result.filename;
  }

  async function downloadBackup() {
    const result = { app: "炳丰农资进销存", version: 2, exportedAt: nowISO(), stores: {} };
    for (const storeName of STORE_NAMES) result.stores[storeName] = await getAll(storeName);
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json;charset=utf-8" });
    triggerDownload(blob, `炳丰农资数据备份-${todayISO()}.json`);
  }

  function validateBackupData(payload) {
    if (!payload || typeof payload !== "object") throw new Error("备份文件格式不正确");
    if (!payload.stores || typeof payload.stores !== "object") throw new Error("备份文件缺少 stores 数据");
    const requiredStores = ["customers", "brands", "products", "purchases", "sales", "repayments"];
    requiredStores.forEach(storeName => {
      if (!Array.isArray(payload.stores[storeName])) {
        throw new Error(`备份文件缺少 ${storeName} 数据`);
      }
    });
    if (payload.stores.settings && !Array.isArray(payload.stores.settings)) {
      throw new Error("备份文件中的 settings 数据格式错误");
    }
    if (payload.stores.priceCache && !Array.isArray(payload.stores.priceCache)) {
      throw new Error("备份文件中的 priceCache 数据格式错误");
    }
    return requiredStores;
  }

  async function importBackup(jsonText) {
    let payload;
    try {
      payload = JSON.parse(jsonText);
    } catch {
      throw new Error("无法解析备份文件，请选择本系统导出的 JSON 备份");
    }
    const dataStores = validateBackupData(payload);
    const db = await openDatabase();
    const importedSettings = payload.stores.settings || [];
    const importStores = [...dataStores, "priceCache"];
    const allStores = [...importStores, "settings"];
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(allStores, "readwrite");
      const ensureStore = name => transaction.objectStore(name);
      importStores.forEach(storeName => {
        const store = ensureStore(storeName);
        store.clear();
        (payload.stores[storeName] || []).forEach(record => store.put(record));
      });
      const settingsStore = ensureStore("settings");
      settingsStore.clear();
      importedSettings.forEach(setting => settingsStore.put(setting));
      if (!importedSettings.some(setting => setting.key === "profile")) {
        settingsStore.put({
          key: "profile",
          storeName: "炳丰农资经营部",
          ownerName: "李老板",
          phone: "",
          updatedAt: nowISO()
        });
      }
      settingsStore.put({ key: "seedDisabled", value: true, updatedAt: nowISO() });
      transaction.oncomplete = () => resolve({
        customers: payload.stores.customers.length,
        purchases: payload.stores.purchases.length,
        sales: payload.stores.sales.length,
        repayments: payload.stores.repayments.length
      });
      transaction.onerror = () => reject(transaction.error || new Error("备份恢复失败"));
      transaction.onabort = () => reject(transaction.error || new Error("备份恢复已中止"));
    });
  }

  async function clearAllTestData(confirmation) {
    if (confirmation !== "清空全部") {
      throw new Error("清空确认文字不正确");
    }
    for (const storeName of ["customers", "brands", "products", "purchases", "sales", "repayments"]) {
      await clearStore(storeName);
    }
    await putSetting({ key: "seedDisabled", value: true, updatedAt: nowISO() });
  }

  let initializePromise = null;

  async function backfillPriceCache() {
    const done = await getSetting("priceCacheBackfilled");
    if (done?.value) return;
    const [purchases, sales] = await Promise.all([getAll("purchases"), getAll("sales")]);
    const rows = [
      ...purchases.map(item => ({
        date: item.date,
        productName: item.productName,
        price: item.unitPrice
      })),
      ...sales.flatMap(sale => (sale.items || []).map(item => ({
        date: sale.date,
        productName: item.productName,
        price: item.unitPrice
      })))
    ].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    for (const row of rows) await upsertPriceCache(row.productName, row.price);
    await putSetting({ key: "priceCacheBackfilled", value: true, updatedAt: nowISO() });
  }

  async function initialize() {
    if (initializePromise) return initializePromise;
    initializePromise = (async () => {
      await openDatabase();
      await seedDemoData();
      await backfillPriceCache();
    })();
    return initializePromise;
  }

  async function request(path, options = {}) {
    await initialize();
    const [pathname, queryString = ""] = String(path).split("?");
    const searchParams = new URLSearchParams(queryString);
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};

    if (pathname === "/api/health" && method === "GET") {
      return { ok: true, database: "IndexedDB", ocr: "浏览器本机识别" };
    }
    if (pathname === "/api/snapshot" && method === "GET") {
      return { ok: true, data: await getSnapshot() };
    }
    if (pathname === "/api/records" && method === "GET") {
      const [customers, brands, purchases, sales, repayments] = await Promise.all([
        getAll("customers"),
        getAll("brands"),
        getAll("purchases"),
        getAll("sales"),
        getAll("repayments")
      ]);
      return {
        ok: true,
        data: queryRecords({ purchases, sales, repayments, customers, brands }, {
          from: searchParams.get("from") || "",
          to: searchParams.get("to") || "",
          type: searchParams.get("type") || "",
          keyword: searchParams.get("keyword") || "",
          debtOnly: searchParams.get("debtOnly") || ""
        })
      };
    }

    const recordDetailMatch = pathname.match(/^\/api\/records\/(purchase|sale|repayment)\/(\d+)$/);
    if (recordDetailMatch && method === "GET") {
      return { ok: true, data: await getRecordDetail(recordDetailMatch[1], Number(recordDetailMatch[2])) };
    }

    if (pathname === "/api/purchases" && method === "POST") {
      return { ok: true, id: await insertPurchase(body) };
    }
    const purchaseMatch = pathname.match(/^\/api\/purchases\/(\d+)$/);
    if (purchaseMatch && method === "PUT") {
      await updatePurchase(Number(purchaseMatch[1]), body);
      return { ok: true };
    }
    if (purchaseMatch && method === "DELETE") {
      await deleteRecord("purchases", Number(purchaseMatch[1]));
      return { ok: true };
    }

    if (pathname === "/api/sales" && method === "POST") {
      return { ok: true, id: await insertSale(body) };
    }
    const saleMatch = pathname.match(/^\/api\/sales\/(\d+)$/);
    if (saleMatch && method === "PUT") {
      await updateSale(Number(saleMatch[1]), body);
      return { ok: true };
    }
    if (saleMatch && method === "DELETE") {
      await deleteRecord("sales", Number(saleMatch[1]));
      return { ok: true };
    }

    if (pathname === "/api/repayments" && method === "POST") {
      const customerId = Number(body.customerId);
      const amount = roundMoney(body.amount);
      if (!customerId || amount <= 0) throw new Error("请选择客户并填写有效还款金额");
      const id = await addRecord("repayments", {
        date: safeText(body.date) || todayISO(),
        customerId,
        amount,
        method: safeText(body.method) || "现金",
        note: safeText(body.note),
        createdAt: nowISO(),
        updatedAt: nowISO()
      });
      return { ok: true, id };
    }
    const repaymentMatch = pathname.match(/^\/api\/repayments\/(\d+)$/);
    if (repaymentMatch && method === "PUT") {
      const id = Number(repaymentMatch[1]);
      const old = await getById("repayments", id);
      if (!old) throw new Error("还款记录不存在");
      const amount = roundMoney(body.amount || old.amount);
      if (amount <= 0) throw new Error("还款金额无效");
      await putRecord("repayments", {
        ...old,
        date: safeText(body.date) || old.date,
        customerId: Number(body.customerId || old.customerId),
        amount,
        method: safeText(body.method) || old.method || "现金",
        note: safeText(body.note),
        updatedAt: nowISO()
      });
      return { ok: true };
    }
    if (repaymentMatch && method === "DELETE") {
      await deleteRecord("repayments", Number(repaymentMatch[1]));
      return { ok: true };
    }

    if (pathname === "/api/uploads" && method === "POST") {
      return { ok: true, url: body.dataUrl, name: body.name || "图片凭证" };
    }

    if (pathname === "/api/price-cache" && method === "GET") {
      return { ok: true, data: await getAll("priceCache") };
    }
    if (pathname === "/api/price-cache" && method === "POST") {
      const record = await upsertPriceCache(body.productName, body.price);
      return { ok: true, data: record };
    }

    if (pathname === "/api/ocr" && method === "POST") {
      const result = await runOcr(body.dataUrl, { highAccuracy: body.highAccuracy === true });
      return { ok: true, ...result };
    }

    const customerDetailMatch = pathname.match(/^\/api\/customers\/(\d+)$/);
    if (customerDetailMatch && method === "GET") {
      const customerId = Number(customerDetailMatch[1]);
      const [customers, sales, repayments] = await Promise.all([
        getAll("customers"),
        getAll("sales"),
        getAll("repayments")
      ]);
      const customer = buildCustomerBalances(customers, sales, repayments)
        .find(item => item.id === customerId);
      if (!customer) throw new Error("客户不存在");
      return {
        ok: true,
        data: {
          ...customer,
          sales: sales.filter(item => item.customerId === customerId),
          repayments: repayments.filter(item => item.customerId === customerId)
        }
      };
    }
    if (customerDetailMatch && method === "PUT") {
      const region = await updateCustomerRegion(Number(customerDetailMatch[1]), body.region);
      return { ok: true, region };
    }
    if (customerDetailMatch && method === "DELETE") {
      return { ok: true, impact: await deleteCustomerCascade(Number(customerDetailMatch[1])) };
    }

    if (pathname === "/api/customers/merge" && method === "POST") {
      await mergeCustomers(Number(body.primaryId), Number(body.secondaryId));
      return { ok: true };
    }

    const brandDetailMatch = pathname.match(/^\/api\/brands\/(\d+)$/);
    if (brandDetailMatch && method === "DELETE") {
      return {
        ok: true,
        impact: await deleteBrandCascade(Number(brandDetailMatch[1]), {
          syncRecords: body.syncRecords === true
        })
      };
    }

    if (pathname === "/api/brands/merge" && method === "POST") {
      await mergeBrands(Number(body.primaryId), Number(body.secondaryId));
      return { ok: true };
    }

    if (pathname === "/api/reset" && method === "POST") {
      await clearAllTestData(body.confirmation);
      return { ok: true };
    }

    throw new Error("本地功能接口不存在");
  }

  window.StaticLedgerAPI = {
    request,
    initialize,
    prepareOcr,
    downloadWord,
    downloadBackup,
    importBackup,
    validateBackupData,
    buildWordLedger,
    getSnapshot,
    version: 2
  };
})();




