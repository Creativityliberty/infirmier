// Le Fil du Soin · données de démonstration. Rien ici ne décrit un cabinet réel.
export const A = id => `assets/le-fil-du-soin/${id}.webp`;

/** Configuration unique du cabinet. Mode démo : coordonnées vides, secteur non confirmé, équipe vide. */
export const PRACTICE = {
  mode: 'demo',
  conceptName: 'Le Fil du Soin',
  professionalIdentity: null,
  phone: null,
  address: null,
  hours: [],
  careIds: ['injections', 'prelevements', 'pansements', 'perfusions', 'suivi', 'domicile'],
  coverage: [],               // communes confirmées : aucune en démonstration
  bookingUrl: null,
  team: [],
  legal: null,
  verifiedAt: null,
};

export const CARE = [
  { id: 'injections', slug: 'injections-et-vaccinations', title: 'Injections et vaccinations', short: 'Injections', img: '11-injections', icon: 'syringe',
    line: 'Renseignez-vous sur les actes proposés et les conditions applicables.',
    detail: ['La liste des actes réellement pratiqués sera précisée par le cabinet.', 'Certains actes nécessitent une prescription : le cabinet vous indiquera lesquels.', 'Apportez les documents demandés lors de la prise de contact.'] },
  { id: 'prelevements', slug: 'prelevements-sanguins', title: 'Prélèvements sanguins', short: 'Prélèvements', img: '12-sampling', icon: 'drop',
    line: 'Informations sur l\'organisation des prélèvements et les documents à prévoir.',
    detail: ['L\'organisation (au cabinet ou à domicile, créneaux, consignes) sera communiquée par le cabinet.', 'Le laboratoire d\'analyse et les modalités de transmission sont à confirmer.', 'Suivez les consignes de votre prescripteur ou du laboratoire.'] },
  { id: 'pansements', slug: 'pansements-et-cicatrisation', title: 'Pansements et cicatrisation', short: 'Pansements', img: '13-dressings', icon: 'bandage',
    line: 'Informations sur les soins de plaies et le suivi prescrit.',
    detail: ['La fréquence des soins découle de la prescription.', 'Le matériel nécessaire et sa délivrance seront précisés lors de l\'organisation des soins.', 'Pour toute question sur une plaie, adressez-vous au professionnel qui vous suit.'] },
  { id: 'perfusions', slug: 'perfusions-et-soins-techniques', title: 'Perfusions et soins techniques', short: 'Perfusions', img: '14-infusion', icon: 'drip',
    line: 'Modalités des soins techniques selon les compétences et l\'organisation du cabinet.',
    detail: ['Les soins techniques proposés dépendent des compétences et de l\'organisation du cabinet.', 'Leur mise en place se fait sur prescription et en lien avec l\'équipe qui vous suit.', 'Le cabinet confirmera ce qu\'il peut prendre en charge.'] },
  { id: 'suivi', slug: 'suivi-des-traitements', title: 'Suivi des traitements et maladies chroniques', short: 'Suivi', img: '15-monitoring', icon: 'pulse',
    line: 'Informations sur la surveillance infirmière et les soins de suivi.',
    detail: ['Le suivi infirmier s\'organise sur prescription, en lien avec votre médecin.', 'Les modalités et la fréquence sont fixées avec le cabinet.', 'Ce site ne donne aucun conseil médical personnalisé.'] },
  { id: 'domicile', slug: 'maintien-a-domicile', title: 'Maintien et continuité à domicile', short: 'Continuité', img: '16-care-kit', icon: 'home',
    line: 'Organisation des soins à domicile et après une hospitalisation.',
    detail: ['Les soins à domicile s\'organisent avec le cabinet, selon la prescription et le secteur desservi.', 'Après une hospitalisation, transmettez au cabinet les documents de sortie qui le concernent.', 'Le secteur d\'intervention reste à confirmer en démonstration.'] },
];

