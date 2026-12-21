/**
 * Demo seed data for AquaCraft Bathware & Hardware POS.
 * Provides realistic bilingual (English/Sinhala) categories, products,
 * package bundles, customers, invoices, and staff users with relative dates.
 */

export const DEMO_SCHEMA_VERSION = 1;

export interface DemoUser {
  id: number;
  username: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'CASHIER' | 'STAFF';
  active: boolean;
  password: string;
  createdAt: string;
}

export interface DemoCategory {
  id: string;
  name: string;
  nameSinhala: string;
  icon?: string;
  description?: string;
  usageCount: number;
  sortOrder: number;
  showInQuickInvoice: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DemoPackageItem {
  productId: string;
  name: string;
  qty: number;
}

export interface DemoProduct {
  id: string;
  no: string;
  searchKey: string;
  name: string;
  nameSinhala: string;
  nameSi: string;
  productCategory: string;
  categoryId: string;
  categorySi: string;
  barcode: string;
  cost: number;
  lastPrice: number;
  salesPrice: number;
  displayPrice: number;
  storeQty: number;
  salesType: string;
  status: 'Available' | 'Low Stock' | 'Out of Stock' | 'Discontinued';
  isPackage: boolean;
  packageItems?: DemoPackageItem[];
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DemoCustomer {
  id: string;
  name: string;
  nameSi?: string;
  nic?: string;
  phone: string;
  email: string;
  address: string;
  customerType: 'regular' | 'wholesale' | 'credit';
  loanBalance: number;
  creditLimit: number;
  createdAt: string;
  updatedAt: string;
}

export interface DemoCreditTransaction {
  id: string;
  customerId: string;
  invoiceId: string;
  type: 'loan_issued' | 'payment_received' | 'adjustment';
  amount: number;
  prevBalance: number;
  newBalance: number;
  description: string;
  createdAt: string;
}

export interface DemoInvoiceItem {
  id: string;
  productId: string;
  productName: string;
  productNameSi?: string;
  quantity: number;
  unitPrice: number;
  originalPrice?: number;
  discount?: number;
  total: number;
}

export interface DemoInvoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  cashierName: string;
  items: DemoInvoiceItem[];
  creditTransactions: DemoCreditTransaction[];
  subtotal: number;
  discount: number;
  discountType: 'percentage' | 'fixed' | 'none';
  discountValue?: number;
  enableTax?: boolean;
  taxRate?: number;
  tax: number;
  total: number;
  receivedAmount?: number;
  changeAmount?: number;
  issueDate: string;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue' | 'cancelled';
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'credit';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DemoDbState {
  schemaVersion: number;
  users: DemoUser[];
  categories: DemoCategory[];
  products: DemoProduct[];
  customers: DemoCustomer[];
  invoices: DemoInvoice[];
}

function daysAgo(days: number, hoursOffset = 10): string {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  d.setHours(hoursOffset, 15, 0, 0);
  return d.toISOString();
}

function daysFromNow(days: number): string {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return d.toISOString();
}

/**
 * Generates a fresh deep-cloned initial database state for demo sessions.
 */
export function createInitialDemoState(): DemoDbState {
  const nowIso = new Date().toISOString();

  const users: DemoUser[] = [
    {
      id: 1,
      username: 'admin',
      name: 'Demo Admin',
      email: 'admin@aquacraft.lk',
      role: 'ADMIN',
      active: true,
      password: 'demo-password',
      createdAt: daysAgo(60),
    },
    {
      id: 2,
      username: 'cashier1',
      name: 'Kasun Perera',
      email: 'cashier1@aquacraft.lk',
      role: 'CASHIER',
      active: true,
      password: 'demo-password',
      createdAt: daysAgo(30),
    },
  ];

  const categories: DemoCategory[] = [
    {
      id: 'cata-000001',
      name: 'Commode Sets',
      nameSinhala: 'කොමෝඩ් කට්ටල',
      description: 'One-piece and two-piece ceramic water closets',
      usageCount: 3,
      sortOrder: 1,
      showInQuickInvoice: true,
      createdAt: daysAgo(45),
      updatedAt: nowIso,
    },
    {
      id: 'cata-000002',
      name: 'Basin & Faucets',
      nameSinhala: 'බේසින් සහ ටැප්',
      description: 'Countertop basins, vanity bowls, and brass mixer taps',
      usageCount: 3,
      sortOrder: 2,
      showInQuickInvoice: true,
      createdAt: daysAgo(45),
      updatedAt: nowIso,
    },
    {
      id: 'cata-000003',
      name: 'Shower Systems',
      nameSinhala: 'ෂවර් පද්ධති',
      description: 'Rain shower columns, hand showers, and concealed mixers',
      usageCount: 2,
      sortOrder: 3,
      showInQuickInvoice: true,
      createdAt: daysAgo(45),
      updatedAt: nowIso,
    },
    {
      id: 'cata-000004',
      name: 'Tiles & Adhesives',
      nameSinhala: 'ටයිල් සහ මැලියම්',
      description: 'Porcelain floor/wall tiles, tile adhesives, and grouts',
      usageCount: 3,
      sortOrder: 4,
      showInQuickInvoice: true,
      createdAt: daysAgo(45),
      updatedAt: nowIso,
    },
    {
      id: 'cata-000005',
      name: 'PVC & Plumbing',
      nameSinhala: 'PVC සහ නල',
      description: 'Pressure pipes, elbows, ball valves, and solvent cement',
      usageCount: 3,
      sortOrder: 5,
      showInQuickInvoice: true,
      createdAt: daysAgo(45),
      updatedAt: nowIso,
    },
    {
      id: 'cata-000006',
      name: 'Electrical & Switches',
      nameSinhala: 'විදුලි උපකරණ',
      description: 'Waterproof switches, sunk boxes, and LED mirror lights',
      usageCount: 2,
      sortOrder: 6,
      showInQuickInvoice: true,
      createdAt: daysAgo(45),
      updatedAt: nowIso,
    },
    {
      id: 'cata-000007',
      name: 'Bathroom Accessories',
      nameSinhala: 'නානකාමර උපාංග',
      description: 'Towel rails, bidet sprays, and stainless floor traps',
      usageCount: 2,
      sortOrder: 7,
      showInQuickInvoice: true,
      createdAt: daysAgo(45),
      updatedAt: nowIso,
    },
    {
      id: 'cata-000008',
      name: 'Bathroom Packages',
      nameSinhala: 'බාත්රූම් පැකේජ',
      description: 'Complete bundled bathware combo packages',
      usageCount: 2,
      sortOrder: 8,
      showInQuickInvoice: true,
      createdAt: daysAgo(45),
      updatedAt: nowIso,
    },
  ];

  const products: DemoProduct[] = [
    {
      id: 'pda-0001',
      no: '1001',
      searchKey: 'COMMODE ONE PIECE ROCHELL',
      name: 'AquaCraft One-Piece Rimless Commode',
      nameSinhala: 'ඇක්වාක්‍රාෆ්ට් වන්-පීස් කොමෝඩ්',
      nameSi: 'ඇක්වාක්‍රාෆ්ට් වන්-පීස් කොමෝඩ්',
      productCategory: 'Commode Sets',
      categoryId: 'cata-000001',
      categorySi: 'කොමෝඩ් කට්ටල',
      barcode: '8901001000011',
      cost: 34500,
      lastPrice: 41000,
      salesPrice: 44500,
      displayPrice: 48500,
      storeQty: 18,
      salesType: 'Set',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(30),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0002',
      no: '1002',
      searchKey: 'COMMODE TWO PIECE S-TRAP',
      name: 'Classic Two-Piece Commode S-Trap',
      nameSinhala: 'ක්ලැසික් ටූ-පීස් කොමෝඩ්',
      nameSi: 'ක්ලැසික් ටූ-පීස් කොමෝඩ්',
      productCategory: 'Commode Sets',
      categoryId: 'cata-000001',
      categorySi: 'කොමෝඩ් කට්ටල',
      barcode: '8901001000028',
      cost: 21500,
      lastPrice: 26500,
      salesPrice: 28900,
      displayPrice: 31500,
      storeQty: 24,
      salesType: 'Set',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(29),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0003',
      no: '1003',
      searchKey: 'SOFT CLOSE SEAT COVER',
      name: 'Universal Soft-Close Commode Seat Cover',
      nameSinhala: 'සොෆ්ට්-ක්ලෝස් කොමෝඩ් සීට් කවරය',
      nameSi: 'සොෆ්ට්-ක්ලෝස් කොමෝඩ් සීට් කවරය',
      productCategory: 'Commode Sets',
      categoryId: 'cata-000001',
      categorySi: 'කොමෝඩ් කට්ටල',
      barcode: '8901001000035',
      cost: 2800,
      lastPrice: 3600,
      salesPrice: 4200,
      displayPrice: 4800,
      storeQty: 7,
      salesType: 'Piece',
      status: 'Low Stock',
      isPackage: false,
      createdAt: daysAgo(28),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0004',
      no: '1004',
      searchKey: 'BASIN COUNTERTOP CERAMIC OVAL',
      name: 'Ceramic Oval Countertop Wash Basin',
      nameSinhala: 'සෙරමික් ඕවල් වොෂ් බේසින්',
      nameSi: 'සෙරමික් ඕවල් වොෂ් බේසින්',
      productCategory: 'Basin & Faucets',
      categoryId: 'cata-000002',
      categorySi: 'බේසින් සහ ටැප්',
      barcode: '8901001000042',
      cost: 9200,
      lastPrice: 11800,
      salesPrice: 13200,
      displayPrice: 14500,
      storeQty: 15,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(27),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0005',
      no: '1005',
      searchKey: 'BASIN MIXER CHROME BRASS',
      name: 'Chrome Brass Tall Basin Mixer Tap',
      nameSinhala: 'ක්‍රෝම් බ්‍රාස් බේසින් මික්සර් ටැප්',
      nameSi: 'ක්‍රෝම් බ්‍රාස් බේසින් මික්සර් ටැප්',
      productCategory: 'Basin & Faucets',
      categoryId: 'cata-000002',
      categorySi: 'බේසින් සහ ටැප්',
      barcode: '8901001000059',
      cost: 5400,
      lastPrice: 6900,
      salesPrice: 7800,
      displayPrice: 8500,
      storeQty: 32,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(26),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0006',
      no: '1006',
      searchKey: 'BIB COCK HEAVY BRASS 1/2',
      name: 'Heavy Brass Bib Cock Tap 1/2"',
      nameSinhala: 'බ්‍රාස් බිබ් කොක් ටැප් 1/2"',
      nameSi: 'බ්‍රාස් බිබ් කොක් ටැප් 1/2"',
      productCategory: 'Basin & Faucets',
      categoryId: 'cata-000002',
      categorySi: 'බේසින් සහ ටැප්',
      barcode: '8901001000066',
      cost: 1150,
      lastPrice: 1500,
      salesPrice: 1750,
      displayPrice: 1950,
      storeQty: 65,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(25),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0007',
      no: '1007',
      searchKey: 'RAIN SHOWER COLUMN MATTE BLACK',
      name: 'Matte Black 3-Way Rain Shower Column',
      nameSinhala: 'මැට් බ්ලැක් රේන් ෂවර් කට්ටලය',
      nameSi: 'මැට් බ්ලැක් රේන් ෂවර් කට්ටලය',
      productCategory: 'Shower Systems',
      categoryId: 'cata-000003',
      categorySi: 'ෂවර් පද්ධති',
      barcode: '8901001000073',
      cost: 18500,
      lastPrice: 23000,
      salesPrice: 25800,
      displayPrice: 28500,
      storeQty: 9,
      salesType: 'Set',
      status: 'Low Stock',
      isPackage: false,
      createdAt: daysAgo(24),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0008',
      no: '1008',
      searchKey: 'HAND SHOWER HOSE BRACKET',
      name: '3-Mode Hand Shower with 1.5m SS Hose',
      nameSinhala: 'හෑන්ඩ් ෂවර් සහ හෝස් කට්ටලය',
      nameSi: 'හෑන්ඩ් ෂවර් සහ හෝස් කට්ටලය',
      productCategory: 'Shower Systems',
      categoryId: 'cata-000003',
      categorySi: 'ෂවර් පද්ධති',
      barcode: '8901001000080',
      cost: 2200,
      lastPrice: 2900,
      salesPrice: 3400,
      displayPrice: 3850,
      storeQty: 40,
      salesType: 'Set',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(23),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0009',
      no: '1009',
      searchKey: 'PORCELAIN FLOOR TILE 2X2 GREY',
      name: 'Porcelain Floor Tile 600x600mm Matte Grey',
      nameSinhala: 'පෝසිලේන් බිම් ටයිල් 2x2 (අළු)',
      nameSi: 'පෝසිලේන් බිම් ටයිල් 2x2 (අළු)',
      productCategory: 'Tiles & Adhesives',
      categoryId: 'cata-000004',
      categorySi: 'ටයිල් සහ මැලියම්',
      barcode: '8901001000097',
      cost: 2400,
      lastPrice: 2950,
      salesPrice: 3250,
      displayPrice: 3600,
      storeQty: 140,
      salesType: 'Box',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(22),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0010',
      no: '1010',
      searchKey: 'TILE ADHESIVE 25KG BAG',
      name: 'High-Bond Waterproof Tile Adhesive 25kg',
      nameSinhala: 'වෝටර්පෲෆ් ටයිල් මැලියම් 25kg',
      nameSi: 'වෝටර්පෲෆ් ටයිල් මැලියම් 25kg',
      productCategory: 'Tiles & Adhesives',
      categoryId: 'cata-000004',
      categorySi: 'ටයිල් සහ මැලියම්',
      barcode: '8901001000103',
      cost: 1350,
      lastPrice: 1650,
      salesPrice: 1850,
      displayPrice: 2100,
      storeQty: 85,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(21),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0011',
      no: '1011',
      searchKey: 'EPOXY TILE GROUT 1KG WHITE',
      name: 'Anti-Fungal Tile Grout 1kg Ivory White',
      nameSinhala: 'ටයිල් ග්‍රවුට් 1kg (සුදු)',
      nameSi: 'ටයිල් ග්‍රවුට් 1kg (සුදු)',
      productCategory: 'Tiles & Adhesives',
      categoryId: 'cata-000004',
      categorySi: 'ටයිල් සහ මැලියම්',
      barcode: '8901001000110',
      cost: 420,
      lastPrice: 550,
      salesPrice: 650,
      displayPrice: 750,
      storeQty: 0,
      salesType: 'Piece',
      status: 'Out of Stock',
      isPackage: false,
      createdAt: daysAgo(20),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0012',
      no: '1012',
      searchKey: 'PVC PIPE 4 INCH 10FT TYPE 1000',
      name: 'PVC Drainage Pipe 4" (10ft) Type 600',
      nameSinhala: 'PVC ජල නල 4" (අඩි 10)',
      nameSi: 'PVC ජල නල 4" (අඩි 10)',
      productCategory: 'PVC & Plumbing',
      categoryId: 'cata-000005',
      categorySi: 'PVC සහ නල',
      barcode: '8901001000127',
      cost: 2800,
      lastPrice: 3300,
      salesPrice: 3650,
      displayPrice: 3950,
      storeQty: 48,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(19),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0013',
      no: '1013',
      searchKey: 'PVC BALL VALVE 1 INCH BRASS',
      name: 'Heavy Duty PVC Ball Valve 1"',
      nameSinhala: 'PVC බෝල් වෑල්ව් 1"',
      nameSi: 'PVC බෝල් වෑල්ව් 1"',
      productCategory: 'PVC & Plumbing',
      categoryId: 'cata-000005',
      categorySi: 'PVC සහ නල',
      barcode: '8901001000134',
      cost: 480,
      lastPrice: 650,
      salesPrice: 780,
      displayPrice: 890,
      storeQty: 92,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(18),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0014',
      no: '1014',
      searchKey: 'SOLVENT CEMENT 250ML',
      name: 'Quick-Set PVC Solvent Cement 250ml',
      nameSinhala: 'PVC ගම් 250ml',
      nameSi: 'PVC ගම් 250ml',
      productCategory: 'PVC & Plumbing',
      categoryId: 'cata-000005',
      categorySi: 'PVC සහ නල',
      barcode: '8901001000141',
      cost: 520,
      lastPrice: 680,
      salesPrice: 790,
      displayPrice: 850,
      storeQty: 54,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(17),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0015',
      no: '1015',
      searchKey: 'ACL SUNK BOX 3X3',
      name: 'ACL Deep Sunk Box 3x3',
      nameSinhala: 'ACL සන්ක් බොක්ස් 3x3',
      nameSi: 'ACL සන්ක් බොක්ස් 3x3',
      productCategory: 'Electrical & Switches',
      categoryId: 'cata-000006',
      categorySi: 'විදුලි උපකරණ',
      barcode: '8901001000158',
      cost: 110,
      lastPrice: 150,
      salesPrice: 180,
      displayPrice: 200,
      storeQty: 210,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(16),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0016',
      no: '1016',
      searchKey: 'LED MIRROR LIGHT 12W WARM',
      name: 'Waterproof LED Vanity Mirror Light 12W',
      nameSinhala: 'LED කණ්ණාඩි ලයිට් 12W',
      nameSi: 'LED කණ්ණාඩි ලයිට් 12W',
      productCategory: 'Electrical & Switches',
      categoryId: 'cata-000006',
      categorySi: 'විදුලි උපකරණ',
      barcode: '8901001000165',
      cost: 2100,
      lastPrice: 2700,
      salesPrice: 3150,
      displayPrice: 3500,
      storeQty: 22,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(15),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0017',
      no: '1017',
      searchKey: 'BIDET SPRAY SHATTAF SS304',
      name: 'SS304 Brushed Bidet Shattaf Spray Set',
      nameSinhala: 'SS304 බිඩේ ෂටාෆ් ස්ප්‍රේ කට්ටලය',
      nameSi: 'SS304 බිඩේ ෂටාෆ් ස්ප්‍රේ කට්ටලය',
      productCategory: 'Bathroom Accessories',
      categoryId: 'cata-000007',
      categorySi: 'නානකාමර උපාංග',
      barcode: '8901001000172',
      cost: 1950,
      lastPrice: 2550,
      salesPrice: 2950,
      displayPrice: 3400,
      storeQty: 38,
      salesType: 'Set',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(14),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0018',
      no: '1018',
      searchKey: 'FLOOR TRAP SS304 4X4',
      name: 'Anti-Cockroach SS304 Floor Drain Trap 4x4"',
      nameSinhala: 'SS304 ෆ්ලෝ ට්‍රැප් 4x4"',
      nameSi: 'SS304 ෆ්ලෝ ට්‍රැප් 4x4"',
      productCategory: 'Bathroom Accessories',
      categoryId: 'cata-000007',
      categorySi: 'නානකාමර උපාංග',
      barcode: '8901001000189',
      cost: 780,
      lastPrice: 1050,
      salesPrice: 1250,
      displayPrice: 1450,
      storeQty: 55,
      salesType: 'Piece',
      status: 'Available',
      isPackage: false,
      createdAt: daysAgo(13),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0019',
      no: '1019',
      searchKey: 'PKG LUXURY BATHROOM SUITE',
      name: 'Luxury Master Bathroom Combo Package',
      nameSinhala: 'සුඛෝපභෝගී ප්‍රධාන බාත්රූම් පැකේජය',
      nameSi: 'සුඛෝපභෝගී ප්‍රධාන බාත්රූම් පැකේජය',
      productCategory: 'Bathroom Packages',
      categoryId: 'cata-000008',
      categorySi: 'බාත්රූම් පැකේජ',
      barcode: '8901001000196',
      cost: 62000,
      lastPrice: 74500,
      salesPrice: 79900,
      displayPrice: 89500,
      storeQty: 6,
      salesType: 'Set',
      status: 'Low Stock',
      isPackage: true,
      packageItems: [
        { productId: 'pda-0001', name: 'AquaCraft One-Piece Rimless Commode', qty: 1 },
        { productId: 'pda-0004', name: 'Ceramic Oval Countertop Wash Basin', qty: 1 },
        { productId: 'pda-0005', name: 'Chrome Brass Tall Basin Mixer Tap', qty: 1 },
        { productId: 'pda-0017', name: 'SS304 Brushed Bidet Shattaf Spray Set', qty: 1 },
      ],
      createdAt: daysAgo(10),
      updatedAt: nowIso,
    },
    {
      id: 'pda-0020',
      no: '1020',
      searchKey: 'PKG BUDGET SHOWER BASIN COMBO',
      name: 'Essential Shower & Basin Starter Pack',
      nameSinhala: 'මූලික ෂවර් සහ බේසින් පැකේජය',
      nameSi: 'මූලික ෂවර් සහ බේසින් පැකේජය',
      productCategory: 'Bathroom Packages',
      categoryId: 'cata-000008',
      categorySi: 'බාත්රූම් පැකේජ',
      barcode: '8901001000202',
      cost: 29500,
      lastPrice: 36500,
      salesPrice: 39500,
      displayPrice: 44000,
      storeQty: 14,
      salesType: 'Set',
      status: 'Available',
      isPackage: true,
      packageItems: [
        { productId: 'pda-0002', name: 'Classic Two-Piece Commode S-Trap', qty: 1 },
        { productId: 'pda-0008', name: '3-Mode Hand Shower with 1.5m SS Hose', qty: 1 },
        { productId: 'pda-0006', name: 'Heavy Brass Bib Cock Tap 1/2"', qty: 2 },
      ],
      createdAt: daysAgo(8),
      updatedAt: nowIso,
    },
  ];

  const customers: DemoCustomer[] = [
    {
      id: 'default-customer',
      name: 'Walk-in Customer',
      nameSi: 'සාමාන්‍ය පාරිභෝගිකයා',
      phone: '0000000000',
      email: '',
      address: '',
      customerType: 'regular',
      loanBalance: 0,
      creditLimit: 0,
      createdAt: daysAgo(60),
      updatedAt: nowIso,
    },
    {
      id: 'cusa-000001',
      name: 'Nimal Jayasinghe Constructions',
      nameSi: 'නිමල් ජයසිංහ ඉදිකිරීම්',
      nic: '842150912V',
      phone: '0774128930',
      email: 'nimal.constructions@example.lk',
      address: 'No. 42, Rahula Road, Matara',
      customerType: 'wholesale',
      loanBalance: 38500,
      creditLimit: 250000,
      createdAt: daysAgo(40),
      updatedAt: nowIso,
    },
    {
      id: 'cusa-000002',
      name: 'Saman Kumara',
      nameSi: 'සමන් කුමාර',
      nic: '910341825V',
      phone: '0718923411',
      email: 'saman.k@example.lk',
      address: 'Walgama North, Matara',
      customerType: 'credit',
      loanBalance: 14500,
      creditLimit: 75000,
      createdAt: daysAgo(35),
      updatedAt: nowIso,
    },
    {
      id: 'cusa-000003',
      name: 'Southern Villa Developers',
      nameSi: 'සදර්න් විලා ඩිවෙලොපර්ස්',
      nic: '881920441V',
      phone: '0765541209',
      email: 'procurement@southernvilla.lk',
      address: 'Beach Road, Mirissa',
      customerType: 'wholesale',
      loanBalance: 64200,
      creditLimit: 500000,
      createdAt: daysAgo(28),
      updatedAt: nowIso,
    },
    {
      id: 'cusa-000004',
      name: 'Dilani Wickramasinghe',
      nameSi: 'දිලානි වික්‍රමසිංහ',
      nic: '956120334V',
      phone: '0779012388',
      email: 'dilani.w@example.lk',
      address: 'Nupe Junction, Matara',
      customerType: 'regular',
      loanBalance: 0,
      creditLimit: 50000,
      createdAt: daysAgo(20),
      updatedAt: nowIso,
    },
    {
      id: 'cusa-000005',
      name: 'Ruwan Hardware & Contractors',
      nameSi: 'රුවන් හාඩ්වෙයාර්',
      nic: '793210982V',
      phone: '0703348912',
      email: 'ruwan.contractors@example.lk',
      address: 'Akuressa Road, Matara',
      customerType: 'credit',
      loanBalance: 22000,
      creditLimit: 150000,
      createdAt: daysAgo(15),
      updatedAt: nowIso,
    },
    {
      id: 'cusa-000006',
      name: 'Tharindu Mendis',
      nameSi: 'තරිඳු මෙන්ඩිස්',
      nic: '982140775V',
      phone: '0758823190',
      email: 'tharindu.m@example.lk',
      address: 'Kamburugamuwa, Matara',
      customerType: 'regular',
      loanBalance: 0,
      creditLimit: 50000,
      createdAt: daysAgo(10),
      updatedAt: nowIso,
    },
  ];

  const invoices: DemoInvoice[] = [
    {
      id: 'inv-demo-000095',
      invoiceNumber: 'inva-000095',
      customerId: 'cusa-000004',
      customerName: 'Dilani Wickramasinghe',
      cashierName: 'Demo Admin',
      items: [
        {
          id: '000000000001-001-a1',
          productId: 'pda-0004',
          productName: 'Ceramic Oval Countertop Wash Basin',
          productNameSi: 'සෙරමික් ඕවල් වොෂ් බේසින්',
          quantity: 1,
          unitPrice: 13200,
          originalPrice: 14500,
          total: 13200,
        },
        {
          id: '000000000001-002-a2',
          productId: 'pda-0005',
          productName: 'Chrome Brass Tall Basin Mixer Tap',
          productNameSi: 'ක්‍රෝම් බ්‍රාස් බේසින් මික්සර් ටැප්',
          quantity: 1,
          unitPrice: 7800,
          originalPrice: 8500,
          total: 7800,
        },
      ],
      creditTransactions: [],
      subtotal: 21000,
      discount: 0,
      discountType: 'none',
      tax: 0,
      total: 21000,
      receivedAmount: 21000,
      changeAmount: 0,
      issueDate: daysAgo(7, 11),
      dueDate: daysFromNow(23),
      status: 'paid',
      paymentMethod: 'cash',
      createdAt: daysAgo(7, 11),
      updatedAt: daysAgo(7, 11),
    },
    {
      id: 'inv-demo-000096',
      invoiceNumber: 'inva-000096',
      customerId: 'cusa-000001',
      customerName: 'Nimal Jayasinghe Constructions',
      cashierName: 'Demo Admin',
      items: [
        {
          id: '000000000002-001-b1',
          productId: 'pda-0009',
          productName: 'Porcelain Floor Tile 600x600mm Matte Grey',
          productNameSi: 'පෝසිලේන් බිම් ටයිල් 2x2 (අළු)',
          quantity: 20,
          unitPrice: 3250,
          originalPrice: 3600,
          total: 65000,
        },
        {
          id: '000000000002-002-b2',
          productId: 'pda-0010',
          productName: 'High-Bond Waterproof Tile Adhesive 25kg',
          productNameSi: 'වෝටර්පෲෆ් ටයිල් මැලියම් 25kg',
          quantity: 10,
          unitPrice: 1850,
          originalPrice: 2100,
          total: 18500,
        },
      ],
      creditTransactions: [
        {
          id: 'ct-demo-01',
          customerId: 'cusa-000001',
          invoiceId: 'inv-demo-000096',
          type: 'loan_issued',
          amount: 38500,
          prevBalance: 0,
          newBalance: 38500,
          description: 'Invoice inva-000096 — Credit balance LKR 38,500.00',
          createdAt: daysAgo(6, 14),
        },
      ],
      subtotal: 83500,
      discount: 0,
      discountType: 'none',
      tax: 0,
      total: 83500,
      receivedAmount: 45000,
      changeAmount: 0,
      issueDate: daysAgo(6, 14),
      dueDate: daysFromNow(24),
      status: 'pending',
      paymentMethod: 'credit',
      createdAt: daysAgo(6, 14),
      updatedAt: daysAgo(6, 14),
    },
    {
      id: 'inv-demo-000097',
      invoiceNumber: 'inva-000097',
      customerId: 'default-customer',
      customerName: 'Walk-in Customer',
      cashierName: 'Kasun Perera',
      items: [
        {
          id: '000000000003-001-c1',
          productId: 'pda-0019',
          productName:
            'Luxury Master Bathroom Combo Package {• AquaCraft One-Piece Rimless Commode (x1) • Ceramic Oval Countertop Wash Basin (x1) • Chrome Brass Tall Basin Mixer Tap (x1) • SS304 Brushed Bidet Shattaf Spray Set (x1)}',
          productNameSi:
            'සුඛෝපභෝගී ප්‍රධාන බාත්රූම් පැකේජය {• ඇක්වාක්‍රාෆ්ට් වන්-පීස් කොමෝඩ් (x1) • සෙරමික් ඕවල් වොෂ් බේසින් (x1) • ක්‍රෝම් බ්‍රාස් බේසින් මික්සර් ටැප් (x1) • SS304 බිඩේ ෂටාෆ් ස්ප්‍රේ කට්ටලය (x1)}',
          quantity: 1,
          unitPrice: 79900,
          originalPrice: 89500,
          total: 79900,
        },
      ],
      creditTransactions: [],
      subtotal: 79900,
      discount: 900,
      discountType: 'fixed',
      discountValue: 900,
      tax: 0,
      total: 79000,
      receivedAmount: 80000,
      changeAmount: 1000,
      issueDate: daysAgo(5, 16),
      dueDate: daysFromNow(25),
      status: 'paid',
      paymentMethod: 'card',
      createdAt: daysAgo(5, 16),
      updatedAt: daysAgo(5, 16),
    },
    {
      id: 'inv-demo-000098',
      invoiceNumber: 'inva-000098',
      customerId: 'cusa-000002',
      customerName: 'Saman Kumara',
      cashierName: 'Demo Admin',
      items: [
        {
          id: '000000000004-001-d1',
          productId: 'pda-0007',
          productName: 'Matte Black 3-Way Rain Shower Column',
          productNameSi: 'මැට් බ්ලැක් රේන් ෂවර් කට්ටලය',
          quantity: 1,
          unitPrice: 25800,
          originalPrice: 28500,
          total: 25800,
        },
        {
          id: '000000000004-002-d2',
          productId: 'pda-0018',
          productName: 'Anti-Cockroach SS304 Floor Drain Trap 4x4"',
          productNameSi: 'SS304 ෆ්ලෝ ට්‍රැප් 4x4"',
          quantity: 2,
          unitPrice: 1250,
          originalPrice: 1450,
          total: 2500,
        },
      ],
      creditTransactions: [
        {
          id: 'ct-demo-02',
          customerId: 'cusa-000002',
          invoiceId: 'inv-demo-000098',
          type: 'loan_issued',
          amount: 14500,
          prevBalance: 0,
          newBalance: 14500,
          description: 'Invoice inva-000098 — Credit balance LKR 14,500.00',
          createdAt: daysAgo(4, 9),
        },
      ],
      subtotal: 28300,
      discount: 0,
      discountType: 'none',
      tax: 0,
      total: 28300,
      receivedAmount: 13800,
      changeAmount: 0,
      issueDate: daysAgo(4, 9),
      dueDate: daysFromNow(26),
      status: 'pending',
      paymentMethod: 'credit',
      createdAt: daysAgo(4, 9),
      updatedAt: daysAgo(4, 9),
    },
    {
      id: 'inv-demo-000099',
      invoiceNumber: 'inva-000099',
      customerId: 'cusa-000003',
      customerName: 'Southern Villa Developers',
      cashierName: 'Demo Admin',
      items: [
        {
          id: '000000000005-001-e1',
          productId: 'pda-0001',
          productName: 'AquaCraft One-Piece Rimless Commode',
          productNameSi: 'ඇක්වාක්‍රාෆ්ට් වන්-පීස් කොමෝඩ්',
          quantity: 2,
          unitPrice: 44500,
          originalPrice: 48500,
          total: 89000,
        },
        {
          id: '000000000005-002-e2',
          productId: 'pda-0016',
          productName: 'Waterproof LED Vanity Mirror Light 12W',
          productNameSi: 'LED කණ්ණාඩි ලයිට් 12W',
          quantity: 4,
          unitPrice: 3150,
          originalPrice: 3500,
          total: 12600,
        },
      ],
      creditTransactions: [
        {
          id: 'ct-demo-03',
          customerId: 'cusa-000003',
          invoiceId: 'inv-demo-000099',
          type: 'loan_issued',
          amount: 64200,
          prevBalance: 0,
          newBalance: 64200,
          description: 'Invoice inva-000099 — Credit balance LKR 64,200.00',
          createdAt: daysAgo(3, 15),
        },
      ],
      subtotal: 101600,
      discount: 0,
      discountType: 'none',
      tax: 0,
      total: 101600,
      receivedAmount: 37400,
      changeAmount: 0,
      issueDate: daysAgo(3, 15),
      dueDate: daysFromNow(27),
      status: 'pending',
      paymentMethod: 'bank_transfer',
      createdAt: daysAgo(3, 15),
      updatedAt: daysAgo(3, 15),
    },
    {
      id: 'inv-demo-000100',
      invoiceNumber: 'inva-000100',
      customerId: 'cusa-000006',
      customerName: 'Tharindu Mendis',
      cashierName: 'Kasun Perera',
      items: [
        {
          id: '000000000006-001-f1',
          productId: 'pda-0012',
          productName: 'PVC Drainage Pipe 4" (10ft) Type 600',
          productNameSi: 'PVC ජල නල 4" (අඩි 10)',
          quantity: 4,
          unitPrice: 3650,
          originalPrice: 3950,
          total: 14600,
        },
        {
          id: '000000000006-002-f2',
          productId: 'pda-0014',
          productName: 'Quick-Set PVC Solvent Cement 250ml',
          productNameSi: 'PVC ගම් 250ml',
          quantity: 2,
          unitPrice: 790,
          originalPrice: 850,
          total: 1580,
        },
      ],
      creditTransactions: [],
      subtotal: 16180,
      discount: 180,
      discountType: 'fixed',
      discountValue: 180,
      tax: 0,
      total: 16000,
      receivedAmount: 16000,
      changeAmount: 0,
      issueDate: daysAgo(2, 10),
      dueDate: daysFromNow(28),
      status: 'paid',
      paymentMethod: 'cash',
      createdAt: daysAgo(2, 10),
      updatedAt: daysAgo(2, 10),
    },
    {
      id: 'inv-demo-000101',
      invoiceNumber: 'inva-000101',
      customerId: 'cusa-000005',
      customerName: 'Ruwan Hardware & Contractors',
      cashierName: 'Demo Admin',
      items: [
        {
          id: '000000000007-001-g1',
          productId: 'pda-0020',
          productName:
            'Essential Shower & Basin Starter Pack {• Classic Two-Piece Commode S-Trap (x1) • 3-Mode Hand Shower with 1.5m SS Hose (x1) • Heavy Brass Bib Cock Tap 1/2" (x2)}',
          productNameSi:
            'මූලික ෂවර් සහ බේසින් පැකේජය {• ක්ලැසික් ටූ-පීස් කොමෝඩ් (x1) • හෑන්ඩ් ෂවර් සහ හෝස් කට්ටලය (x1) • බ්‍රාස් බිබ් කොක් ටැප් 1/2" (x2)}',
          quantity: 1,
          unitPrice: 39500,
          originalPrice: 44000,
          total: 39500,
        },
      ],
      creditTransactions: [
        {
          id: 'ct-demo-04',
          customerId: 'cusa-000005',
          invoiceId: 'inv-demo-000101',
          type: 'loan_issued',
          amount: 22000,
          prevBalance: 0,
          newBalance: 22000,
          description: 'Invoice inva-000101 — Credit balance LKR 22,000.00',
          createdAt: daysAgo(1, 13),
        },
      ],
      subtotal: 39500,
      discount: 0,
      discountType: 'none',
      tax: 0,
      total: 39500,
      receivedAmount: 17500,
      changeAmount: 0,
      issueDate: daysAgo(1, 13),
      dueDate: daysFromNow(29),
      status: 'pending',
      paymentMethod: 'credit',
      createdAt: daysAgo(1, 13),
      updatedAt: daysAgo(1, 13),
    },
    {
      id: 'inv-demo-000102',
      invoiceNumber: 'inva-000102',
      customerId: 'default-customer',
      customerName: 'Walk-in Customer',
      cashierName: 'Demo Admin',
      items: [
        {
          id: '000000000008-001-h1',
          productId: 'pda-0015',
          productName: 'ACL Deep Sunk Box 3x3',
          productNameSi: 'ACL සන්ක් බොක්ස් 3x3',
          quantity: 10,
          unitPrice: 180,
          originalPrice: 200,
          total: 1800,
        },
        {
          id: '000000000008-002-h2',
          productId: 'pda-0013',
          productName: 'Heavy Duty PVC Ball Valve 1"',
          productNameSi: 'PVC බෝල් වෑල්ව් 1"',
          quantity: 2,
          unitPrice: 780,
          originalPrice: 890,
          total: 1560,
        },
      ],
      creditTransactions: [],
      subtotal: 3360,
      discount: 0,
      discountType: 'none',
      tax: 0,
      total: 3360,
      receivedAmount: 3500,
      changeAmount: 140,
      issueDate: daysAgo(0, 9),
      dueDate: daysFromNow(30),
      status: 'paid',
      paymentMethod: 'cash',
      createdAt: daysAgo(0, 9),
      updatedAt: daysAgo(0, 9),
    },
  ];

  return {
    schemaVersion: DEMO_SCHEMA_VERSION,
    users,
    categories,
    products,
    customers,
    invoices,
  };
}
