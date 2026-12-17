import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedCopilotKnowledge } from './services/copilot.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = process.env.DATABASE_FILE ? path.resolve(process.env.DATABASE_FILE) : path.resolve(here, '../data/belora.sqlite');
fs.mkdirSync(path.dirname(file), { recursive: true });
export const db = new DatabaseSync(file);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
const transaction = fn => { db.exec('BEGIN IMMEDIATE'); try { const value=fn(); db.exec('COMMIT'); return value; } catch (error) { db.exec('ROLLBACK'); throw error; } };
const migrationsDirectory = path.resolve(here, '../../database/migrations');
for (const migration of fs.readdirSync(migrationsDirectory).filter(name => name.endsWith('.sql')).sort()) {
  db.exec(fs.readFileSync(path.join(migrationsDirectory, migration), 'utf8'));
}
seedCopilotKnowledge(db);

const salonCount = db.prepare('SELECT COUNT(*) n FROM salons').get().n;
if (!salonCount) {
  const seed = () => transaction(() => {
    const salons = [
      ['Maison Lumière','maison-lumiere','Hair studio','A considered approach to modern hair, color and care. A quiet, light-filled studio for your next signature look.','18 Rue des Consuls','Casablanca','Africa/Casablanca',4.9,128,'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=85'],
      ['Atelier Serein','atelier-serein','Nail studio','Thoughtful nail rituals with a focus on artistry, healthy nails and a little time to yourself.','42 Boulevard Anfa','Casablanca','Africa/Casablanca',4.8,96,'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=85'],
      ['Studio Néroli','studio-neroli','Skin & brows','Personalized facials and beautifully natural brow treatments in a warm, welcoming space.','7 Rue Taha Houcine','Rabat','Africa/Casablanca',4.9,74,'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85']
    ];
    const addSalon = db.prepare('INSERT INTO salons(name,slug,category,description,address,city,timezone,rating,review_count,image) VALUES(?,?,?,?,?,?,?,?,?,?)');
    salons.forEach(s => addSalon.run(...s));
    const users = db.prepare('INSERT INTO users(name,email,phone,password_hash) VALUES(?,?,?,?)');
    const owner = users.run('Salma El Idrissi','owner@belora.test','+212 600 000 000',bcrypt.hashSync('BeloraDemo2026!',10)).lastInsertRowid;
    db.prepare('INSERT INTO memberships(user_id,salon_id,role) VALUES(?,1,\'owner\')').run(owner);
    const addPro = db.prepare('INSERT INTO professionals(salon_id,name,title,bio,image,experience) VALUES(?,?,?,?,?,?)');
    const addService = db.prepare('INSERT INTO services(salon_id,name,category,description,duration,price,buffer) VALUES(?,?,?,?,?,?,?)');
    const addAssignment = db.prepare('INSERT INTO professional_services(professional_id,service_id) VALUES(?,?)');
    const addSchedule = db.prepare('INSERT INTO schedules(professional_id,weekday,start_time,end_time,break_start,break_end) VALUES(?,?,?,?,?,?)');
    const serviceSets = [
      [['Signature cut','Hair','A tailored cut, finished with a soft, polished blow-dry.',60,450],['Gloss & tone','Color','A luminous gloss to refresh tone and add mirror-like shine.',75,650],['Balayage refresh','Color','Hand-painted dimension customized to your natural color.',180,1800],['Blow-dry ritual','Styling','A restorative wash and a smooth, lasting finish.',45,300]],
      [['Classic manicure','Nails','Shape, cuticle care and a sheer, high-shine finish.',45,220],['Gel manicure','Nails','A meticulous manicure with a long-wear gel color.',75,380],['Nail art set','Nails','A detailed, bespoke nail art look for ten fingers.',105,550]],
      [['Glow facial','Skincare','A gentle, deeply hydrating facial for a fresh, rested glow.',60,600],['Brow shaping','Brows','A considered shape tailored to your features.',30,220],['Lash lift','Lashes','A lifted, defined look with a natural finish.',60,500]]
    ];
    const pros = [
      [[1,'Inès Amrani','Creative director','Color specialist with a love of natural movement and lived-in dimension.','photo-1580618672591-eb180b1a973f',9],[1,'Maya Bennani','Senior stylist','Thoughtful cuts and effortless finishes, shaped around you.','photo-1524504388940-b1c1722653e1',7]],
      [[2,'Lina Farah','Nail artist','Fine-line detail and healthy, beautifully cared-for nails.','photo-1534528741775-53994a69daeb',6],[2,'Noor Azzouzi','Nail artist','A playful eye for color, texture and tiny details.','photo-1500648767791-00dcc994a43e',4]],
      [[3,'Amal Rami','Skin therapist','Gentle, results-minded treatments with a restorative touch.','photo-1531123897727-8f129e1688ce',8],[3,'Yasmine Idrissi','Brow & lash artist','Natural definition and a precise, considered finish.','photo-1534528741775-53994a69daeb',5]]
    ];
    for (let i=0;i<3;i++) {
      const list=serviceSets[i].map(s=>addService.run(i+1,...s.slice(0,3),s[3],s[4],0).lastInsertRowid);
      pros[i].forEach(p=>{
        const pid=addPro.run(...p.slice(0,4),`https://images.unsplash.com/${p[4]}?auto=format&fit=crop&w=600&q=80`,p[5]).lastInsertRowid;
        list.forEach(sid=>addAssignment.run(pid,sid));
        for(let day=1;day<=6;day++) addSchedule.run(pid,day,day===6?'10:00':'09:00',day===6?'16:00':'18:00','13:00','14:00');
      });
    }
  });
  seed();
}

