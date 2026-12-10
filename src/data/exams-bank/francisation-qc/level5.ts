/**
 * Francisation du Québec — Niveau 5  (≈ B1 du CECR)
 * Option-B bank: all instruction text and examiner turns are pre-written.
 * No AI call is required when loading a scenario from this bank.
 *
 * Situations tirées de la vie professionnelle et citoyenne au Québec :
 * emploi, éducation, démarches administratives, participation communautaire.
 */

import type { ExamScenarioBanked } from "@/types";

const QC_LEVEL5: ExamScenarioBanked[] = [
  {
    id: "qc-l5-01",
    taskType: "interaction",
    topic: "Emploi",
    title: "Entretien d'embauche dans une PME québécoise",
    examinerRole: "Responsable des ressources humaines d'une PME québécoise",
    instruction:
      "Dans cet exercice, vous passez un entretien d'embauche pour un poste dans une petite ou moyenne " +
      "entreprise québécoise. Présentez votre parcours, vos expériences antérieures et vos motivations à " +
      "travailler au Québec. Répondez aux questions du recruteur en adaptant votre discours au contexte " +
      "culturel québécois. Cet exercice comporte 3 tours de parole.",
    examinerTurns: [
      "Bonjour, bienvenue ! Pour commencer, pouvez-vous vous présenter et m'expliquer ce qui vous a amené(e) à postuler dans notre entreprise ?",
      "C'est bien. Et pouvez-vous me parler d'une situation difficile que vous avez rencontrée au travail et comment vous l'avez résolue ?",
      "Dernière question : qu'est-ce que vous savez de la culture de travail au Québec, et comment pensez-vous vous y adapter ?",
    ],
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
    instruction:
      "Dans cet exercice, vous avez une rencontre avec l'enseignant(e) de votre enfant. Discutez du " +
      "progrès scolaire, des difficultés observées et des ressources disponibles pour l'aider. Posez des " +
      "questions sur le programme et les méthodes pédagogiques du système scolaire québécois. " +
      "Cet exercice comporte 3 tours de parole.",
    examinerTurns: [
      "Bonjour, merci d'être venu(e). Votre enfant s'intègre bien à la classe, mais j'aimerais vous parler de quelques points. Comment se passe l'école à la maison, selon vous ?",
      "Je vois. En mathématiques et en lecture, votre enfant a quelques difficultés. Avez-vous remarqué des problèmes particuliers à la maison quand il/elle fait ses devoirs ?",
      "Il y a plusieurs ressources disponibles : aide aux devoirs, orthopédagogue, et activités parascolaires. Qu'est-ce qui vous semblerait le plus utile pour votre enfant ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez appeler le service 311 pour signaler un problème persistant dans votre " +
      "quartier — nid-de-poule dangereux, éclairage défectueux ou déchets non ramassés. Fournissez les " +
      "informations nécessaires et demandez un suivi de votre demande. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Ville de Montréal, service 311, bonjour. Quelle est la nature de votre demande ?",
      "Je comprends. Je vais créer un dossier pour vous. Pouvez-vous me donner l'adresse exacte du problème " +
      "et me décrire précisément ce que vous avez observé ? Depuis combien de temps ce problème existe-t-il ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez rencontrer votre superviseur pour négocier une modification de votre " +
      "horaire de travail pour des raisons familiales ou personnelles — garde d'enfants, cours de soir ou " +
      "transport. Présentez des solutions qui ne nuisent pas à l'équipe. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonjour ! Vous vouliez me parler de quelque chose ? Qu'est-ce qui se passe ?",
      "Je comprends votre situation. C'est vrai que les horaires actuels peuvent être contraignants. " +
      "Mais il faut aussi que l'équipe soit couverte. Qu'est-ce que vous proposez concrètement comme arrangement ?",
    ],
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
    instruction:
      "Dans cet exercice, vous participez à l'assemblée annuelle de votre immeuble. Un projet de rénovation " +
      "important est à l'ordre du jour. Posez des questions, exprimez votre opinion et discutez des propositions " +
      "soumises. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonsoir à tous. Ce soir, nous votons sur un projet de réfection du toit et des balcons, pour un coût " +
      "estimé à 180 000 dollars, soit environ 6 000 dollars par unité. Est-ce qu'il y a des questions ?",
      "C'est une bonne question. Nous avons trois soumissions : une entreprise moins chère mais avec peu " +
      "de références, et deux entreprises avec bonne réputation mais plus coûteuses. Qu'est-ce que vous " +
      "recommanderiez, et avez-vous d'autres préoccupations sur ce projet ?",
    ],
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
    instruction:
      "Dans cet exercice, vous allez appeler l'OPC pour signaler un problème avec un commerçant — produit " +
      "défectueux, service non rendu ou contrat non respecté. Décrivez les démarches déjà effectuées et " +
      "demandez conseil sur vos recours. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Office de la protection du consommateur, bonjour. Comment puis-je vous aider ?",
      "Je comprends votre situation. Selon ce que vous me décrivez, vous avez plusieurs recours possibles. " +
      "Mais d'abord, avez-vous une preuve écrite de votre achat ou du contrat — une facture, un courriel, " +
      "ou un contrat signé ?",
    ],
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
    instruction:
      "Dans cet exercice, lors d'un dîner d'équipe, vos collègues québécois parlent de festivals, d'arts, " +
      "de hockey et de traditions locales comme la Saint-Jean-Baptiste et la cabane à sucre. Participez à " +
      "la conversation en posant des questions, en partageant vos impressions et en comparant avec votre " +
      "culture d'origine. Cet exercice comporte 3 tours de parole.",
    examinerTurns: [
      "Hé, est-ce que t'as déjà assisté à un match de hockey depuis que t'es arrivé(e) ici ? C'est vraiment une expérience à faire !",
      "Ah ouais, le hockey c'est vraiment quelque chose ! Pis la Saint-Jean-Baptiste en juin, c'est notre fête nationale. T'as des fêtes comme ça dans ton pays ?",
      "C'est super intéressant ! Pis ça serait le fun que tu viennes avec nous à la cabane à sucre au printemps — c'est une tradition québécoise incontournable. T'aurais envie d'essayer ?",
    ],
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
    instruction:
      "Dans cet exercice, votre arrondissement organise une consultation sur un projet de réaménagement d'un " +
      "parc ou d'une rue commerciale. Présentez votre point de vue, expliquez l'impact sur la vie du quartier " +
      "et proposez des améliorations. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonsoir à tous. Nous allons maintenant passer au tour de parole des citoyens. Chaque personne dispose " +
      "de deux minutes. Qui veut commencer ?",
      "Merci pour votre intervention. Vous avez mentionné des préoccupations importantes. Si vous aviez " +
      "à choisir une seule priorité d'amélioration pour ce projet, laquelle serait-ce, et pourquoi ?",
    ],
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
    instruction:
      "Dans cet exercice, vous rencontrez un spécialiste pour un suivi médical. Décrivez l'évolution de vos " +
      "symptômes depuis la dernière consultation, posez des questions sur le traitement proposé et les " +
      "alternatives possibles. Assurez-vous de bien comprendre les recommandations. " +
      "Cet exercice comporte 3 tours de parole.",
    examinerTurns: [
      "Bonjour. Alors, comment vous sentez-vous depuis notre dernière rencontre ? Est-ce que les symptômes ont évolué ?",
      "Je vois. Compte tenu de ce que vous me décrivez, je vous propose d'ajuster votre traitement. " +
      "Avez-vous des questions sur les nouveaux médicaments ou les effets secondaires possibles ?",
      "C'est normal d'avoir ces préoccupations. Y a-t-il d'autres aspects de votre état de santé dont vous " +
      "aimeriez discuter avant de terminer notre rencontre aujourd'hui ?",
    ],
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
    instruction:
      "Dans cet exercice, vous rencontrez un conseiller en orientation pour discuter de votre projet " +
      "professionnel et obtenir des informations sur les programmes disponibles au CÉGEP ou en formation " +
      "professionnelle (DEP). Renseignez-vous sur les conditions d'admission et les perspectives d'emploi. " +
      "Cet exercice comporte 3 tours de parole.",
    examinerTurns: [
      "Bonjour ! Je suis conseiller en orientation ici au CÉGEP. Qu'est-ce qui vous amène aujourd'hui — vous souhaitez vous inscrire à un programme ?",
      "C'est un beau projet. Pour vous orienter, j'aurais besoin d'en savoir plus sur votre formation antérieure " +
      "et votre expérience de travail. Est-ce que vous avez des diplômes ou des certifications obtenus à l'extérieur du Canada ?",
      "Très bien. En tenant compte de tout ça, je pense que deux ou trois programmes pourraient bien vous convenir. " +
      "Qu'est-ce qui est le plus important pour vous dans le choix d'un programme — la durée, les débouchés ou autre chose ?",
    ],
    keyFunctions: ["décrire un projet professionnel", "se renseigner sur des formations", "comparer des options", "planifier"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },
];

export default QC_LEVEL5;
