/**
 * Francisation du Québec — Niveau 4
 * (correspond à environ A2–B1 du CECR)
 * 10 scenarios de communication en contexte québécois quotidien.
 *
 * À ce niveau, l'apprenant peut communiquer dans des situations courantes de la vie
 * en société : services de santé, école, logement, transport, commerces.
 *
 * Pour ajouter ou modifier un scénario, copiez une entrée existante et ajustez les champs.
 * L'IA expandera `situationSeed` + `examinerRole` en instruction complète et tours de dialogue.
 */

import type { ExamScenario } from "@/types";

const FRANCISATION_QC_LEVEL4_SCENARIOS: ExamScenario[] = [
  {
    id: "qc-l4-01",
    taskType: "interaction",
    topic: "Santé — CLSC",
    title: "Prendre un rendez-vous médical au CLSC",
    examinerRole: "Réceptionniste d'un CLSC à Montréal",
    situationSeed:
      "Vous avez besoin d'un rendez-vous médical au CLSC de votre quartier. " +
      "Appelez pour expliquer vos symptômes, demander une consultation et confirmer " +
      "les documents à apporter. Vous ne connaissez pas encore bien le système de santé québécois.",
    keyFunctions: ["expliquer un problème de santé", "demander des informations", "confirmer un rendez-vous"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-02",
    taskType: "interaction",
    topic: "Éducation — École",
    title: "Inscrire son enfant dans une école du Québec",
    examinerRole: "Secrétaire de direction d'une école primaire publique",
    situationSeed:
      "Vous souhaitez inscrire votre enfant dans une école primaire de votre quartier. " +
      "Rendez-vous au secrétariat pour obtenir les informations nécessaires : documents requis, " +
      "dates d'inscription, langue d'enseignement, activités parascolaires.",
    keyFunctions: ["demander des renseignements", "comprendre des exigences administratives", "confirmer des informations"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-03",
    taskType: "interaction",
    topic: "Logement",
    title: "Se renseigner sur un appartement à louer",
    examinerRole: "Propriétaire d'un appartement à Montréal",
    situationSeed:
      "Vous avez vu une annonce pour un appartement à louer. Appelez le propriétaire " +
      "pour obtenir des informations : loyer, charges incluses, disponibilité, animaux " +
      "acceptés, et pour prendre rendez-vous pour une visite.",
    keyFunctions: ["poser des questions pratiques", "décrire ses besoins", "négocier une visite"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-04",
    taskType: "interaction",
    topic: "Transport en commun",
    title: "Demander de l'aide pour le transport en commun",
    examinerRole: "Agent de la STM (Société de transport de Montréal)",
    situationSeed:
      "Vous êtes arrivé(e) récemment au Québec et vous ne connaissez pas encore bien " +
      "le réseau de transport en commun. Demandez à un agent STM comment vous rendre " +
      "d'un quartier à un autre, les titres de transport disponibles et leurs tarifs.",
    keyFunctions: ["demander un itinéraire", "comprendre les options de transport", "clarifier des informations"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-05",
    taskType: "interaction",
    topic: "Santé — Pharmacie",
    title: "Récupérer une ordonnance à la pharmacie",
    examinerRole: "Pharmacien(ne) dans une pharmacie du quartier",
    situationSeed:
      "Vous venez chercher un médicament sur ordonnance à la pharmacie. Demandez des " +
      "informations sur la posologie, les effets secondaires possibles et comment " +
      "conserver le médicament. Vérifiez si votre carte d'assurance maladie est acceptée.",
    keyFunctions: ["comprendre des instructions médicales", "poser des questions de clarification", "gérer une situation pratique"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-06",
    taskType: "interaction",
    topic: "Services publics — Facturation",
    title: "Contester une facture d'Hydro-Québec",
    examinerRole: "Agent du service à la clientèle d'Hydro-Québec",
    situationSeed:
      "Vous avez reçu une facture d'Hydro-Québec beaucoup plus élevée que d'habitude. " +
      "Appelez le service à la clientèle pour signaler le problème, demander une explication " +
      "et savoir comment contester ou obtenir un réajustement.",
    keyFunctions: ["signaler un problème", "demander une explication", "exprimer une préoccupation poliment"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-07",
    taskType: "interaction",
    topic: "Vie de quartier — Voisinage",
    title: "Parler d'un problème de voisinage",
    examinerRole: "Votre voisin(e) de palier",
    situationSeed:
      "Il y a un problème avec votre voisin(e) : bruit, espaces communs mal utilisés ou " +
      "un autre désagrément. Allez frapper à sa porte pour en parler calmement et trouver " +
      "une solution acceptable pour les deux parties.",
    keyFunctions: ["aborder un sujet délicat", "exprimer une gêne poliment", "proposer une solution"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-08",
    taskType: "interaction",
    topic: "Services financiers — Caisse populaire",
    title: "Ouvrir un compte à la Caisse Desjardins",
    examinerRole: "Conseiller(ère) à la Caisse Desjardins",
    situationSeed:
      "Vous souhaitez ouvrir un compte à la Caisse Desjardins. Rencontrez un conseiller " +
      "pour vous renseigner sur les types de comptes disponibles, les frais, les documents " +
      "requis et les services offerts aux nouveaux arrivants.",
    keyFunctions: ["se renseigner sur un service", "comparer des options", "fournir des informations personnelles"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-09",
    taskType: "interaction",
    topic: "Commerce et alimentation",
    title: "Se renseigner sur des produits à l'épicerie",
    examinerRole: "Employé(e) d'une épicerie ou supermarché québécois",
    situationSeed:
      "Vous êtes à l'épicerie et vous avez besoin d'aide pour trouver des produits " +
      "typiques du Québec dont vous avez entendu parler (sirop d'érable, cipaille, " +
      "fromage en grains...). Demandez des conseils sur les produits et leur utilisation.",
    keyFunctions: ["demander de l'aide en magasin", "décrire ce que l'on cherche", "poser des questions sur des produits"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-10",
    taskType: "interaction",
    topic: "Services communautaires — Bibliothèque",
    title: "S'inscrire à la bibliothèque municipale",
    examinerRole: "Bibliothécaire d'une bibliothèque municipale de Montréal",
    situationSeed:
      "Vous souhaitez vous inscrire à la bibliothèque municipale de votre arrondissement. " +
      "Demandez quels documents sont nécessaires, quels services sont offerts (prêt de livres, " +
      "cours de français, activités culturelles), et comment accéder aux ressources numériques.",
    keyFunctions: ["s'informer sur un service public gratuit", "comprendre les démarches d'inscription", "exprimer de l'intérêt"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
];

export default FRANCISATION_QC_LEVEL4_SCENARIOS;
