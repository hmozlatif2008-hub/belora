import { randomUUID } from 'node:crypto';

const knowledge = [
  {
    slug: 'site-map', route: '/', title: 'BELORA site map and page guide',
    keywords: 'BELORA website site pages page navigation homepage home map what can where explore city salons services people professionals journal lookbook stories help gift cards',
    content: 'BELORA pages: Home (/), Explore (/explore), Services (/services), service guides for Hair (/hair), Hair Care (/hair-care), Nails (/nails), Nail Art (/nail-art), Facials (/facials), Brows and Lashes (/brows-and-lashes), Skin and Brows (/skin-and-brows), Makeup (/makeup), Wellness (/wellness), Bridal (/bridal), and Hair Color (/hair-color); People (/professionals); Locations (/locations) and city guides (/cities/city-name); Ritual Finder (/ritual-finder); How It Works (/how-it-works); Offers (/offers); Journal (/journal); Lookbook (/lookbook); Help Center (/help); For Salons (/for-salons); Gift Cards (/gift-cards); Stories (/stories); Favorites (/favorites); Salon details (/salons/id); sign-in (/login), customer account (/account), and salon management (/manage). The floating BELORA Copilot can answer questions about these pages and guide visitors to them.'
  },
  {
    slug: 'booking-flow', route: '/how-it-works', title: 'How BELORA booking works',
    keywords: 'appointment book reserve availability date time salon professional confirmation حجز réservation rendez-vous',
    content: 'Customers choose a city or treatment, open a salon, select a service and a professional, then choose a live available time. BELORA checks the salon schedule, breaks, time off and existing appointments. A booking is only created after the signed-in customer confirms in the booking flow. The Copilot can recommend a salon and open that exact service in the real booking flow; it must never claim that a time is booked or available without the live check.'
  },
  {
    slug: 'services-and-prices', route: '/services', title: 'Services and catalogue prices',
    keywords: 'services treatments salon category price duration cost MAD hair nails facial massage makeup أسعار خدمات prix',
    content: 'BELORA service names, categories, descriptions, durations and prices come from the active service catalogue in the database. Prices are shown in MAD. A salon may change its own menu. Always use the current database record and never guess a price or duration. Service guides cover hair, hair care, nails, nail art, facials, brows and lashes, skin, makeup, wellness, bridal and hair color.'
  },
  {
    slug: 'salons-and-cities', route: '/locations', title: 'Salons and Moroccan cities',
    keywords: 'salon city location address Morocco Casablanca Rabat Agadir Marrakech Tangier Fes cities مدينة مدينة salon ville',
    content: 'BELORA has salon discovery and city guides across its Moroccan city catalogue. The current city list and active salon addresses are read from the database at answer time. Explore can search by salon, city, service and category. Recommend only salons actually returned from the current database.'
  },
  {
    slug: 'professionals', route: '/professionals', title: 'Beauty professionals',
    keywords: 'people professionals staff stylist nail artist assistants skin therapist team experience spécialiste coiffeuse nail assistant',
    content: 'The People directory lists active salon professionals, their role, experience, salon and city. A professional can be selected only for a service assigned to them. The booking flow checks this match. Never promise a professional can perform a service unless the current catalogue confirms it.'
  },
  {
    slug: 'cancellation-and-availability', route: '/help', title: 'Availability and cancellations',
    keywords: 'availability schedule hours time off cancellation cancel policy no-show annulation horaires disponibilité تغيير إلغاء',
    content: 'Live time options are generated from each professional schedule, salon timezone, breaks, time off and existing appointments. The exact cancellation window is stored on each salon profile. Customers can cancel a confirmed appointment only when it is outside that salon’s cancellation window. The Copilot should direct customers to Account for their own bookings and must not promise a cancellation or an open slot.'
  },
  {
    slug: 'customer-account', route: '/account', title: 'Customer accounts and bookings',
    keywords: 'account sign in register login booking history profile reservations client compte connexion inscription',
    content: 'Customers can register or sign in, view their own appointments in Account, and request eligible cancellations. Registration requires a valid email and a password of at least ten characters. Passwords are hashed by the server and must never be requested or repeated by the Copilot.'
  },
  {
    slug: 'salon-management', route: '/for-salons', title: 'Tools for salon owners',
    keywords: 'manage salon owner staff customers services appointments dashboard manager équipe salon business',
    content: 'The salon manager area is for an authenticated owner or staff member linked to a salon. It shows that salon’s appointments and customers, supports appointment status updates, and lets the team add or edit services. It does not expose customer records from other salons.'
  },
  {
    slug: 'ritual-finder', route: '/ritual-finder', title: 'Ritual Finder',
    keywords: 'ritual finder recommendation choose treatment beauty goal concern finder اختبار عناية soin',
    content: 'The Ritual Finder helps visitors narrow down a beauty service based on their preferences, then points them to matching service guides and salons. It is a discovery aid, not a medical diagnosis. For skin or health concerns it should suggest asking a qualified professional.'
  },
  {
    slug: 'explore-and-favorites', route: '/explore', title: 'Explore and saved salons',
    keywords: 'explore search filter rating favorites saved salon category discover اكتشف recherche favoris',
    content: 'Explore supports salon search and category, city and rating filters. Visitors can save salons to Favorites in their current browser. Favorites are browser-local and are not a cross-device account feature.'
  },
  {
    slug: 'journal-and-lookbook', route: '/journal', title: 'Journal, Lookbook and Stories',
    keywords: 'journal lookbook stories inspiration editorial beauty ideas colors articles قصص إلهام',
    content: 'The Journal contains color-coded beauty notes and articles, the Lookbook is a browsable inspiration gallery, and Stories is a long-form editorial page. These pages are for inspiration; service availability and pricing always come from the live salon catalogue.'
  },
  {
    slug: 'gift-cards-and-offers', route: '/gift-cards', title: 'Gift Cards and Offers',
    keywords: 'gift card offer discount promo code cadeau carte cadeau عروض هدية',
    content: 'The Gift Cards page creates a shareable gift note; it is not a paid stored-value card. Offers displays the current editorial offers in the app. Do not claim a payment, discount or monetary card balance unless the site has a connected provider and a live record confirming it.'
  },
  {
    slug: 'payments-and-notifications', route: '/help', title: 'Payments and notifications',
    keywords: 'payment pay cash card email notification reminder paiement إشعار بطاقة',
    content: 'Payments are disabled in this local demo. Booking confirmation and cancellation notifications use the configured server notification adapter; console mode logs locally and does not send external email. Never state that a payment was processed or an email was sent unless a live provider confirms it.'
  },
  {
    slug: 'help-center', route: '/help', title: 'Help Center',
    keywords: 'help faq support question how do I assistance aide سؤال مساعدة',
    content: 'The Help Center provides searchable answers about booking, salon discovery and accounts. The Copilot can explain the site and direct visitors to the matching page. For a factual answer about an individual appointment, direct the signed-in customer to Account.'
  }
];

