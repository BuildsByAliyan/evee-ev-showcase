// Dealer network (page 1 of evee.pk/store-locator/). Baqi dealers add karne ke liye isi array mein line add karo.
const D = (name, city, phone) => ({ name, city, phone, service: /service/i.test(name) });
export const DEALERS = [
  D('Hussain traders', 'Ahmedpur East', '0305-3039000'),
  D('Izhar Motors Alipur', 'Alipur', '0308-3734578'),
  D('Power Wheels', 'Arifwala', '0301-7898975'),
  D('Aaziz Motors', 'Bahawalnagar', '0312-7920176'),
  D('Subhan Motors', 'Bahawalnagar', '0334-4314234'),
  D('Eco Ride 15', 'Bahawalpur', '0300-7807452'),
  D('Talokar Motors', 'Bhakkar', '0315-6842284'),
  D('Evee Burewala Motors', 'Burewala', '0333-4555864'),
  D('Green Welt Energy', 'Chichawatni', '0301-6489538'),
  D('Evee Scooters Chishtian', 'Chistian', '0333-9919090'),
  D('Subhan Allah Motor', 'Daranwala', '0305-8284176'),
  D('Makkah e Motor', 'Daska', '0345-8711333'),
  D('Techwem Electric Automotive', 'Dera Ismail Khan', '0333-8871117'),
  D('Evee Service Center', 'Faisalabad', '0304-4405751'),
  D('Nadeem Evee Traders', 'Fortabbas', '0320-7410850'),
  D('Junaid EV Center', 'Gambat', '0304-3802598'),
  D('Ocean Link Traders', 'Ghakkar', '0301-6886371'),
  D('Elite Traders', 'Gujranwala', '0310-4729956'),
  D('Hasham Autos', 'Gujranwala', '0341-2154282'),
  D('Rehman Autos Gujrat', 'Gujrat', '0300-6287892'),
  D('Evee Gujrat Motors', 'Gujrat', '0317-7379900'),
  D('New Pakistan Motors', 'Hafizabad', '0300-8641744'),
  D('Chauhdry and Sons Trading', 'Jahanian', '0300-6277107'),
  D('Jampur e bike', 'Jampur', '0333-6003855'),
  D('Evee Friends Autos', 'Jhelum', '0335-5551310'),
  D('Evee Service Centre', 'Karachi', '0314-4990948'),
  D('Evee Service Center', 'Karachi', '0308-0020084'),
  D('Pakistan Motor', 'Karachi', '0344-5838052'),
  D('Friends Enterprises', 'Karachi', '0319-4209660'),
  D('Tahir Brother', 'Kasur', '0322-8778702')
];

/** 0300-1234567 -> +923001234567 */
export const telOf = (p) => '+92' + String(p).replace(/\D/g, '').replace(/^0/, '');
