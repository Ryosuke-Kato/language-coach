/**
 * TCF (Test de Connaissance du Français) — Niveau B2
 * Production Orale scenarios — 10 seeds
 *
 * To add or edit scenarios, copy an existing entry and change the fields.
 * The AI will expand `situationSeed` + `examinerRole` into the full
 * instruction text and examiner dialogue turns shown to the student.
 *
 * Task types:
 *   monologue  — student speaks continuously (1 turn, 1–3 min)
 *   interaction — simulated dialogue with an examiner (2–3 turns)
 *   debate      — student expresses an opinion; examiner challenges (2 turns)
 */

import type { ExamScenario } from "@/types";

const TCF_B2_SCENARIOS: ExamScenario[] = [
  // ── Monologues ────────────────────────────────────────────────────────────
  {
    id: "tcf-b2-m01",
    taskType: "monologue",
    topic: "Culture et loisirs",
    title: "Un événement culturel mémorable",
    examinerRole: "Examinateur du TCF",
    situationSeed:
      "Décrivez un événement culturel (concert, festival, exposition, spectacle) " +
      "qui vous a particulièrement marqué(e). Expliquez pourquoi cet événement était " +
      "important pour vous et ce que vous en avez retenu.",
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
    situationSeed:
      "Expliquez comment les nouvelles technologies ont transformé l'équilibre entre vie " +
      "professionnelle et vie personnelle. Donnez des exemples concrets et exprimez " +
      "votre point de vue sur cette évolution.",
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
    situationSeed:
      "Présentez un défi environnemental important dans votre région ou votre pays. " +
      "Décrivez les causes, les conséquences et les solutions possibles. " +
      "Donnez votre avis personnel sur ce qui devrait être fait en priorité.",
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
    situationSeed:
      "Racontez un voyage ou une expérience à l'étranger qui a changé votre façon de voir " +
      "les choses. Décrivez ce que vous avez découvert, ce qui vous a surpris, et en quoi " +
      "cette expérience vous a influencé(e).",
    keyFunctions: ["raconter", "décrire une évolution personnelle", "comparer deux cultures", "réfléchir"],
    numTurns: 1,
    durationPerTurnSeconds: 120,
  },

  // ── Interactions ──────────────────────────────────────────────────────────
  {
    id: "tcf-b2-i01",
    taskType: "interaction",
    topic: "Logement",
    title: "Négociation avec un propriétaire",
    examinerRole: "Propriétaire d'un appartement à Paris",
    situationSeed:
      "Vous souhaitez louer un appartement mais certaines clauses du bail ne vous " +
      "conviennent pas (durée, animaux, travaux). Vous appelez le propriétaire pour " +
      "négocier les conditions. Défendez vos besoins de façon constructive.",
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
    situationSeed:
      "Vous passez un entretien d'embauche pour un poste de chargé(e) de communication " +
      "dans une PME française. Présentez votre parcours, motivations et compétences. " +
      "Répondez aux questions du recruteur de façon structurée.",
    keyFunctions: ["se présenter", "argumenter", "répondre à des questions", "exprimer des motivations"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },
  {
    id: "tcf-b2-i03",
    taskType: "interaction",
    topic: "Vie citoyenne",
    title: "Désaccord lors d'une réunion de quartier",
    examinerRole: "Représentant de la mairie lors d'une réunion de quartier",
    situationSeed:
      "Votre quartier va accueillir un nouveau projet de construction. Vous n'êtes pas " +
      "d'accord avec la décision de la mairie. Lors d'une réunion publique, exprimez " +
      "vos préoccupations et proposez des alternatives.",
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
    situationSeed:
      "Vous êtes guide touristique bénévole. Présentez à un touriste un monument " +
      "historique de votre choix (Versailles, le Mont-Saint-Michel, le Louvre…). " +
      "Répondez à ses questions sur l'histoire et l'importance culturelle du lieu.",
    keyFunctions: ["décrire", "expliquer le contexte historique", "répondre à des questions", "recommander"],
    numTurns: 3,
    durationPerTurnSeconds: 90,
  },

  // ── Débats ────────────────────────────────────────────────────────────────
  {
    id: "tcf-b2-d01",
    taskType: "debate",
    topic: "Monde du travail",
    title: "Le télétravail devrait-il devenir la norme ?",
    examinerRole: "Examinateur du TCF — débat",
    situationSeed:
      "Exprimez votre opinion sur la généralisation du télétravail. Pensez-vous qu'il " +
      "devrait devenir la norme dans toutes les entreprises ? Défendez votre position " +
      "avec des arguments précis.",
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
    situationSeed:
      "Donnez votre point de vue sur l'impact des réseaux sociaux sur notre société. " +
      "Sont-ils globalement bénéfiques ou nuisibles ? Appuyez-vous sur des exemples " +
      "concrets et répondez aux arguments contraires.",
    keyFunctions: ["argumenter", "illustrer avec des exemples", "concéder", "réfuter"],
    numTurns: 2,
    durationPerTurnSeconds: 90,
  },
];

export default TCF_B2_SCENARIOS;