// Keep demo discovery data additive: existing local accounts and bookings are never reset.
const extraSalons = [
  {
    salon: ['Néroli Nail Atelier','neroli-nail-atelier','Nail studio','A bright Marrakech studio for expressive nail art, careful prep and beautifully healthy nails.','12 Derb Dabachi','Marrakech','Africa/Casablanca',4.9,82,'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1200&q=85'],
    services: [['Russian manicure','Nails','Detailed cuticle care, precise shaping and a clean finish.',60,320],['Builder gel set','Nails','A strengthening overlay shaped to your natural nails.',90,480],['Moroccan-inspired nail art','Nail art','A custom set inspired by zellige patterns and warm color.',120,650]],
    pros: [['Kenza Alaoui','Senior nail artist','Precision manicure specialist with a love for delicate geometric art.','photo-1534528741775-53994a69daeb',7],['Salma Berrada','Nail assistant','Supports detailed prep and natural nail care with a calm, careful touch.','photo-1500648767791-00dcc994a43e',5]]
  },
  {
    salon: ['Maison Azur','maison-azur-tanger','Hair studio','Relaxed, modern hair care with a thoughtful approach to color, texture and shape.','5 Avenue Mohammed VI','Tangier','Africa/Casablanca',4.8,63,'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85'],
    services: [['Curl defining ritual','Styling','A hydration-led wash, shape and diffused finish for natural curls.',75,380],['Dimensional color','Color','Customized highlights blended for soft, natural dimension.',150,1200],['Signature cut','Hair','A tailored cut and finish designed around your texture.',60,420]],
    pros: [['Nour El Fassi','Curl specialist','Helping every curl find its shape with patient, texture-first care.','photo-1580618672591-eb180b1a973f',8],['Aya Tazi','Colorist','Soft color work and polished cuts, with a light touch.','photo-1524504388940-b1c1722653e1',6]]
  },
  {
    salon: ['Atelier Jasmin','atelier-jasmin-fes','Skin & brows','A calm Fes atelier for restorative facials and naturally defined brows.','21 Rue des Mérinides','Fes','Africa/Casablanca',4.9,51,'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85'],
    services: [['Calm & restore facial','Skincare','A gentle barrier-supporting facial with massage and hydration.',60,520],['Brow mapping & shape','Brows','A measured brow shape with a soft, natural finish.',35,240],['Glow peel','Skincare','A carefully selected exfoliating treatment for brighter-looking skin.',45,430]],
    pros: [['Meryem Chraibi','Skin therapist','A gentle, thoughtful approach to skin and restorative treatments.','photo-1531123897727-8f129e1688ce',9],['Hiba Lahlou','Brow artist','Natural brow design shaped to your features and preferences.','photo-1534528741775-53994a69daeb',5]]
  },
  {
    salon: ['Rivage Beauty House','rivage-beauty-house-agadir','Hair studio','A relaxed Agadir studio for sun-softened color, considered cuts and easy everyday styling.','17 Avenue Hassan II','Agadir','Africa/Casablanca',4.9,68,'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85'],
    services: [['Signature cut & finish','Hair','A tailored cut with a soft wash and polished finish.',60,380],['Sunlit color refresh','Color','A bright, blended refresh made to feel natural in coastal light.',120,950],['Everyday blow-dry','Styling','A fresh wash and smooth finish for the days ahead.',45,250]],
    pros: [['Salma Ouazzani','Senior stylist','Thoughtful cuts and effortless shape for relaxed, easy-to-wear hair.','photo-1524504388940-b1c1722653e1',8],['Nadia El Mansouri','Color specialist','Soft dimensional color with a light, personalized touch.','photo-1580618672591-eb180b1a973f',6]]
  },
  {
    salon: ['Maison Zayna','maison-zayna-meknes','Nail studio','A welcoming Meknes nail studio for careful manicures, soft color and a little detail.','8 Rue Rouamzine','Meknes','Africa/Casablanca',4.8,46,'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=85'],
    services: [['Classic manicure','Nails','Shape, cuticle care and a clean sheer finish.',45,190],['Soft gel manicure','Nails','A careful manicure with a long-wear color of your choice.',70,340],['Botanical hand ritual','Hand care','A nourishing hand treatment with gentle exfoliation and massage.',40,260]],
    pros: [['Imane Raji','Nail artist','Meticulous prep and clean, beautifully balanced finishes.','photo-1534528741775-53994a69daeb',7],['Hajar Bennani','Manicurist','A soft spot for natural nails, thoughtful color and quiet details.','photo-1500648767791-00dcc994a43e',4]]
  },
  {
    salon: ['Studio Safa','studio-safa-oujda','Skin & brows','A calm Oujda studio offering gentle facial care and naturally shaped brows.','24 Boulevard Mohammed V','Oujda','Africa/Casablanca',4.8,39,'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85'],
    services: [['Hydration facial','Skincare','A gentle cleanse and moisture-focused facial for a rested look.',55,420],['Brow shape & tidy','Brows','A neat, natural shape guided by your features.',30,180],['Glow reset','Skincare','A refreshing treatment with a light exfoliation and hydration.',45,350]],
    pros: [['Maha Bennis','Skin therapist','Gentle, comfort-first facial treatments tailored to your routine.','photo-1531123897727-8f129e1688ce',8],['Rania Tazi','Brow artist','Natural brow shaping with a precise but soft finish.','photo-1534528741775-53994a69daeb',5]]
  },
  {
    salon: ['L’Atelier des Ondes','atelier-des-ondes-tetouan','Hair studio','A bright Tetouan salon for natural texture, considered cuts and easy movement.','11 Avenue des FAR','Tetouan','Africa/Casablanca',4.9,52,'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=85'],
    services: [['Curl defining wash','Styling','Hydration-led wash, curl shaping and a gentle diffuser finish.',75,360],['Signature cut','Hair','A personalized shape and finish built around your texture.',60,390],['Gloss & tone','Color','A luminous gloss to refresh tone and add soft shine.',70,520]],
    pros: [['Mina El Khatib','Curl specialist','Texture-first cuts and patient styling for natural curls.','photo-1580618672591-eb180b1a973f',9],['Loubna Amrani','Hair stylist','Easy shape and movement for hair that still feels like you.','photo-1524504388940-b1c1722653e1',6]]
  },
  {
    salon: ['Dar Lila Studio','dar-lila-essaouira','Nail studio','A small Essaouira studio for expressive color, careful nail care and hand-drawn details.','6 Rue Laalouj','Essaouira','Africa/Casablanca',4.9,44,'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1200&q=85'],
    services: [['Natural nail care','Nails','Shape, cuticle care and nourishing oil with a clean finish.',40,180],['Color story manicure','Nails','A careful manicure with a polished color chosen by you.',60,290],['Little detail nail art','Nail art','A few fine details to make your manicure your own.',75,380]],
    pros: [['Yousra Ait Ali','Nail artist','Fine detail, joyful colors and a careful approach to natural nails.','photo-1534528741775-53994a69daeb',6],['Meriem Lahlou','Nail care specialist','Gentle prep and healthy nail care with an easygoing touch.','photo-1500648767791-00dcc994a43e',5]]
  },
  {
    salon: ['Studio Amina','studio-amina-kenitra','Skin & brows','A friendly Kenitra beauty studio for restorative skin rituals and softly defined brows.','19 Avenue Moulay Abdelaziz','Kenitra','Africa/Casablanca',4.8,35,'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85'],
    services: [['Calm skin facial','Skincare','A gentle cleanse, soothing massage and hydration for a rested feel.',55,390],['Brow mapping','Brows','A considered brow plan and tidy shape that stays natural.',35,210],['Lash lift','Lashes','A lifted, defined look with a soft natural finish.',55,450]],
    pros: [['Aya El Amrani','Skin therapist','Comforting skin rituals with an unhurried, personal approach.','photo-1531123897727-8f129e1688ce',7],['Siham Chraibi','Brow & lash artist','Natural definition and precise finishing, always tailored to you.','photo-1534528741775-53994a69daeb',5]]
  },
  {
    salon: ['La Maison des Fleurs','maison-des-fleurs-el-jadida','Hair studio','A warm El Jadida salon for fresh cuts, healthy shine and relaxed styling.','3 Avenue Nabeul','El Jadida','Africa/Casablanca',4.8,41,'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85'],
    services: [['Fresh cut & finish','Hair','A personalized cut, wash and soft salon finish.',60,360],['Shine gloss','Color','A gentle gloss to brighten tone and bring back shine.',60,420],['Soft waves styling','Styling','Relaxed waves with a light, touchable finish.',45,280]],
    pros: [['Meryem Fassi','Senior stylist','Modern cuts and wearable styling with an easy, thoughtful touch.','photo-1524504388940-b1c1722653e1',8],['Khadija Rami','Hair colorist','Subtle shine and soft color designed around your natural hair.','photo-1580618672591-eb180b1a973f',6]]
  }
];

