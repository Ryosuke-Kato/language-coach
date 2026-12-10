/**
 * Francisation du Québec — Niveau 4  (≈ A2–B1 du CECR)
 * Option-B bank: all instruction text and examiner turns are pre-written.
 * No AI call is required when loading a scenario from this bank.
 *
 * Situations tirées de la vie quotidienne au Québec :
 * santé, éducation, logement, services publics, vie de quartier.
 */

import type { ExamScenarioBanked } from "@/types";

const QC_LEVEL4: ExamScenarioBanked[] = [
  {
    id: "qc-l4-01",
    taskType: "interaction",
    topic: "Santé — CLSC",
    title: "Prendre un rendez-vous médical au CLSC",
    examinerRole: "Réceptionniste d'un CLSC à Montréal",
    instruction:
      "Dans cet exercice, vous allez appeler un CLSC pour prendre un rendez-vous médical. " +
      "Expliquez vos symptômes, demandez une consultation et renseignez-vous sur les documents à apporter. " +
      "Vous ne connaissez pas encore bien le système de santé québécois. " +
      "Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "CLSC Notre-Dame-de-Grâce, bonjour. Comment puis-je vous aider ?",
      "D'accord. Nous avons une disponibilité demain à 14h avec l'infirmière praticienne. " +
      "Est-ce que ça vous convient ? Et avez-vous des questions sur ce que vous devez apporter comme documents ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez vous renseigner sur l'inscription de votre enfant dans une école primaire. " +
      "Demandez quels documents sont requis, les dates d'inscription, la langue d'enseignement et les activités " +
      "parascolaires disponibles. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonjour ! Bienvenue à l'école Saint-Henri. Comment puis-je vous aider aujourd'hui ?",
      "Très bien. Pour l'inscription, il nous faut quelques documents importants. Avez-vous avec vous " +
      "les pièces d'identité de votre enfant et une preuve de résidence dans le quartier ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez appeler un propriétaire pour vous renseigner sur un appartement à louer. " +
      "Posez des questions sur le loyer, les charges incluses, la disponibilité, les animaux acceptés, " +
      "et proposez de fixer un rendez-vous pour une visite. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Allô ?",
      "Oui, le loyer est de 1 200 dollars par mois, les charges sont séparées. L'appartement est disponible " +
      "le premier du mois prochain. Et pour les animaux, ça dépend — vous avez quoi comme animal ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez demander de l'aide à un agent de la STM pour comprendre comment " +
      "vous rendre d'un quartier à un autre. Renseignez-vous sur les options de transport et les tarifs " +
      "disponibles. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonjour ! Je suis agent à la STM. Est-ce que je peux vous aider ?",
      "D'accord, pour aller de Côte-des-Neiges au Vieux-Port, vous pouvez prendre le métro ligne orange " +
      "jusqu'à Bonaventure — c'est environ 25 minutes. Avez-vous déjà une carte OPUS ou avez-vous besoin " +
      "d'un titre de transport ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez vous rendre à la pharmacie pour récupérer un médicament sur ordonnance. " +
      "Renseignez-vous sur la posologie, les effets secondaires possibles et vérifiez si votre carte " +
      "d'assurance maladie est acceptée. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonjour ! Vous avez une ordonnance à faire remplir ?",
      "Votre ordonnance est prête. Ce médicament se prend deux fois par jour avec un repas. Avez-vous des " +
      "questions sur la posologie ou les effets secondaires ? Et votre carte d'assurance maladie, vous l'avez avec vous ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez appeler le service à la clientèle d'Hydro-Québec pour signaler une " +
      "facture anormalement élevée. Demandez une explication et renseignez-vous sur la procédure pour " +
      "contester ou obtenir un réajustement. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonjour, Hydro-Québec service à la clientèle, vous êtes en ligne avec Josée. Comment puis-je vous aider aujourd'hui ?",
      "Je vois votre dossier. En effet, votre facture ce mois-ci est plus élevée que d'habitude. Cela peut " +
      "arriver pour plusieurs raisons. Pouvez-vous me décrire votre situation — y a-t-il eu des changements " +
      "dans votre consommation ce mois-ci ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez parler à votre voisin(e) d'un problème — bruit, utilisation des espaces " +
      "communs ou autre désagrément. Abordez le sujet calmement, exprimez votre gêne poliment et proposez " +
      "une solution acceptable pour les deux parties. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Oui ? … Ah, bonjour ! Excusez-moi, je ne vous avais pas vu(e). Il y a quelque chose qui se passe ?",
      "Ah bon, je savais pas que ça vous dérangeait autant. Je suis désolé(e). Vous préféreriez quoi comme solution ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez rencontrer un conseiller à la Caisse Desjardins pour ouvrir un compte. " +
      "Renseignez-vous sur les types de comptes disponibles, les frais, les documents requis et les services " +
      "offerts aux nouveaux arrivants. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonjour et bienvenue à la Caisse Desjardins ! Je suis Marc, conseiller financier. Comment puis-je vous aider aujourd'hui ?",
      "Très bien, nous avons plusieurs options pour vous. Pour un compte courant de base sans frais, il vous " +
      "faut deux pièces d'identité dont une avec photo, et une preuve d'adresse au Québec. Avez-vous ces " +
      "documents avec vous, et avez-vous d'autres questions sur nos services ?",
    ],
    keyFunctions: ["se renseigner sur un service", "comparer des options", "fournir des informations personnelles"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l4-09",
    taskType: "interaction",
    topic: "Commerce et alimentation",
    title: "Se renseigner sur des produits québécois à l'épicerie",
    examinerRole: "Employé(e) d'une épicerie ou supermarché québécois",
    instruction:
      "Dans cet exercice, vous allez demander de l'aide à un employé d'épicerie pour trouver des produits " +
      "typiques du Québec dont vous avez entendu parler — sirop d'érable, fromage en grains, et autres. " +
      "Posez des questions sur les produits et leur utilisation en cuisine. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonjour ! Vous cherchez quelque chose en particulier ? Je peux vous aider à trouver un produit ?",
      "Ah oui ! Le sirop d'érable, vous en trouverez au rayon 5, à côté des confitures. Et le fromage en " +
      "grains — c'est un classique québécois pour la poutine — c'est au comptoir fromages près de la boucherie. " +
      "Vous voulez d'autres recommandations de produits québécois ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez vous renseigner pour vous inscrire à la bibliothèque municipale de " +
      "votre arrondissement. Demandez quels documents sont nécessaires, quels services sont offerts et " +
      "comment accéder aux ressources numériques. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonjour ! Bienvenue à la bibliothèque de l'arrondissement. Est-ce que je peux vous aider ?",
      "Avec plaisir ! L'inscription est gratuite pour les résidents de Montréal. Il vous faut une pièce " +
      "d'identité et une preuve de résidence. Nous offrons aussi des cours de français gratuits les mardis " +
      "et jeudis. Avez-vous des questions sur les services numériques ou autre chose ?",
    ],
    keyFunctions: ["s'informer sur un service public gratuit", "comprendre les démarches d'inscription", "exprimer de l'intérêt"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
];

export default QC_LEVEL4;