export function seedCopilotKnowledge(db) {
  const upsert = db.prepare(`INSERT INTO knowledge_documents(slug,title,route,keywords,content)
    VALUES(?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET title=excluded.title,route=excluded.route,
    keywords=excluded.keywords,content=excluded.content,updated_at=CURRENT_TIMESTAMP`);
  for (const document of knowledge) {
    upsert.run(document.slug, document.title, document.route, document.keywords, document.content);
  }
}

export const makeConversationId = () => randomUUID();

export function readConversation(db, conversationId) {
  return db.prepare(`SELECT role,content,created_at FROM copilot_messages
    WHERE conversation_id=? ORDER BY id DESC LIMIT 40`).all(conversationId).reverse();
}

const normalize = value => String(value || '').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const stopWords = new Set('the and for with from that this have want looking would could please help find book booking salon service in at on of to a an is it me you your my how what where which and de la le les des une un pour avec dans du au en je veux cherche trouver prendre reservation rendez moi wach bghit baghi bghitliya fin f had chi mn wahd wa7d'.split(' '));
const legacyFallbackReplies = new Set([
  'لقيت ليك اختيارات من الكاتالوغ ديال BELORA. اختاري صالون باش تكملي الحجز والوقت المتاح كيتأكد مباشرة فخطوة الحجز.',
  'نقدر نعاونك فالخدمات، الصالونات، المدن وطريقة الحجز. قولي ليا شنو الخدمة والمدينة اللي بغيتي، ولا سولي على شي صفحة فالموقع.',
  'J’ai trouvé des options dans le catalogue BELORA. Choisissez un salon pour continuer : les horaires disponibles sont vérifiés dans le parcours de réservation.',
  'Je peux vous aider avec les services, les salons, les villes et les étapes de réservation. Quelle prestation et quelle ville recherchez-vous ?',
  'I found options in the live BELORA catalogue. Choose a salon to continue; appointment times are checked in the booking flow.',
  'I can help with BELORA services, salons, professionals, cities and how to use the site. What would you like to know?'
]);
const synonyms = [
  [/(ongles|manucure|pedicure|nail|manicure|اظافر|ظافر|مانيكير|بيديكير)/u, 'nails'],
  [/(coiffure|cheveux|coupe|hair|balayage|brushing|شعر|صباغه|تسريحه)/u, 'hair'],
  [/(visage|facial|skincare|skin|peau|بشره|وجه|فاسيال)/u, 'facial'],
  [/(sourcils|brows|eyebrow|lash|cils|حواجب|رموش)/u, 'brows'],
  [/(massage|wellness|spa|hammam|مساج|حمام|استرخاء)/u, 'wellness'],
  [/(maquillage|makeup|مكياج)/u, 'makeup'],
  [/(casablanca|casa|كازا|الدار البيضاء)/u, 'casablanca'],
  [/(rabat|الرباط)/u, 'rabat'],
  [/(agadir|اكادير)/u, 'agadir'],
  [/(marrakech|marrakesh|مراكش)/u, 'marrakech'],
  [/(tanger|tangier|طنجه)/u, 'tangier'],
  [/(fes|fez|فاس)/u, 'fes'],
  [/(meknes|مكناس)/u, 'meknes'],
  [/(oujda|وجده)/u, 'oujda'],
  [/(tetouan|تطوان)/u, 'tetouan'],
  [/(essaouira|الصويرة)/u, 'essaouira']
];

