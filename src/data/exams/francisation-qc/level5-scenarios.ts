/**
 * Francisation du Québec — Niveau 5
 * (correspond à environ B1 du CECR)
 * 10 scenarios de communication en contexte québécois professionnel et social.
 *
 * À ce niveau, l'apprenant peut participer à des conversations plus complexes :
 * entretiens d'embauche, réunions formelles, démarches administratives avancées,
 * participation à la vie communautaire et culturelle québécoise.
 *
 * Pour ajouter ou modifier un scénario, copiez une entrée existante et ajustez les champs.
 */

import type { ExamScenario } from "@/types";

const FRANCISATION_QC_LEVEL5_SCENARIOS: ExamScenario[] = [
  {
    id: "qc-l5-01",
    taskType: "interaction",
    topic: "Emploi",
    title: "Entretien d'embauche dans une PME québécoise",
    examinerRole: "Responsable des ressources humaines d'une PME québécoise",
    situationSeed:
      "Vous passez un entretien d'embauche pour un poste dans une petite ou moyenne " +
      "entreprise québécoise. Présentez votre parcours, vos expériences antérieures et " +
      "vos motivations à travailler au Québec. Répondez aux questions du recruteur en " +
      "adaptant votre discours au contexte culturel québécois.",
    keyFunctions: ["se présenter professionnellement", "décrire son expérience", "exprimer ses motivations", "répondre à des questions"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l5-02",
    taskType: "interaction",
    topic: "Éducation — Rencontre parents-enseignant",
    title: "Rencontre parents-enseignant",
    examinerRole: "Enseignant(e) titulaire de la classe de votre enfant",
    situationSeed:
      "Vous avez une rencontre avec l'enseignant(e) de votre enfant. Discutez du " +
      "progrès scolaire de votre enfant, des difficultés observées et des ressources " +
      "disponibles pour l'aider. Posez des questions sur le programme et les " +
      "méthodes pédagogiques du système scolaire québécois.",
    keyFunctions: ["discuter du progrès d'un enfant", "demander des conseils", "exprimer des préoccupations", "collaborer"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l5-03",
    taskType: "interaction",
    topic: "Vie citoyenne — Plainte municipale",
    title: "Signaler un problème à la ville",
    examinerRole: "Agent du service 311 de la ville de Montréal",
    situationSeed:
      "Il y a un problème persistant dans votre quartier : nid-de-poule dangereux, " +
      "éclairage défectueux ou déchets non ramassés. Appelez le service 311 pour " +
      "signaler le problème formellement, fournir les informations nécessaires et " +
      "demander un suivi.",
    keyFunctions: ["décrire un problème avec précision", "fournir des informations factuelles", "faire une demande formelle", "assurer un suivi"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l5-04",
    taskType: "interaction",
    topic: "Emploi — Conditions de travail",
    title: "Négocier son horaire de travail avec un employeur",
    examinerRole: "Gestionnaire ou superviseur dans votre lieu de travail",
    situationSeed:
      "Vous souhaitez modifier votre horaire de travail pour des raisons familiales ou " +
      "personnelles (garde d'enfants, cours de soir, transport). Rencontrez votre " +
      "superviseur pour négocier un arrangement acceptable, en présentant des solutions " +
      "qui ne nuisent pas à l'équipe.",
    keyFunctions: ["négocier", "justifier une demande", "proposer des alternatives", "maintenir une relation professionnelle"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l5-05",
    taskType: "interaction",
    topic: "Logement — Copropriété",
    title: "Participer à une assemblée de copropriétaires",
    examinerRole: "Administrateur(trice) du syndicat de copropriété",
    situationSeed:
      "Vous êtes copropriétaire et participez à l'assemblée annuelle de votre immeuble. " +
      "Un projet de rénovation important est à l'ordre du jour. Posez des questions, " +
      "exprimez votre opinion et votez de façon éclairée sur les propositions soumises.",
    keyFunctions: ["participer à une discussion formelle", "poser des questions sur un projet", "exprimer une opinion", "négocier"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l5-06",
    taskType: "interaction",
    topic: "Consommation — Plainte",
    title: "Faire une plainte à l'Office de la protection du consommateur",
    examinerRole: "Conseiller(ère) à l'Office de la protection du consommateur (OPC)",
    situationSeed:
      "Vous avez eu un problème avec un commerçant : produit défectueux, service non " +
      "rendu, contrat non respecté. Appelez l'OPC pour signaler votre situation, " +
      "décrire les démarches déjà effectuées et demander conseil sur vos recours.",
    keyFunctions: ["décrire une situation problématique de façon structurée", "citer des faits", "demander conseil", "comprendre ses droits"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l5-07",
    taskType: "interaction",
    topic: "Culture québécoise",
    title: "Discuter de la culture québécoise avec des collègues",
    examinerRole: "Collègue québécois(e) au travail",
    situationSeed:
      "Lors d'un dîner d'équipe, vos collègues québécois parlent de festivals, d'arts, " +
      "de sport (hockey) et de traditions locales (St-Jean-Baptiste, cabane à sucre). " +
      "Participez à la conversation en posant des questions, en partageant vos " +
      "impressions et en comparant avec votre culture d'origine.",
    keyFunctions: ["engager la conversation", "comparer des cultures", "exprimer de l'enthousiasme et de la curiosité", "partager une opinion"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l5-08",
    taskType: "interaction",
    topic: "Participation citoyenne",
    title: "Prendre part à une consultation publique",
    examinerRole: "Animateur(trice) d'une consultation publique municipale",
    situationSeed:
      "Votre arrondissement organise une consultation sur un projet de réaménagement " +
      "d'un parc ou d'une rue commerciale. Présentez votre point de vue lors d'un " +
      "tour de parole de 2 minutes, en expliquant l'impact sur la vie du quartier et " +
      "en proposant des améliorations.",
    keyFunctions: ["prendre la parole en public", "argumenter", "proposer des améliorations", "respecter le temps de parole"],
    numTurns: 2,
    durationPerTurnSeconds: 120,
  },
  {
    id: "qc-l5-09",
    taskType: "interaction",
    topic: "Santé — Suivi médical",
    title: "Rencontre avec un médecin spécialiste",
    examinerRole: "Médecin spécialiste en clinique",
    situationSeed:
      "Vous rencontrez un spécialiste pour un suivi médical. Décrivez l'évolution de " +
      "vos symptômes depuis la dernière consultation, posez des questions sur le " +
      "traitement proposé, les effets secondaires et les alternatives possibles. " +
      "Assurez-vous de bien comprendre les recommandations avant de partir.",
    keyFunctions: ["décrire des symptômes avec précision", "poser des questions médicales", "confirmer sa compréhension", "discuter d'options"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },
  {
    id: "qc-l5-10",
    taskType: "interaction",
    topic: "Formation — Inscription au CÉGEP",
    title: "S'inscrire à un programme au CÉGEP ou dans une école professionnelle",
    examinerRole: "Conseiller(ère) en orientation d'un CÉGEP",
    situationSeed:
      "Vous souhaitez vous inscrire dans un programme de formation au CÉGEP ou dans une " +
      "école professionnelle (DEP). Rencontrez un conseiller pour discuter de votre " +
      "projet professionnel, obtenir des informations sur les programmes disponibles, " +
      "les conditions d'admission et les perspectives d'emploi.",
    keyFunctions: ["décrire un projet professionnel", "se renseigner sur des formations", "comparer des options", "planifier"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },
];

export default FRANCISATION_QC_LEVEL5_SCENARIOS;
