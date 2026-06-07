import { PrismaClient, UserRole, ProductStatus, ProductCondition } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import slugify from 'slugify';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ── Users ──
  const adminPassword = await bcrypt.hash('Admin123!', 12);
  const buyerPassword = await bcrypt.hash('Buyer123!', 12);
  const sellerPassword = await bcrypt.hash('Seller123!', 12);

  const employeePassword = await bcrypt.hash('Employee123!', 12);
  const marwanPassword = await bcrypt.hash('Marwan123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@electronmarketplace.com' },
    update: {},
    create: {
      email: 'admin@electronmarketplace.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'Super',
      role: UserRole.ADMIN,
      emailVerified: true,
      referralCode: 'ADMIN2026',
    },
  });

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@test.com' },
    update: {},
    create: {
      email: 'buyer@test.com',
      passwordHash: buyerPassword,
      firstName: 'Jean',
      lastName: 'Dupont',
      phone: '0612345678',
      role: UserRole.BUYER,
      emailVerified: true,
      referralCode: 'BUYER2026',
      loyaltyPoints: 150,
    },
  });

  const seller = await prisma.user.upsert({
    where: { email: 'seller@test.com' },
    update: {},
    create: {
      email: 'seller@test.com',
      passwordHash: sellerPassword,
      firstName: 'Pierre',
      lastName: 'Martin',
      phone: '0687654321',
      bio: 'Vendeur professionnel de produits électroniques depuis 10 ans.',
      role: UserRole.SELLER,
      emailVerified: true,
      referralCode: 'SELLER2026',
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: 'employee@test.com' },
    update: {},
    create: {
      email: 'employee@test.com',
      passwordHash: employeePassword,
      firstName: 'Emma',
      lastName: 'Leroy',
      role: UserRole.EMPLOYEE,
      emailVerified: true,
      referralCode: 'EMPLOYEE2026',
    },
  });

  await prisma.user.upsert({
    where: { email: 'marwan.elmaimouni@example.com' },
    update: {},
    create: {
      email: 'marwan.elmaimouni@example.com',
      passwordHash: marwanPassword,
      firstName: 'Marwan',
      lastName: 'El-Maimouni',
      role: UserRole.ADMIN,
      emailVerified: true,
      referralCode: 'MARWAN2026',
    },
  });

  await prisma.sellerVerification.upsert({
    where: { userId: seller.id },
    update: {},
    create: {
      userId: seller.id,
      iban: 'FR7630001007941234567890185',
      idDocumentUrl: 'https://example.com/id-doc.pdf',
      status: 'APPROVED',
      verifiedAt: new Date(),
    },
  });

  // ── Address ──
  await prisma.address.create({
    data: {
      userId: buyer.id,
      label: 'Domicile',
      firstName: 'Jean',
      lastName: 'Dupont',
      line1: '15 Rue de la Paix',
      city: 'Paris',
      postalCode: '75002',
      country: 'FR',
      phone: '0612345678',
      isDefault: true,
    },
  });

  // ── Categories ──
  const electronics = await prisma.category.upsert({
    where: { slug: 'electronique' },
    update: { name: 'Électronique', description: 'Tous les produits électroniques', icon: 'Zap', sortOrder: 1 },
    create: {
      name: 'Électronique', slug: 'electronique', description: 'Tous les produits électroniques',
      icon: 'Zap', sortOrder: 1,
    },
  });

  const smartphones = await prisma.category.upsert({
    where: { slug: 'smartphones' },
    update: { name: 'Smartphones', description: 'Téléphones intelligents', icon: 'Smartphone', parentId: electronics.id, sortOrder: 1 },
    create: {
      name: 'Smartphones', slug: 'smartphones', description: 'Téléphones intelligents',
      icon: 'Smartphone', parentId: electronics.id, sortOrder: 1,
    },
  });

  const laptops = await prisma.category.upsert({
    where: { slug: 'ordinateurs-portables' },
    update: { name: 'Ordinateurs Portables', description: 'Laptops et notebooks', icon: 'Laptop', parentId: electronics.id, sortOrder: 2 },
    create: {
      name: 'Ordinateurs Portables', slug: 'ordinateurs-portables', description: 'Laptops et notebooks',
      icon: 'Laptop', parentId: electronics.id, sortOrder: 2,
    },
  });

  const audio = await prisma.category.upsert({
    where: { slug: 'audio' },
    update: { name: 'Audio', description: 'Casques, écouteurs, enceintes', icon: 'Headphones', parentId: electronics.id, sortOrder: 3 },
    create: {
      name: 'Audio', slug: 'audio', description: 'Casques, écouteurs, enceintes',
      icon: 'Headphones', parentId: electronics.id, sortOrder: 3,
    },
  });

  // ── Dynamic Attributes ──
  const ramAttr = await prisma.dynamicAttribute.upsert({
    where: { categoryId_slug: { categoryId: smartphones.id, slug: 'ram' } },
    update: { name: 'RAM', type: 'SELECT', unit: 'GB', options: ['4', '6', '8', '12', '16'], sortOrder: 1 },
    create: {
      categoryId: smartphones.id, name: 'RAM', slug: 'ram', type: 'SELECT',
      unit: 'GB', options: ['4', '6', '8', '12', '16'], sortOrder: 1,
    },
  });

  const storageAttr = await prisma.dynamicAttribute.upsert({
    where: { categoryId_slug: { categoryId: smartphones.id, slug: 'stockage' } },
    update: { name: 'Stockage', type: 'SELECT', unit: 'GB', options: ['64', '128', '256', '512', '1024'], sortOrder: 2 },
    create: {
      categoryId: smartphones.id, name: 'Stockage', slug: 'stockage', type: 'SELECT',
      unit: 'GB', options: ['64', '128', '256', '512', '1024'], sortOrder: 2,
    },
  });

  const screenAttr = await prisma.dynamicAttribute.upsert({
    where: { categoryId_slug: { categoryId: smartphones.id, slug: 'taille-ecran' } },
    update: { name: 'Taille écran', type: 'NUMBER', unit: 'pouces', sortOrder: 3 },
    create: {
      categoryId: smartphones.id, name: 'Taille écran', slug: 'taille-ecran', type: 'NUMBER',
      unit: 'pouces', sortOrder: 3,
    },
  });

  // ── Products ──
  const products = [
    // ── Smartphones (18 products) ──
    { title: 'iPhone 15 Pro Max 256GB', description: '## iPhone 15 Pro Max\n\nLe smartphone le plus puissant d\'Apple avec la puce A17 Pro.\n\n### Caractéristiques :\n- Puce A17 Pro (3nm)\n- Écran Super Retina XDR 6.7"\n- Appareil photo 48MP\n- Titanium design\n- USB-C\n- Autonomie jusqu\'à 29h', shortDescription: 'Le meilleur smartphone Apple avec puce A17 Pro', price: 1599.99, compareAtPrice: 1799.99, stock: 50, sku: 'IPH-15PM-256-NOIR', gtin: '0194256789012', brand: 'Apple', model: 'iPhone 15 Pro Max', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['apple', 'iphone', '5g', 'premium'], specification: [{ key: 'Puce', value: 'A17 Pro' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '8 Go' }, { key: 'Écran', value: '6.7" Super Retina XDR' }, { key: 'Appareil photo', value: '48 MP' }, { key: 'Batterie', value: '29h vidéo' }, { key: 'Poids', value: '221g' }] },
    { title: 'Samsung Galaxy S24 Ultra', description: '## Samsung Galaxy S24 Ultra\n\nSmartphone Android ultime avec Galaxy AI et S Pen intégré.', shortDescription: 'Smartphone Android premium avec Galaxy AI', price: 1449.99, compareAtPrice: 1629.99, stock: 35, sku: 'S24-ULTRA-256-TITANIUM', gtin: '0194256789013', brand: 'Samsung', model: 'Galaxy S24 Ultra', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['samsung', 'galaxy', 'android', 'premium'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 3' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran', value: '6.8" Dynamic AMOLED' }, { key: 'Appareil photo', value: '200 MP' }, { key: 'Batterie', value: '5000 mAh' }, { key: 'S Pen', value: 'Intégré' }] },
    { title: 'Google Pixel 8 Pro 128GB', description: '## Google Pixel 8 Pro\n\nLe smartphone photo par excellence avec l\'IA Google.', shortDescription: 'Le roi de la photo mobile', price: 1099.99, compareAtPrice: 1199.99, stock: 40, sku: 'PIX8P-128-OBSIDIEN', gtin: '0194256789018', brand: 'Google', model: 'Pixel 8 Pro', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['google', 'pixel', 'android', 'photo'], specification: [{ key: 'Puce', value: 'Tensor G3' }, { key: 'Stockage', value: '128 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran', value: '6.7" LTPO OLED' }, { key: 'Appareil photo', value: '50 MP' }, { key: 'Batterie', value: '5050 mAh' }, { key: 'OS', value: 'Android 14' }] },
    { title: 'OnePlus 12 256GB', description: '## OnePlus 12\n\nSmartphone flagship avec charge ultra-rapide et écran 120Hz.', shortDescription: 'Flagship avec charge 100W', price: 899.99, stock: 45, sku: 'ONEP12-256-FLOWY', gtin: '0194256789019', brand: 'OnePlus', model: 'OnePlus 12', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['oneplus', 'android', 'charge-rapide'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 3' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '16 Go' }, { key: 'Écran', value: '6.82" AMOLED 120Hz' }, { key: 'Charge', value: '100W filaire' }, { key: 'Batterie', value: '5400 mAh' }] },
    { title: 'Xiaomi 14 Pro 512GB', description: '## Xiaomi 14 Pro\n\nLe flagship Xiaomi avec appareil photo Leica et écran 120Hz.', shortDescription: 'Flagship Xiaomi avec optiques Leica', price: 999.99, compareAtPrice: 1099.99, stock: 30, sku: 'XIA14P-512-NOIR', gtin: '0194256789020', brand: 'Xiaomi', model: '14 Pro', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['xiaomi', 'android', 'leica'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 3' }, { key: 'Stockage', value: '512 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran', value: '6.73" AMOLED 120Hz' }, { key: 'Appareil photo', value: '50 MP Leica' }, { key: 'Batterie', value: '4880 mAh' }] },
    { title: 'Samsung Galaxy Z Fold 6', description: '## Samsung Galaxy Z Fold 6\n\nLe smartphone pliant nouvelle génération.', shortDescription: 'Smartphone pliant premium', price: 2199.99, stock: 15, sku: 'Z-FOLD6-256-BLEU', gtin: '0194256789021', brand: 'Samsung', model: 'Galaxy Z Fold 6', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['samsung', 'fold', 'pliant', 'premium'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 3' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran int.', value: '7.6" AMOLED 120Hz' }, { key: 'Écran ext.', value: '6.3" AMOLED' }, { key: 'Batterie', value: '4400 mAh' }] },
    { title: 'iPhone 15 128GB', description: '## iPhone 15\n\nL\'iPhone 15 avec Dynamic Island et appareil photo 48MP.', shortDescription: 'iPhone 15 standard puissant', price: 999.99, stock: 80, sku: 'IPH15-128-BLEU', gtin: '0194256789022', brand: 'Apple', model: 'iPhone 15', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['apple', 'iphone', '5g'], specification: [{ key: 'Puce', value: 'A16 Bionic' }, { key: 'Stockage', value: '128 Go' }, { key: 'RAM', value: '6 Go' }, { key: 'Écran', value: '6.1" Super Retina XDR' }, { key: 'Appareil photo', value: '48 MP' }, { key: 'Batterie', value: '26h vidéo' }, { key: 'Poids', value: '171g' }] },
    { title: 'Samsung Galaxy A55 5G', description: '## Samsung Galaxy A55 5G\n\nSmartphone milieu de gamme performant avec écran Super AMOLED.', shortDescription: 'Le meilleur rapport qualité-prix Samsung', price: 449.99, compareAtPrice: 499.99, stock: 120, sku: 'A55-5G-128-NOIR', gtin: '0194256789023', brand: 'Samsung', model: 'Galaxy A55 5G', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['samsung', 'galaxy', '5g', 'milieu-gamme'], specification: [{ key: 'Puce', value: 'Exynos 1480' }, { key: 'Stockage', value: '128 Go' }, { key: 'RAM', value: '8 Go' }, { key: 'Écran', value: '6.6" Super AMOLED 120Hz' }, { key: 'Appareil photo', value: '50 MP' }, { key: 'Batterie', value: '5000 mAh' }] },
    { title: 'Nothing Phone 3 256GB', description: '## Nothing Phone 3\n\nDesign transparent iconique avec interface Glyph et performances premium.', shortDescription: 'Design transparent et performances', price: 749.99, stock: 60, sku: 'NOTH3-256-BLANC', gtin: '0194256789024', brand: 'Nothing', model: 'Phone 3', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['nothing', 'design', 'android', 'glyph'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 2' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran', value: '6.7" LTPO OLED 120Hz' }, { key: 'Interface', value: 'Glyph LED' }, { key: 'Batterie', value: '5000 mAh' }] },
    { title: 'iPhone 14 Pro Max 128GB', description: '## iPhone 14 Pro Max\n\nL\'excellent smartphone Apple avec Dynamic Island et puce A16.', shortDescription: 'iPhone premium abordable', price: 1299.99, compareAtPrice: 1499.99, stock: 25, sku: 'IPH14PM-128-VIOLET', gtin: '0194256789025', brand: 'Apple', model: 'iPhone 14 Pro Max', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['apple', 'iphone', 'premium'], specification: [{ key: 'Puce', value: 'A16 Bionic' }, { key: 'Stockage', value: '128 Go' }, { key: 'RAM', value: '6 Go' }, { key: 'Écran', value: '6.7" Super Retina XDR' }, { key: 'Appareil photo', value: '48 MP' }, { key: 'Batterie', value: '28h vidéo' }, { key: 'Dynamic Island', value: 'Oui' }] },
    { title: 'Samsung Galaxy S24+ 512GB', description: '## Samsung Galaxy S24+\n\nLe grand format de la gamme S24 avec Galaxy AI.', shortDescription: 'Grand format Galaxy avec IA', price: 1199.99, stock: 40, sku: 'S24P-512-MARBRE', gtin: '0194256789026', brand: 'Samsung', model: 'Galaxy S24+', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['samsung', 'galaxy', 'android', 'ia'], specification: [{ key: 'Puce', value: 'Exynos 2400' }, { key: 'Stockage', value: '512 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran', value: '6.7" Dynamic AMOLED 2X' }, { key: 'Galaxy AI', value: 'Oui' }, { key: 'Batterie', value: '4900 mAh' }] },
    { title: 'Fairphone 5 256GB', description: '## Fairphone 5\n\nLe smartphone éthique et réparable, conçu pour durer.', shortDescription: 'Smartphone éthique et réparable', price: 699.99, stock: 20, sku: 'FAIR5-256-TRANS', gtin: '0194256789027', brand: 'Fairphone', model: 'Fairphone 5', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['fairphone', 'ethique', 'reparable'], specification: [{ key: 'Puce', value: 'QCM 6490' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '8 Go' }, { key: 'Écran', value: '6.46" OLED 90Hz' }, { key: 'Réparabilité', value: '10/10 iFixit' }, { key: 'Batterie', value: '4200 mAh' }] },
    { title: 'Huawei P60 Pro 512GB', description: '## Huawei P60 Pro\n\nPhotographie exceptionnelle avec le système XMAGE et zoom ultra puissant.', shortDescription: 'Expert photo avec zoom périscope', price: 1199.99, compareAtPrice: 1399.99, stock: 10, sku: 'HWP60P-512-NOIR', gtin: '0194256789028', brand: 'Huawei', model: 'P60 Pro', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['huawei', 'photo', 'premium'], specification: [{ key: 'Puce', value: 'Snapdragon 8+ Gen 1' }, { key: 'Stockage', value: '512 Go' }, { key: 'RAM', value: '8 Go' }, { key: 'Écran', value: '6.67" LTPO OLED 120Hz' }, { key: 'Appareil photo', value: '48 MP XMAGE' }, { key: 'Zoom', value: '10x optique' }, { key: 'Batterie', value: '4815 mAh' }] },
    { title: 'Sony Xperia 1 VI 256GB', description: '## Sony Xperia 1 VI\n\nLe smartphone Sony avec écran 4K HDR et prise casque 3.5mm.', shortDescription: 'Smartphone multimedia avec 4K HDR', price: 1399.99, stock: 12, sku: 'XPERIA1VI-256-NOIR', gtin: '0194256789029', brand: 'Sony', model: 'Xperia 1 VI', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['sony', 'xperia', '4k', 'multimedia'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 3' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran', value: '6.5" 4K HDR OLED' }, { key: 'Prise jack', value: '3.5mm' }, { key: 'Batterie', value: '5000 mAh' }] },
    { title: 'Motorola Edge 50 Pro', description: '## Motorola Edge 50 Pro\n\nDesign courbé premium avec charge turbo 125W et appareil photo 50MP.', shortDescription: 'Design courbé et charge turbo', price: 799.99, stock: 55, sku: 'MOTO-E50P-256-GRIS', gtin: '0194256789030', brand: 'Motorola', model: 'Edge 50 Pro', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['motorola', 'android', 'charge-rapide'], specification: [{ key: 'Puce', value: 'Snapdragon 7 Gen 3' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran', value: '6.7" pOLED 144Hz' }, { key: 'Charge', value: '125W TurboPower' }, { key: 'Batterie', value: '4500 mAh' }] },
    { title: 'Asus Zenfone 11 Ultra', description: '## Asus Zenfone 11 Ultra\n\nLe smartphone compact et puissant avec écran 120Hz et processeur Snapdragon.', shortDescription: 'Smartphone compact premium', price: 899.99, stock: 18, sku: 'ZEN11U-256-NOIR', gtin: '0194256789031', brand: 'Asus', model: 'Zenfone 11 Ultra', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['asus', 'zenfone', 'compact', 'premium'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 3' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '16 Go' }, { key: 'Écran', value: '6.78" AMOLED 120Hz' }, { key: 'Batterie', value: '5500 mAh' }, { key: 'Poids', value: '224g' }] },
    { title: 'Oppo Find X7 Ultra 512GB', description: '## Oppo Find X7 Ultra\n\nLe flagship Oppo avec appareil photo quadruple 50MP et zoom 6x.', shortDescription: 'Flagship photo avec quadruple 50MP', price: 1299.99, stock: 8, sku: 'OPPO-FX7U-512-NOIR', gtin: '0194256789032', brand: 'Oppo', model: 'Find X7 Ultra', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['oppo', 'android', 'photo', 'premium'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 3' }, { key: 'Stockage', value: '512 Go' }, { key: 'RAM', value: '16 Go' }, { key: 'Écran', value: '6.82" AMOLED 120Hz' }, { key: 'Appareil photo', value: '4x 50MP' }, { key: 'Zoom', value: '6x optique' }, { key: 'Charge', value: '100W' }] },
    { title: 'Realme GT 6 256GB', description: '## Realme GT 6\n\nSmartphone gaming avec écran 144Hz et charge 150W.', shortDescription: 'Smartphone gaming et charge 150W', price: 649.99, stock: 65, sku: 'REAL-GT6-256-VERT', gtin: '0194256789033', brand: 'Realme', model: 'GT 6', categoryId: smartphones.id, condition: ProductCondition.NEW, tags: ['realme', 'gaming', 'charge-rapide'], specification: [{ key: 'Puce', value: 'Snapdragon 8 Gen 2' }, { key: 'Stockage', value: '256 Go' }, { key: 'RAM', value: '12 Go' }, { key: 'Écran', value: '6.78" AMOLED 144Hz' }, { key: 'Charge', value: '150W' }, { key: 'Batterie', value: '5500 mAh' }] },

    // ── Laptops (17 products) ──
    { title: 'MacBook Pro 14" M3 Pro', description: '## MacBook Pro 14"\n\nPerformance exceptionnelle avec la puce M3 Pro d\'Apple.', shortDescription: 'Laptop pro avec puce M3 Pro', price: 2299.99, stock: 20, sku: 'MBP-14-M3PRO-18-512', gtin: '0194256789014', brand: 'Apple', model: 'MacBook Pro 14"', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['apple', 'macbook', 'pro', 'm3'], specification: [{ key: 'Puce', value: 'M3 Pro' }, { key: 'RAM', value: '18 Go unifiée' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '14" Liquid Retina XDR' }, { key: 'Batterie', value: '17h' }, { key: 'Poids', value: '1.6kg' }] },
    { title: 'Dell XPS 15 OLED', description: '## Dell XPS 15\n\nLaptop premium avec écran OLED InfinityEdge.', shortDescription: 'Laptop 15" OLED ultra-premium', price: 1899.99, compareAtPrice: 2199.99, stock: 15, sku: 'DELL-XPS15-OLED-I7', gtin: '0194256789017', brand: 'Dell', model: 'XPS 15', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['dell', 'xps', 'laptop', 'oled'], specification: [{ key: 'Processeur', value: 'Intel Core i7-13700H' }, { key: 'RAM', value: '16 Go DDR5' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '15.6" 3.5K OLED' }, { key: 'Poids', value: '1.86kg' }] },
    { title: 'MacBook Air 15" M3', description: '## MacBook Air 15"\n\nLe MacBook Air le plus grand et le plus fin avec la puce M3.', shortDescription: 'MacBook Air grand format M3', price: 1699.99, stock: 40, sku: 'MBA-15-M3-8-256', gtin: '0194256789034', brand: 'Apple', model: 'MacBook Air 15"', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['apple', 'macbook', 'air', 'm3'], specification: [{ key: 'Puce', value: 'M3' }, { key: 'RAM', value: '8 Go unifiée' }, { key: 'Stockage', value: '256 Go SSD' }, { key: 'Écran', value: '15.3" Liquid Retina' }, { key: 'Batterie', value: '18h' }, { key: 'Poids', value: '1.51kg' }] },
    { title: 'Lenovo ThinkPad X1 Carbon Gen 12', description: '## Lenovo ThinkPad X1 Carbon\n\nL\'ultrabook professionnel ultra-léger et robuste.', shortDescription: 'Ultrabook pro carbone', price: 2149.99, stock: 12, sku: 'TP-X1C12-I7-16-512', gtin: '0194256789035', brand: 'Lenovo', model: 'ThinkPad X1 Carbon Gen 12', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['lenovo', 'thinkpad', 'pro', 'ultrabook'], specification: [{ key: 'Processeur', value: 'Intel Core i7-1365U' }, { key: 'RAM', value: '16 Go LPDDR5' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '14" 2.8K OLED' }, { key: 'Poids', value: '1.08kg' }, { key: 'Batterie', value: '15h' }] },
    { title: 'ASUS ROG Zephyrus G14', description: '## ASUS ROG Zephyrus G14\n\nLaptop gaming compact avec RTX 4070 et écran 165Hz.', shortDescription: 'Laptop gaming compact et puissant', price: 1999.99, stock: 22, sku: 'ROG-G14-RTX4070-16', gtin: '0194256789036', brand: 'ASUS', model: 'ROG Zephyrus G14', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['asus', 'rog', 'gaming', 'rtx'], specification: [{ key: 'Processeur', value: 'AMD Ryzen 9 7940HS' }, { key: 'GPU', value: 'RTX 4070 8GB' }, { key: 'RAM', value: '16 Go DDR5' }, { key: 'Stockage', value: '1 To SSD' }, { key: 'Écran', value: '14" QHD 165Hz' }, { key: 'Poids', value: '1.72kg' }] },
    { title: 'Microsoft Surface Laptop 6', description: '## Microsoft Surface Laptop 6\n\nL\'élégance Microsoft avec écran PixelSense tactile.', shortDescription: 'Laptop tactile élégant', price: 1499.99, stock: 30, sku: 'SURF-L6-I7-16-256', gtin: '0194256789037', brand: 'Microsoft', model: 'Surface Laptop 6', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['microsoft', 'surface', 'tactile', 'premium'], specification: [{ key: 'Processeur', value: 'Intel Core i7-1355U' }, { key: 'RAM', value: '16 Go LPDDR5x' }, { key: 'Stockage', value: '256 Go SSD' }, { key: 'Écran', value: '15" PixelSense 120Hz' }, { key: 'Poids', value: '1.56kg' }, { key: 'Batterie', value: '17h' }] },
    { title: 'Samsung Galaxy Book 3 Pro 360', description: '## Samsung Galaxy Book 3 Pro 360\n\nLaptop convertible 2-en-1 avec écran AMOLED et S Pen.', shortDescription: 'Convertible premium avec S Pen', price: 1799.99, stock: 14, sku: 'GB3P360-I7-16-512', gtin: '0194256789038', brand: 'Samsung', model: 'Galaxy Book 3 Pro 360', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['samsung', 'galaxy-book', 'convertible'], specification: [{ key: 'Processeur', value: 'Intel Core i7-1360P' }, { key: 'RAM', value: '16 Go LPDDR5' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '16" AMOLED 3K tactile' }, { key: 'S Pen', value: 'Inclus' }, { key: 'Poids', value: '1.66kg' }] },
    { title: 'HP Spectre x360 14', description: '## HP Spectre x360 14\n\nDesign premium avec écran OLED 2.8K et design convertible.', shortDescription: 'Convertible de luxe OLED', price: 1649.99, compareAtPrice: 1899.99, stock: 18, sku: 'HP-SPX360-I7-16-512', gtin: '0194256789039', brand: 'HP', model: 'Spectre x360 14', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['hp', 'spectre', 'convertible', 'oled'], specification: [{ key: 'Processeur', value: 'Intel Core i7-1355U' }, { key: 'RAM', value: '16 Go LPDDR4x' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '14" 2.8K OLED tactile' }, { key: 'Poids', value: '1.44kg' }, { key: 'Batterie', value: '16h' }] },
    { title: 'MacBook Pro 16" M3 Max', description: '## MacBook Pro 16"\n\nLa station de travail ultime avec la puce M3 Max.', shortDescription: 'Station de travail portable M3 Max', price: 3999.99, stock: 8, sku: 'MBP-16-M3MAX-48-1TB', gtin: '0194256789040', brand: 'Apple', model: 'MacBook Pro 16"', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['apple', 'macbook', 'pro', 'm3-max'], specification: [{ key: 'Puce', value: 'M3 Max' }, { key: 'RAM', value: '48 Go unifiée' }, { key: 'Stockage', value: '1 To SSD' }, { key: 'Écran', value: '16.2" Liquid Retina XDR' }, { key: 'Batterie', value: '22h' }, { key: 'Poids', value: '2.14kg' }] },
    { title: 'Acer Swift Go 14', description: '## Acer Swift Go 14\n\nUltrabook élégant avec écran OLED 2.8K et processeur Intel Core Ultra.', shortDescription: 'Ultrabook OLED abordable', price: 999.99, stock: 35, sku: 'ACER-SG14-ULTRA-16-512', gtin: '0194256789041', brand: 'Acer', model: 'Swift Go 14', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['acer', 'ultrabook', 'oled'], specification: [{ key: 'Processeur', value: 'Intel Core Ultra 7 155H' }, { key: 'RAM', value: '16 Go LPDDR5x' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '14" 2.8K OLED' }, { key: 'Poids', value: '1.32kg' }, { key: 'Batterie', value: '12h' }] },
    { title: 'Razer Blade 15', description: '## Razer Blade 15\n\nLaptop gaming premium avec châssis aluminium, RTX 4080 et écran 240Hz.', shortDescription: 'Laptop gaming premium', price: 2799.99, stock: 6, sku: 'RAZER-B15-RTX4080-16', gtin: '0194256789042', brand: 'Razer', model: 'Blade 15', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['razer', 'gaming', 'rtx', 'premium'], specification: [{ key: 'Processeur', value: 'Intel Core i9-13900H' }, { key: 'GPU', value: 'RTX 4080 12GB' }, { key: 'RAM', value: '16 Go DDR5' }, { key: 'Stockage', value: '1 To SSD' }, { key: 'Écran', value: '15.6" QHD 240Hz' }, { key: 'Poids', value: '2.01kg' }] },
    { title: 'LG Gram 17', description: '## LG Gram 17\n\nLe laptop 17" le plus léger du monde, seulement 1.35kg.', shortDescription: 'Laptop 17" ultra-léger', price: 1799.99, stock: 10, sku: 'LG-GRAM17-I7-16-512', gtin: '0194256789043', brand: 'LG', model: 'Gram 17', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['lg', 'gram', 'ultra-leger'], specification: [{ key: 'Processeur', value: 'Intel Core i7-1360P' }, { key: 'RAM', value: '16 Go LPDDR5' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '17" WQXGA IPS' }, { key: 'Poids', value: '1.35kg' }, { key: 'Batterie', value: '19h' }] },
    { title: 'Framework Laptop 13', description: '## Framework Laptop 13\n\nLaptop modulaire et réparable, chaque composant est remplaçable.', shortDescription: 'Laptop modulaire et réparable', price: 1399.99, stock: 25, sku: 'FW13-AMD-7840U-16-512', gtin: '0194256789044', brand: 'Framework', model: 'Laptop 13', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['framework', 'modulaire', 'reparable'], specification: [{ key: 'Processeur', value: 'AMD Ryzen 7 7840U' }, { key: 'RAM', value: '16 Go DDR5' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '13.5" 3:2 QHD' }, { key: 'Poids', value: '1.3kg' }, { key: 'Ports', value: '4x modules USB-C/A/HDMI' }] },
    { title: 'Microsoft Surface Pro 10', description: '## Microsoft Surface Pro 10\n\nLa tablette professionnelle qui remplace votre laptop.', shortDescription: 'Tablette pro 2-en-1', price: 1299.99, stock: 28, sku: 'SURF-P10-I7-16-256', gtin: '0194256789045', brand: 'Microsoft', model: 'Surface Pro 10', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['microsoft', 'surface', 'tablette', 'pro'], specification: [{ key: 'Processeur', value: 'Intel Core Ultra 7' }, { key: 'RAM', value: '16 Go LPDDR5x' }, { key: 'Stockage', value: '256 Go SSD' }, { key: 'Écran', value: '13" PixelSense 120Hz' }, { key: 'Poids', value: '895g (sans clavier)' }, { key: 'Batterie', value: '14h' }] },
    { title: 'ASUS ZenBook 14 OLED', description: '## ASUS ZenBook 14 OLED\n\nUltrabook élégant avec écran OLED 2.8K 120Hz et processeur Intel Core Ultra.', shortDescription: 'Ultrabook OLED élégant', price: 1199.99, stock: 32, sku: 'ZEN14-ULTRA-16-1TB', gtin: '0194256789046', brand: 'ASUS', model: 'ZenBook 14 OLED', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['asus', 'zenbook', 'ultrabook', 'oled'], specification: [{ key: 'Processeur', value: 'Intel Core Ultra 7 155H' }, { key: 'RAM', value: '16 Go LPDDR5x' }, { key: 'Stockage', value: '1 To SSD' }, { key: 'Écran', value: '14" 2.8K OLED 120Hz' }, { key: 'Poids', value: '1.2kg' }, { key: 'Batterie', value: '13h' }] },
    { title: 'Dell Inspiron 16 7640', description: '## Dell Inspiron 16 7640\n\nLaptop polyvalent 16" pour la famille avec écran 16:10.', shortDescription: 'Laptop familial 16" polyvalent', price: 1099.99, stock: 45, sku: 'INSP16-7640-I7-16-512', gtin: '0194256789047', brand: 'Dell', model: 'Inspiron 16 7640', categoryId: laptops.id, condition: ProductCondition.NEW, tags: ['dell', 'inspiron', 'familial'], specification: [{ key: 'Processeur', value: 'Intel Core i7-1355U' }, { key: 'RAM', value: '16 Go DDR4' }, { key: 'Stockage', value: '512 Go SSD' }, { key: 'Écran', value: '16" WUXGA IPS 16:10' }, { key: 'Poids', value: '1.83kg' }, { key: 'Batterie', value: '10h' }] },

    // ── Audio (15 products) ──
    { title: 'Sony WH-1000XM5 Casque Bluetooth', description: '## Sony WH-1000XM5\n\nLe meilleur casque à réduction de bruit active du marché.', shortDescription: 'Casque ANC sans fil premium', price: 399.99, compareAtPrice: 429.99, stock: 100, sku: 'SONY-WH1000XM5-NOIR', gtin: '0194256789015', brand: 'Sony', model: 'WH-1000XM5', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['sony', 'casque', 'bluetooth', 'anc'], specification: [{ key: 'Type', value: 'Bluetooth + ANC' }, { key: 'Autonomie', value: '40h' }, { key: 'Poids', value: '250g' }, { key: 'Codec', value: 'LDAC, AAC, SBC' }, { key: 'Charge', value: 'USB-C, charge rapide' }] },
    { title: 'Apple AirPods Pro 2', description: '## Apple AirPods Pro 2\n\nÉcouteurs sans fil avec réduction de bruit active et puce H2.', shortDescription: 'Écouteurs ANC avec puce H2', price: 279.99, stock: 150, sku: 'APP-AIRPODS-PRO2', gtin: '0194256789016', brand: 'Apple', model: 'AirPods Pro 2', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['apple', 'airpods', 'ecouteurs', 'bluetooth'], specification: [{ key: 'Puce', value: 'H2' }, { key: 'Autonomie', value: '6h (30h avec boîtier)' }, { key: 'ANC', value: 'Oui' }, { key: 'Spatial Audio', value: 'Oui' }, { key: 'Charge', value: 'MagSafe, USB-C, Qi' }] },
    { title: 'Bose QuietComfort Ultra', description: '## Bose QuietComfort Ultra\n\nLe meilleur casque Bose avec audio spatial et ANC légendaire.', shortDescription: 'Casque Bose avec audio spatial', price: 449.99, stock: 45, sku: 'BOSE-QC-ULTRA-NOIR', gtin: '0194256789048', brand: 'Bose', model: 'QuietComfort Ultra', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['bose', 'casque', 'anc', 'premium'], specification: [{ key: 'Type', value: 'Bluetooth + ANC' }, { key: 'Autonomie', value: '24h' }, { key: 'Audio spatial', value: 'Oui' }, { key: 'Poids', value: '252g' }, { key: 'Charge', value: 'USB-C, charge rapide' }] },
    { title: 'Sennheiser Momentum 4', description: '## Sennheiser Momentum 4\n\nCasque audiophile avec une qualité sonore exceptionnelle.', shortDescription: 'Casque audiophile haut de gamme', price: 349.99, stock: 30, sku: 'SENN-M4-NOIR', gtin: '0194256789049', brand: 'Sennheiser', model: 'Momentum 4', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['sennheiser', 'casque', 'audiophile', 'bluetooth'], specification: [{ key: 'Type', value: 'Bluetooth + ANC' }, { key: 'Autonomie', value: '60h' }, { key: 'Transducteur', value: '42mm' }, { key: 'Codec', value: 'aptX HD, AAC' }, { key: 'Poids', value: '293g' }] },
    { title: 'Samsung Galaxy Buds 3 Pro', description: '## Samsung Galaxy Buds 3 Pro\n\nÉcouteurs intra-auriculaires premium avec Galaxy AI et ANC adaptatif.', shortDescription: 'Écouteurs ANC avec Galaxy AI', price: 249.99, stock: 80, sku: 'SAMB3P-BLANC', gtin: '0194256789050', brand: 'Samsung', model: 'Galaxy Buds 3 Pro', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['samsung', 'ecouteurs', 'bluetooth', 'anc'], specification: [{ key: 'Type', value: 'Intra Bluetooth + ANC' }, { key: 'Autonomie', value: '6h (26h boîtier)' }, { key: 'Galaxy AI', value: 'Oui' }, { key: 'Charge', value: 'Qi, USB-C' }, { key: 'Poids', value: '5.4g/écouteur' }] },
    { title: 'Apple AirPods Max', description: '## Apple AirPods Max\n\nCasque circum-auriculaire haut de gamme Apple avec son exceptionnel.', shortDescription: 'Casque premium Apple', price: 629.99, stock: 20, sku: 'APP-AIRPODS-MAX-GRIS', gtin: '0194256789051', brand: 'Apple', model: 'AirPods Max', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['apple', 'casque', 'premium', 'bluetooth'], specification: [{ key: 'Type', value: 'Circum Bluetooth + ANC' }, { key: 'Autonomie', value: '20h' }, { key: 'Puce', value: 'H1' }, { key: 'Audio spatial', value: 'Oui' }, { key: 'Poids', value: '385g' }] },
    { title: 'Bose SoundLink Max', description: '## Bose SoundLink Max\n\nEnceinte Bluetooth portable puissante avec son 360°.', shortDescription: 'Enceinte Bluetooth portable', price: 299.99, stock: 55, sku: 'BOSE-SLM-NOIR', gtin: '0194256789052', brand: 'Bose', model: 'SoundLink Max', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['bose', 'enceinte', 'bluetooth', 'portable'], specification: [{ key: 'Type', value: 'Enceinte Bluetooth' }, { key: 'Autonomie', value: '20h' }, { key: 'Son 360°', value: 'Oui' }, { key: 'Étanchéité', value: 'IP67' }, { key: 'Poids', value: '1.1kg' }] },
    { title: 'Sony WF-1000XM5 Écouteurs', description: '## Sony WF-1000XM5\n\nLes meilleurs écouteurs intra-auriculaires ANC du marché.', shortDescription: 'Écouteurs ANC ultra-compacts', price: 299.99, stock: 70, sku: 'SONY-WF1000XM5-NOIR', gtin: '0194256789053', brand: 'Sony', model: 'WF-1000XM5', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['sony', 'ecouteurs', 'anc', 'compact'], specification: [{ key: 'Type', value: 'Intra Bluetooth + ANC' }, { key: 'Autonomie', value: '8h (24h boîtier)' }, { key: 'Codec', value: 'LDAC, AAC, SBC' }, { key: 'Poids', value: '5.9g/écouteur' }, { key: 'Charge', value: 'Qi, USB-C' }] },
    { title: 'Marshall Stanmore III', description: '## Marshall Stanmore III\n\nEnceinte connectée au design iconique Marshall avec son puissant.', shortDescription: 'Enceinte design Marshall', price: 379.99, stock: 25, sku: 'MARSH-STAN3-NOIR', gtin: '0194256789054', brand: 'Marshall', model: 'Stanmore III', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['marshall', 'enceinte', 'design', 'bluetooth'], specification: [{ key: 'Type', value: 'Enceinte Bluetooth/WiFi' }, { key: 'Puissance', value: '80W' }, { key: 'Bande', value: '2x 15W + 50W' }, { key: 'Connectique', value: 'HDMI, RCA, Jack' }, { key: 'Poids', value: '4.25kg' }] },
    { title: 'Sennheiser HD 660S2', description: '## Sennheiser HD 660S2\n\nCasque audiophile filaire ouvert pour une scène sonore exceptionnelle.', shortDescription: 'Casque audiophile filaire', price: 499.99, stock: 12, sku: 'SENN-HD660S2', gtin: '0194256789055', brand: 'Sennheiser', model: 'HD 660S2', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['sennheiser', 'casque', 'audiophile', 'filaire'], specification: [{ key: 'Type', value: 'Filaire ouvert' }, { key: 'Impédance', value: '300 ohms' }, { key: 'Transducteur', value: '42mm' }, { key: 'Réponse', value: '8Hz - 41kHz' }, { key: 'Poids', value: '263g' }, { key: 'Câble', value: 'Détachable 3m' }] },
    { title: 'JBL Flip 6', description: '## JBL Flip 6\n\nEnceinte Bluetooth portable puissante et étanche.', shortDescription: 'Enceinte portable étanche', price: 149.99, stock: 200, sku: 'JBL-FLIP6-NOIR', gtin: '0194256789056', brand: 'JBL', model: 'Flip 6', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['jbl', 'enceinte', 'bluetooth', 'etanche'], specification: [{ key: 'Type', value: 'Enceinte Bluetooth' }, { key: 'Autonomie', value: '12h' }, { key: 'Puissance', value: '30W' }, { key: 'Étanchéité', value: 'IP67' }, { key: 'Poids', value: '550g' }] },
    { title: 'Sony SRS-RA5000', description: '## Sony SRS-RA5000\n\nEnceinte connectée haut de gamme avec audio spatial 360 Reality Audio.', shortDescription: 'Enceinte audio spatiale premium', price: 699.99, stock: 8, sku: 'SONY-SRS-RA5000-NOIR', gtin: '0194256789057', brand: 'Sony', model: 'SRS-RA5000', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['sony', 'enceinte', 'audio-spatial', 'premium'], specification: [{ key: 'Type', value: 'Enceinte WiFi/Bluetooth' }, { key: '360RA', value: 'Oui' }, { key: 'Puissance', value: '165W' }, { key: 'Connectique', value: 'WiFi, BT, Jack, USB' }, { key: 'Poids', value: '5.2kg' }] },
    { title: 'Beats Studio Pro', description: '## Beats Studio Pro\n\nCasque premium Beats avec son spatial et compatibilité Apple/Android.', shortDescription: 'Casque Beats premium', price: 349.99, compareAtPrice: 399.99, stock: 35, sku: 'BEATS-STUDIO-PRO-NOIR', gtin: '0194256789058', brand: 'Beats', model: 'Studio Pro', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['beats', 'casque', 'bluetooth', 'anc'], specification: [{ key: 'Type', value: 'Bluetooth + ANC' }, { key: 'Autonomie', value: '40h' }, { key: 'Audio spatial', value: 'Oui' }, { key: 'Puce', value: 'Apple/Android' }, { key: 'Poids', value: '260g' }] },
    { title: 'Sonos Era 300', description: '## Sonos Era 300\n\nEnceinte connectée avec audio spatial Dolby Atmos et multiroom.', shortDescription: 'Enceinte multiroom Dolby Atmos', price: 499.99, stock: 15, sku: 'SONOS-ERA300-BLANC', gtin: '0194256789059', brand: 'Sonos', model: 'Era 300', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['sonos', 'enceinte', 'multiroom', 'dolby-atmos'], specification: [{ key: 'Type', value: 'Enceinte WiFi' }, { key: 'Dolby Atmos', value: 'Oui' }, { key: 'Multiroom', value: 'Oui' }, { key: 'Voix', value: 'Alexa, Sonos Voice' }, { key: 'Entrée', value: 'Line-in USB-C' }] },
    { title: 'Focal Bathys', description: '## Focal Bathys\n\nCasque Bluetooth audiophile français avec ANC et DAC intégré.', shortDescription: 'Casque audiophile français ANC', price: 799.99, stock: 5, sku: 'FOCAL-BATHYS-NOIR', gtin: '0194256789060', brand: 'Focal', model: 'Bathys', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['focal', 'casque', 'audiophile', 'french'], specification: [{ key: 'Type', value: 'Bluetooth + ANC + DAC' }, { key: 'Autonomie', value: '30h' }, { key: 'Transducteur', value: '40mm Mg/Al' }, { key: 'DAC', value: 'USB-C 24/192kHz' }, { key: 'Codec', value: 'aptX HD, AAC, SBC' }, { key: 'Poids', value: '350g' }] },
    { title: 'Nothing Ear 3', description: '## Nothing Ear 3\n\nÉcouteurs transparents au design iconique avec ANC et LDAC.', shortDescription: 'Écouteurs design transparent', price: 199.99, stock: 90, sku: 'NOTH-EAR3-TRANS', gtin: '0194256789061', brand: 'Nothing', model: 'Ear 3', categoryId: audio.id, condition: ProductCondition.NEW, tags: ['nothing', 'ecouteurs', 'design', 'anc'], specification: [{ key: 'Type', value: 'Intra Bluetooth + ANC' }, { key: 'Autonomie', value: '7h (32h boîtier)' }, { key: 'Codec', value: 'LDAC, AAC, SBC' }, { key: 'Design', value: 'Transparent' }, { key: 'Charge', value: 'Qi, USB-C' }] },
  ];

  for (const prod of products) {
    const slug = slugify(prod.title, { lower: true, strict: true }) + '-' + Math.random().toString(36).substring(2, 6);

    const product = await prisma.product.upsert({
      where: { sku: prod.sku },
      update: {
        title: prod.title, description: prod.description, price: prod.price,
        stock: prod.stock, status: ProductStatus.ACTIVE,
      },
      create: {
        sellerId: seller.id,
        categoryId: prod.categoryId,
        title: prod.title,
        slug,
        description: prod.description,
        shortDescription: prod.shortDescription,
        price: prod.price,
        compareAtPrice: prod.compareAtPrice || null,
        stock: prod.stock,
        sku: prod.sku,
        gtin: prod.gtin,
        brand: prod.brand,
        model: prod.model,
        condition: prod.condition,
        status: ProductStatus.ACTIVE,
        tags: prod.tags,
        specification: prod.specification as any,
        totalSold: Math.floor(Math.random() * 200),
        totalViews: Math.floor(Math.random() * 5000),
        averageRating: +(3.5 + Math.random() * 1.5).toFixed(1),
        totalReviews: Math.floor(Math.random() * 50),
        publishedAt: new Date(),
      },
    });

    // Primary image
    const existingImages = await prisma.productImage.count({ where: { productId: product.id } });
    if (existingImages === 0) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: `https://picsum.photos/seed/${slug}/800/800`,
          thumbnail: `https://picsum.photos/seed/${slug}/200/200`,
          alt: prod.title,
          isPrimary: true,
          sortOrder: 0,
        },
      });
    }

    // Dynamic attribute values
    if (prod.categoryId === smartphones.id) {
      await prisma.productAttributeValue.upsert({
        where: { productId_attributeId: { productId: product.id, attributeId: ramAttr.id } },
        update: { value: prod.title.includes('iPhone') ? '8' : '12' },
        create: { productId: product.id, attributeId: ramAttr.id, value: prod.title.includes('iPhone') ? '8' : '12' },
      });
      await prisma.productAttributeValue.upsert({
        where: { productId_attributeId: { productId: product.id, attributeId: storageAttr.id } },
        update: { value: '256' },
        create: { productId: product.id, attributeId: storageAttr.id, value: '256' },
      });
    }
  }

  // ── Reviews (skipped: require an order to link) ──
  // Reviews will be created through the API after orders are placed

  // ── Banners ──
  await prisma.banner.deleteMany();
  await prisma.banner.createMany({
    data: [
      {
        title: 'Nouveautés Smartphones',
        subtitle: 'Découvrez les derniers modèles 2026',
        imageUrl: 'https://picsum.photos/seed/banner1/1200/400',
        linkUrl: '/shop?category=smartphones',
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'Soldes d\'Été',
        subtitle: 'Jusqu\'à -40% sur une sélection de produits',
        imageUrl: 'https://picsum.photos/seed/banner2/1200/400',
        linkUrl: '/shop?sort=discount',
        sortOrder: 2,
        isActive: true,
      },
      {
        title: 'Audio Premium',
        subtitle: 'Casques et écouteurs haute-fidélité',
        imageUrl: 'https://picsum.photos/seed/banner3/1200/400',
        linkUrl: '/shop?category=audio',
        sortOrder: 3,
        isActive: true,
      },
    ],
  });

  // ── Coupons ──
  const couponCodes = ['BIENVENUE10', 'SUMMER20', 'LIVRAISON'];
  for (const code of couponCodes) {
    await prisma.couponUsage.deleteMany({ where: { coupon: { code } } });
    await prisma.coupon.deleteMany({ where: { code } });
  }
  await prisma.coupon.createMany({
    data: [
      {
        code: 'BIENVENUE10',
        description: '10€ de réduction pour les nouveaux clients',
        type: 'FIXED_AMOUNT',
        value: 10,
        minOrderAmount: 50,
        maxUses: 1000,
        isActive: true,
        expiresAt: new Date('2027-01-01'),
      },
      {
        code: 'SUMMER20',
        description: '20% de réduction sur tout le site',
        type: 'PERCENTAGE',
        value: 20,
        maxUses: 500,
        minOrderAmount: 100,
        isActive: true,
        expiresAt: new Date('2026-09-01'),
      },
      {
        code: 'LIVRAISON',
        description: 'Livraison offerte',
        type: 'FREE_SHIPPING',
        value: 0,
        maxUses: 2000,
        isActive: true,
        expiresAt: new Date('2026-12-31'),
      },
    ],
  });

  console.log('✅ Seed completed successfully!');
  console.log(`   - Users: ${await prisma.user.count()}`);
  console.log(`   - Categories: ${await prisma.category.count()}`);
  console.log(`   - Products: ${await prisma.product.count()}`);
  console.log(`   - Reviews: ${await prisma.review.count()}`);
  console.log(`   - Banners: ${await prisma.banner.count()}`);
  console.log(`   - Coupons: ${await prisma.coupon.count()}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