export const PLACES = {
  domicile: { id: 'domicile', label: 'À domicile', route: '#/a-domicile', img: '27-home-care', page: '07-home-exterior',
    title: 'Les soins viennent à vous', text: 'Quand le déplacement est difficile, l\'infirmière se rend chez vous, dans le secteur desservi, selon la prescription.',
    points: ['Organisation convenue avec le cabinet', 'Secteur d\'intervention à confirmer', 'Documents à préparer avant la première visite'] },
  cabinet: { id: 'cabinet', label: 'Au cabinet', route: '#/au-cabinet', img: '08-clinic-exterior', page: '08-clinic-exterior',
    title: 'Un lieu calme, au bourg', text: 'Au cabinet, les soins se déroulent aux horaires communiqués par le cabinet, avec ou sans rendez-vous selon son organisation.',
    points: ['Adresse et accès à renseigner', 'Horaires à renseigner', 'Modalités de rendez-vous à confirmer'] },
};

export const STEPS = [
  { id: 'contact', title: 'Prendre contact', text: 'Appelez ou écrivez au cabinet, avec les coordonnées qu\'il communique.' },
  { id: 'modalites', title: 'Organiser les modalités', text: 'Au cabinet ou à domicile, le jour et l\'horaire se décident ensemble.' },
  { id: 'documents', title: 'Préparer les documents', text: 'Ordonnance si le soin en demande une, carte Vitale, documents de sortie le cas échéant.' },
  { id: 'confirmer', title: 'Confirmer avec le professionnel', text: 'L\'intervention est confirmée par le professionnel, jamais par ce site.' },
];

export const ORIENT = [
  { id: 'domicile', label: 'À domicile', text: 'Précisez au cabinet votre commune et vos contraintes d\'accès. Il vous dira si votre secteur est desservi.', links: [['#/a-domicile', 'Les soins à domicile'], ['#/informations-pratiques/secteur', 'Secteur desservi']] },
  { id: 'cabinet', label: 'Au cabinet', text: 'Consultez les horaires et les modalités de rendez-vous communiqués par le cabinet.', links: [['#/au-cabinet', 'Le cabinet'], ['#/informations-pratiques/acces-horaires', 'Accès et horaires']] },
  { id: 'hospitalisation', label: 'Retour d\'hospitalisation', text: 'Gardez à portée de main les documents de sortie et l\'ordonnance. Le cabinet indiquera ce qu\'il lui faut.', links: [['#/informations-pratiques/documents', 'Documents à prévoir']] },
  { id: 'proche', label: 'Pour un proche', text: 'Vous pouvez prendre contact au nom d\'un proche. Le cabinet vous dira quelles informations transmettre, et avec son accord.', links: [['#/contact', 'Informations de contact']] },
];

export const FAQ = [
  { id: 'rendez-vous', q: 'Comment prendre rendez-vous ?', a: ['Les modalités de rendez-vous seront communiquées par le cabinet.', 'Aucun service de réservation en ligne n\'est configuré sur ce site de démonstration.'] },
  { id: 'documents', q: 'Quels documents prévoir ?', a: ['Selon le soin : l\'ordonnance si elle est nécessaire, votre carte Vitale et, après une hospitalisation, les documents de sortie utiles.', 'Le cabinet vous précisera la liste exacte.'] },
  { id: 'acces-horaires', q: 'Où se trouve le cabinet, et quand ?', a: ['Adresse, accès et horaires : information non renseignée en démonstration.'] },
  { id: 'remboursement', q: 'Comment les soins sont-ils remboursés ?', a: ['Les modalités de remboursement dépendent de votre situation et du soin. Vérifiez-les auprès du cabinet et de votre organisme d\'assurance maladie.', 'Ce site n\'annonce ni tarif ni taux de prise en charge.'] },
  { id: 'secteur', q: 'Quel secteur est desservi ?', a: ['Le secteur d\'intervention autour de Terres-de-Caux reste à confirmer.', 'Une commune listée signifiera seulement que le secteur est desservi, pas qu\'un créneau est disponible.'] },
  { id: 'contact', q: 'Comment joindre le cabinet ?', a: ['Coordonnées à renseigner : démonstration.', 'En cas d\'urgence médicale, appelez le 15 ou le 112.'] },
];