function searchText(value) {
  const text = normalize(value);
  const expanded = synonyms.reduce((result, [pattern, alias]) => pattern.test(text) ? `${result} ${alias}` : result, text);
  return { text, tokens: [...new Set(normalize(expanded).split(' ').filter(token => token.length > 1 && !stopWords.has(token)))] };
}

function rankRows(rows, query, fields, limit) {
  return rows.map(row => {
    const values = fields.map(field => normalize(row[field])).join(' ');
    const score = query.tokens.reduce((sum, token) => sum + (values.includes(token) ? (normalize(row.name).includes(token) ? 3 : 1) : 0), 0)
      + (query.text.length > 3 && values.includes(query.text) ? 5 : 0);
    return { ...row, score };
  }).filter(row => row.score > 0).sort((a,b) => b.score - a.score).slice(0,limit);
}

function makeContext(db, queryText) {
  const query = searchText(queryText);
  const serviceRows = db.prepare(`SELECT s.id,s.name,s.category,s.description,s.duration,s.price,s.salon_id,
      l.name AS salon_name,l.city,l.address,l.category AS salon_category,l.image,
      GROUP_CONCAT(DISTINCT p.name) AS professionals
    FROM services s JOIN salons l ON l.id=s.salon_id
    LEFT JOIN professional_services ps ON ps.service_id=s.id
    LEFT JOIN professionals p ON p.id=ps.professional_id AND p.active=1
    WHERE s.active=1 GROUP BY s.id ORDER BY l.rating DESC`).all();
  const salons = db.prepare(`SELECT s.id,s.name,s.category,s.description,s.address,s.city,s.rating,s.review_count,s.image,
      COUNT(DISTINCT p.id) AS professional_count
    FROM salons s LEFT JOIN professionals p ON p.salon_id=s.id AND p.active=1
    WHERE EXISTS (SELECT 1 FROM services x WHERE x.salon_id=s.id AND x.active=1)
    GROUP BY s.id`).all();
  const professionals = db.prepare(`SELECT p.id,p.name,p.title,p.bio,p.experience,s.name AS salon_name,s.city
    FROM professionals p JOIN salons s ON s.id=p.salon_id WHERE p.active=1`).all();
  const documents = db.prepare('SELECT slug,title,route,keywords,content FROM knowledge_documents').all();
  const services = rankRows(serviceRows,query,['name','category','description','salon_name','city','salon_category','professionals'],12);
  const matchingSalons = rankRows(salons,query,['name','category','description','address','city'],6);
  const matchingPeople = rankRows(professionals,query,['name','title','bio','salon_name','city'],5);
  const matchingDocs = rankRows(documents,query,['title','keywords','content'],5);
  const counts = {
    salons: salons.length,
    services: serviceRows.length,
    professionals: professionals.length,
    cities: new Set(salons.map(salon => salon.city)).size,
    pages: documents.length
  };
  const recommendations = [];
  const intent = query.tokens.some(token => /^(nails|hair|facial|brows|wellness|makeup|bridal|color|massage|skin|service|salon|city|casablanca|rabat|agadir|marrakech|tangier|fes|meknes|oujda|tetouan|essaouira)$/.test(token));
  if (intent) {
    const seen = new Set();
    for (const service of services) {
      if (seen.has(service.salon_id) || recommendations.length === 4) continue;
      seen.add(service.salon_id);
      recommendations.push({ id:service.salon_id,name:service.salon_name,city:service.city,category:service.salon_category,
        image:service.image,service_id:service.id,service_name:service.name,price:service.price,duration:service.duration });
    }
  }
  const catalogue = [
    `Live catalogue totals: ${counts.salons} salons, ${counts.services} active services, ${counts.professionals} professionals, ${counts.cities} cities.`,
    `Relevant services: ${services.map(row => `${row.name} (${row.category}, ${row.duration} minutes, ${row.price} MAD) at ${row.salon_name}, ${row.city}; professionals: ${row.professionals || 'not listed'}; ${row.description}`).join('\n') || 'No confident live service match.'}`,
    `Relevant salons: ${matchingSalons.map(row => `${row.name} (${row.category}) in ${row.city}; ${row.address}; ${row.rating}/5 from ${row.review_count} reviews; ${row.professional_count} active professionals; ${row.description}`).join('\n') || 'No confident live salon match.'}`,
    `Relevant professionals: ${matchingPeople.map(row => `${row.name}, ${row.title} at ${row.salon_name} in ${row.city}; ${row.experience} years; ${row.bio}`).join('\n') || 'No confident professional match.'}`,
    `BELORA pages and verified guidance: ${matchingDocs.map(row => `${row.title} (${row.route}): ${row.content}`).join('\n') || 'Use the known site pages and do not invent a feature.'}`
  ].join('\n\n');
  return { catalogue, recommendations, pageLinks:matchingDocs.map(({title,route})=>({title,route})), counts };
}