const cityExpansion = [
  ['Chefchaouen','Dar Lalla Blue','Skin & brows','A serene mountain-town studio for thoughtful skin care and softly defined brows.','3 Rue Sidi Ahmed','photo-1570172619644-dfd03ed5d881','skin'],
  ['Beni Mellal','Maison Atlas','Hair studio','A warm, easygoing salon for considered cuts and polished everyday styling.','18 Avenue Mohammed V','photo-1521590832167-7bcbfaa6381f','hair'],
  ['Nador','Nacre Nail Room','Nail studio','A bright nail room for careful manicures, long-wear color and artful details.','7 Boulevard Taouima','photo-1604654894610-df63bc536371','nails'],
  ['Taza','Atelier Aïcha','Skin & brows','Gentle facial rituals and naturally shaped brows in a welcoming Taza atelier.','12 Avenue Hassan II','photo-1570172619644-dfd03ed5d881','skin'],
  ['Safi','Studio Safiya','Hair studio','Soft color, fresh cuts and relaxed styling from a friendly Safi team.','4 Avenue de la Liberté','photo-1560066984-138dadb4c035','hair'],
  ['Settat','Maison Belle','Makeup studio','An expressive makeup studio for everyday polish and special-day artistry.','21 Rue Al Massira','photo-1522337360788-8b13dee7a37e','makeup'],
  ['Khouribga','L’Atelier du Cheveu','Hair studio','Thoughtful hair care with easy movement, healthy shine and a personal finish.','9 Boulevard Moulay Youssef','photo-1521590832167-7bcbfaa6381f','hair'],
  ['Larache','Lune Beauty Studio','Makeup studio','Soft glam and considered makeup looks for the moments worth remembering.','15 Avenue Hassan II','photo-1522337360788-8b13dee7a37e','makeup'],
  ['Ksar El Kebir','Rose & Clay Nails','Nail studio','Careful nail prep, glossy color and delicate art in a calm neighborhood studio.','6 Rue Ibn Khaldoun','photo-1610992015732-2449b76344bc','nails'],
  ['Berkane','Oasis Ritual House','Wellness studio','A restorative place for slow massage, body care and a gentler afternoon.','22 Avenue Mohammed V','photo-1600334129128-685c5582fd35','wellness'],
  ['Taourirt','Studio Amal','Skin & brows','A personal skin studio offering hydration, facial care and natural brow design.','11 Rue de la Gare','photo-1570172619644-dfd03ed5d881','skin'],
  ['Guelmim','Dar Tifawt','Hair studio','A bright studio for tailored cuts, nourishing care and easy-to-wear shape.','5 Avenue Bir Anzarane','photo-1521590832167-7bcbfaa6381f','hair'],
  ['Dakhla','Lagoon Nail Atelier','Nail studio','A relaxed coastal nail atelier for expressive color and carefully finished sets.','8 Avenue Al Walae','photo-1604654894610-df63bc536371','nails'],
  ['Laayoune','Studio Noor','Makeup studio','A welcoming makeup studio for fresh complexions, soft definition and event looks.','17 Boulevard Skikima','photo-1522337360788-8b13dee7a37e','makeup'],
  ['Taroudant','Dar Argan Wellness','Wellness studio','An unhurried escape for massage, hammam-inspired care and nourishing rituals.','2 Rue Bab Zorgan','photo-1600334129128-685c5582fd35','wellness'],
  ['Tiznit','Maison Tifawin','Skin & brows','A gentle Tiznit studio for facial care, brow shaping and a little breathing room.','14 Avenue Hassan II','photo-1570172619644-dfd03ed5d881','skin'],
  ['Sefrou','Atelier Safran','Hair studio','A considered hair atelier for fresh shape, subtle color and healthy-looking shine.','10 Place de la Liberté','photo-1560066984-138dadb4c035','hair'],
  ['Ifrane','Cèdre Spa & Studio','Wellness studio','A cozy mountain studio for soothing massage and replenishing body treatments.','1 Avenue des Cèdres','photo-1600334129128-685c5582fd35','wellness'],
  ['Errachidia','Oasis Nail House','Nail studio','Thoughtful nail care with clean finishes, soft color and delicate art.','20 Avenue Moulay Ali Cherif','photo-1610992015732-2449b76344bc','nails'],
  ['Ouarzazate','Kasbah Beauty Room','Makeup studio','A warm beauty room for natural makeup, occasion looks and bridal finishing touches.','13 Avenue Mohammed V','photo-1522337360788-8b13dee7a37e','makeup']
];
const menuTemplates = {
  hair: [['Signature cut & finish','Hair','A tailored cut, wash and soft finish shaped around your texture.',60,390],['Gloss and shine ritual','Color','A luminous gloss to refresh tone and bring back healthy-looking shine.',70,480],['Soft waves styling','Styling','Relaxed, touchable waves finished with a light hold.',45,300],['Curl defining appointment','Styling','Hydration, curl shaping and a gentle finish for natural texture.',75,420],['Lived-in dimensional color','Color','Softly blended color placed to grow out gracefully.',150,1150],['Scalp reset and wash','Hair care','A clarifying cleanse followed by a soothing scalp massage.',45,320],['Long-layer reshape','Hair','A movement-focused shape tailored to your length and routine.',75,480],['Occasion blowout','Styling','A polished blowout with soft volume for a special plan.',60,360],['Restorative hair mask','Hair care','A nourishing treatment and gentle finish for dry-feeling hair.',55,390],['Face-framing highlights','Color','Fine highlights around the face for a sunlit, natural effect.',120,980],['Fringe refresh','Hair','A quick fringe tidy and face-framing detail between cuts.',25,160],['Smooth finish ritual','Styling','A smooth, touchable finish with careful heat protection.',60,350],['Braided protective style','Styling','A considered protective braid style with a consultation first.',120,700]],
  nails: [['Careful classic manicure','Nails','Shape, cuticle care and a neat sheer finish.',45,220],['Long-wear gel manicure','Nails','A careful manicure with a glossy color designed to last.',75,390],['Little details nail art','Nail art','A few fine details to make your set feel entirely your own.',75,420],['Natural nail recovery','Nail care','Gentle shaping and nourishing care for natural nails.',40,190],['Builder gel overlay','Nails','A strengthening overlay shaped to your natural nail.',90,490],['Color story manicure','Nails','A polished manicure with a color chosen to suit your mood.',60,320],['Fine-line nail art','Nail art','Delicate hand-painted details on a clean, glossy base.',90,520],['Express polish refresh','Nails','A tidy shape and fresh polish when you need a little reset.',30,160],['Soft chrome finish','Nail art','A smooth chrome accent over a careful gel manicure.',85,460],['Botanical hand ritual','Hand care','A gentle exfoliation and nourishing hand massage.',45,280]],
  skin: [['Hydration facial ritual','Skincare','A gentle cleanse and moisture-focused facial for a rested glow.',55,440],['Natural brow shaping','Brows','A softly defined brow shape guided by your features.',30,210],['Calm and restore facial','Skincare','A soothing facial with massage and a replenishing finish.',65,520],['Barrier support facial','Skincare','A comfort-first treatment focused on gentle hydration.',60,490],['Brow mapping and tint','Brows','A measured brow shape with a soft, natural tint.',45,290],['Brightening enzyme facial','Skincare','A carefully selected exfoliating treatment for a fresh-looking finish.',55,560],['Lash lift and tint','Lashes','A lifted, defined look with a natural-feeling finish.',65,520],['Cooling eye ritual','Skincare','A gentle eye-area treatment with cooling hydration.',35,280],['Skin consultation','Skincare','A one-to-one conversation about your routine and salon care options.',30,180],['Soft brow lamination','Brows','A brushed-up brow shape finished to suit your features.',60,420]],
  makeup: [['Soft glam makeup','Makeup','A fresh complexion and softly defined features for your occasion.',60,500],['Everyday makeup lesson','Makeup','A one-to-one session to practice an easy, personal routine.',75,550],['Bridal beauty preview','Bridal','A relaxed makeup trial to plan your wedding-day look together.',90,750],['Fresh complexion makeup','Makeup','Light coverage and a natural finish for a daytime event.',50,420],['Evening eye detail','Makeup','A softly built eye look paired with your preferred finish.',45,350],['One-to-one makeup lesson','Makeup','Practice the techniques and products you want to use at home.',90,650],['Event-ready soft glam','Makeup','A polished look designed around your outfit and occasion.',75,620],['Bridal party makeup','Bridal','A considered makeup service for a member of the wedding party.',70,600],['Natural lash enhancement','Makeup','A softly defined lash look to finish a fresh makeup style.',40,300],['Makeup trial and plan','Bridal','A detailed preview to refine your preferred wedding-day look.',100,850]],
  wellness: [['Restorative massage','Massage','A calming full-body massage adjusted to the pressure you prefer.',60,480],['Hammam-inspired body ritual','Body care','A warm, nourishing body treatment with a gentle exfoliating finish.',75,580],['Argan body polish','Body care','A soft body polish and moisturizing care inspired by local botanicals.',50,390],['Neck and shoulder release','Massage','Focused, gentle care for the neck, shoulders and upper back.',40,340],['Aromatic foot ritual','Body care','A soothing foot soak, gentle scrub and moisturizing massage.',45,300],['Slow deep-tissue massage','Massage','A slower, focused massage with pressure discussed before starting.',75,620],['Warm stone reset','Massage','A calming massage with warm stones and an unhurried pace.',70,590]]
};
const firstNames = ['Nadia Ghallab','Hajar Laaroussi','Salwa Benomar','Amira El Qadiri','Ikram Naciri','Widad Benali','Dounia El Fassi','Mariam Amani','Lamia Baraka','Souad El Malki','Oumaima Fathi','Ghita Bennis','Ines El Khayat','Yasmine El Haddad','Houda Rami','Hiba Belkacem','Rajae Alaoui','Mouna Chafai','Sanae Berrada','Chaimae El Omari'];
const secondNames = ['Sara Amrani','Leila Bennis','Kenza El Idrissi','Sanae Ghazi','Malak Ait Lahcen','Asmae Ouazzani','Fatiha Mernissi','Aya El Omari','Nour Rachidi'];
const proTitles = { hair:'Senior stylist', nails:'Nail artist', skin:'Skin therapist', makeup:'Makeup artist', wellness:'Wellness therapist' };
const menuCursor = { hair:0, nails:0, skin:0, makeup:0, wellness:0 };
const newCitySalons = cityExpansion.map(([city,name,category,description,address,image,kind],index) => {
  const slug = city.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const firstName = firstNames[index];
  const people = [[firstName,proTitles[kind],`A thoughtful ${kind} specialist who listens first and makes every appointment feel personal.`,index % 2 ? 'photo-1531123897727-8f129e1688ce' : 'photo-1524504388940-b1c1722653e1',6 + (index % 5)]];
  if (index < secondNames.length) people.push([secondNames[index],proTitles[kind],`A warm, detail-minded ${kind} professional with a love for considered care.`,index % 2 ? 'photo-1580618672591-eb180b1a973f' : 'photo-1534528741775-53994a69daeb',4 + (index % 4)]);
  const serviceCount = index < 10 ? 3 : 2;
  const services = menuTemplates[kind].slice(menuCursor[kind],menuCursor[kind] + serviceCount);
  menuCursor[kind] += serviceCount;
  return {
    salon:[name,`belora-${slug}`,category,description,address,city,'Africa/Casablanca',4.8 + (index % 2) * 0.1,32 + index * 3,`https://images.unsplash.com/${image}?auto=format&fit=crop&w=1200&q=85`],
    services,
    pros:people
  };
});
extraSalons.push(...newCitySalons);