export const NAV = [
  { route: '#/soins', label: 'Les soins', note: 'Six familles d\'actes, présentées sobrement', img: '30-glass-sculpture' },
  { route: '#/a-domicile', label: 'À domicile', note: 'Quand le soin vient à vous', img: '27-home-care' },
  { route: '#/au-cabinet', label: 'Au cabinet', note: 'Un lieu calme, au bourg', img: '08-clinic-exterior' },
  { route: '#/informations-pratiques', label: 'Infos pratiques', note: 'Rendez-vous, documents, remboursement', img: '16-care-kit' },
  { route: '#/contact', label: 'Contact', note: 'Coordonnées et urgences', img: '31-thread-sculpture' },
];

/** Icônes au trait (24×24), dessinées pour ce projet. */
export const ICONS = {
  syringe: 'M13 7L17 11L11 17L7 13ZM15 9l4.5-4.5M17.5 2.5l4 4M9 15l-5.5 5.5M11.4 8.6l1.6 1.6M9.8 10.2l1.6 1.6',
  drop: 'M12 3c3.5 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.4 6-11zM9.5 15.5a2.6 2.6 0 0 0 2.5 2.4',
  bandage: 'M4.2 14.6l10.4-10.4a3 3 0 0 1 4.2 0l1 1a3 3 0 0 1 0 4.2L9.4 19.8a3 3 0 0 1-4.2 0l-1-1a3 3 0 0 1 0-4.2zM9.5 9.5l5 5M11 12h.01M12 11h.01M13 12h.01M12 13h.01',
  drip: 'M8 3h8v9a4 4 0 0 1-8 0zM8 7h4M8 10h3M12 16v2M12 18c0 2 1.5 3 4 3',
  pulse: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM3 12h5l1.5-2.5 2 5 1.5-2.5H21',
  home: 'M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5M10 20v-5h4v5',
};

