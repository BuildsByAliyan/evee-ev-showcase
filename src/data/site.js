// Poori site ki real contact / brand info — sab kuch yahin se badalta hai.
export const SITE = {
  brand: 'Evee',
  legalName: 'Fusion Engineering Private Limited',
  tagline: 'Sab Ki Apni Ride!',
  officialSite: 'https://evee.pk/',
  contact: {
    email: 'sales@evee.pk',
    salesPhone: '+92 325 2292290',
    salesTel: '+923252292290',
    helpline: '+92 42 32300720',
    helplineTel: '+924232300720',
    whatsappLink: 'https://wa.link/hyc5fh',
    whatsappNumber: '923252292290',
    addressLines: ['19-KM, Baghdadi Street, Off Multan Road,', 'Lahore, Punjab, Pakistan']
  },
  hours: 'Monday to Saturday | 9:00 AM – 8:00 PM',
  youtubeVideoId: 'ZbJc6_wd5JE',
  social: [
    { name: 'LinkedIn', href: 'https://www.linkedin.com/company/eveeelectric/' },
    { name: 'YouTube', href: 'https://www.youtube.com/@Evee.electric' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@evee_electric_official' },
    { name: 'Instagram', href: 'https://www.instagram.com/evee_electric' },
    { name: 'Facebook', href: 'https://www.facebook.com/eveeelectric' }
  ],
  currency: 'PKR'
};

export const url = (p) => import.meta.env.BASE_URL + String(p).replace(/^\//, '');
export const money = (n) => `Rs ${Math.round(n).toLocaleString('en-US')}`;
