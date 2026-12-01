import {
  AiAgentRun,
  AuditLog,
  AutomationRule,
  Conversation,
  CourierBooking,
  Customer,
  IntegrationSetting,
  KnowledgeEntry,
  LedgerEntry,
  LiveSession,
  Order,
  OrderStatus,
  Product,
  Reseller,
  StoreState,
} from './types';

function daysAgo(days: number, hours = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hours, Math.floor(Math.random() * 50), 0, 0);
  return d.toISOString();
}

export function createSeedState(): StoreState {
  const shopId = 'shop-rakib-001';

  const productSpecs = [
    { sku: 'AC12', nameEn: 'Premium Cotton T-Shirt', nameBn: 'প্রিমিয়াম কটন টি-শার্ট', cat: 'T-Shirts', cost: 340, sell: 600, colors: ['Black', 'White', 'Navy'], sizes: ['M', 'L', 'XL', 'XXL'] },
    { sku: 'AC15', nameEn: 'Classic Polo Shirt', nameBn: 'ক্লাসিক পোলো শার্ট', cat: 'Polo', cost: 480, sell: 850, colors: ['Emerald', 'Black', 'Maroon'], sizes: ['M', 'L', 'XL'] },
    { sku: 'AC21', nameEn: 'Festive Cotton Panjabi', nameBn: 'উৎসব কটন পাঞ্জাবি', cat: 'Panjabi', cost: 950, sell: 1650, colors: ['White', 'Olive', 'Navy'], sizes: ['M', 'L', 'XL', 'XXL'] },
    { sku: 'AC28', nameEn: 'Fleece Winter Hoodie', nameBn: 'ফ্লিস উইন্টার হুডি', cat: 'Winter', cost: 720, sell: 1290, colors: ['Black', 'Charcoal'], sizes: ['L', 'XL'] },
    { sku: 'AC33', nameEn: 'Slim Fit Joggers', nameBn: 'স্লিম ফিট জগার্স', cat: 'Bottoms', cost: 520, sell: 920, colors: ['Black', 'Grey'], sizes: ['M', 'L', 'XL'] },
    { sku: 'AC37', nameEn: 'Embroidered Baseball Cap', nameBn: 'এমব্রয়ডারি ক্যাপ', cat: 'Accessories', cost: 180, sell: 380, colors: ['Black', 'Navy'], sizes: ['Free'] },
    { sku: 'AC42', nameEn: 'Boutique Three-Piece Set', nameBn: 'বুটিক থ্রি-পিস সেট', cat: 'Women', cost: 1250, sell: 2150, colors: ['Teal', 'Rose', 'Mustard'], sizes: ['M', 'L', 'XL'] },
    { sku: 'AC49', nameEn: 'Casual Denim Shirt', nameBn: 'ক্যাজুয়াল ডেনিম শার্ট', cat: 'Shirts', cost: 650, sell: 1150, colors: ['Blue', 'Black'], sizes: ['M', 'L', 'XL'] },
    { sku: 'AC54', nameEn: 'Stretch Chino Pant', nameBn: 'স্ট্রেচ চিনো প্যান্ট', cat: 'Bottoms', cost: 680, sell: 1180, colors: ['Khaki', 'Black', 'Navy'], sizes: ['30', '32', '34', '36'] },
    { sku: 'AC61', nameEn: 'Printed Lawn Kurti', nameBn: 'প্রিন্টেড লন কুর্তি', cat: 'Women', cost: 580, sell: 990, colors: ['Mint', 'Peach'], sizes: ['S', 'M', 'L', 'XL'] },
    { sku: 'AC68', nameEn: 'Premium Georgette Hijab Set', nameBn: 'প্রিমিয়াম জর্জেট হিজাব সেট', cat: 'Women', cost: 310, sell: 590, colors: ['Emerald', 'Black', 'Beige'], sizes: ['Free'] },
    { sku: 'AC75', nameEn: 'Quilted Bomber Jacket', nameBn: 'কুইল্টেড বোম্বার জ্যাকেট', cat: 'Winter', cost: 1100, sell: 1950, colors: ['Olive', 'Black'], sizes: ['L', 'XL'] },
  ];

  const products: Product[] = productSpecs.map((spec, idx) => {
    const productId = `prod-${idx + 1}`;
    const variants = [];
    for (const color of spec.colors) {
      for (const size of spec.sizes) {
        const isLow = (idx === 2 && size === 'XXL') || (idx === 3 && color === 'Charcoal');
        variants.push({
          id: `var-${idx + 1}-${color.toLowerCase()}-${size.toLowerCase()}`,
          productId,
          color,
          size,
          stockQty: isLow ? 3 : 18 + ((idx * 7 + variants.length * 3) % 25),
          lowStockThreshold: 5,
        });
      }
    }
    return {
      id: productId,
      shopId,
      sku: spec.sku,
      nameEn: spec.nameEn,
      nameBn: spec.nameBn,
      description: `${spec.nameEn} (${spec.nameBn}) crafted for everyday comfort in Bangladesh. 100% export-quality fabric.`,
      category: spec.cat,
      costPrice: spec.cost,
      sellPrice: spec.sell,
      imageUrl: `https://placehold.co/400x400/064e3b/ecfdf5?text=${encodeURIComponent(spec.sku)}`,
      active: true,
      variants,
    };
  });

  const bdNames = [
    'Rakib Hasan', 'Nusrat Jahan', 'Tanvir Ahmed', 'Farhana Akter', 'Mehedi Hasan',
    'Sadia Afrin', 'Ariful Islam', 'Tasnim Tabassum', 'Mahmudul Hasan', 'Jannatul Ferdous',
    'Sabbir Hossain', 'Mim Akter', 'Shakib Al Mamun', 'Sumaiya Islam', 'Naimur Rahman',
    'Raisa Chowdhury', 'Imran Khan', 'Lamia Karim', 'Faisal Mahmud', 'Tanjina Sultana',
    'Ashikur Rahman', 'Puja Saha', 'Kamrul Islam', 'Nabila Nawar', 'Tariqul Islam',
    'Fariha Rahman', 'Zayed Khan', 'Anika Tabassum', 'Sajidul Haque', 'Moumita Das',
    'Hasibul Islam', 'Maliha Chowdhury', 'Shuvo Roy', 'Ishrat Jahan', 'Rifat Hossain',
    'Samira Khan', 'Nadim Mahmud', 'Tania Akter', 'Jubayer Ahmed', 'Sabina Yasmin',
  ];

  const districts = [
    { district: 'Dhaka', area: 'Mirpur 10' },
    { district: 'Dhaka', area: 'Dhanmondi' },
    { district: 'Dhaka', area: 'Uttara Sector 7' },
    { district: 'Dhaka', area: 'Savar' },
    { district: 'Gazipur', area: 'Tongi' },
    { district: 'Chattogram', area: 'GEC Circle' },
    { district: 'Sylhet', area: 'Zindabazar' },
    { district: 'Rajshahi', area: 'Shaheb Bazar' },
    { district: 'Khulna', area: 'Shib Bari' },
  ];

  const customers: Customer[] = bdNames.map((name, i) => {
    const loc = districts[i % districts.length];
    const returns = i % 11 === 0 ? 2 : i % 7 === 0 ? 1 : 0;
    const totalOrders = 1 + (i % 5);
    return {
      id: `cust-${i + 1}`,
      shopId,
      name,
      phone: `017${String(10000000 + i * 246813).slice(0, 8)}`,
      address: `House ${12 + i}, Road ${(i % 9) + 1}, ${loc.area}, ${loc.district}`,
      district: loc.district,
      area: loc.area,
      channel: (['messenger', 'whatsapp', 'web', 'live'] as const)[i % 4],
      totalOrders,
      totalReturns: returns,
      riskScore: returns >= 2 ? 78 : returns === 1 ? 35 : 10 + (i % 15),
      memory: {
        preferredSize: ['M', 'L', 'XL'][i % 3],
        preferredColor: ['Black', 'Navy', 'Emerald'][i % 3],
        language: i % 3 === 0 ? 'bn' : i % 3 === 1 ? 'banglish' : 'en',
        notes: returns > 0 ? 'Previous COD return recorded' : 'Reliable repeat buyer',
      },
      createdAt: daysAgo(15 - (i % 14)),
    };
  });

  const resellers: Reseller[] = [
    {
      id: 'res-1',
      shopId,
      name: 'Farhana Boutique (Reseller)',
      phone: '01819223344',
      commissionPct: 12,
      referralCode: 'FARHANA12',
      balance: 4850,
      totalEarned: 18400,
      totalOrders: 24,
    },
    {
      id: 'res-2',
      shopId,
      name: 'Campus Fashion Hub',
      phone: '01911445566',
      commissionPct: 10,
      referralCode: 'CAMPUS10',
      balance: 2900,
      totalEarned: 11200,
      totalOrders: 16,
    },
    {
      id: 'res-3',
      shopId,
      name: 'Sylhet Style Partner',
      phone: '01612778899',
      commissionPct: 15,
      referralCode: 'SYLHET15',
      balance: 6100,
      totalEarned: 22500,
      totalOrders: 29,
    },
  ];

  const statuses: OrderStatus[] = [
    'delivered', 'delivered', 'delivered', 'in_transit', 'picked',
    'booked', 'confirmed', 'delivered', 'returned', 'cancelled',
  ];

  const orders: Order[] = [];
  const courierBookings: CourierBooking[] = [];
  const ledger: LedgerEntry[] = [];

  for (let i = 0; i < 60; i++) {
    const cust = customers[i % customers.length];
    const prod = products[i % products.length];
    const variant = prod.variants[i % prod.variants.length];
    const qty = (i % 3) + 1;
    const status = statuses[i % statuses.length];
    const channel = (['messenger', 'whatsapp', 'web', 'live'] as const)[i % 4];
    const courier = i % 3 === 0 ? 'pathao' : 'steadfast';
    const deliveryCharge = cust.district === 'Dhaka' ? 80 : 130;
    const subtotal = prod.sellPrice * qty;
    const total = subtotal + deliveryCharge;
    const cogs = prod.costPrice * qty;
    const orderCode = `AC-${1001 + i}`;
    const orderId = `ord-${i + 1}`;
    const createdAt = daysAgo(13 - Math.floor(i / 5), 9 + (i % 12));
    const trackingId = status !== 'confirmed' && status !== 'cancelled'
      ? `${courier === 'steadfast' ? 'SF' : 'PT'}-${770100 + i}`
      : undefined;
    const paymentMethod = i % 5 === 0 ? 'bkash' : i % 7 === 0 ? 'nagad' : 'cod';
    const paymentStatus =
      status === 'delivered'
        ? i % 2 === 0
          ? 'settled'
          : 'collected'
        : status === 'returned'
        ? 'refunded'
        : 'cod_pending';

    const order: Order = {
      id: orderId,
      orderCode,
      shopId,
      customerId: cust.id,
      customerName: cust.name,
      customerPhone: cust.phone,
      customerAddress: cust.address,
      district: cust.district,
      resellerId: i % 6 === 0 ? resellers[i % resellers.length].id : undefined,
      channel,
      status,
      paymentMethod,
      paymentStatus,
      subtotal,
      deliveryCharge,
      discount: 0,
      total,
      cogs,
      courier: trackingId ? courier : undefined,
      trackingId,
      courierConsignmentId: trackingId ? `CN-${9000 + i}` : undefined,
      idempotencyKey: `seed-idem-${orderCode}`,
      duplicateOf: i === 18 || i === 37 || i === 52 ? `ord-${i}` : undefined,
      aiConfidence: i % 9 === 0 ? 0.84 : 0.96,
      items: [
        {
          id: `item-${i + 1}`,
          variantId: variant.id,
          productId: prod.id,
          productName: prod.nameEn,
          sku: prod.sku,
          color: variant.color,
          size: variant.size,
          qty,
          unitPrice: prod.sellPrice,
          unitCost: prod.costPrice,
        },
      ],
      confirmedAt: createdAt,
      createdAt,
    };
    orders.push(order);

    if (trackingId) {
      courierBookings.push({
        id: `cb-${i + 1}`,
        orderId,
        orderCode,
        courier,
        trackingId,
        consignmentId: `CN-${9000 + i}`,
        status,
        attempts: 1,
        isSandbox: true,
        idempotencyKey: `cb-idem-${orderCode}`,
        createdAt,
      });
    }

    ledger.push({
      id: `led-exp-${i + 1}`,
      orderId,
      orderCode,
      type: 'expected',
      amount: total,
      reference: `Order ${orderCode} confirmed`,
      createdAt,
    });

    if (status === 'delivered') {
      ledger.push({
        id: `led-col-${i + 1}`,
        orderId,
        orderCode,
        type: 'cod_collected',
        amount: total,
        reference: `COD collected by ${courier}`,
        createdAt,
      });
      ledger.push({
        id: `led-fee-${i + 1}`,
        orderId,
        orderCode,
        type: 'courier_fee',
        amount: deliveryCharge,
        reference: `${courier} delivery fee`,
        createdAt,
      });
      if (paymentStatus === 'settled') {
        ledger.push({
          id: `led-set-${i + 1}`,
          orderId,
          orderCode,
          type: 'settled',
          amount: total - deliveryCharge,
          reference: `${courier} merchant settlement`,
          createdAt,
        });
      }
    }
  }

  const conversations: Conversation[] = [
    {
      id: 'conv-1',
      shopId,
      customerId: customers[0].id,
      customerName: customers[0].name,
      customerPhone: customers[0].phone,
      channel: 'messenger',
      status: 'ai_active',
      language: 'bn',
      lastMessageAt: daysAgo(0, 14),
      messages: [
        { id: 'm1', conversationId: 'conv-1', sender: 'customer', content: 'ভাই কালো টিশার্ট আছে? XL ২টা লাগবে', isAi: false, createdAt: daysAgo(0, 13) },
        { id: 'm2', conversationId: 'conv-1', sender: 'ai', content: 'জি ভাইয়া! আমাদের প্রিমিয়াম কটন কালো টি-শার্ট (XL) স্টকে আছে। দাম প্রতিটি ৬০০ টাকা, ২টির দাম ১,২০০ টাকা। আপনার নাম, মোবাইল নম্বর এবং ঠিকানা দিলে অর্ডারটি কনফার্ম করে দিচ্ছি।', isAi: true, createdAt: daysAgo(0, 14) },
      ],
    },
    {
      id: 'conv-2',
      shopId,
      customerId: customers[1].id,
      customerName: customers[1].name,
      customerPhone: customers[1].phone,
      channel: 'whatsapp',
      status: 'needs_human',
      language: 'bn',
      lastMessageAt: daysAgo(0, 12),
      messages: [
        { id: 'm3', conversationId: 'conv-2', sender: 'customer', content: 'আমার আগের পার্সেলের সাইজ ছোট হয়েছে, রিফান্ড বা এক্সচেঞ্জ করতে চাই।', isAi: false, createdAt: daysAgo(0, 11) },
        { id: 'm4', conversationId: 'conv-2', sender: 'ai', content: 'দুঃখিত আপু! আপনার এক্সচেঞ্জ/রিফান্ড অনুরোধটি আমাদের একজন মডারেটরের কাছে পাঠানো হয়েছে। কিছুক্ষণের মধ্যেই যোগাযোগ করা হবে।', isAi: true, createdAt: daysAgo(0, 12) },
      ],
    },
    {
      id: 'conv-3',
      shopId,
      customerId: customers[2].id,
      customerName: customers[2].name,
      customerPhone: customers[2].phone,
      channel: 'messenger',
      status: 'ai_active',
      language: 'banglish',
      lastMessageAt: daysAgo(0, 11),
      messages: [
        { id: 'm5', conversationId: 'conv-3', sender: 'customer', content: 'vai hoodie er dam koto? Savar e delivery charge koto?', isAi: false, createdAt: daysAgo(0, 10) },
        { id: 'm6', conversationId: 'conv-3', sender: 'ai', content: 'Ji vaiya! Fleece Winter Hoodie er dam 1,290 taka. Savar (Dhaka) e delivery charge 80 taka. Kon size lagbe bolben?', isAi: true, createdAt: daysAgo(0, 11) },
      ],
    },
    {
      id: 'conv-4',
      shopId,
      customerId: customers[3].id,
      customerName: customers[3].name,
      customerPhone: customers[3].phone,
      channel: 'whatsapp',
      status: 'needs_human',
      language: 'en',
      lastMessageAt: daysAgo(1, 16),
      messages: [
        { id: 'm7', conversationId: 'conv-4', sender: 'customer', content: 'Can I get a custom wholesale quote for 50 Panjabis? Let me talk to a human.', isAi: false, createdAt: daysAgo(1, 15) },
        { id: 'm8', conversationId: 'conv-4', sender: 'ai', content: 'Sure! I have escalated your wholesale inquiry to our store owner/moderator team. They will reply shortly.', isAi: true, createdAt: daysAgo(1, 16) },
      ],
    },
    {
      id: 'conv-5',
      shopId,
      customerId: customers[4].id,
      customerName: customers[4].name,
      customerPhone: customers[4].phone,
      channel: 'messenger',
      status: 'closed',
      language: 'bn',
      lastMessageAt: daysAgo(1, 10),
      messages: [
        { id: 'm9', conversationId: 'conv-5', sender: 'customer', content: 'থ্রি-পিস Teal কালার L সাইজ ১টা, মিরপুর ১০। কনফার্ম।', isAi: false, createdAt: daysAgo(1, 9) },
        { id: 'm10', conversationId: 'conv-5', sender: 'ai', content: 'ধন্যবাদ! আপনার অর্ডার কনফার্ম হয়েছে এবং Steadfast কুরিয়ারে বুকিং করা হয়েছে।', isAi: true, createdAt: daysAgo(1, 10) },
      ],
    },
    {
      id: 'conv-6',
      shopId,
      customerId: customers[5].id,
      customerName: customers[5].name,
      customerPhone: customers[5].phone,
      channel: 'whatsapp',
      status: 'ai_active',
      language: 'banglish',
      lastMessageAt: daysAgo(1, 14),
      messages: [
        { id: 'm11', conversationId: 'conv-6', sender: 'customer', content: 'Chattogram e delivery koto din lage?', isAi: false, createdAt: daysAgo(1, 13) },
        { id: 'm12', conversationId: 'conv-6', sender: 'ai', content: 'Chattogram e delivery charge 130 taka ebong 3-5 working days er moddhe delivery hoy.', isAi: true, createdAt: daysAgo(1, 14) },
      ],
    },
    {
      id: 'conv-7',
      shopId,
      customerId: customers[6].id,
      customerName: customers[6].name,
      customerPhone: customers[6].phone,
      channel: 'web',
      status: 'ai_active',
      language: 'en',
      lastMessageAt: daysAgo(2, 11),
      messages: [
        { id: 'm13', conversationId: 'conv-7', sender: 'customer', content: 'Do you accept bKash payment?', isAi: false, createdAt: daysAgo(2, 10) },
        { id: 'm14', conversationId: 'conv-7', sender: 'ai', content: 'Yes! We accept Cash on Delivery (COD), bKash, and Nagad.', isAi: true, createdAt: daysAgo(2, 11) },
      ],
    },
    {
      id: 'conv-8',
      shopId,
      customerId: customers[7].id,
      customerName: customers[7].name,
      customerPhone: customers[7].phone,
      channel: 'live',
      status: 'ai_active',
      language: 'bn',
      lastMessageAt: daysAgo(2, 18),
      messages: [
        { id: 'm15', conversationId: 'conv-8', sender: 'customer', content: 'AC12 L ২টা নিব', isAi: false, createdAt: daysAgo(2, 17) },
        { id: 'm16', conversationId: 'conv-8', sender: 'ai', content: 'জি! AC12 (L) ২টির ড্রাফট অর্ডার তৈরি হয়েছে। আপনার ঠিকানা ও ফোন নম্বর দিন।', isAi: true, createdAt: daysAgo(2, 18) },
      ],
    },
  ];

  const liveSessions: LiveSession[] = [
    {
      id: 'live-1',
      shopId,
      title: 'Friday Eid & Winter Clearance Facebook Live',
      status: 'live',
      startedAt: daysAgo(0, 19),
      comments: [
        {
          id: 'lc-1',
          sessionId: 'live-1',
          commenter: 'Tanvir Ahmed',
          comment: 'AC12 L 2ta',
          parsed: { sku: 'AC12', size: 'L', qty: 2, intent: 'order' },
          aiReply: 'জি ভাইয়া! AC12 (L) ২টির অর্ডার ড্রাফট তৈরি হয়েছে। ইনবক্সে আপনার ঠিকানা দিন।',
          createdAt: daysAgo(0, 19),
        },
        {
          id: 'lc-2',
          sessionId: 'live-1',
          commenter: 'Sadia Afrin',
          comment: 'দাম কত?',
          parsed: { intent: 'price_inquiry' },
          aiReply: 'প্রিমিয়াম কটন টি-শার্ট ৬০০ টাকা এবং থ্রি-পিস ২,১৫০ টাকা আপু!',
          createdAt: daysAgo(0, 19),
        },
      ],
    },
  ];

  const knowledgeBase: KnowledgeEntry[] = [
    { id: 'kb-1', shopId, type: 'delivery_zone', title: 'Inside Dhaka Delivery', content: 'Delivery charge inside Dhaka (including Savar, Keraniganj) is ৳80. Delivery time: 1-2 working days.' },
    { id: 'kb-2', shopId, type: 'delivery_zone', title: 'Outside Dhaka Delivery', content: 'Delivery charge outside Dhaka (all 64 districts) is ৳130. Delivery time: 3-5 working days.' },
    { id: 'kb-3', shopId, type: 'policy', title: 'Return & Exchange Policy', content: '7-day size exchange available if product is unused with tags. Defective items are replaced free of charge.' },
    { id: 'kb-4', shopId, type: 'faq', title: 'Payment Methods', content: 'Cash on Delivery (COD), bKash Merchant, and Nagad accepted across Bangladesh.' },
    { id: 'kb-5', shopId, type: 'faq', title: 'Size Chart', content: 'M: Chest 38", L: Chest 40", XL: Chest 42", XXL: Chest 44".' },
    { id: 'kb-6', shopId, type: 'tone', title: 'Brand Voice', content: 'Polite Bangladeshi tone ("জি ভাইয়া/আপু"), concise, honest about stock, never invent prices.' },
  ];

  const automationRules: AutomationRule[] = [
    { id: 'ar-1', shopId, name: 'Auto-book courier on customer confirmation', trigger: 'order.confirmed', action: 'Book via default courier (Steadfast/Pathao) with idempotency key', enabled: true },
    { id: 'ar-2', shopId, name: 'Low-stock alert notification', trigger: 'inventory.low', action: 'Notify owner when variant stock <= threshold (5)', enabled: true },
    { id: 'ar-3', shopId, name: 'Flag high-value COD from new customers', trigger: 'order.created', action: 'Require human review if COD > ৳5,000 and total_orders = 0', enabled: true },
    { id: 'ar-4', shopId, name: 'Daily AI Insights summary at 9 PM', trigger: 'schedule.daily_2100', action: 'Run Business Insights Agent & post summary', enabled: true },
    { id: 'ar-5', shopId, name: 'Escalate angry/refund chats to human', trigger: 'conversation.low_confidence_or_dispute', action: 'Set needs_human and pause AI replies', enabled: true },
  ];

  const aiAgentRuns: AiAgentRun[] = [
    { id: 'run-1', agentName: 'Sales Agent', input: 'ভাই কালো টিশার্ট আছে? XL ২টা লাগবে', output: 'Confirmed Black T-shirt XL in stock at ৳600 each.', toolCalls: ['search_products', 'check_stock'], confidence: 0.97, latencyMs: 420, tokens: 310, status: 'success', humanOverride: false, createdAt: daysAgo(0, 14) },
    { id: 'run-2', agentName: 'Order Extraction Agent', input: 'নাম রাকিব, সাভার ঢাকা, 01712345678', output: '{name: "Rakib", phone: "01712345678", district: "Dhaka"}', toolCalls: ['normalize_bn_digits'], confidence: 0.96, latencyMs: 380, tokens: 240, status: 'success', humanOverride: false, createdAt: daysAgo(0, 14) },
    { id: 'run-3', agentName: 'Support Escalation Agent', input: 'রিফান্ড বা এক্সচেঞ্জ করতে চাই', output: 'Escalated to human moderator queue.', toolCalls: ['escalate_to_human'], confidence: 0.99, latencyMs: 210, tokens: 150, status: 'escalated', humanOverride: true, createdAt: daysAgo(0, 12) },
    { id: 'run-4', agentName: 'Fulfillment Agent', input: 'Confirm order AC-1060', output: 'Order created, stock deducted, Steadfast sandbox booked.', toolCalls: ['create_order_tx', 'book_courier'], confidence: 0.98, latencyMs: 540, tokens: 190, status: 'success', humanOverride: false, createdAt: daysAgo(0, 10) },
  ];

  const auditLogs: AuditLog[] = [
    { id: 'aud-1', actorType: 'ai_agent', actorName: 'Fulfillment Agent', action: 'order.created', entity: 'order', entityId: 'AC-1060', summary: 'Created confirmed order AC-1060 and deducted stock atomically.', createdAt: daysAgo(0, 10) },
    { id: 'aud-2', actorType: 'ai_agent', actorName: 'Fulfillment Agent', action: 'courier.booked', entity: 'courier_booking', entityId: 'SF-770159', summary: 'Booked Steadfast sandbox consignment for AC-1060.', createdAt: daysAgo(0, 10) },
    { id: 'aud-3', actorType: 'ai_agent', actorName: 'Support Escalation Agent', action: 'conversation.escalated', entity: 'conversation', entityId: 'conv-2', summary: 'Paused AI auto-reply on refund/exchange request.', createdAt: daysAgo(0, 12) },
    { id: 'aud-4', actorType: 'system', actorName: 'Automation Engine', action: 'inventory.alert', entity: 'product_variant', entityId: 'AC21-XXL', summary: 'Low stock alert triggered for Festive Cotton Panjabi XXL (3 left).', createdAt: daysAgo(1, 15) },
  ];

  const integrations: IntegrationSetting[] = [
    { provider: 'steadfast', label: 'Steadfast Courier API', status: process.env.STEADFAST_API_KEY ? 'connected' : 'sandbox', modeNote: process.env.STEADFAST_API_KEY ? 'Live API active' : 'Sandbox adapter active (set STEADFAST_API_KEY & STEADFAST_SECRET_KEY for live)', lastCheckedAt: daysAgo(0, 9) },
    { provider: 'pathao', label: 'Pathao Courier API', status: process.env.PATHAO_CLIENT_ID ? 'connected' : 'sandbox', modeNote: process.env.PATHAO_CLIENT_ID ? 'Live OAuth active' : 'Sandbox adapter active (set PATHAO_CLIENT_ID for live)', lastCheckedAt: daysAgo(0, 9) },
    { provider: 'messenger', label: 'Meta Messenger Platform', status: process.env.META_PAGE_ACCESS_TOKEN ? 'connected' : 'configuration_required', modeNote: 'Webhook /api/webhooks/meta ready; requires Meta App Review & Page Token', lastCheckedAt: daysAgo(0, 9) },
    { provider: 'whatsapp', label: 'WhatsApp Business Cloud API', status: process.env.WHATSAPP_ACCESS_TOKEN ? 'connected' : 'configuration_required', modeNote: 'Webhook /api/webhooks/meta ready; requires WhatsApp Business Cloud Token', lastCheckedAt: daysAgo(0, 9) },
    { provider: 'google_sheets', label: 'Google Sheets Sync', status: process.env.GOOGLE_SHEET_ID ? 'connected' : 'configuration_required', modeNote: 'CSV/Excel export live now; Sheet sync requires GOOGLE_SERVICE_ACCOUNT_JSON', lastCheckedAt: daysAgo(0, 9) },
    { provider: 'bkash', label: 'bKash Payment Tracking', status: 'sandbox', modeNote: 'Manual TrxID verification mode (Gateway requires bKash Merchant API)', lastCheckedAt: daysAgo(0, 9) },
    { provider: 'nagad', label: 'Nagad Payment Tracking', status: 'sandbox', modeNote: 'Manual TrxID verification mode (Gateway requires Nagad Merchant API)', lastCheckedAt: daysAgo(0, 9) },
  ];

  return {
    shop: {
      id: shopId,
      name: 'Rakib Fashion House',
      slug: 'rakib-fashion-house',
      defaultCourier: 'steadfast',
      deliveryChargeInsideDhaka: 80,
      deliveryChargeOutsideDhaka: 130,
      isDemo: true,
    },
    nextOrderSeq: 1061,
    products,
    customers,
    conversations,
    orders,
    courierBookings,
    ledger,
    resellers,
    liveSessions,
    knowledgeBase,
    automationRules,
    aiAgentRuns,
    auditLogs,
    integrations,
  };
}
