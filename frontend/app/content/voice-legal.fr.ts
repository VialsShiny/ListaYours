/**
 * Legal pages (French only for now). The owner fills in `contactEmail` before the site is shared;
 * hosts and addresses must be checked against each provider's current legal notice.
 */
const contactEmail = "[ADRESSE E-MAIL DE CONTACT À RENSEIGNER]";

type LegalSection = { title: string; paragraphs: string[] };

export const legalFr = {
  contactEmail,
  reviewNote:
    "Ce texte est un point de départ : il doit être relu par une personne compétente avant d'être considéré comme conforme.",
  links: {
    mentions: "Mentions légales",
    privacy: "Confidentialité",
    prefix: "En t'inscrivant, tu acceptes",
  },
  mentions: {
    eyebrow: "Légal",
    title: "Mentions légales",
    sections: [
      {
        title: "Éditeur du site",
        paragraphs: [
          "ListaYours est édité à titre non professionnel par son propriétaire, personne physique, qui est aussi l'auteur de la liste publiée.",
          "Conformément à l'article 6 de la loi du 21 juin 2004 pour la confiance dans l'économie numérique, son identité et son adresse ont été communiquées aux hébergeurs ci-dessous et ne sont pas publiées ici.",
          `Directeur de la publication : le propriétaire du site. Contact : ${contactEmail}`,
        ],
      },
      {
        title: "Hébergement",
        paragraphs: [
          "Site (interface) : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.",
          "API : Northflank Ltd, 20-22 Wenlock Road, Londres N1 7GU, Royaume-Uni.",
          "Base de données : Neon Inc., 548 Market St PMB 90984, San Francisco, CA 94104, États-Unis.",
        ],
      },
      {
        title: "Propriété intellectuelle",
        paragraphs: [
          "Les textes, la mise en page et le code de ListaYours appartiennent à leur auteur. Les noms, images et marques des produits cités appartiennent à leurs détenteurs et ne servent qu'à décrire les envies de la liste.",
        ],
      },
      {
        title: "Responsabilité et liens",
        paragraphs: [
          "Les liens d'achat mènent vers des boutiques tierces : ListaYours ne vend rien, ne touche aucun paiement et n'est pas responsable de leur contenu, de leurs prix ou de leur disponibilité.",
        ],
      },
      {
        title: "Contact",
        paragraphs: [`Pour toute question ou signalement : ${contactEmail}`],
      },
    ] satisfies LegalSection[],
  },
  privacy: {
    eyebrow: "Légal",
    title: "Confidentialité",
    sections: [
      {
        title: "Qui est responsable",
        paragraphs: [
          `Le responsable du traitement est l'éditeur du site (voir les mentions légales). Contact : ${contactEmail}`,
        ],
      },
      {
        title: "Données collectées",
        paragraphs: [
          "Adresse e-mail, nom affiché, empreinte du mot de passe (jamais le mot de passe lui-même), photo de profil si tu en ajoutes une, et les cadeaux que tu réserves.",
          "Le propriétaire de la liste ne voit jamais quels cadeaux sont réservés ni par qui.",
          "Un cookie de session strictement nécessaire te garde connecté(e) ; aucun cookie publicitaire ni outil de mesure d'audience n'est utilisé.",
        ],
      },
      {
        title: "Pourquoi ces données",
        paragraphs: [
          "Créer et protéger ton compte, te permettre de réserver un cadeau sans doublon, afficher ton nom et ta photo dans ton espace, et sécuriser le service. Base légale : l'exécution du service que tu demandes et l'intérêt légitime de le protéger.",
        ],
      },
      {
        title: "Durée de conservation",
        paragraphs: [
          "Tes données sont conservées tant que ton compte existe. Quand tu le supprimes, elles sont masquées puis définitivement effacées au bout de 30 jours.",
        ],
      },
      {
        title: "Destinataires",
        paragraphs: [
          "Les données sont traitées par les hébergeurs listés dans les mentions légales (Vercel, Northflank, Neon), qui peuvent les traiter hors de l'Union européenne dans le cadre de clauses contractuelles types. Rien n'est vendu ni transmis à des tiers à des fins commerciales.",
        ],
      },
      {
        title: "Tes droits",
        paragraphs: [
          "Tu peux accéder à tes données, les rectifier, les effacer, t'opposer à leur traitement, en demander la limitation ou la portabilité, en écrivant à l'adresse de contact. Tu peux aussi saisir la CNIL (cnil.fr).",
        ],
      },
    ] satisfies LegalSection[],
  },
};
