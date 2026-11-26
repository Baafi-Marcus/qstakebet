const { Client } = require("pg");
require("dotenv").config({ path: ".env" });

const UDL_TEAMS = {
    // GROUP A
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

    // GROUP B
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

    // GROUP C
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

    // GROUP D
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

    // GROUP E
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

    // GROUP F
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

function calculateOddsFromRatings(teamAId, teamBId) {
    const teamA = UDL_TEAMS[teamAId] || { overallRating: 75, defense: 75, attack: 75, name: teamAId };
    const teamB = UDL_TEAMS[teamBId] || { overallRating: 75, defense: 75, attack: 75, name: teamBId };

    const ratingDiff = teamA.overallRating - teamB.overallRating;

    // Logistic distribution
    const pA_raw = 1 / (1 + Math.pow(10, -ratingDiff / 32));
    const pB_raw = 1 - pA_raw;

    const combinedDef = (teamA.defense + teamB.defense) / 2;
    const baseDrawProb = 0.26 + (combinedDef - 70) * 0.002;
    const drawProb = Math.max(0.14, Math.min(0.32, baseDrawProb - Math.abs(ratingDiff) * 0.004));

    const remainingProb = 1 - drawProb;
    const probA = pA_raw * remainingProb;
    const probB = pB_raw * remainingProb;

    const margin = 1.10;
    const rawOddA = (1 / probA) * (1 / margin);
    const rawOddD = (1 / drawProb) * (1 / margin);
    const rawOddB = (1 / probB) * (1 / margin);

    const baseA = Math.max(1.15, Math.min(15.0, +rawOddA.toFixed(2)));
    const baseD = Math.max(2.60, Math.min(6.50, +rawOddD.toFixed(2)));
    const baseB = Math.max(1.15, Math.min(15.0, +rawOddB.toFixed(2)));

    const dc1X = +(1 / (1 / baseA + 1 / baseD) * 0.92).toFixed(2);
    const dc12 = +(1 / (1 / baseA + 1 / baseB) * 0.92).toFixed(2);
    const dcX2 = +(1 / (1 / baseD + 1 / baseB) * 0.92).toFixed(2);

    const dnbA = +(baseA * (1 - 1 / baseD)).toFixed(2);
    const dnbB = +(baseB * (1 - 1 / baseD)).toFixed(2);

    const expectedGoals = ((teamA.attack + teamB.attack) / 2 - (teamA.defense + teamB.defense) / 2) * 0.06 + 2.2;
    const isDefensiveMatch = expectedGoals < 2.05;

    const over25 = isDefensiveMatch ? 2.25 : 1.85;
    const under25 = isDefensiveMatch ? 1.60 : 1.95;

    const bttsYes = isDefensiveMatch ? 2.10 : 1.75;
    const bttsNo = isDefensiveMatch ? 1.68 : 2.00;

    return {
        teamA,
        teamB,
        baseA,
        baseD,
        baseB,
        main: {
            [teamA.name]: baseA,
            "Draw": baseD,
            [teamB.name]: baseB
        },
        extended: {
            "Match Result (1X2)": {
                [teamA.name]: baseA,
                "Draw": baseD,
                [teamB.name]: baseB
            },
            "Double Chance": {
                "1X": Math.max(1.05, dc1X),
                "12": Math.max(1.05, dc12),
                "X2": Math.max(1.05, dcX2)
            },
            "Both Teams to Score": {
                "Yes": bttsYes,
                "No": bttsNo
            },
            "Draw No Bet": {
                [teamA.name]: Math.max(1.10, dnbA),
                [teamB.name]: Math.max(1.10, dnbB)
            },
            "Over/Under 0.5 Goals": {
                "Over 0.5": 1.08,
                "Under 0.5": 6.50
            },
            "Over/Under 1.5 Goals": {
                "Over 1.5": isDefensiveMatch ? 1.45 : 1.30,
                "Under 1.5": isDefensiveMatch ? 2.60 : 3.20
            },
            "Over/Under 2.5 Goals": {
                "Over 2.5": over25,
                "Under 2.5": under25
            },
            "Over/Under 3.5 Goals": {
                "Over 3.5": isDefensiveMatch ? 3.65 : 3.00,
                "Under 3.5": isDefensiveMatch ? 1.25 : 1.35
            },
            "Handicap Betting": {
                [`${teamA.name} (-1)`]: +(baseA * 1.85).toFixed(2),
                "Handicap Draw (-1)": 3.60,
                [`${teamB.name} (+1)`]: +(baseB * 0.65).toFixed(2)
            },
            "Half-Time / Full-Time": {
                "1/1": +(baseA * 1.5).toFixed(2),
                "X/1": +(baseA * 2.3).toFixed(2),
                "2/1": 25.0,
                "1/X": 14.0,
                "X/X": isDefensiveMatch ? 4.10 : 4.80,
                "2/X": 14.0,
                "1/2": 28.0,
                "X/2": +(baseB * 2.3).toFixed(2),
                "2/2": +(baseB * 1.5).toFixed(2)
            },
            "Clean Sheet": {
                [`${teamA.name} Clean Sheet`]: +(baseB * 0.82).toFixed(2),
                [`${teamB.name} Clean Sheet`]: +(baseA * 0.82).toFixed(2)
            },
            "Team Over/Under Goals": {
                [`${teamA.name} Over 0.5`]: +(1 / (probA + 0.3) * 0.95).toFixed(2),
                [`${teamA.name} Over 1.5`]: +(baseA * 1.15).toFixed(2),
                [`${teamB.name} Over 0.5`]: +(1 / (probB + 0.3) * 0.95).toFixed(2),
                [`${teamB.name} Over 1.5`]: +(baseB * 1.15).toFixed(2)
            },
            "Odd / Even Goals": {
                "Odd": 1.90,
                "Even": 1.85
            },
            "No Goal": {
                "0-0": isDefensiveMatch ? 5.50 : 7.50,
                "Any Goal": 1.08
            }
        }
    };
}

async function seedUDL() {
    if (!process.env.DATABASE_URL) {
        console.error("DATABASE_URL is missing!");
        process.exit(1);
    }

    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("Connected to PostgreSQL database.");

        // 1. Ensure required betting tables exist
        console.log("Ensuring betting tables and ratings tables exist...");
        await client.query(`
            CREATE TABLE IF NOT EXISTS wallets (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) UNIQUE,
                balance REAL DEFAULT 0 NOT NULL,
                bonus_balance REAL DEFAULT 0 NOT NULL,
                locked_balance REAL DEFAULT 0 NOT NULL,
                turnover_wagered REAL DEFAULT 0 NOT NULL,
                currency TEXT DEFAULT 'GHS' NOT NULL,
                last_deposit_at TIMESTAMP,
                last_withdrawal_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT now(),
                updated_at TIMESTAMP DEFAULT now()
            );

            CREATE TABLE IF NOT EXISTS bets (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id),
                selections JSONB NOT NULL,
                stake REAL NOT NULL,
                total_odds REAL NOT NULL,
                potential_payout REAL NOT NULL,
                status TEXT DEFAULT 'pending' NOT NULL,
                bonus_used TEXT,
                is_bonus_bet BOOLEAN DEFAULT false NOT NULL,
                mode TEXT DEFAULT 'multi' NOT NULL,
                bonus_amount_used REAL DEFAULT 0,
                bonus_gift_amount REAL DEFAULT 0,
                settled_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT now(),
                updated_at TIMESTAMP DEFAULT now()
            );

            CREATE TABLE IF NOT EXISTS transactions (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id),
                wallet_id TEXT NOT NULL REFERENCES wallets(id),
                type TEXT NOT NULL,
                amount REAL NOT NULL,
                balance_before REAL NOT NULL,
                balance_after REAL NOT NULL,
                reference TEXT,
                description TEXT,
                payment_provider TEXT,
                payment_reference TEXT,
                payment_status TEXT,
                payment_method TEXT,
                payment_metadata JSONB,
                created_at TIMESTAMP DEFAULT now(),
                updated_at TIMESTAMP DEFAULT now()
            );

            CREATE TABLE IF NOT EXISTS bonuses (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id),
                type TEXT NOT NULL,
                amount REAL NOT NULL,
                initial_amount REAL DEFAULT 0,
                status TEXT DEFAULT 'active' NOT NULL,
                min_odds REAL,
                min_selections INTEGER,
                expires_at TIMESTAMP,
                used_at TIMESTAMP,
                bet_id TEXT,
                created_at TIMESTAMP DEFAULT now()
            );

            CREATE TABLE IF NOT EXISTS withdrawal_requests (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id),
                amount REAL NOT NULL,
                status TEXT DEFAULT 'pending' NOT NULL,
                payment_method TEXT NOT NULL,
                account_number TEXT NOT NULL,
                account_name TEXT,
                admin_id TEXT,
                admin_notes TEXT,
                created_at TIMESTAMP DEFAULT now(),
                updated_at TIMESTAMP DEFAULT now()
            );

            CREATE TABLE IF NOT EXISTS booked_bets (
                id TEXT PRIMARY KEY,
                code TEXT NOT NULL UNIQUE,
                selections JSONB NOT NULL,
                created_at TIMESTAMP DEFAULT now()
            );

            CREATE TABLE IF NOT EXISTS school_strengths (
                id TEXT PRIMARY KEY,
                school_id TEXT NOT NULL REFERENCES schools(id) UNIQUE,
                sport_type TEXT NOT NULL,
                gender TEXT NOT NULL,
                rating JSONB NOT NULL,
                updated_at TIMESTAMP DEFAULT now()
            );
        `);
        console.log("Betting and rating tables verified.");

        // 2. Ensure parent school: UMaT
        await client.query(`
            INSERT INTO schools (id, name, region, district, level, type)
            VALUES ('sch-umat', 'University of Mines and Technology (UMaT)', 'Western', 'Tarkwa', 'university', 'university')
            ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, level = 'university', type = 'university';
        `);

        // 3. Departments / Teams (24 teams)
        for (const [teamId, teamData] of Object.entries(UDL_TEAMS)) {
            await client.query(`
                INSERT INTO schools (id, name, region, level, type, parent_id, category)
                VALUES ($1, $2, 'Western', 'university', 'department', 'sch-umat', $3)
                ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, level = 'university', type = 'department';
            `, [teamId, teamData.name, teamData.group]);

            // Seed into school_strengths with detailed ratings and case studies
            await client.query(`
                INSERT INTO school_strengths (id, school_id, sport_type, gender, rating)
                VALUES ($1, $2, 'football', 'male', $3)
                ON CONFLICT (school_id) DO UPDATE SET 
                    rating = EXCLUDED.rating,
                    sport_type = 'football',
                    gender = 'male',
                    updated_at = now();
            `, [
                `str-${teamId}`,
                teamId,
                JSON.stringify({
                    overall: teamData.overallRating,
                    attack: teamData.attack,
                    defense: teamData.defense,
                    midfield: teamData.midfield,
                    tier: teamData.tier,
                    title: teamData.title,
                    badge: teamData.badge || null,
                    lastSemesterFinish: teamData.lastSemesterFinish,
                    caseStudyNotes: teamData.caseStudyNotes
                })
            ]);
        }
        console.log("Seeded and rated 24 UDL Departmental teams in school_strengths.");

        // 4. Tournament
        const tournamentId = 'tourn-udl-26-27';
        const tournamentMetadata = {
            format: 'groups_and_knockout',
            groups: {
                'Group A': ['sch-umat-robotics-ai', 'sch-umat-mechanical', 'sch-umat-natural-gas', 'sch-umat-geomatic'],
                'Group B': ['sch-umat-mathematics', 'sch-umat-renewable', 'sch-umat-pet-geosciences', 'sch-umat-geological'],
                'Group C': ['sch-umat-infotech', 'sch-umat-land-admin', 'sch-umat-logistics-transport', 'sch-umat-cyber-sec'],
                'Group D': ['sch-umat-compsci', 'sch-umat-electrical', 'sch-umat-chemical', 'sch-umat-mining'],
                'Group E': ['sch-umat-minerals', 'sch-umat-environmental-safety', 'sch-umat-petroleum', 'sch-umat-spatial-planning'],
                'Group F': ['sch-umat-data-science', 'sch-umat-economics-mgmt', 'sch-umat-pet-refining', 'sch-umat-finance-data-sci'],
            },
            advancementRule: 'Top 1 from each group + 2 best 2nd-placed teams qualify for the next stage (8 teams).'
        };

        await client.query(`
            INSERT INTO tournaments (id, name, region, sport_type, gender, year, level, status, metadata)
            VALUES ($1, '26/27 UDL (University Departmental League)', 'Western', 'football', 'male', '2026', 'university', 'active', $2)
            ON CONFLICT (id) DO UPDATE SET 
                name = EXCLUDED.name, 
                status = 'active', 
                sport_type = 'football', 
                metadata = EXCLUDED.metadata;
        `, [tournamentId, JSON.stringify(tournamentMetadata)]);
        console.log("Seeded 26/27 UDL tournament.");

        // 5. Matchday 1 Fixtures (14 matches) with calibrated ratings-driven odds
        const fixtures = [
            // Saturday 28/11/26
            {
                id: 'match-udl-md1-01',
                teamA: 'sch-umat-mining',
                teamB: 'sch-umat-compsci',
                stage: 'Group D',
                scheduledAt: '2026-11-28T11:00:00.000Z'
            },
            {
                id: 'match-udl-md1-02',
                teamA: 'sch-umat-minerals',
                teamB: 'sch-umat-environmental-safety',
                stage: 'Group E',
                scheduledAt: '2026-11-28T12:00:00.000Z'
            },
            {
                id: 'match-udl-md1-03',
                teamA: 'sch-umat-data-science',
                teamB: 'sch-umat-economics-mgmt',
                stage: 'Group F',
                scheduledAt: '2026-11-28T13:00:00.000Z'
            },
            {
                id: 'match-udl-md1-04',
                teamA: 'sch-umat-robotics-ai',
                teamB: 'sch-umat-mechanical',
                stage: 'Group A',
                scheduledAt: '2026-11-28T14:00:00.000Z'
            },
            {
                id: 'match-udl-md1-05',
                teamA: 'sch-umat-mathematics',
                teamB: 'sch-umat-renewable',
                stage: 'Group B',
                scheduledAt: '2026-11-28T15:00:00.000Z'
            },
            {
                id: 'match-udl-md1-06',
                teamA: 'sch-umat-infotech',
                teamB: 'sch-umat-land-admin',
                stage: 'Group C',
                scheduledAt: '2026-11-28T16:00:00.000Z'
            },
            {
                id: 'match-udl-md1-07',
                teamA: 'sch-umat-chemical',
                teamB: 'sch-umat-electrical',
                stage: 'Group D',
                scheduledAt: '2026-11-28T17:00:00.000Z'
            },

            // Sunday 29/11/26
            {
                id: 'match-udl-md1-08',
                teamA: 'sch-umat-petroleum',
                teamB: 'sch-umat-spatial-planning',
                stage: 'Group E',
                scheduledAt: '2026-11-29T08:00:00.000Z'
            },
            {
                id: 'match-udl-md1-09',
                teamA: 'sch-umat-pet-refining',
                teamB: 'sch-umat-finance-data-sci',
                stage: 'Group F',
                scheduledAt: '2026-11-29T09:00:00.000Z'
            },
            {
                id: 'match-udl-md1-10',
                teamA: 'sch-umat-natural-gas',
                teamB: 'sch-umat-geomatic',
                stage: 'Group A',
                scheduledAt: '2026-11-29T10:00:00.000Z'
            },
            {
                id: 'match-udl-md1-11',
                teamA: 'sch-umat-pet-geosciences',
                teamB: 'sch-umat-geological',
                stage: 'Group B',
                scheduledAt: '2026-11-29T11:00:00.000Z'
            },
            {
                id: 'match-udl-md1-12',
                teamA: 'sch-umat-logistics-transport',
                teamB: 'sch-umat-cyber-sec',
                stage: 'Group C',
                scheduledAt: '2026-11-29T12:00:00.000Z'
            },
            {
                id: 'match-udl-md1-13',
                teamA: 'sch-umat-mining',
                teamB: 'sch-umat-chemical',
                stage: 'Group D',
                scheduledAt: '2026-11-29T13:00:00.000Z'
            },
            {
                id: 'match-udl-md1-14',
                teamA: 'sch-umat-minerals',
                teamB: 'sch-umat-petroleum',
                stage: 'Group E',
                scheduledAt: '2026-11-29T14:00:00.000Z'
            }
        ];

        for (const fix of fixtures) {
            const oddsObj = calculateOddsFromRatings(fix.teamA, fix.teamB);
            const teamAName = oddsObj.teamA.name;
            const teamBName = oddsObj.teamB.name;

            const participants = [
                { schoolId: fix.teamA, name: teamAName, odd: oddsObj.baseA },
                { schoolId: fix.teamB, name: teamBName, odd: oddsObj.baseB }
            ];

            await client.query(`
                INSERT INTO matches (
                    id, tournament_id, participants, scheduled_at, status, stage, matchday,
                    odds, extended_odds, is_virtual, is_live, sport_type, gender, margin
                ) VALUES ($1, $2, $3, $4, 'upcoming', $5, 'Matchday 1', $6, $7, false, false, 'football', 'male', '0.1'::jsonb)
                ON CONFLICT (id) DO UPDATE SET 
                    tournament_id = EXCLUDED.tournament_id,
                    participants = EXCLUDED.participants,
                    scheduled_at = EXCLUDED.scheduled_at,
                    status = 'upcoming',
                    stage = EXCLUDED.stage,
                    matchday = EXCLUDED.matchday,
                    odds = EXCLUDED.odds,
                    extended_odds = EXCLUDED.extended_odds,
                    sport_type = 'football',
                    margin = '0.1'::jsonb;
            `, [
                fix.id,
                tournamentId,
                JSON.stringify(participants),
                fix.scheduledAt,
                fix.stage,
                JSON.stringify(oddsObj.main),
                JSON.stringify(oddsObj.extended)
            ]);
        }

        console.log(`Successfully calibrated and seeded ${fixtures.length} UDL Matchday 1 fixtures!`);

        // 6. Ensure default wallets for active users
        const usersRes = await client.query(`SELECT id FROM users`);
        for (const u of usersRes.rows) {
            await client.query(`
                INSERT INTO wallets (id, user_id, balance, bonus_balance, currency)
                VALUES ($1, $2, 50.00, 10.00, 'GHS')
                ON CONFLICT (user_id) DO NOTHING;
            `, [`wlt-${u.id}`, u.id]);
        }

        await client.end();
        console.log("Database ratings and odds seeding completed successfully!");
    } catch (err) {
        console.error("Error seeding UDL:", err);
        process.exit(1);
    }
}

seedUDL();
