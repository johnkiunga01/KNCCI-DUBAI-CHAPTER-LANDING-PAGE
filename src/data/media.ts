// Every photograph is used exactly once across the site. Pexels images are served
// from the Pexels CDN at the width each slot needs; see the credits on /resources/.
type Photo = { src: string; credit: string; subject: string };

const pexels = (id: number, width: number, credit: string, subject: string): Photo => ({
  src: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`,
  credit,
  subject,
});
const local = (src: string, subject: string): Photo => ({ src, credit: 'Kenya Pavilion', subject });

export const photos = {
  // Home
  heroDubaiCreek: pexels(19709725, 1800, 'Danish Sohail', 'Dubai skyline over the creek'),
  packing: local('/assets/packing-800.webp', 'Kenyan produce packing'),
  handshake: pexels(8921546, 900, 'Ron Lach', 'Business handshake'),
  coldStorage: pexels(5953713, 900, 'Anna Shvets', 'Cold storage'),
  containerShip: pexels(12530455, 900, 'K', 'Container ship at sea'),
  signing: pexels(261621, 900, 'Pixabay', 'Contract signing'),
  dubaiDowntown: pexels(29343563, 1400, 'Yousaf Abbasi', 'Dubai skyline'),
  supermarket: pexels(2733918, 1400, 'Matheus Cenali', 'Supermarket produce'),
  portCranes: pexels(33587048, 1800, 'thorl5', 'Port cranes at sunset'),
  // About
  conference: pexels(26202153, 1400, 'Loveleen Cherub', 'Business conference'),
  nairobi: pexels(29069329, 1400, 'Ken Mwaura', 'Nairobi skyline'),
  coordination: local('/assets/coordination-900.webp', 'Export shipment coordination'),
  laptop: pexels(7821577, 1400, 'RDNE Stock project', 'Online forms'),
  // Services
  warehouse: pexels(4487383, 1400, 'Tiger Lily', 'Warehouse operations'),
  forklift: pexels(17229385, 1400, 'Léster Lau', 'Forklift and pallets'),
  reeferTrucks: pexels(27099094, 1400, 'Tom Jackson', 'Refrigerated trucks'),
  // Export opportunities
  avocados: pexels(15880830, 1400, 'David Rado', 'Avocados at market'),
  mangoes: pexels(30893290, 900, 'Matheus Bertelli', 'Mangoes'),
  teaPickers: pexels(30541314, 900, 'Fatima Yusuf', 'Tea pickers'),
  livestock: pexels(33567120, 900, 'Japhet Kweba', 'Cattle'),
  flowers: pexels(4596846, 900, 'Maksim Goncharenok', 'Greenhouse flowers'),
  leather: pexels(9744735, 900, 'Victor Parra', 'Leather goods'),
  macadamia: pexels(8162043, 900, 'Tony Wu', 'Macadamia nuts'),
  dubaiMarina: pexels(28350360, 1400, 'Denys Gromov', 'Dubai Marina'),
  abuDhabi: pexels(28448972, 900, 'Sergey Guk', 'Abu Dhabi skyline'),
  riyadh: pexels(38096888, 900, 'Tayssir Kadamany', 'Riyadh skyline'),
  portAerial: pexels(2231744, 900, 'Tom Fisk', 'Port from above'),
  // Membership
  businesswoman: pexels(10375930, 1400, 'RDNE Stock project', 'Business meeting'),
  stamps: pexels(18687845, 1200, 'Ylanite Koppens', 'Office stamps and documents'),
  // How it works
  boardroom: pexels(1181370, 1400, 'Christina Morillo', 'Team meeting'),
  consultation: pexels(4342498, 1400, 'Edmond Dantès', 'Consultation meeting'),
  // Buyers
  spiceSouk: pexels(16412108, 1400, 'AXP Photography', 'Dubai spice souk'),
  pineapples: pexels(37880175, 900, 'Khulani Faniso', 'Pineapple harvest'),
  coffeeCherries: pexels(13802103, 900, 'aleinad _0222', 'Coffee cherries'),
  textile: pexels(31321017, 900, 'EqualStock IN', 'Textile production'),
  packhouse: pexels(32578355, 1400, 'Jonathan David', 'Fruit packhouse'),
  // Trade protection
  contract: pexels(7841502, 1400, 'RDNE Stock project', 'Contract review'),
  magnifier: pexels(7821675, 1200, 'RDNE Stock project', 'Document review'),
  // Resources
  coffeeSorting: pexels(7125616, 1400, 'Michael Burrows', 'Coffee sorting'),
  tradeFair: pexels(35138560, 1400, 'Tahir Xəlfəquliyev', 'Trade exhibition'),
  // Contact
  businessBay: pexels(17238022, 1400, 'Walid Ahmad', 'Dubai Business Bay'),
  // Home: who can benefit
  coffeeFarmers: pexels(34792531, 900, 'Sami Kofer', 'Coffee farmers'),
  bottlingPlant: pexels(36423802, 900, 'Keegan Checks', 'Manufacturing plant'),
  fruitVendor: pexels(8475172, 900, 'Kampus Production', 'Small business owner'),
  inventoryScan: pexels(4483941, 900, 'Tiger Lily', 'Warehouse inventory'),
  buyerMeeting: pexels(30677596, 900, 'Ninthgrid', 'Buyer meeting'),
  strategyMeeting: pexels(7414274, 900, 'RDNE Stock project', 'Strategy meeting'),
  // Services cards
  executives: pexels(12179672, 900, 'Libasse El Arbi Ndoye', 'Business discussion'),
  marketCharts: pexels(5831666, 900, 'AlphaTradeZone', 'Financial analysis'),
  produceBoxes: pexels(11678431, 900, 'Mark Stebnicki', 'Boxed produce for shipment'),
  cargoPlanes: pexels(11593193, 900, 'Nikita Grishin', 'Cargo aircraft'),
  inventoryTablet: pexels(4484042, 900, 'Tiger Lily', 'Shipment records'),
  agreement: pexels(7414284, 900, 'RDNE Stock project', 'Agreement handshake'),
  // About: strategic positioning
  businesswomen: pexels(30690402, 900, 'Ninthgrid', 'Businesswomen at work'),
  partnersHandshake: pexels(955395, 900, 'Cytonn Photography', 'Partnership handshake'),
  cargoTakeoff: pexels(32010721, 900, 'Drinu Cutajar', 'Cargo plane take-off'),
  // Trade protection cards
  verificationMeeting: pexels(38649010, 900, 'mk_photoz', 'Business verification meeting'),
  legalReview: pexels(7841797, 900, 'RDNE Stock project', 'Contract consultation'),
  riskAdvice: pexels(8154580, 900, 'Cedric Fauntleroy', 'Advisory meeting'),
  researchReport: pexels(7947854, 900, 'RDNE Stock project', 'Research document'),
  // FAQ
  supportTeam: pexels(8204317, 1400, 'Kampus Production', 'Support team'),
  // Forms (one per form)
  formRegister: pexels(8877381, 1000, 'Mark Stebnicki', 'Produce sorting line'),
  formGold: pexels(9301257, 1000, 'Mikhail Nilov', 'Business presentation'),
  formPrime: pexels(36423823, 1000, 'Keegan Checks', 'Production inspection'),
  formConsultation: pexels(6870854, 1000, 'Quang Nguyen Vinh', 'Tea leaves'),
  formQuote: pexels(4487486, 1000, 'Tiger Lily', 'Loading a delivery van'),
  formBuyer: pexels(31756539, 1000, 'Gu Ko', 'Tea sorting'),
} as const;

export const media = {
  logo: '/assets/kncci-logo.png',
  brochure: '/assets/kncci-dubai-chapter-profile.pdf',
} as const;

export const credits = Object.values(photos).filter((p) => p.credit !== 'Kenya Pavilion');