function extractResponseText(payload) {
  return (payload.output || []).flatMap(item => item.content || [])
    .filter(part => part.type === 'output_text').map(part => part.text).join('\n').trim();
}

const instructions = `You are BELORA Copilot, a capable, friendly general-purpose AI assistant inside the BELORA beauty-booking website. Answer the visitor's actual question directly, even when it is unrelated to BELORA; do not redirect general questions back to salons or repeat a fixed booking message. You can help with explanations, writing, ideas, learning, everyday planning, and general knowledge. Do not claim to browse the web or know live facts unless they are included in the supplied context. Match the visitor's language and style, including Moroccan Darija written in Latin characters, Darija in Arabic script, Arabic, French, or English. Use conversation history to understand short follow-ups, but avoid repeating prior assistant messages unless the visitor asks you to restate them. For BELORA questions, the live catalogue and page notes are the source of truth: recommend only records present there, never invent a salon, city, service, rating, price, duration, professional, opening hour, available time, policy, or booking result. If a requested BELORA fact is missing, say so and offer a useful next step. Choosing a result only opens the real booking flow; the user signs in and selects a live time there. Never claim a reservation was placed or a time is available. Never ask for passwords, payment card details, or account credentials. Keep answers natural, useful, and appropriately concise. For medical, legal, financial, or other high-impact topics, provide general information and encourage a qualified professional when needed.`;

function getLanguage(message) {
  if (/[\u0600-\u06ff]|\b(bghit|bghiti|fin|wach|chno|kifach|3afak|ana|dyal)\b/i.test(message)) return 'darija';
  if (/\b(je|une|des|salon|ville|cherche|rendez-vous|reservation|comment|pourquoi)\b/i.test(message)) return 'french';
  return 'english';
}

