/**
 * TCF (Test de Connaissance du Français) — Niveau B2
 * Option-B bank: all instruction text and examiner turns are pre-written.
 * No AI call is required when loading a scenario from this bank.
 *
 * To add or edit a scenario copy an existing entry and change the fields.
 * Keep examinerTurns.length === numTurns.
 */

import type { ExamScenarioBanked } from "@/types";

const TCF_B2: ExamScenarioBanked[] = [
  // ── Monologues (1 turn) ───────────────────────────────────────────────────
  {
    id: "tcf-b2-m01",
    taskType: "monologue",
    topic: "Culture et loisirs",
    title: "Un événement culturel mémorable",
    examinerRole: "Examinateur du TCF",
    instruction:
      "Dans cet exercice, décrivez un événement culturel — concert, festival, exposition ou spectacle — " +
      "qui vous a particulièrement marqué(e). Présentez cet événement, expliquez pourquoi il était " +
      "important pour vous et ce que vous en avez retenu. Utilisez le passé pour raconter et " +
      "exprimez vos émotions clairement. Vous disposez de 2 minutes.",
    examinerTurns: [
      "Bonjour. Pour ce premier exercice, parlez-moi d'un événement culturel qui vous a particulièrement " +
      "marqué(e) — il peut s'agir d'un concert, d'un festival, d'une exposition ou d'un spectacle. " +
      "Prenez un moment pour réfléchir, puis vous pouvez commencer.",
    ],
    keyFunctions: ["décrire", "narrer au passé", "exprimer des émotions", "analyser"],
    numTurns: 1,
    durationPerTurnSeconds: 120,
  },
  {
    id: "tcf-b2-m02",
    taskType: "monologue",
    topic: "Société et technologie",
    title: "La technologie et l'équilibre travail-vie personnelle",
    examinerRole: "Examinateur du TCF",
    instruction:
      "Dans cet exercice, expliquez comment les nouvelles technologies ont transformé l'équilibre " +
      "entre vie professionnelle et vie personnelle. Appuyez-vous sur des exemples concrets et " +
      "donnez votre point de vue personnel sur cette évolution. Vous disposez de 2 minutes.",
    examinerTurns: [
      "Bonjour. Développez le sujet suivant : comment les nouvelles technologies ont-elles changé " +
      "l'équilibre entre vie professionnelle et vie personnelle ? Donnez des exemples et exprimez " +
      "votre opinion. Vous pouvez commencer.",
    ],
    keyFunctions: ["expliquer", "donner des exemples", "comparer", "nuancer"],
    numTurns: 1,
    durationPerTurnSeconds: 120,
  },
  {
    id: "tcf-b2-m03",
    taskType: "monologue",
    topic: "Environnement",
    title: "Un défi environnemental dans votre région",
    examinerRole: "Examinateur du TCF",
    instruction:
      "Dans cet exercice, présentez un défi environnemental important dans votre région ou votre pays. " +
      "Décrivez les causes, les conséquences et les solutions possibles, et donnez votre avis personnel " +
      "sur ce qui devrait être fait en priorité. Vous disposez de 2 minutes.",
    examinerTurns: [
      "Présentez-moi un défi environnemental que vous connaissez bien — dans votre région ou votre pays. " +
      "Expliquez les causes, les impacts, et dites ce que vous pensez qu'on devrait faire en priorité. " +
      "Vous pouvez commencer.",
    ],
    keyFunctions: ["présenter un problème", "analyser causes et effets", "proposer des solutions", "argumenter"],
    numTurns: 1,
    durationPerTurnSeconds: 120,
  },
  {
    id: "tcf-b2-m04",
    taskType: "monologue",
    topic: "Voyages et découvertes",
    title: "Une expérience de voyage transformatrice",
    examinerRole: "Examinateur du TCF",
    instruction:
      "Dans cet exercice, racontez un voyage ou une expérience à l'étranger qui a changé votre façon " +
      "de voir les choses. Décrivez ce que vous avez découvert, ce qui vous a surpris, et en quoi " +
      "cette expérience vous a influencé(e). Vous disposez de 2 minutes.",
    examinerTurns: [
      "Racontez-moi un voyage ou une expérience à l'étranger qui vous a transformé(e) ou qui a changé " +
      "votre vision des choses. Qu'avez-vous découvert ? Qu'est-ce qui vous a surpris ? Et quel impact " +
      "cela a-t-il eu sur vous ? Vous pouvez commencer.",
    ],
    keyFunctions: ["raconter", "décrire une évolution personnelle", "comparer deux cultures", "réfléchir"],
    numTurns: 1,
    durationPerTurnSeconds: 120,
  },

  // ── Interactions (2–3 tours) ──────────────────────────────────────────────
  {
    id: "tcf-b2-i01",
    taskType: "interaction",
    topic: "Logement",
    title: "Négociation avec un propriétaire",
    examinerRole: "Propriétaire d'un appartement à Paris",
    instruction:
      "Dans cet exercice, vous simulez un appel téléphonique avec un propriétaire pour négocier " +
      "les conditions d'un bail. Certaines clauses ne vous conviennent pas — la durée, les animaux " +
      "ou les travaux autorisés. Défendez vos besoins de façon constructive et proposez des compromis. " +
      "Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Allô ? Oui, c'est Monsieur Martin. Vous m'appelez à propos de l'appartement ? Qu'est-ce que je peux faire pour vous ?",
      "Je comprends. Mais dites-moi : quelles sont exactement les clauses du bail qui vous posent problème, et qu'est-ce que vous proposeriez à la place ?",
    ],
    keyFunctions: ["négocier", "exprimer une demande", "justifier", "proposer un compromis"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "tcf-b2-i02",
    taskType: "interaction",
    topic: "Travail et carrière",
    title: "Entretien d'embauche dans une entreprise française",
    examinerRole: "Responsable RH d'une entreprise française",
    instruction:
      "Dans cet exercice, vous simulez un entretien d'embauche pour un poste de chargé(e) de communication " +
      "dans une PME française. Présentez votre parcours, vos motivations et vos compétences. Répondez aux " +
      "questions du recruteur avec un registre professionnel. Cet exercice comporte 3 tours de parole.",
    examinerTurns: [
      "Bonjour, merci de vous être déplacé(e). Pour commencer, pouvez-vous vous présenter et m'expliquer ce qui vous a attiré vers ce poste ?",
      "Intéressant. Pouvez-vous me donner un exemple concret où vous avez géré un projet de communication en équipe, et quel était précisément votre rôle ?",
      "Dernière question : si vous deviez lancer une campagne de communication pour un nouveau produit avec un budget très limité, quelle serait votre approche ?",
    ],
    keyFunctions: ["se présenter", "argumenter", "répondre à des questions", "exprimer des motivations"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },
  {
    id: "tcf-b2-i03",
    taskType: "interaction",
    topic: "Vie citoyenne",
    title: "Désaccord lors d'une réunion de quartier",
    examinerRole: "Représentant de la mairie lors d'une réunion publique",
    instruction:
      "Dans cet exercice, vous exprimez votre désaccord face à un projet de construction dans votre quartier " +
      "lors d'une réunion publique. Présentez vos préoccupations de manière respectueuse et proposez des " +
      "alternatives concrètes. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Bonsoir à tous. Ce projet a été approuvé par la mairie et les travaux débuteront dans six mois. " +
      "Nous sommes là pour écouter vos questions et commentaires. Quelqu'un souhaite-t-il prendre la parole ?",
      "Je vous remercie pour votre intervention. Cependant, les permis ont déjà été accordés et le calendrier est fixé. " +
      "Qu'est-ce que vous proposeriez concrètement comme alternative réaliste ?",
    ],
    keyFunctions: ["exprimer un désaccord", "argumenter poliment", "proposer des alternatives", "convaincre"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "tcf-b2-i04",
    taskType: "interaction",
    topic: "Tourisme et patrimoine",
    title: "Guide touristique pour un monument historique",
    examinerRole: "Touriste curieux qui visite la France pour la première fois",
    instruction:
      "Dans cet exercice, vous jouez le rôle d'un guide touristique bénévole. Présentez à un touriste " +
      "un monument historique de votre choix (Versailles, le Mont-Saint-Michel, le Louvre…). Répondez à " +
      "ses questions sur l'histoire et l'importance culturelle du lieu. Cet exercice comporte 3 tours de parole.",
    examinerTurns: [
      "Bonjour ! Je suis tellement content(e) de visiter la France pour la première fois. Pouvez-vous me présenter ce monument et son histoire ?",
      "C'est fascinant ! Selon vous, quel est l'événement historique le plus marquant qui s'est passé ici ?",
      "Super ! Avez-vous des conseils pratiques pour profiter au maximum de ma visite aujourd'hui ?",
    ],
    keyFunctions: ["décrire", "expliquer le contexte historique", "répondre à des questions", "recommander"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },

  // ── Débats (2 tours) ──────────────────────────────────────────────────────
  {
    id: "tcf-b2-d01",
    taskType: "debate",
    topic: "Monde du travail",
    title: "Le télétravail devrait-il devenir la norme ?",
    examinerRole: "Examinateur du TCF — débat",
    instruction:
      "Dans cet exercice, vous allez défendre votre position sur la généralisation du télétravail. " +
      "Pensez-vous qu'il devrait devenir la norme dans toutes les entreprises ? Utilisez des arguments " +
      "précis et répondez aux objections de l'examinateur. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Le télétravail est de plus en plus répandu. Selon vous, devrait-il devenir la norme pour toutes les entreprises ? Donnez-moi votre point de vue avec des arguments.",
      "Certains experts affirment que le télétravail nuit à la cohésion des équipes et à la créativité collective. Qu'est-ce que vous répondez à cela ?",
    ],
    keyFunctions: ["défendre une position", "nuancer", "réfuter un contre-argument", "conclure"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
  {
    id: "tcf-b2-d02",
    taskType: "debate",
    topic: "Médias et société",
    title: "Les réseaux sociaux : bienfait ou fléau pour la société ?",
    examinerRole: "Examinateur du TCF — débat",
    instruction:
      "Dans cet exercice, vous allez défendre une position sur l'impact des réseaux sociaux sur notre société. " +
      "Sont-ils globalement bénéfiques ou nuisibles ? Appuyez-vous sur des exemples concrets, répondez aux " +
      "arguments contraires et défendez votre point de vue. Cet exercice comporte 2 tours de parole.",
    examinerTurns: [
      "Les réseaux sociaux font partie intégrante de nos vies. Quelle est votre position : pensez-vous qu'ils sont, globalement, un bienfait ou un fléau pour la société ?",
      "Mais qu'en est-il de la désinformation, du cyberharcèlement et de l'impact sur la santé mentale des jeunes ? Ces problèmes ne remettent-ils pas en question les bénéfices que vous mentionnez ?",
    ],
    keyFunctions: ["argumenter", "illustrer avec des exemples", "concéder", "réfuter"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
];

export default TCF_B2;