const nextCityExpansion = [
  ['Mohammedia','Studio Azur','Hair studio','A breezy studio for polished cuts, soft color and easy everyday styling.','6 Boulevard de la Résistance','photo-1560066984-138dadb4c035','hair','Seafront'],
  ['Temara','Maison Nasma','Skin & brows','A gentle skincare studio for thoughtful facials and natural brow design.','14 Avenue Hassan II','photo-1570172619644-dfd03ed5d881','skin','Soft-glow'],
  ['Skhirat','Rivage Ritual Studio','Wellness studio','A quiet coastal retreat for restorative massage and nourishing body care.','3 Avenue Mohammed VI','photo-1600334129128-685c5582fd35','wellness','Ocean-air'],
  ['Sidi Slimane','Atelier Olive','Nail studio','A neighborhood nail atelier for careful prep, color and delicate detail.','12 Avenue Hassan II','photo-1604654894610-df63bc536371','nails','Garden'],
  ['Sidi Kacem','Dar Lune Hair','Hair studio','A welcoming hair studio for fresh shape, healthy shine and soft finishes.','8 Rue Ibn Sina','photo-1521590832167-7bcbfaa6381f','hair','Easy-day'],
  ['Youssoufia','Studio Safran','Makeup studio','A friendly makeup studio for fresh everyday looks and occasion artistry.','11 Boulevard Mohammed V','photo-1522337360788-8b13dee7a37e','makeup','Golden-hour'],
  ['Ben Guerir','Oasis Alma','Wellness studio','A restorative wellness space for slower body rituals and attentive massage.','5 Avenue Hassan II','photo-1600334129128-685c5582fd35','wellness','Desert-calm'],
  ['Khemisset','Maison Aziza','Skin & brows','A considered skin studio offering hydration, facial care and brow shaping.','19 Avenue Mohammed V','photo-1570172619644-dfd03ed5d881','skin','Atlas-fresh'],
  ['Azrou','Cèdre Nail Atelier','Nail studio','A cozy nail studio for natural nail care, soft color and artful finishes.','2 Avenue Moulay Ismail','photo-1610992015732-2449b76344bc','nails','Cedar-soft'],
  ['Midelt','Studio Perle','Hair studio','A bright salon for personalized cuts, nourishing care and wearable color.','10 Avenue Hassan II','photo-1560066984-138dadb4c035','hair','Mountain-light'],
  ['Zagora','Dar Palmier','Wellness studio','A warm oasis for restorative massage and gentle body treatments.','7 Rue des Dunes','photo-1600334129128-685c5582fd35','wellness','Palm-oasis'],
  ['Tata','Maison Tislit','Skin & brows','A calm studio for skin rituals, natural brows and a little time to reset.','4 Avenue Bir Anzarane','photo-1570172619644-dfd03ed5d881','skin','Oasis-glow'],
  ['Tan-Tan','Atelier Marée','Nail studio','A relaxed coastal nail studio for clean finishes and expressive color.','16 Avenue Hassan II','photo-1604654894610-df63bc536371','nails','Dune-color'],
  ['Smara','Studio Noura','Makeup studio','A warm beauty room for soft glam, special occasions and makeup lessons.','9 Boulevard Mohammed V','photo-1522337360788-8b13dee7a37e','makeup','Saharan-light'],
  ['Guercif','Maison des Boucles','Hair studio','A texture-first salon for curls, thoughtful cuts and healthy-looking shine.','13 Avenue des FAR','photo-1521590832167-7bcbfaa6381f','hair','Olive-grove'],
  ['Al Hoceima','Rif Wellness House','Wellness studio','A restorative coastal studio for slow massage and nourishing rituals.','1 Avenue Mohammed V','photo-1600334129128-685c5582fd35','wellness','Mediterranean'],
  ['Sidi Bennour','Atelier Zayna','Skin & brows','A welcoming beauty atelier for gentle facials and softly defined brows.','21 Avenue Hassan II','photo-1570172619644-dfd03ed5d881','skin','Harvest-soft'],
  ['El Kelaa des Sraghna','Dar Palm Studio','Hair studio','An easygoing salon for fresh cuts, smooth finishes and subtle color.','17 Rue Al Massira','photo-1560066984-138dadb4c035','hair','Palm-grove'],
  ['Bouskoura','Studio Lila','Makeup studio','A polished studio for natural makeup, occasion looks and bridal trials.','3 Boulevard de Bouskoura','photo-1522337360788-8b13dee7a37e','makeup','City-glow'],
  ['Oued Zem','Maison Miel Nails','Nail studio','A friendly studio for neat manicures, soft gel color and tiny details.','8 Avenue Hassan II','photo-1610992015732-2449b76344bc','nails','Everyday-sweet']
];
const nextMenuTemplates = {
  hair:[['signature cut & finish','Hair','A tailored cut and salon finish shaped around your texture.',60,410],['gloss and tone refresh','Color','A luminous gloss to soften tone and bring back shine.',70,490],['curl defining ritual','Styling','Hydration, curl shaping and a gentle diffuser finish.',75,460],['scalp reset and wash','Hair care','A clarifying cleanse followed by a soothing scalp massage.',45,330],['face-framing highlight','Color','Fine highlights placed to brighten the face naturally.',120,920]],
  skin:[['hydration facial ritual','Skincare','A gentle cleanse and moisture-focused facial for a rested glow.',55,450],['natural brow mapping','Brows','A considered shape designed around your natural features.',35,240],['barrier comfort facial','Skincare','A comfort-first treatment focused on soothing hydration.',60,520],['brightening enzyme care','Skincare','A carefully selected exfoliating treatment for fresh-looking skin.',55,560],['cooling eye reset','Skincare','A gentle eye-area ritual with cooling hydration and massage.',35,290]],
  wellness:[['restorative full-body massage','Massage','A calming massage adjusted to the pressure you prefer.',60,500],['hammam-inspired body ritual','Body care','Warm, nourishing care with a gentle exfoliating finish.',75,590],['argan body polish','Body care','A soft body polish and moisturizing care inspired by local botanicals.',50,420],['neck and shoulder release','Massage','Focused, gentle care for the neck, shoulders and upper back.',40,360],['aromatic foot ritual','Body care','A soothing soak, gentle scrub and moisturizing massage.',45,320]],
  nails:[['careful classic manicure','Nails','Shape, cuticle care and a neat sheer finish.',45,230],['long-wear gel manicure','Nails','A careful manicure with a glossy color designed to last.',75,400],['fine-line nail art','Nail art','Delicate hand-painted detail on a clean, glossy base.',90,520],['natural nail recovery','Nail care','Gentle shaping and nourishing care for natural nails.',40,200],['soft chrome finish','Nail art','A smooth chrome accent over a carefully prepared manicure.',85,470]],
  makeup:[['soft glam makeup','Makeup','A fresh complexion and softly defined features for your occasion.',60,520],['everyday makeup lesson','Makeup','A one-to-one session for an easy, personal routine.',75,570],['bridal beauty preview','Bridal','A relaxed trial to plan your wedding-day look together.',90,780],['fresh complexion makeup','Makeup','Light coverage and a natural finish for a daytime event.',50,440],['event-ready makeup','Makeup','A polished look designed around your outfit and occasion.',75,640]]
};
const nextFirstNames = ['Saida El Mansouri','Lina Chafai','Ilham Rami','Sanae Lahlou','Yousra Bennani','Nawal Akdim','Ghita El Fassi','Amel Naciri','Malika Tazi','Dima El Idrissi','Lamiae Berrada','Assia El Amrani','Naima El Fekri','Ibtissam Ait Lahcen','Samira Ghali','Latifa Bennis','Aicha El Omari','Ghizlane Rachidi','Asmae El Khatib','Zineb Fassi'];
const nextSecondNames = ['Rim Ait Omar','Hana Belhaj','Kawtar El Azzouzi','Yasmina Ghali','Nisrine Bahja','Ibtissam Daoudi','Meryem Azzam','Soukaina Cherradi','Rabia El Khamlichi','Sofia Amani','Najat Lahlou','Zohra Kabbaj','Ilham Sabri','Maha El Fadili','Rachida Bouchta','Nisrine Fassi','Salwa El Mouden','Mounia Fekri','Amina Ouali','Laila Alaoui'];
const nextCitySalons = nextCityExpansion.map(([city,name,category,description,address,image,kind,feeling],index)=>{
  const slug=city.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const pros=[
    [nextFirstNames[index],proTitles[kind],`A detail-minded ${kind} professional who makes room for your preferences and pace.`,'photo-1531123897727-8f129e1688ce',7+(index%5)],
    [nextSecondNames[index],proTitles[kind],`A warm ${kind} specialist with a love for thoughtful, personal care.`,'photo-1534528741775-53994a69daeb',4+(index%6)]
  ];
  const services=nextMenuTemplates[kind].map(([title,serviceCategory,serviceDescription,duration,price])=>[`${feeling}: ${title.replace(/\b[a-z]/g,letter=>letter.toUpperCase())}`,serviceCategory,`${serviceDescription} Available at ${name} in ${city}.`,duration,price]);
  return { salon:[name,`belora-${slug}`,category,description,address,city,'Africa/Casablanca',4.8+(index%2)*0.1,29+index*2,`https://images.unsplash.com/${image}?auto=format&fit=crop&w=1200&q=85`],services,pros };
});
extraSalons.push(...nextCitySalons);

