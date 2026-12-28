// Organizer sources checked 2026-12-28. "cost" is the minimum commitment,
// including known taxes and required multi-day bookings, not a daily average.
// end is only set for published dates. Lead expiry is separate from a show date.
export const checked='2026-12-28';
export function guide(fr=false) {
  const t=(en,frText)=>fr?frText:en;
  const contact=t('Contact','Contact'), fees=t('Fees','Tarifs'), traffic=t('Attendance','Achalandage');
  const listing=(score,count)=>t(`Public rating of ${score}/5 from ${count} reviews.`,`Note publique de ${String(score).replace('.',',')}/5 selon ${count} avis.`);
  const aleo={
    area:'QC',owner:'ALÉO · Achat local et événements Outaouais',email:'aleo.outaouais@gmail.com',phone:'819-598-4410',
    timing:t('June 2027 · dates pending','Juin 2027 · dates à venir'),expiry:'2027-09-30',
    cost:45.99,price:t('$45.99 / day','45,99 $ / jour'),basis:t('2026 rate','Tarif 2026'),
    terms:t('One visit was $40 plus tax. Canopy and table kit rentals were $20 each plus tax. Bring 20 lb weights per canopy leg. Confirm the new site, hours and cancellation terms.','Une journée coûtait 40 $ plus taxes. Location de tente et ensemble de table à 20 $ chacun plus taxes. Prévoir 20 lb par patte de tente. Vérifier le lieu, les heures et les annulations.'),
    step:t('Ask ALÉO for a single artisan date and the 2027 form. Check whether another soap maker is booked that day.','Demander à ALÉO une journée à la carte et le formulaire 2027. Vérifier si une autre savonnerie est prévue ce jour-là.')
  };
  const bazaar={
    area:'ON',owner:'Rifat Zeeshan · Multicultural Ottawa',email:'ottawa.multicultural.events@gmail.com',phone:'514-663-4591',
    basis:t('2027 listing','Tarif affiché 2027'),
    reputation:t('Free public admission. The organizer publishes a floor plan and vendor rules. No independent seller feedback verified.','Entrée libre. La personne responsable publie le plan et les règles. Aucun avis indépendant de vendeur vérifié.'),
    step:t('Call to confirm the handmade bath and body category, attendance and total fee before reserving.','Appeler pour confirmer la catégorie des soins artisanaux, l’achalandage et le prix total avant de réserver.')
  };
  const signatures={
    area:'ON',owner:'Signatures Shows',email:'info@signatures.ca',cost:960,
    price:t('From $960','Dès 960 $'),basis:t('2027 booth','Kiosque 2027'),
    terms:t('Four-day commitment. A 5 × 10 ft aisle booth starts at $960. Confirm taxes, insurance, parking and display rentals.','Engagement de quatre jours. Kiosque de 5 × 10 pi en allée à partir de 960 $. Vérifier les taxes, assurances, frais de stationnement et locations.'),
    traffic:t('The organizer reports thousands of shoppers over the show. No daily average published.','L’organisateur parle de milliers de visiteurs pendant le salon. Aucune moyenne quotidienne publiée.')
  };
  return [
    {
      id:'wakefield-27',name:'Marché Wakefield',area:'QC',city:'Wakefield',address:'Centre Wakefield La Pêche, 38 chemin de la Vallée de Wakefield, Wakefield, QC',
      owner:t('Wakefield Market committee','Comité du Marché Wakefield'),email:'marchewakefieldmarket@gmail.com',
      timing:t('2027 season · dates pending','Saison 2027 · dates à venir'),expiry:'2027-10-31',
      step:t('Check in mid-January. Applications normally close at the end of February. Ask about two casual dates and room for soap vendors.','Vérifier à la mi-janvier. Les inscriptions se terminent normalement fin février. Demander deux dates occasionnelles et une place en savonnerie.'),
      cost:65,price:t('$65 / 2 days','65 $ / 2 jours'),basis:t('Published FAQ','Selon la FAQ'),
      terms:t('Casual minimum of two days ($32.50 each), then $30 per extra day. Usually Saturdays, 9 am to 1 pm, mid-May to mid-October. Reconfirm rates.','Deux journées minimum (32,50 $ chacune), puis 30 $ par journée supplémentaire. Habituellement le samedi de 9 h à 13 h, de la mi-mai à la mi-octobre. Tarif à confirmer.'),
      reputation:listing(4.6,37)+t(' Operating since 1997 with about 30 vendors a week.',' En activité depuis 1997 avec environ 30 exposants par semaine.'),
      sources:[[t('Vendor guide','Guide du marchand'),'https://www.marchewakefieldmarket.ca/get-involved/become-a-vendor/'],[contact,'https://www.marchewakefieldmarket.ca/contact/']]
    },
    {
      ...aleo,id:'plateau-27',name:'Marché du Plateau',city:'Gatineau · Plateau',
      address:'205 rue de Bruxelles, Gatineau, QC',verifyLocation:true,
      reputation:listing(4.4,16)+t(' A neighbourhood market combining food, artisans and music.',' Marché de quartier avec produits locaux, artisans et musique.'),
      sources:[[t('Season','Saison'),'https://www.marcheduplateau.ca/'],[fees,'https://www.marcheduplateau.ca/inscriptions-1/'],[contact,'https://tourismeoutaouais.com/attraits/le-marche-du-plateau'],[t('Address','Adresse'),'https://www.marcheduplateau.ca/nous-joindre/']]
    },
    {
      ...aleo,id:'hull-27',name:'Marché du Vieux-Hull',city:'Gatineau · Hull',
      address:'Théâtre de l’Île, 1 rue Wellington, Gatineau, QC',verifyLocation:true,
      reputation:listing(4.5,26)+t(' The market pairs artisans with lunch vendors and cultural activities.',' Le marché réunit artisans, cuisine du midi et activités culturelles.'),
      sources:[[t('Season','Saison'),'https://www.marchevieuxhull.ca/'],[fees,'https://www.marchevieuxhull.ca/inscriptions---artisans/'],[contact,'https://tourismeoutaouais.com/attraits/le-marche-du-vieux-hull'],[t('Address','Adresse'),'https://www.marchevieuxhull.ca/nous-joindre/']]
    },
    {
      id:'aylmer-27',name:'Marché du Vieux-Aylmer',area:'QC',city:'Gatineau · Aylmer',
      address:'Parc Commémoratif, 117 rue Principale, Gatineau, QC',verifyLocation:true,
      owner:t('Market administration','Administration du marché'),email:'admin@marchevieuxaylmer.com',
      timing:t('2027 dates not posted','Dates 2027 à venir'),expiry:'2027-10-31',
      step:t('Ask about a one-day trial close to home. New vendors could apply from March 10 last year. Request the 2027 opening date.','Demander une journée d’essai près de chez vous. Les nouveaux marchands pouvaient s’inscrire dès le 10 mars en 2026. Vérifier la date pour 2027.'),
      price:t('$45 + tax / day','45 $ + taxes / jour'),cost:51.74,basis:t('2026 rate','Tarif 2026'),
      terms:t('About $51.74 with tax. Power was $5 extra per day. Confirm equipment, soap availability and the new schedule.','Environ 51,74 $ taxes incluses. Électricité à 5 $ de plus par jour. Confirmer le matériel, les places en savonnerie et l’horaire.'),
      reputation:listing(4.6,27)+t(' Local producers and artisans in the heart of Old Aylmer.',' Producteurs et artisans au cœur du Vieux-Aylmer.'),
      traffic:t('The City reported 20,000 visits for the entire 2016 season. Too old to estimate a typical day now.','La Ville indiquait 20 000 visites sur toute la saison 2016. Ce chiffre ne permet pas d’estimer une journée actuelle.'),
      sources:[[t('Artisan fees','Tarifs artisans'),'https://marchevieuxaylmer.com/inscriptions/'],[contact,'https://marchevieuxaylmer.com/nous-joindre/'],[traffic,'https://www.gatineau.ca/docs/guichet_municipal/administration_municipale/budget/budget_2018/etude_budget/20171128_resume_apres_midi.fr-CA.pdf']]
    },
    {
      id:'ottawa-indoor-27',name:'Ottawa Farmers’ Market',area:'ON',city:'Ottawa · Lansdowne',
      address:'Horticulture Building, Lansdowne Park, 1000 Exhibition Way, Ottawa, ON',
      owner:t('Cassidy Gosik · Market manager','Cassidy Gosik · Gestion du marché'),email:'cassidy@ottawafarmersmarket.ca',phone:'613-417-3595',
      timing:t('Sundays until Apr 25, 2027 · 10 am–3 pm','Dimanches jusqu’au 25 avril 2027 · 10 h à 15 h'),end:'2027-04-25',
      step:t('Ask if winter craft applications are open to Québec soap makers. Use the non-agricultural interest form. Confirm the pavilion for your date.','Demander si les savonniers du Québec peuvent participer cet hiver. Utiliser le formulaire d’intérêt non agricole. Confirmer le pavillon pour la date choisie.'),
      cost:247.99,price:t('About $248 to start','Env. 248 $ au départ'),basis:t('2026 estimate','Estimation 2026'),
      terms:t('Indoor stall $78.49 per day including tax in early 2026, plus $150 and HST for first-year membership. Request the new total.','Kiosque intérieur à 78,49 $ par jour taxes incluses début 2026, plus 150 $ et TVH pour la première adhésion. Demander le nouveau total.'),
      reputation:listing(4.4,72)+t(' Producer-run market with a selection committee.',' Marché dirigé par les producteurs avec comité de sélection.'),
      traffic:t('About 2,940 visits per indoor date. The 2025 Lansdowne report counts 53,000 across 18 indoor markets. The venue may differ this season.','Environ 2 940 visites par marché intérieur. Le rapport 2025 de Lansdowne compte 53 000 visites en 18 journées. Le lieu peut varier cette saison.'),
      sources:[[t('Winter dates','Dates d’hiver'),'https://ottawafarmersmarket.ca/event/indoor-farmers-market-season/'],[t('Applications','Inscriptions'),'https://ottawafarmersmarket.ca/become-a-vendor/'],[fees,'https://ottawafarmersmarket.ca/wp-content/uploads/2026/01/2026-Pricing.pdf'],[contact,'https://ottawafarmersmarket.ca/wp-content/uploads/2026/01/2026-OFMA-Vendors-Handbook-2025-Lansdowne.pdf#page=41'],[traffic,'https://www.councillorallanhubley.ca/uploads/1/1/8/7/118753449/report_-_2025_lansdowne_annual_report.pdf#page=19']]
    },
    {
      id:'flea-27',name:'613flea',area:'ON',city:'Ottawa · Lansdowne',address:'Lansdowne Park, 1015 Bank St, Ottawa, ON',
      owner:t('613flea vendor team','Équipe des exposants de 613flea'),email:'Hello@613flea.ca',
      timing:t('February 2027 return · dates pending','Retour en février 2027 · dates à venir'),expiry:'2027-12-31',
      cost:113,price:t('$100 + HST / day','100 $ + TVH / jour'),basis:t('Published FAQ','Selon la FAQ'),
      step:t('Join the vendor list and reply to the confirmation. Watch for dates and applications in January. Ask about the soap category. 613flea does not accept e-transfers.','S’inscrire à la liste des exposants et répondre au courriel de confirmation. Surveiller les dates et les inscriptions en janvier. Vérifier les places en savonnerie. Aucun virement Interac accepté.'),
      terms:t('About $113 with HST. Six-foot table $10, chair $5, plus HST. Confirm this season’s price.','Environ 113 $ avec TVH. Table de six pieds à 10 $ et chaise à 5 $, plus TVH. Confirmer le tarif de cette saison.'),
      reputation:listing(4.4,53)+t(' Curated mix of handmade and vintage goods. Similar vendors compete for space.',' Sélection d’articles faits main et rétro. Places limitées par catégorie.'),
      traffic:t('More than 5,500 visits per event in 2019 (over 55,000 across ten dates). Ask for a recent indoor count before budgeting.','Plus de 5 500 visites par événement en 2019 (plus de 55 000 en dix dates). Demander un chiffre plus récent pour les journées en salle.'),
      sources:[[t('Vendor list','Liste des exposants'),'https://www.613flea.ca/vendor-info'],[fees,'https://www.613flea.ca/faq'],[t('Location','Lieu'),'https://www.613flea.ca/location'],[traffic,'https://minuteman.com/ca/locations/on/ottawa/news/major-ottawa-flea-market-set-to-re-open-32196']]
    },
    {
      ...bazaar,id:'eid-27',name:'Ottawa’s Cultural Eid Bazaar',city:'Ottawa · Nepean',
      address:'Nepean Sportsplex, Halls A & B, 1701 Woodroffe Ave, Nepean, ON',
      timing:t('Feb 20–21, 2027 · 11 am–8 pm','20 et 21 févr. 2027 · 11 h à 20 h'),end:'2027-02-21',
      cost:175,price:t('$175 / day','175 $ / jour'),
      terms:t('Both days $320. Includes one table and two chairs. Free parking. No food or beverage sales. Staff the table until 8 pm.','Les deux jours pour 320 $. Une table et deux chaises incluses. Stationnement gratuit. Aucune vente alimentaire. Présence exigée jusqu’à 20 h.'),
      sources:[[t('Organizer and table plan','Organisation et plan des tables'),'https://multiculturalottawa.ca/eid-2027']]
    },
    {
      ...bazaar,id:'chand-27',name:'Multicultural Chand Raat Bazaar',city:'Ottawa · Walkley',
      address:'Ellwood Hall, Jim Durrell Recreation Centre, 1265 Walkley Rd, Ottawa, ON',
      timing:t('Mar 7, 2027 · 3–11 pm','7 mars 2027 · 15 h à 23 h'),end:'2027-03-07',
      cost:150,price:t('$150 / table','150 $ / table'),
      terms:t('One table and two chairs included. Retail only. Setup at 2 pm and no early teardown. Plan for a late finish.','Une table et deux chaises incluses. Vente non alimentaire. Installation dès 14 h. Prévoir de rester jusqu’à 23 h.'),
      sources:[[t('Organizer and table plan','Organisation et plan des tables'),'https://multiculturalottawa.ca/chatraat-2027']]
    },
    {
      ...signatures,id:'originals-27',name:'Originals Spring Craft Sale',city:'Ottawa · Uplands',
      address:'Cohere Centre (EY Centre), 4899 Uplands Dr, Ottawa, ON',
      timing:t('Apr 15–18, 2027','15 au 18 avril 2027'),end:'2027-04-18',
      step:t('Applications are posted. Ask about first-time exhibitor options and the bath and body category before committing to four days.','Candidatures affichées. Vérifier les options de première participation et les places en soins corporels avant de réserver quatre jours.'),
      reputation:t('More than 50 years of Canadian craft shows. The organizer lists over 150 makers for the spring sale.','Plus de 50 ans de salons d’artisanat canadien. L’organisateur annonce plus de 150 artisans au printemps.'),
      sources:[[t('Booth fees','Tarifs'),'https://signatures.ca/market/originals-spring-craft-sale/'],[t('Exhibit','Exposer'),'https://originalsshow.ca/become-a-vendor/'],[contact,'https://signatures.ca/contact/']]
    },
    {
      ...signatures,id:'signatures-27',name:'Signatures Handmade Market',city:'Ottawa · Lansdowne',
      address:'Horticulture Building, Lansdowne Park, 1000 Exhibition Way, Ottawa, ON',
      timing:t('Oct 21–24, 2027','21 au 24 oct. 2027'),end:'2027-10-24',
      step:t('Applications open in January 2027. Ask about soap category space and payment deadlines.','Ouverture des inscriptions en janvier 2027. Vérifier la disponibilité pour les savons et les échéances de paiement.'),
      reputation:t('Ottawa event since 1983. The organizer lists more than 70 artisans.','Salon à Ottawa depuis 1983. L’organisateur annonce plus de 70 artisans.'),
      sources:[[t('Exhibitor guide','Guide des exposants'),'https://signatures.ca/market/signatures-handmade-market-ottawa/'],[contact,'https://signatures.ca/contact/']]
    }
  ];
}
