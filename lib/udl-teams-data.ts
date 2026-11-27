export interface UDLTeamRating {
    id: string;
    name: string;
    shortName: string;
    group: string;
    overallRating: number; // 0 - 100
    attack: number;
    defense: number;
    midfield: number;
    tier: number; // 1 (Elite), 2 (Contender), 3 (Mid-table), 4 (Challenger)
    title: string;
    badge?: string;
    lastSemesterFinish: string;
    caseStudyNotes: string;
}

export const UDL_TEAMS: Record<string, UDLTeamRating> = {
    // ----------------------------------------------------
    // GROUP A
    // ----------------------------------------------------
    "sch-umat-mechanical": {
        id: "sch-umat-mechanical",
        name: "Mechanical Engineering",
        shortName: "Mechanical",
        group: "Group A",
        overallRating: 89,
        attack: 88,
        defense: 89,
        midfield: 90,
        tier: 1,
        title: "Campus Giants",
        lastSemesterFinish: "Semi-Finalist",
        caseStudyNotes: "Semi-finalists last semester. Renowned for ruthless physical pressing and high athletic endurance across campus tournaments."
    },
    "sch-umat-robotics-ai": {
        id: "sch-umat-robotics-ai",
        name: "Robotics Engineering and A.I.",
        shortName: "Robotics & AI",
        group: "Group A",
        overallRating: 77,
        attack: 78,
        defense: 75,
        midfield: 78,
        tier: 3,
        title: "Tech Innovators",
        lastSemesterFinish: "Quarter-Finalist",
        caseStudyNotes: "Modern, disciplined squad with rapid transitional play. Reached the Quarter-Finals last semester."
    },
    "sch-umat-natural-gas": {
        id: "sch-umat-natural-gas",
        name: "Natural Gas Engineering",
        shortName: "Natural Gas",
        group: "Group A",
        overallRating: 75,
        attack: 73,
        defense: 77,
        midfield: 75,
        tier: 3,
        title: "Gritty Midfielders",
        lastSemesterFinish: "Group Stage (3rd)",
        caseStudyNotes: "Extremely difficult to break down with low-scoring results; disciplined defensive block."
    },
    "sch-umat-geomatic": {
        id: "sch-umat-geomatic",
        name: "Geomatic Engineering",
        shortName: "Geomatic",
        group: "Group A",
        overallRating: 71,
        attack: 69,
        defense: 73,
        midfield: 71,
        tier: 4,
        title: "Spirited Underdogs",
        lastSemesterFinish: "Group Stage (4th)",
        caseStudyNotes: "Hard-working squad fighting for every 50-50 challenge, aiming for their first knockout qualification."
    },

    // ----------------------------------------------------
    // GROUP B
    // ----------------------------------------------------
    "sch-umat-geological": {
        id: "sch-umat-geological",
        name: "Geological Engineering",
        shortName: "Geology",
        group: "Group B",
        overallRating: 93,
        attack: 92,
        defense: 95,
        midfield: 92,
        tier: 1,
        title: "Reigning Finalists",
        badge: "🥈",
        lastSemesterFinish: "Runners-Up (Grand Finalist)",
        caseStudyNotes: "Last semester finalists who took champions Mining to the absolute brink in an epic Grand Final, only losing on penalties. Elite defense (95) and lethal set-pieces."
    },
    "sch-umat-pet-geosciences": {
        id: "sch-umat-pet-geosciences",
        name: "Petroleum Geosciences",
        shortName: "Pet Geosciences",
        group: "Group B",
        overallRating: 79,
        attack: 78,
        defense: 79,
        midfield: 80,
        tier: 2,
        title: "Possession Masters",
        lastSemesterFinish: "Quarter-Finalist",
        caseStudyNotes: "Earth-science rivals with high possession football and intelligent midfield play; reached the Quarter-Finals last semester."
    },
    "sch-umat-mathematics": {
        id: "sch-umat-mathematics",
        name: "Mathematics",
        shortName: "Mathematics",
        group: "Group B",
        overallRating: 76,
        attack: 74,
        defense: 78,
        midfield: 76,
        tier: 3,
        title: "Calculated Operators",
        lastSemesterFinish: "Group Stage (3rd)",
        caseStudyNotes: "Methodical, low-error squad known for frustrating heavyweights and grinding out draws."
    },
    "sch-umat-renewable": {
        id: "sch-umat-renewable",
        name: "Renewable Engineering",
        shortName: "Renewable",
        group: "Group B",
        overallRating: 72,
        attack: 71,
        defense: 72,
        midfield: 73,
        tier: 4,
        title: "Young Challengers",
        lastSemesterFinish: "Group Stage (4th)",
        caseStudyNotes: "High-stamina young squad in active rebuilding phase after key departures last semester."
    },

    // ----------------------------------------------------
    // GROUP C
    // ----------------------------------------------------
    "sch-umat-infotech": {
        id: "sch-umat-infotech",
        name: "Information Systems and Tech.",
        shortName: "IST",
        group: "Group C",
        overallRating: 81,
        attack: 83,
        defense: 79,
        midfield: 81,
        tier: 2,
        title: "Group C Favorites",
        lastSemesterFinish: "Quarter-Finalist",
        caseStudyNotes: "Tech derby contenders with explosive wingers and sharp counter-attacks; Quarter-Finalists last semester."
    },
    "sch-umat-logistics-transport": {
        id: "sch-umat-logistics-transport",
        name: "Logistics and Transport Mgmt.",
        shortName: "Logistics",
        group: "Group C",
        overallRating: 74,
        attack: 75,
        defense: 73,
        midfield: 74,
        tier: 3,
        title: "Direct Footballers",
        lastSemesterFinish: "Group Stage (3rd)",
        caseStudyNotes: "Heavy aerial threat and physical direct football; strong set-piece execution."
    },
    "sch-umat-cyber-sec": {
        id: "sch-umat-cyber-sec",
        name: "Cyber Security",
        shortName: "Cyber Security",
        group: "Group C",
        overallRating: 73,
        attack: 68,
        defense: 82,
        midfield: 72,
        tier: 3,
        title: "\"Firewall FC\"",
        lastSemesterFinish: "Group Stage (3rd)",
        caseStudyNotes: "Famous for their compact low-block defense dubbed 'Firewall FC'; conceded very few goals last semester."
    },
    "sch-umat-land-admin": {
        id: "sch-umat-land-admin",
        name: "Land Administration",
        shortName: "Land Admin",
        group: "Group C",
        overallRating: 70,
        attack: 68,
        defense: 71,
        midfield: 71,
        tier: 4,
        title: "Physical Challengers",
        lastSemesterFinish: "Group Stage (4th)",
        caseStudyNotes: "Combative squad looking to improve goal conversion in the final third."
    },

    // ----------------------------------------------------
    // GROUP D (The Group of Death)
    // ----------------------------------------------------
    "sch-umat-mining": {
        id: "sch-umat-mining",
        name: "Mining Engineering",
        shortName: "Mining",
        group: "Group D",
        overallRating: 95,
        attack: 94,
        defense: 96,
        midfield: 95,
        tier: 1,
        title: "DEFENDING CHAMPIONS",
        badge: "🥇",
        lastSemesterFinish: "Champions (Won on Penalties vs Geology)",
        caseStudyNotes: "The undisputed reigning champions of UDL football. Defeated Geological Engineering on penalties in an intense Grand Final. Outstanding spine, physical dominance, and clutch composure."
    },
    "sch-umat-compsci": {
        id: "sch-umat-compsci",
        name: "Computer Science and Engineering",
        shortName: "CSE",
        group: "Group D",
        overallRating: 86,
        attack: 87,
        defense: 84,
        midfield: 87,
        tier: 2,
        title: "Tactical Powerhouse",
        lastSemesterFinish: "Quarter-Finalist",
        caseStudyNotes: "Fast-flowing technical football with passionate campus support. Reached Quarter-Finals last semester, losing narrowly to finalists."
    },
    "sch-umat-electrical": {
        id: "sch-umat-electrical",
        name: "Electrical and Electronic Engineering",
        shortName: "Electrical",
        group: "Group D",
        overallRating: 83,
        attack: 82,
        defense: 84,
        midfield: 83,
        tier: 2,
        title: "High Voltage FC",
        lastSemesterFinish: "Round of 16",
        caseStudyNotes: "High-intensity midfield pressing and tenacious tackling; always a brutal opponent for any top side."
    },
    "sch-umat-chemical": {
        id: "sch-umat-chemical",
        name: "Chemical Engineering",
        shortName: "Chemical",
        group: "Group D",
        overallRating: 76,
        attack: 75,
        defense: 76,
        midfield: 77,
        tier: 3,
        title: "Resilient Fighters",
        lastSemesterFinish: "Group Stage (3rd)",
        caseStudyNotes: "Hard-working technical team unlucky to be placed in the tournament's Group of Death alongside Champions Mining and CSE."
    },

    // ----------------------------------------------------
    // GROUP E
    // ----------------------------------------------------
    "sch-umat-petroleum": {
        id: "sch-umat-petroleum",
        name: "Petroleum Engineering",
        shortName: "Petroleum",
        group: "Group E",
        overallRating: 90,
        attack: 91,
        defense: 88,
        midfield: 91,
        tier: 1,
        title: "Title Contenders",
        lastSemesterFinish: "Semi-Finalist",
        caseStudyNotes: "Last semester semi-finalists. Fluid attacking system boasting the highest goal-scoring average in last year's group phase."
    },
    "sch-umat-minerals": {
        id: "sch-umat-minerals",
        name: "Minerals Engineering",
        shortName: "Minerals",
        group: "Group E",
        overallRating: 85,
        attack: 84,
        defense: 86,
        midfield: 85,
        tier: 2,
        title: "Derby Specialists",
        lastSemesterFinish: "Quarter-Finalist",
        caseStudyNotes: "Fierce rivals to Mining Engineering. High tempo, intense physical pressing, and Quarter-Finalists last semester."
    },
    "sch-umat-environmental-safety": {
        id: "sch-umat-environmental-safety",
        name: "Environmental and Safety",
        shortName: "Environmental",
        group: "Group E",
        overallRating: 74,
        attack: 72,
        defense: 76,
        midfield: 74,
        tier: 3,
        title: "Defensive Organizers",
        lastSemesterFinish: "Group Stage (3rd)",
        caseStudyNotes: "Conservative, low-risk tactical structure; patient build-up play."
    },
    "sch-umat-spatial-planning": {
        id: "sch-umat-spatial-planning",
        name: "Spatial Planning",
        shortName: "Spatial Planning",
        group: "Group E",
        overallRating: 68,
        attack: 67,
        defense: 69,
        midfield: 68,
        tier: 4,
        title: "Passionate Underdogs",
        lastSemesterFinish: "Group Stage (4th)",
        caseStudyNotes: "Spirited squad with hunger to prove themselves against the university powerhouses."
    },

    // ----------------------------------------------------
    // GROUP F
    // ----------------------------------------------------
    "sch-umat-data-science": {
        id: "sch-umat-data-science",
        name: "Statistical Data Science",
        shortName: "Data Science",
        group: "Group F",
        overallRating: 78,
        attack: 79,
        defense: 77,
        midfield: 78,
        tier: 2,
        title: "Group F Front-Runners",
        lastSemesterFinish: "Quarter-Finalist",
        caseStudyNotes: "Tactically efficient squad with clinical set-piece execution; Quarter-Finalists last semester."
    },
    "sch-umat-economics-mgmt": {
        id: "sch-umat-economics-mgmt",
        name: "Economics & Industrial Organization",
        shortName: "Economics",
        group: "Group F",
        overallRating: 75,
        attack: 74,
        defense: 76,
        midfield: 75,
        tier: 3,
        title: "Strategic Planners",
        lastSemesterFinish: "Group Stage (3rd)",
        caseStudyNotes: "Disciplined game management and solid defensive organization."
    },
    "sch-umat-pet-refining": {
        id: "sch-umat-pet-refining",
        name: "Petroleum Refining & Petrochemical Engineering",
        shortName: "Pet Refining",
        group: "Group F",
        overallRating: 74,
        attack: 75,
        defense: 73,
        midfield: 74,
        tier: 3,
        title: "Pacy Wingers",
        lastSemesterFinish: "Group Stage (3rd)",
        caseStudyNotes: "Fast transitions and dangerous flank runs; energetic young lineup."
    },
    "sch-umat-finance-data-sci": {
        id: "sch-umat-finance-data-sci",
        name: "Finance and Data Science",
        shortName: "Finance & Data",
        group: "Group F",
        overallRating: 70,
        attack: 71,
        defense: 69,
        midfield: 70,
        tier: 4,
        title: "New Entrants",
        lastSemesterFinish: "Debut Tournament",
        caseStudyNotes: "Campus debutants; a young, talented roster with high potential looking to make a statement."
    }
};