const addSalonIfMissing = db.prepare('INSERT OR IGNORE INTO salons(name,slug,category,description,address,city,timezone,rating,review_count,image) VALUES(?,?,?,?,?,?,?,?,?,?)');
const addExtraPro = db.prepare('INSERT INTO professionals(salon_id,name,title,bio,image,experience) VALUES(?,?,?,?,?,?)');
const addExtraService = db.prepare('INSERT INTO services(salon_id,name,category,description,duration,price,buffer) VALUES(?,?,?,?,?,?,0)');
const addExtraAssignment = db.prepare('INSERT OR IGNORE INTO professional_services(professional_id,service_id) VALUES(?,?)');
const addExtraSchedule = db.prepare('INSERT OR IGNORE INTO schedules(professional_id,weekday,start_time,end_time,break_start,break_end) VALUES(?,?,?,?,?,?)');
transaction(() => {
  for (const item of extraSalons) {
    addSalonIfMissing.run(...item.salon);
    const salon = db.prepare('SELECT id FROM salons WHERE slug=?').get(item.salon[1]);
    // Seed each salon's service menu once; repeated server restarts stay idempotent.
    if (db.prepare('SELECT 1 FROM services WHERE salon_id=? LIMIT 1').get(salon.id)) continue;
    const serviceIds = item.services.map(s => addExtraService.run(salon.id,...s).lastInsertRowid);
    item.pros.forEach((p,index) => {
      const proId = addExtraPro.run(salon.id,p[0],p[1],p[2],`https://images.unsplash.com/${p[3]}?auto=format&fit=crop&w=600&q=80`,p[4]).lastInsertRowid;
      serviceIds.forEach((serviceId,serviceIndex) => {
        if (serviceIndex % 2 === index || index === 0) addExtraAssignment.run(proId,serviceId);
      });
      for (let day=1;day<=6;day++) addExtraSchedule.run(proId,day,day===6?'10:00':'09:00',day===6?'16:00':'18:00','13:00','14:00');
    });
  }
});
db.prepare("UPDATE professionals SET title='Nail assistant' WHERE name='Salma Berrada' AND title='Nail artist' AND salon_id=(SELECT id FROM salons WHERE slug='neroli-nail-atelier')").run();

// Give every directory profile its own portrait so the People page never repeats seeded photos.
const profileRows = db.prepare('SELECT id FROM professionals ORDER BY id').all();
const updateProfilePortrait = db.prepare('UPDATE professionals SET image=? WHERE id=?');
profileRows.forEach((person,index) => updateProfilePortrait.run(`https://randomuser.me/api/portraits/${index % 6 === 0 ? 'men' : 'women'}/${index % 100}.jpg`,person.id));