function localReply(context, message, { configured, providerStatus, providerName = 'Gemini' } = {}) {
  const language = getLanguage(message);
  const recommendationNote = context.recommendations.length
    ? language === 'darija'
      ? ' لقيت حتى اختيارات من الكاتالوغ ديال BELORA؛ الوقت كيتأكد فخطوة الحجز.'
      : language === 'french'
        ? ' J’ai aussi trouvé des options dans le catalogue BELORA; les horaires se vérifient dans le parcours de réservation.'
        : ' I also found live BELORA options; appointment times are checked in the booking flow.'
    : '';

  if (!configured) {
    if (language === 'darija') return `الـAI ما مربوطش دابا، لذلك ما نقدرش نجاوب على الأسئلة العامة بحال ChatGPT. زيدي GEMINI_API_KEY جديد فـ .env ديال المشروع وعاودي شغّلي السيرفر؛ نقدر دابا نقلب ليك فصالونات وخدمات BELORA.${recommendationNote}`;
    if (language === 'french') return `L’IA n’est pas encore connectée, donc je ne peux pas répondre aux questions générales pour le moment. Ajoutez une nouvelle clé GEMINI_API_KEY dans le fichier .env du projet puis redémarrez le serveur. Je peux quand même chercher dans les salons et services BELORA.${recommendationNote}`;
    return `AI is not connected yet, so I can’t answer general questions right now. Add a new GEMINI_API_KEY in the project’s .env file and restart the server. I can still search live BELORA salons and services.${recommendationNote}`;
  }

  const reason = providerStatus === 401 || providerStatus === 403
    ? language === 'darija' ? `${providerName} رفض المفتاح أو الصلاحية` : language === 'french' ? `${providerName} a refusé la clé ou son autorisation` : `${providerName} rejected the key or its access`
    : providerStatus === 429
      ? language === 'darija' ? `وصلتي لحدّ الاستعمال ديال ${providerName}` : language === 'french' ? `La limite d’utilisation de ${providerName} est atteinte` : `The ${providerName} usage limit was reached`
      : language === 'darija' ? `تعذر الاتصال بخدمة ${providerName}` : language === 'french' ? `La connexion à ${providerName} a échoué` : `${providerName} could not be reached`;
  const status = providerStatus ? ` (HTTP ${providerStatus})` : '';
  if (language === 'darija') return `الـAI ما قدرش يجاوب دابا: ${reason}${status}. نقدر نبقى نقلب ليك فالمعلومات الحية ديال صالونات وخدمات BELORA، وراجعي المفتاح أو حدّ الاستعمال فـ .env ديال المشروع.${recommendationNote}`;
  if (language === 'french') return `L’IA n’a pas pu répondre : ${reason}${status}. Je peux toujours rechercher dans les salons et services BELORA. Vérifiez la clé ou la limite d’utilisation côté serveur.${recommendationNote}`;
  return `The AI couldn’t answer just now: ${reason}${status}. I can still search live BELORA salons and services. Check the API key or its usage limit in the project’s .env file.${recommendationNote}`;
}