/**
 * Calculates fair calibrated odds based on team ratings and last-semester performance.
 * Incorporates:
 * - Rating difference (Elo/logistic supremacy)
 * - Defensive resilience (e.g. low-scoring probability for Mining, Geology, Cyber Security)
 * - Bookmaker margin (~10%)
 */
// ---------------------------------------------------------------------------
// Short-format odds engine
// ---------------------------------------------------------------------------
// UDL fixtures run 10-15 minutes, not 90. Far fewer goals are scored and draws
// are much more common, so every price below is derived from a Poisson goal
// model calibrated for that short format instead of a full-length match.
const UDL_MATCH_GOALS = 1.7        // average goals in one 10-15 minute match
const GOAL_GRID = 8                // scorelines 0..7 per side are enumerated
const BOOK_MARGIN = 0.08           // 8% overround baked into every price
const MIN_ODDS = 1.05
const MAX_ODDS = 15

function factorial(n: number): number {
    let result = 1
    for (let i = 2; i <= n; i++) result *= i
    return result
}

function poissonGrid(mean: number): number[] {
    const grid = Array.from({ length: GOAL_GRID }, (_, goals) =>
        (Math.exp(-mean) * Math.pow(mean, goals)) / factorial(goals)
    )
    const total = grid.reduce((sum, probability) => sum + probability, 0)
    return grid.map(probability => probability / total)
}

