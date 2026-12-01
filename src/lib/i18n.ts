export type UiLang = 'en' | 'bn';

export const DICTIONARY: Record<UiLang, Record<string, string>> = {
  en: {
    brand: 'AutoCommerce AI',
    tagline: 'From Customer Conversation to Successful Delivery — Powered by AI',
    tryCustomerDemo: 'Try Customer Demo',
    trySellerDemo: 'Try Seller Demo',
    trackOrder: 'Track Order',
    storefront: 'Shop',
    dashboard: 'Dashboard',
    inbox: 'Omnichannel Inbox',
    orders: 'Orders',
    pasteToOrder: 'Paste-to-Order',
    liveSelling: 'Live Selling',
    inventory: 'Products & Inventory',
    courier: 'Courier',
    finance: 'Financials',
    resellers: 'Resellers',
    contentStudio: 'AI Content Studio',
    customers: 'Customers',
    automations: 'Automations',
    knowledgeBase: 'Knowledge & Settings',
    demoBanner: 'Demo Environment: Rakib Fashion House (Synthetic Seeded Data)',
    resetDemo: 'Reset Demo Data',
    todayOrders: "Today's Orders",
    totalRevenue: 'Total Revenue',
    aiHandled: 'AI-Handled Chats',
    timeSaved: 'Moderator Hours Saved',
    pendingCod: 'Pending COD',
    returnRate: 'Return Rate',
    sendToCourier: 'Send to Courier',
    exportCsv: 'Export Excel / CSV',
    confirmOrder: 'Confirm Order',
  },
  bn: {
    brand: 'অটোকমার্স AI',
    tagline: 'কাস্টমারের মেসেজ থেকে সফল ডেলিভারি — সম্পূর্ণ AI চালিত',
    tryCustomerDemo: 'কাস্টমার ডেমো দেখুন',
    trySellerDemo: 'সেলার ডেমো দেখুন',
    trackOrder: 'অর্ডার ট্র্যাক করুন',
    storefront: 'অনলাইন শপ',
    dashboard: 'ড্যাশবোর্ড',
    inbox: 'অমনিচ্যানেল ইনবক্স',
    orders: 'অর্ডারসমূহ',
    pasteToOrder: 'পেস্ট-টু-অর্ডার',
    liveSelling: 'লাইভ সেলিং',
    inventory: 'পণ্য ও স্টক',
    courier: 'কুরিয়ার',
    finance: 'ফিন্যান্স ও হিসাব',
    resellers: 'রিসেলার পোর্টাল',
    contentStudio: 'AI কন্টেন্ট স্টুডিও',
    customers: 'কাস্টমার তালিকা',
    automations: 'অটোমেশন',
    knowledgeBase: 'নলেজ বেস ও সেটিংস',
    demoBanner: 'ডেমো এনভায়রনমেন্ট: রাকিব ফ্যাশন হাউস (পরীক্ষামূলক ডেটা)',
    resetDemo: 'ডেমো রিসেট করুন',
    todayOrders: 'আজকের অর্ডার',
    totalRevenue: 'মোট বিক্রি',
    aiHandled: 'AI পরিচালিত চ্যাট',
    timeSaved: 'মডারেটর সময় সাশ্রয়',
    pendingCod: 'বকেয়া COD',
    returnRate: 'রিটার্ন হার',
    sendToCourier: 'কুরিয়ারে পাঠান',
    exportCsv: 'এক্সেল / CSV ডাউনলোড',
    confirmOrder: 'অর্ডার কনফার্ম করুন',
  },
};

export function maskPhone(phone: string): string {
  if (!phone || phone.length < 8) return phone;
  return `${phone.slice(0, 5)}***${phone.slice(-3)}`;
}

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-BD')}`;
}