async function generateGeminiReply({ apiKey, model, previous, message, catalogue }) {
  const contents = [];
  for (const item of previous) {
    const role = item.role === 'assistant' ? 'model' : 'user';
    const last = contents.at(-1);
    if (last?.role === role) last.parts[0].text += `\n\n${item.content}`;
    else contents.push({ role, parts:[{ text:item.content }] });
  }
  const currentPrompt = `Visitor message: ${message}\n\nVerified BELORA knowledge from the live database:\n${catalogue}`;
  const last = contents.at(-1);
  if (last?.role === 'user') last.parts[0].text += `\n\n${currentPrompt}`;
  else contents.push({ role:'user', parts:[{ text:currentPrompt }] });
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method:'POST', signal:AbortSignal.timeout(25000),
    headers:{'x-goog-api-key':apiKey,'Content-Type':'application/json'},
    body:JSON.stringify({
      systemInstruction:{parts:[{text:instructions}]},
      contents,
      generationConfig:{maxOutputTokens:1200}
    })
  });
  if (!response.ok) {
    const error = new Error(`Gemini API returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const payload = await response.json();
  return (payload.candidates?.[0]?.content?.parts || []).map(part => part.text || '').join('\n').trim();
}

export async function answerCopilot(db, { conversationId, message, geminiApiKey, geminiModel, openaiApiKey, openaiModel }) {
  const now = new Date().toISOString();
  db.prepare('INSERT OR IGNORE INTO copilot_conversations(id) VALUES(?)').run(conversationId);
  const existing = db.prepare('SELECT id FROM copilot_messages WHERE conversation_id=? ORDER BY id DESC LIMIT 1').get(conversationId);
  db.prepare('INSERT INTO copilot_messages(conversation_id,role,content) VALUES(?,?,?)').run(conversationId,'user',message);
  db.prepare('UPDATE copilot_conversations SET updated_at=? WHERE id=?').run(now,conversationId);

  const previous = existing ? db.prepare(`SELECT role,content FROM copilot_messages
    WHERE conversation_id=? AND id<=? ORDER BY id DESC LIMIT 10`).all(conversationId,existing.id).reverse()
      .filter(item => !(item.role==='assistant' && legacyFallbackReplies.has(item.content))) : [];
  const queryText = [...previous.filter(item => item.role==='user').slice(-3).map(item => item.content),message].join(' ');
  const context = makeContext(db,queryText);
  const configured = Boolean(geminiApiKey || openaiApiKey);
  let reply = '';
  let mode = configured ? 'unavailable' : 'catalogue';
  let providerStatus = null;
  let providerName = geminiApiKey ? 'Gemini' : 'OpenAI';

  if (geminiApiKey) {
    try {
      const text = await generateGeminiReply({
        apiKey:geminiApiKey, model:geminiModel || 'gemini-3.8-flash', previous, message, catalogue:context.catalogue
      });
      if (text) { reply = text.slice(0,4000); mode='ai'; }
    } catch (error) {
      providerStatus = error.status || null;
      console.warn('BELORA Copilot Gemini request failed:',error.message);
    }
  }
  if (mode !== 'ai' && openaiApiKey) {
    providerName = 'OpenAI';
    providerStatus = null;
    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method:'POST', signal:AbortSignal.timeout(25000),
        headers:{Authorization:`Bearer ${openaiApiKey}`,'Content-Type':'application/json'},
        body:JSON.stringify({
          model:openaiModel || 'gpt-4.1-mini', store:false, instructions,
          input:[...previous.map(item=>({role:item.role,content:item.content})),
            {role:'user',content:`Visitor message: ${message}\n\nVerified BELORA knowledge from the live database:\n${context.catalogue}`}]
        })
      });
      if (!response.ok) {
        const error = new Error(`OpenAI Responses API returned ${response.status}`);
        error.status = response.status;
        throw error;
      }
      const text = extractResponseText(await response.json());
      if (text) { reply = text.slice(0,4000); mode='ai'; }
    } catch (error) {
      providerStatus = error.status || providerStatus;
      console.warn('BELORA Copilot OpenAI request failed:',error.message);
    }
  }

  if (mode !== 'ai') reply = localReply(context,message,{configured,providerStatus,providerName});

  db.prepare('INSERT INTO copilot_messages(conversation_id,role,content) VALUES(?,?,?)').run(conversationId,'assistant',reply);
  db.prepare('UPDATE copilot_conversations SET updated_at=? WHERE id=?').run(new Date().toISOString(),conversationId);
  const aiState = mode === 'ai' ? 'ready' : configured ? 'unavailable' : 'not_configured';
  return { conversationId, mode, message:reply, recommendations:context.recommendations, pageLinks:context.pageLinks, counts:context.counts, aiConfigured:configured, aiAvailable:mode==='ai', aiState };
}

export function conversationStats(db) {
  const counts = db.prepare(`SELECT (SELECT COUNT(*) FROM salons) AS salons,
      (SELECT COUNT(*) FROM services WHERE active=1) AS services,
      (SELECT COUNT(*) FROM professionals WHERE active=1) AS professionals,
      (SELECT COUNT(DISTINCT city) FROM salons) AS cities,
      (SELECT COUNT(*) FROM knowledge_documents) AS pages`).get();
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);
  return { ...counts, aiConfigured, aiAvailable:aiConfigured, aiState:aiConfigured ? 'configured' : 'not_configured' };
}
