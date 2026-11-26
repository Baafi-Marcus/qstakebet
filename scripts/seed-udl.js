const { Client } = require("pg");
require("dotenv").config({ path: ".env" });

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
        console.log("Ensuring betting tables exist...");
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
        `);
        console.log("Betting tables verified.");

        // 2. Ensure parent school: UMaT
        await client.query(`
            INSERT INTO schools (id, name, region, district, level, type)
            VALUES ('sch-umat', 'University of Mines and Technology (UMaT)', 'Western', 'Tarkwa', 'university', 'university')
            ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, level = 'university', type = 'university';
        `);

        // 3. Departments / Teams (24 teams)
        const teams = [
            // Group A
            { id: 'sch-umat-robotics-ai', name: 'Robotics Engineering and A.I.', group: 'Group A' },
            { id: 'sch-umat-mechanical', name: 'Mechanical Engineering', group: 'Group A' },
            { id: 'sch-umat-natural-gas', name: 'Natural Gas Engineering', group: 'Group A' },
            { id: 'sch-umat-geomatic', name: 'Geomatic Engineering', group: 'Group A' },

            // Group B
            { id: 'sch-umat-mathematics', name: 'Mathematics', group: 'Group B' },
            { id: 'sch-umat-renewable', name: 'Renewable Engineering', group: 'Group B' },
            { id: 'sch-umat-pet-geosciences', name: 'Petroleum Geosciences', group: 'Group B' },
            { id: 'sch-umat-geological', name: 'Geological Engineering', group: 'Group B' },

            // Group C
            { id: 'sch-umat-infotech', name: 'Information Systems and Tech.', group: 'Group C' },
            { id: 'sch-umat-land-admin', name: 'Land Administration', group: 'Group C' },
            { id: 'sch-umat-logistics-transport', name: 'Logistics and Transport Mgmt.', group: 'Group C' },
            { id: 'sch-umat-cyber-sec', name: 'Cyber Security', group: 'Group C' },

            // Group D
            { id: 'sch-umat-compsci', name: 'Computer Science and Engineering', group: 'Group D' },
            { id: 'sch-umat-electrical', name: 'Electrical and Electronic Engineering', group: 'Group D' },
            { id: 'sch-umat-chemical', name: 'Chemical Engineering', group: 'Group D' },
            { id: 'sch-umat-mining', name: 'Mining Engineering', group: 'Group D' },

            // Group E
            { id: 'sch-umat-minerals', name: 'Minerals Engineering', group: 'Group E' },
            { id: 'sch-umat-environmental-safety', name: 'Environmental and Safety', group: 'Group E' },
            { id: 'sch-umat-petroleum', name: 'Petroleum Engineering', group: 'Group E' },
            { id: 'sch-umat-spatial-planning', name: 'Spatial Planning', group: 'Group E' },

            // Group F
            { id: 'sch-umat-data-science', name: 'Statistical Data Science', group: 'Group F' },
            { id: 'sch-umat-economics-mgmt', name: 'Economics & Industrial Organization', group: 'Group F' },
            { id: 'sch-umat-pet-refining', name: 'Petroleum Refining & Petrochemical Engineering', group: 'Group F' },
            { id: 'sch-umat-finance-data-sci', name: 'Finance and Data Science', group: 'Group F' },
        ];

        for (const t of teams) {
            await client.query(`
                INSERT INTO schools (id, name, region, level, type, parent_id, category)
                VALUES ($1, $2, 'Western', 'university', 'department', 'sch-umat', $3)
                ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, level = 'university', type = 'department';
            `, [t.id, t.name, t.group]);
        }
        console.log("Seeded 24 UDL Departmental teams.");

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

        // Helper to generate realistic football odds
        function createFootballOdds(teamA, teamB, baseA, baseD, baseB) {
            const dc1X = +(1 / (1/baseA + 1/baseD) * 0.92).toFixed(2);
            const dc12 = +(1 / (1/baseA + 1/baseB) * 0.92).toFixed(2);
            const dcX2 = +(1 / (1/baseD + 1/baseB) * 0.92).toFixed(2);

            // DNB odds: adjust by removing the draw probability
            const dnbA = +(baseA * (1 - 1/baseD)).toFixed(2);
            const dnbB = +(baseB * (1 - 1/baseD)).toFixed(2);

            return {
                main: {
                    [teamA]: baseA,
                    "Draw": baseD,
                    [teamB]: baseB
                },
                extended: {
                    "Match Result (1X2)": {
                        [teamA]: baseA,
                        "Draw": baseD,
                        [teamB]: baseB
                    },
                    "Double Chance": {
                        "1X": dc1X,
                        "12": dc12,
                        "X2": dcX2
                    },
                    "Both Teams to Score": {
                        "Yes": 1.85,
                        "No": 1.90
                    },
                    "Draw No Bet": {
                        [teamA]: Math.max(1.15, dnbA),
                        [teamB]: Math.max(1.15, dnbB)
                    },
                    "Over/Under 0.5 Goals": {
                        "Over 0.5": 1.08,
                        "Under 0.5": 6.50
                    },
                    "Over/Under 1.5 Goals": {
                        "Over 1.5": 1.35,
                        "Under 1.5": 2.95
                    },
                    "Over/Under 2.5 Goals": {
                        "Over 2.5": 1.95,
                        "Under 2.5": 1.80
                    },
                    "Over/Under 3.5 Goals": {
                        "Over 3.5": 3.20,
                        "Under 3.5": 1.30
                    },
                    "Handicap Betting": {
                        [`${teamA} (-1)`]: +(baseA * 1.8).toFixed(2),
                        "Handicap Draw (-1)": 3.60,
                        [`${teamB} (+1)`]: +(baseB * 0.65).toFixed(2)
                    },
                    "Half-Time / Full-Time": {
                        "1/1": +(baseA * 1.5).toFixed(2),
                        "X/1": +(baseA * 2.3).toFixed(2),
                        "2/1": 25.0,
                        "1/X": 14.0,
                        "X/X": 4.50,
                        "2/X": 14.0,
                        "1/2": 28.0,
                        "X/2": +(baseB * 2.3).toFixed(2),
                        "2/2": +(baseB * 1.5).toFixed(2)
                    },
                    "Clean Sheet": {
                        [`${teamA} Clean Sheet`]: +(baseB * 0.85).toFixed(2),
                        [`${teamB} Clean Sheet`]: +(baseA * 0.85).toFixed(2)
                    },
                    "Team Over/Under Goals": {
                        [`${teamA} Over 0.5`]: 1.25,
                        [`${teamA} Over 1.5`]: 2.20,
                        [`${teamB} Over 0.5`]: 1.35,
                        [`${teamB} Over 1.5`]: 2.65
                    },
                    "Odd / Even Goals": {
                        "Odd": 1.90,
                        "Even": 1.85
                    },
                    "No Goal": {
                        "0-0": 6.50,
                        "Any Goal": 1.08
                    }
                }
            };
        }

        // 5. Matchday 1 Fixtures (14 matches)
        const fixtures = [
            // Saturday 28/11/26
            {
                id: 'match-udl-md1-01',
                teamA: 'sch-umat-mining',
                nameA: 'Mining Engineering',
                teamB: 'sch-umat-compsci',
                nameB: 'Computer Science & Engineering',
                stage: 'Group D',
                scheduledAt: '2026-11-28T11:00:00.000Z',
                oddsA: 2.35, oddsD: 3.10, oddsB: 2.85
            },
            {
                id: 'match-udl-md1-02',
                teamA: 'sch-umat-minerals',
                nameA: 'Minerals Engineering',
                teamB: 'sch-umat-environmental-safety',
                nameB: 'Environmental & Safety Engineering',
                stage: 'Group E',
                scheduledAt: '2026-11-28T12:00:00.000Z',
                oddsA: 2.10, oddsD: 3.20, oddsB: 3.25
            },
            {
                id: 'match-udl-md1-03',
                teamA: 'sch-umat-data-science',
                nameA: 'Statistical Data Science',
                teamB: 'sch-umat-economics-mgmt',
                nameB: 'Economics & Industrial Organization',
                stage: 'Group F',
                scheduledAt: '2026-11-28T13:00:00.000Z',
                oddsA: 2.60, oddsD: 3.00, oddsB: 2.55
            },
            {
                id: 'match-udl-md1-04',
                teamA: 'sch-umat-robotics-ai',
                nameA: 'Robotics Engineering and A.I.',
                teamB: 'sch-umat-mechanical',
                nameB: 'Mechanical Engineering',
                stage: 'Group A',
                scheduledAt: '2026-11-28T14:00:00.000Z',
                oddsA: 2.90, oddsD: 3.15, oddsB: 2.25
            },
            {
                id: 'match-udl-md1-05',
                teamA: 'sch-umat-mathematics',
                nameA: 'Mathematics',
                teamB: 'sch-umat-renewable',
                nameB: 'Renewable Engineering',
                stage: 'Group B',
                scheduledAt: '2026-11-28T15:00:00.000Z',
                oddsA: 2.45, oddsD: 3.05, oddsB: 2.70
            },
            {
                id: 'match-udl-md1-06',
                teamA: 'sch-umat-infotech',
                nameA: 'Information Systems & Technology',
                teamB: 'sch-umat-land-admin',
                nameB: 'Land Administration',
                stage: 'Group C',
                scheduledAt: '2026-11-28T16:00:00.000Z',
                oddsA: 2.05, oddsD: 3.25, oddsB: 3.35
            },
            {
                id: 'match-udl-md1-07',
                teamA: 'sch-umat-chemical',
                nameA: 'Chemical Engineering',
                teamB: 'sch-umat-electrical',
                nameB: 'Electrical and Electronic Engineering',
                stage: 'Group D',
                scheduledAt: '2026-11-28T17:00:00.000Z',
                oddsA: 2.75, oddsD: 3.10, oddsB: 2.40
            },

            // Sunday 29/11/26
            {
                id: 'match-udl-md1-08',
                teamA: 'sch-umat-petroleum',
                nameA: 'Petroleum Engineering',
                teamB: 'sch-umat-spatial-planning',
                nameB: 'Spatial Planning',
                stage: 'Group E',
                scheduledAt: '2026-11-29T08:00:00.000Z',
                oddsA: 1.80, oddsD: 3.40, oddsB: 4.10
            },
            {
                id: 'match-udl-md1-09',
                teamA: 'sch-umat-pet-refining',
                nameA: 'Petroleum Refining & Petrochemical Engineering',
                teamB: 'sch-umat-finance-data-sci',
                nameB: 'Finance and Data Science',
                stage: 'Group F',
                scheduledAt: '2026-11-29T09:00:00.000Z',
                oddsA: 2.20, oddsD: 3.15, oddsB: 3.05
            },
            {
                id: 'match-udl-md1-10',
                teamA: 'sch-umat-natural-gas',
                nameA: 'Natural Gas Engineering',
                teamB: 'sch-umat-geomatic',
                nameB: 'Geomatic Engineering',
                stage: 'Group A',
                scheduledAt: '2026-11-29T10:00:00.000Z',
                oddsA: 2.50, oddsD: 3.10, oddsB: 2.65
            },
            {
                id: 'match-udl-md1-11',
                teamA: 'sch-umat-pet-geosciences',
                nameA: 'Petroleum Geosciences',
                teamB: 'sch-umat-geological',
                nameB: 'Geological Engineering',
                stage: 'Group B',
                scheduledAt: '2026-11-29T11:00:00.000Z',
                oddsA: 2.30, oddsD: 3.15, oddsB: 2.90
            },
            {
                id: 'match-udl-md1-12',
                teamA: 'sch-umat-logistics-transport',
                nameA: 'Logistics and Transport Mgmt.',
                teamB: 'sch-umat-cyber-sec',
                nameB: 'Cyber Security',
                stage: 'Group C',
                scheduledAt: '2026-11-29T12:00:00.000Z',
                oddsA: 2.65, oddsD: 3.05, oddsB: 2.50
            },
            {
                id: 'match-udl-md1-13',
                teamA: 'sch-umat-mining',
                nameA: 'Mining Engineering',
                teamB: 'sch-umat-chemical',
                nameB: 'Chemical Engineering',
                stage: 'Group D',
                scheduledAt: '2026-11-29T13:00:00.000Z',
                oddsA: 2.15, oddsD: 3.20, oddsB: 3.10
            },
            {
                id: 'match-udl-md1-14',
                teamA: 'sch-umat-minerals',
                nameA: 'Minerals Engineering',
                teamB: 'sch-umat-petroleum',
                nameB: 'Petroleum Engineering',
                stage: 'Group E',
                scheduledAt: '2026-11-29T14:00:00.000Z',
                oddsA: 2.80, oddsD: 3.15, oddsB: 2.35
            }
        ];

        for (const fix of fixtures) {
            const oddsObj = createFootballOdds(fix.nameA, fix.nameB, fix.oddsA, fix.oddsD, fix.oddsB);
            const participants = [
                { schoolId: fix.teamA, name: fix.nameA, odd: fix.oddsA },
                { schoolId: fix.teamB, name: fix.nameB, odd: fix.oddsB }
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

        console.log(`Successfully seeded ${fixtures.length} UDL Matchday 1 fixtures!`);

        // 6. Ensure default wallets for existing users who don't have one
        const usersRes = await client.query(`SELECT id FROM users`);
        for (const u of usersRes.rows) {
            await client.query(`
                INSERT INTO wallets (id, user_id, balance, bonus_balance, currency)
                VALUES ($1, $2, 50.00, 10.00, 'GHS')
                ON CONFLICT (user_id) DO NOTHING;
            `, [`wlt-${u.id}`, u.id]);
        }
        console.log("Initialized wallets with complimentary GHS 50 test balance for active users.");

        await client.end();
        console.log("Database seeding completed successfully!");
    } catch (err) {
        console.error("Error seeding UDL:", err);
        process.exit(1);
    }
}

seedUDL();