/** Manifeste des assets : provenance (fichier du pack), statut, usage. */
export const ASSETS = [
  ['01-wordmark', 'png', 'logo', 'pack · Creating_nursing_website_product…eadc5d41.png (alpha)', 'livré, rogné', 'référence : la marque est rendue en SVG et texte vivant'],
  ['02-heart-thread', 'png', 'emblème', 'pack · Create_production_asset…79643108.png (alpha)', 'livré, vectorisé en SVG', 'logo et favicon'],
  ['03-nurse-reference', 'webp', 'portrait', 'pack · Nurse_portrait_for_production_asset…d4a00ab0', 'livré', 'menu, continuité'],
  ['04-nurse-cutout', 'webp', 'détourage', 'pack · Woman_posing_for_production_asset…26ecf5e4.png (alpha)', 'livré, non utilisé en hero', 'le hero 17 contient déjà l\'infirmière'],
  ['05-nurse-second', 'webp', 'portrait', 'pack · Nurse_portrait_art_direction_guide…3fc1ae2b', 'livré', 'page cabinet'],
  ['06-team', 'webp', 'portrait éditorial', 'pack · Nurses_standing_in_clinic…d5d9d53c', 'livré', 'chapitre Équipe (illustratif)'],
  ['07-home-exterior', 'webp', 'lieu', 'pack · Create_production_asset…3a90af09', 'livré', 'page À domicile'],
  ['08-clinic-exterior', 'webp', 'lieu', 'pack · Designing_nursing_practice…faa3e5e0', 'livré', 'Deux lieux, page Au cabinet'],
  ['09-home-miniature', 'webp', 'détourage', 'pack · Architectural_scale_model…e487e5ff (rembg + bouchage)', 'produit', 'page À domicile'],
  ['10-clinic-miniature', 'webp', 'détourage', 'pack · Create_production_asset…f1594b06 (rembg + bouchage)', 'produit', 'page Au cabinet'],
  ['11-injections', 'webp', 'nature morte', 'pack · Syringe_and_vial_on_tray…42c8af2e', 'livré', 'galerie'],
  ['12-sampling', 'webp', 'nature morte', 'pack · Specimen_tubes_on_ivory_tray…50c8dd72', 'livré', 'galerie'],
  ['13-dressings', 'webp', 'nature morte', 'pack · Gauze_and_dressing…37523cf1', 'livré', 'galerie'],
  ['14-infusion', 'webp', 'nature morte', 'pack · IV_fluid_bag_on_tray…ef2d62d0', 'livré', 'galerie'],
  ['15-monitoring', 'webp', 'nature morte', 'pack · Blood_pressure_monitor…e3de9bfc', 'livré', 'galerie'],
  ['16-care-kit', 'webp', 'nature morte', 'pack · Home_nursing_bag_still_life…1d3d236e', 'livré', 'galerie'],
  ['17-hero-clean', 'webp', 'plate', 'pack · Creating_nurse_production_asset…b162ed34', 'livré', 'hero desktop'],
  ['17-hero-front', 'webp', 'occlusion', 'dérivé de 17 (rembg sur l\'infirmière)', 'produit', 'le fil passe derrière l\'infirmière'],
  ['18-care-gallery', 'webp', 'plate', 'pack · Production_asset_for_nursing_web…b5b9fdac', 'livré', 'galerie desktop (fond 3D)'],
  ['19-two-places', 'webp', 'plate', 'pack · Creating_production_asset_for_we…6ea97654', 'livré', 'Deux lieux'],
  ['20-territory', 'webp', 'plate', 'pack · Create_production_asset…071210cc', 'livré', 'Atlas'],
  ['21-pathway', 'webp', 'plate', 'pack · Teal_water_landscape…1b166de1', 'livré', 'Parcours'],
  ['22-footer-clean', 'webp', 'plate', 'pack · Normandy_landscape…e51614f6', 'livré', 'footer desktop'],
  ['22-footer-front', 'webp', 'occlusion', 'dérivé de 22 (profil de relief, fermeture morphologique)', 'produit', 'relief devant le mot-symbole'],
  ['23-hero-mobile', 'webp', 'plate', 'pack · Nurse_portrait_production_asset…4c85db3e', 'livré', 'hero mobile'],
  ['23-hero-front-mobile', 'webp', 'occlusion', 'dérivé de 23 (rembg)', 'produit', 'hero mobile'],
  ['24-care-gallery-mobile', 'webp', 'plate', 'recadrage 9:16 de 18', 'substitut : pas d\'asset dédié fourni', 'galerie mobile'],
  ['25-footer-mobile', 'webp', 'plate', 'pack · Create_production_asset…060ab8aa', 'livré', 'footer mobile'],
  ['25-footer-front-mobile', 'webp', 'occlusion', 'dérivé de 25', 'produit', 'footer mobile'],
  ['26-hands', 'webp', 'détail humain', 'pack · Nurse_holding_hand_of_adult…3b1db609', 'livré', 'Équipe, transition'],
  ['27-home-care', 'webp', 'scène humaine', 'pack · Nurse_talking_to_older_adult…30383476', 'livré', 'Deux lieux'],
  ['28-thread-reference', 'webp', 'référence matière', 'pack · Glass_ribbon_production_asset…332add32', 'livré', 'référence du ruban, page accessibilité'],
  ['29-botanical', 'webp', 'respiration', 'pack · Hydrangea_blossoms_on_teal…42acf21a', 'écart : photo opaque, pas un détourage', 'respiration entre chapitres'],
  ['30-glass-sculpture', 'webp', 'référence matière', 'pack · Glass_sculpture_production_asset…a7396d86', 'livré', 'référence du verre, menu'],
  ['31-thread-sculpture', 'webp', 'sculpture', 'pack · Glass_sculpture_portrait_art_dir…d7b9b6af', 'hors liste des 30', 'contact'],
].map(([id, ext, kind, provenance, status, usage]) => ({ id, path: `assets/le-fil-du-soin/${id}.${ext}`, kind, provenance, status, usage }));