/** Turns a 0-1 probability into a priced odd with the house margin applied. */
function price(probability: number): number {
    if (!(probability > 0)) return MAX_ODDS
    return Math.max(MIN_ODDS, Math.min(MAX_ODDS, +((1 - BOOK_MARGIN) / probability).toFixed(2)))
}

/**
 * Calculates fair calibrated odds based on team ratings and last-semester performance.
 * Incorporates:
 * - A short-match goal expectancy (10-15 minute fixtures, low scoring, draws common)
 * - Rating difference (Elo/logistic supremacy) compressed for the short format
 * - Consistent Poisson pricing for every derivative market
 * - Bookmaker margin (~8%)
 */
export function calculateMatchOdds(teamAId: string, teamBId: string) {
    const teamA = UDL_TEAMS[teamAId] || { overallRating: 75, defense: 75, attack: 75, name: teamAId };
    const teamB = UDL_TEAMS[teamBId] || { overallRating: 75, defense: 75, attack: 75, name: teamBId };

    const ratingDiff = teamA.overallRating - teamB.overallRating

    // A short match gives the stronger side less time to impose itself, so the
    // ratings gap is compressed (÷45) instead of a full match's ÷32.
    const supremacy = Math.pow(10, ratingDiff / 45)
    const attackEdge = ((teamA.attack + teamB.attack) - (teamA.defense + teamB.defense)) / 400
    const totalGoals = Math.min(2.2, Math.max(1.25, UDL_MATCH_GOALS * (1 + attackEdge)))
    const lambdaA = (totalGoals * supremacy) / (1 + supremacy)
    const lambdaB = totalGoals / (1 + supremacy)

    const goalsA = poissonGrid(lambdaA)
    const goalsB = poissonGrid(lambdaB)

    let probA = 0
    let probDraw = 0
    let probB = 0
    let aByTwoPlus = 0
    let aByOne = 0
    let bByTwoPlus = 0
    let bByOne = 0
    const totalGoalsDist = Array.from({ length: GOAL_GRID * 2 - 1 }, () => 0)

    for (let a = 0; a < GOAL_GRID; a++) {
        for (let b = 0; b < GOAL_GRID; b++) {
            const probability = (goalsA[a] ?? 0) * (goalsB[b] ?? 0)
            totalGoalsDist[a + b] += probability
            if (a > b) probA += probability
            else if (a === b) probDraw += probability
            else probB += probability
            if (a - b >= 2) aByTwoPlus += probability
            else if (a - b === 1) aByOne += probability
            if (b - a >= 2) bByTwoPlus += probability
            else if (b - a === 1) bByOne += probability
        }
    }

    const probabilityOver = (line: number) =>
        totalGoalsDist.reduce((sum, probability, goals) => (goals > line ? sum + probability : sum), 0)

    const overUnder = (line: number) => {
        const over = probabilityOver(line)
        return { over: price(over), under: price(1 - over) }
    }

    // Half-time/full-time is simulated as two independent halves, keeping the
    // combos consistent with the short match length.
    const firstHalfA = poissonGrid(lambdaA / 2)
    const firstHalfB = poissonGrid(lambdaB / 2)
    const htFtProbability: Record<string, number> = {}
    let htFtTotal = 0
    for (let htA = 0; htA < GOAL_GRID; htA++) {
        for (let htB = 0; htB < GOAL_GRID; htB++) {
            for (let shA = 0; shA < GOAL_GRID; shA++) {
                for (let shB = 0; shB < GOAL_GRID; shB++) {
                    const probability = (firstHalfA[htA] ?? 0) * (firstHalfB[htB] ?? 0) * (firstHalfA[shA] ?? 0) * (firstHalfB[shB] ?? 0)
                    const ht = htA > htB ? "1" : htA === htB ? "X" : "2"
                    const ftA = htA + shA
                    const ftB = htB + shB
                    const ft = ftA > ftB ? "1" : ftA === ftB ? "X" : "2"
                    const combo = `${ht}/${ft}`
                    htFtProbability[combo] = (htFtProbability[combo] || 0) + probability
                    htFtTotal += probability
                }
            }
        }
    }

    const htFt = ["1/1", "X/1", "2/1", "1/X", "X/X", "2/X", "1/2", "X/2", "2/2"].reduce(
        (market, combo) => {
            market[combo] = price((htFtProbability[combo] || 0) / htFtTotal)
            return market
        },
        {} as Record<string, number>
    )

    const p0A = goalsA[0] ?? 0
    const p1A = goalsA[1] ?? 0
    const p0B = goalsB[0] ?? 0
    const p1B = goalsB[1] ?? 0
    const bothScore = (1 - p0A) * (1 - p0B)
    const noGoal = p0A * p0B
    const evenTotal = totalGoalsDist.reduce(
        (sum, probability, goals) => (goals % 2 === 0 ? sum + probability : sum),
        0
    )

    const line05 = overUnder(0.5)
    const line15 = overUnder(1.5)
    const line25 = overUnder(2.5)
    const line35 = overUnder(3.5)

    const resultMarket = {
        [teamA.name]: price(probA),
        "Draw": price(probDraw),
        [teamB.name]: price(probB)
    }

    return {
        teamA,
        teamB,
        main: resultMarket,
        extended: {
            "Match Result (1X2)": { ...resultMarket },
            "Double Chance": {
                "1X": price(probA + probDraw),
                "12": price(probA + probB),
                "X2": price(probDraw + probB)
            },
            "Both Teams to Score": {
                "Yes": price(bothScore),
                "No": price(1 - bothScore)
            },
            "Draw No Bet": {
                [teamA.name]: price(probA / (probA + probB)),
                [teamB.name]: price(probB / (probA + probB))
            },
            "Over/Under 0.5 Goals": {
                "Over 0.5": line05.over,
                "Under 0.5": line05.under
            },
            "Over/Under 1.5 Goals": {
                "Over 1.5": line15.over,
                "Under 1.5": line15.under
            },
            "Over/Under 2.5 Goals": {
                "Over 2.5": line25.over,
                "Under 2.5": line25.under
            },
            "Over/Under 3.5 Goals": {
                "Over 3.5": line35.over,
                "Under 3.5": line35.under
            },
            // The favourite always gives the goal. Asking the weaker side to
            // win by two produced meaningless 15.00 prices.
            "Handicap Betting": ratingDiff >= 0
                ? {
                    [`${teamA.name} (-1)`]: price(aByTwoPlus),
                    "Handicap Draw (-1)": price(aByOne),
                    [`${teamB.name} (+1)`]: price(probDraw + probB)
                }
                : {
                    [`${teamB.name} (-1)`]: price(bByTwoPlus),
                    "Handicap Draw (-1)": price(bByOne),
                    [`${teamA.name} (+1)`]: price(probDraw + probA)
                },
            "Half-Time / Full-Time": htFt,
            "Clean Sheet": {
                [`${teamA.name} Clean Sheet`]: price(p0B),
                [`${teamB.name} Clean Sheet`]: price(p0A)
            },
            "Team Over/Under Goals": {
                [`${teamA.name} Over 0.5`]: price(1 - p0A),
                [`${teamA.name} Over 1.5`]: price(1 - p0A - p1A),
                [`${teamB.name} Over 0.5`]: price(1 - p0B),
                [`${teamB.name} Over 1.5`]: price(1 - p0B - p1B)
            },
            "Odd / Even Goals": {
                "Odd": price(1 - evenTotal),
                "Even": price(evenTotal)
            },
            "No Goal": {
                "0-0": price(noGoal),
                "Any Goal": price(1 - noGoal)
            }
        }
    };
}
