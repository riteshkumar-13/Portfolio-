import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './client.js';
import { runMigrations } from './migrate.js';
import { env } from '../config/env.js';

export async function seedDatabase(): Promise<void> {
  await runMigrations();

  // 1. Seed Admin User
  const existingAdmin = await db.query<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM admin_users'
  );
  if (Number(existingAdmin.rows[0]?.count ?? 0) === 0) {
    const hash = await bcrypt.hash(env.adminPassword, 12);
    await db.query(
      'INSERT INTO admin_users (email, password_hash, name) VALUES ($1, $2, $3)',
      [env.adminEmail.toLowerCase(), hash, env.adminName]
    );
  }

  // 2. Seed Ritesh Kumar's Profile (strictly using provided info + clearly labelled placeholders)
  const existingProfile = await db.query<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM profile'
  );
  if (Number(existingProfile.rows[0]?.count ?? 0) === 0) {
    await db.query(
      `INSERT INTO profile (
        id, full_name, headline, short_intro, current_education_status, technical_interests,
        career_goal, career_roles, willing_to_work_on,
        about_academic_background, about_programming_journey, about_technical_interests,
        about_problem_solving, about_learning_journey, about_professional_ambitions, about_philosophy,
        location, email, phone, github_url, linkedin_url, website_url, availability_status, avatar_url
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)`,
      [
        1,
        'Ritesh Kumar',
        'B.Tech CSE Undergraduate • AI/ML, Data Science & Software Development',
        'Computer Science and Engineering undergraduate at Dumka Engineering College (Class of 2027), building practical projects in Machine Learning, Data Science, and Software Development.',
        'B.Tech in Computer Science and Engineering · Dumka Engineering College (Expected Graduation: 2027)',
        'Artificial Intelligence, Machine Learning, Data Science, Software Development',
        'To work in AI/ML engineering, Data Science, or Software Engineering.',
        JSON.stringify([
          'Data Scientist',
          'Machine Learning Engineer',
          'AI Engineer',
          'Software Developer',
        ]),
        JSON.stringify([
          'Data Analysis',
          'Machine Learning model development',
          'Predictive analytics',
          'Data preprocessing',
          'AI-based applications',
          'Python automation',
          'Software development',
        ]),
        'Pursuing a Bachelor of Technology (B.Tech) in Computer Science and Engineering at Dumka Engineering College (Class of 2027; university affiliation: Techno University — verify exact official university name in Admin). Completed Class 10 with 88.20% and Class 12 with 74.20%.',
        '[Editable in Admin] Started programming with C++ and Python, progressing into SQL data workflows, JavaScript web development, and structured machine learning pipelines using Jupyter Notebook and Anaconda.',
        'Focused on Artificial Intelligence, Machine Learning, Data Science, and Software Development—especially turning raw datasets into clean predictive models and building clean web software.',
        '[Editable in Admin] Approaching problems by first understanding data quality and constraints, establishing baseline evaluations (precision, recall, F1, ROC-AUC), and iterating methodically.',
        '[Editable in Admin] Actively strengthening foundations in Neural Networks and modern React web engineering alongside core established Python, Scikit-learn, and data analysis workflows.',
        'Aiming to contribute as a Data Scientist, Machine Learning Engineer, AI Engineer, or Software Developer on real-world engineering teams.',
        '[Editable in Admin] Write clean, verifiable code, report metrics honestly without inflation, and stay continuously curious.',
        '[Add City / State in Admin]',
        '[Add Professional Email in Admin]',
        '',
        '',
        '',
        '',
        'Open to AI/ML, Data Science & Software Engineering Opportunities',
        '',
      ]
    );
  }

  // 3. Seed Education Records (Class 10, Class 12, B.Tech — zero fabricated fields)
  const existingEdu = await db.query<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM education_records'
  );
  if (Number(existingEdu.rows[0]?.count ?? 0) === 0) {
    await db.query(
      `INSERT INTO education_records (
        level, institution, board_or_university, degree_or_stream, admission_year, passing_year,
        percentage, marks_obtained, total_marks, current_cgpa, cgpa_scale, notes, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        'btech',
        'Dumka Engineering College',
        'Techno University (verify exact official university name before displaying)',
        'Bachelor of Technology (B.Tech) — Computer Science and Engineering',
        '[Add Admission Year]',
        '2027',
        '',
        '',
        '',
        '',
        '10.0',
        'Expected graduation: 2027. Add verified CGPA, semester SGPA/CGPA, and subject-wise results from the Admin Dashboard.',
        1,
      ]
    );

    await db.query(
      `INSERT INTO education_records (
        level, institution, board_or_university, degree_or_stream, admission_year, passing_year,
        percentage, marks_obtained, total_marks, current_cgpa, cgpa_scale, notes, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        'class_12',
        '[Add Class 12 School Name in Admin]',
        '[Add Board in Admin]',
        'Class 12 · [Add Stream in Admin]',
        '',
        '[Add Passing Year]',
        '74.20%',
        '[Add Marks Obtained]',
        '[Add Total Marks]',
        '',
        '100',
        'Update school name, board, stream, passing year, marks obtained, total marks, and upload marksheet in Admin.',
        2,
      ]
    );

    await db.query(
      `INSERT INTO education_records (
        level, institution, board_or_university, degree_or_stream, admission_year, passing_year,
        percentage, marks_obtained, total_marks, current_cgpa, cgpa_scale, notes, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        'class_10',
        '[Add Class 10 School Name in Admin]',
        '[Add Board in Admin]',
        'Class 10 · Secondary Education',
        '',
        '[Add Passing Year]',
        '88.20%',
        '[Add Marks Obtained]',
        '[Add Total Marks]',
        '',
        '100',
        'Update school name, board, passing year, marks obtained, total marks, and upload marksheet in Admin.',
        3,
      ]
    );
  }

  // 4. Seed Technical Skills (Exact 5 categories from PDF — NO fake skill percentages)
  const existingSkills = await db.query<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM skills'
  );
  if (Number(existingSkills.rows[0]?.count ?? 0) === 0) {
    const skills = [
      // Programming
      ['Python', 'Programming', 'established', '', 1],
      ['C++', 'Programming', 'established', '', 2],
      ['JavaScript', 'Programming', 'established', '', 3],
      ['SQL', 'Programming', 'established', '', 4],
      // Data Science
      ['NumPy', 'Data Science', 'established', '', 5],
      ['Pandas', 'Data Science', 'established', '', 6],
      ['Matplotlib', 'Data Science', 'established', '', 7],
      ['Scikit-learn', 'Data Science', 'established', '', 8],
      ['Data Cleaning', 'Data Science', 'established', '', 9],
      ['Exploratory Data Analysis', 'Data Science', 'established', '', 10],
      // AI/ML
      ['Machine Learning', 'AI/ML', 'established', '', 11],
      ['Model Evaluation', 'AI/ML', 'established', '', 12],
      ['Classification', 'AI/ML', 'established', '', 13],
      ['Regression', 'AI/ML', 'established', '', 14],
      ['Feature Engineering', 'AI/ML', 'established', '', 15],
      ['Neural Networks', 'AI/ML', 'learning', 'Learning / In Progress', 16],
      // Web Development
      ['HTML', 'Web Development', 'established', '', 17],
      ['CSS', 'Web Development', 'established', '', 18],
      ['JavaScript (DOM & Web)', 'Web Development', 'established', '', 19],
      ['React', 'Web Development', 'learning', 'Learning / Expanding', 20],
      // Tools
      ['Git', 'Tools', 'established', '', 21],
      ['GitHub', 'Tools', 'established', '', 22],
      ['VS Code', 'Tools', 'established', '', 23],
      ['Jupyter Notebook', 'Tools', 'established', '', 24],
      ['Anaconda', 'Tools', 'established', '', 25],
    ] as const;

    for (const s of skills) {
      await db.query(
        'INSERT INTO skills (name, category, status, notes, sort_order) VALUES ($1,$2,$3,$4,$5)',
        [s[0], s[1], s[2], s[3], s[4]]
      );
    }
  }

  // 5. Seed Experience & Internships (Lawazia Tech & Ardent — zero fabricated dates)
  const existingExp = await db.query<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM experiences'
  );
  if (Number(existingExp.rows[0]?.count ?? 0) === 0) {
    await db.query(
      `INSERT INTO experiences (
        company, role, employment_type, location, duration, work_description,
        responsibilities, tech_stack, certificate_url, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        'Lawazia Tech',
        'Web Development Intern',
        'Internship',
        '[Add Location / Remote in Admin]',
        '[Add Internship Duration in Admin]',
        '[Editable in Admin] Completed web development internship building responsive frontend interfaces using HTML, CSS, and JavaScript.',
        JSON.stringify([
          '[Add verified responsibility 1 in Admin]',
          '[Add verified responsibility 2 in Admin]',
        ]),
        JSON.stringify(['HTML', 'CSS', 'JavaScript']),
        '',
        1,
      ]
    );

    await db.query(
      `INSERT INTO experiences (
        company, role, employment_type, location, duration, work_description,
        responsibilities, tech_stack, certificate_url, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        'Ardent',
        'AI/ML Intern',
        'Internship',
        '[Add Location / Remote in Admin]',
        '[Add Internship Duration in Admin]',
        '[Editable in Admin] Completed AI/ML internship focused on data preprocessing, supervised learning workflows, and model evaluation.',
        JSON.stringify([
          '[Add verified responsibility 1 in Admin]',
          '[Add verified responsibility 2 in Admin]',
        ]),
        JSON.stringify(['Python', 'Scikit-learn', 'Pandas', 'NumPy']),
        '',
        2,
      ]
    );
  }

  // 6. Seed Initial Projects (Credit Card Fraud Detection + Blockchain Transaction Analysis)
  const existingProjects = await db.query<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM projects'
  );
  if (Number(existingProjects.rows[0]?.count ?? 0) === 0) {
    await db.query(
      `INSERT INTO projects (
        slug, title, tagline, category, status, problem_statement, objectives,
        tech_stack, features, development_process, challenges, solutions, results,
        screenshot_urls, github_url, live_url, featured, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
      [
        'credit-card-fraud-detection',
        'Credit Card Fraud Detection',
        'Machine learning classification pipeline handling severe class imbalance with precision, recall, F1-score, and ROC-AUC evaluation.',
        'Machine Learning',
        'completed',
        'Credit card transaction datasets are heavily imbalanced—legitimate transactions vastly outnumber fraudulent ones—causing naive classifiers to miss fraud while optimizing raw accuracy.',
        JSON.stringify([
          'Perform Exploratory Data Analysis (EDA) to inspect transaction distributions and feature correlations.',
          'Preprocess and scale transaction features reliably without data leakage.',
          'Handle class imbalance and train a Logistic Regression classification model.',
          'Evaluate model behavior using confusion matrix, Precision, Recall, F1-score, and ROC-AUC.',
        ]),
        JSON.stringify([
          'Python',
          'Pandas',
          'NumPy',
          'Matplotlib',
          'Scikit-learn',
          'Logistic Regression',
          'Jupyter Notebook',
        ]),
        JSON.stringify([
          'Exploratory Data Analysis (EDA) & distribution visualizations',
          'Data preprocessing & train-test splitting',
          'Class imbalance handling workflow',
          'Logistic Regression baseline and tuned evaluation',
          'Confusion matrix, Precision, Recall, F1-score & ROC-AUC reporting',
        ]),
        'Started with structured EDA in Jupyter Notebook, followed by missing-value checks, feature scaling, class imbalance handling, Logistic Regression training, and comprehensive metric evaluation.',
        'Standard accuracy is misleading on highly imbalanced fraud datasets where predicting all transactions as legitimate still appears high-scoring.',
        'Applied class-imbalance handling and evaluated predictions specifically with Confusion Matrix, Precision, Recall, F1-score, and ROC-AUC curves.',
        '[Editable in Admin] Add exact verified Precision, Recall, F1-score, ROC-AUC numbers and screenshots from your notebook.',
        JSON.stringify([]),
        '',
        '',
        true,
        1,
      ]
    );

    await db.query(
      `INSERT INTO projects (
        slug, title, tagline, category, status, problem_statement, objectives,
        tech_stack, features, development_process, challenges, solutions, results,
        screenshot_urls, github_url, live_url, featured, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
      [
        'blockchain-transaction-analysis',
        'Blockchain Transaction Analysis',
        'Graph-based wallet analysis combining Node2Vec embeddings and HDBSCAN density clustering to uncover transaction communities and entity patterns.',
        'Data Science',
        'in_progress',
        'Public blockchain ledgers record millions of pseudonymous wallet-to-wallet transfers, making it difficult to identify related wallet entities and structural transaction communities.',
        JSON.stringify([
          'Model wallet-to-wallet transfers as a transaction relationship graph.',
          'Generate low-dimensional structural representations using Node2Vec embeddings.',
          'Discover variable-density wallet communities using HDBSCAN clustering.',
          'Analyze entity clustering patterns and transaction relationships.',
        ]),
        JSON.stringify([
          'Python',
          'Node2Vec',
          'HDBSCAN',
          'Pandas',
          'NumPy',
          'Matplotlib',
          'Graph Analysis',
        ]),
        JSON.stringify([
          'Entity clustering across pseudonymous addresses',
          'Wallet interaction and flow analysis',
          'Node2Vec graph embedding pipeline',
          'HDBSCAN unsupervised community detection',
          'Transaction relationship inspection',
        ]),
        'Constructing transaction graphs from wallet transfers, computing random-walk Node2Vec embeddings, and applying HDBSCAN to separate dense communities from noise wallets.',
        'Blockchain graphs exhibit highly skewed degree distributions and noisy isolated addresses that distort centroid-based clustering methods like K-Means.',
        'Using Node2Vec structural embeddings paired with HDBSCAN density-based clustering to detect communities without pre-specifying cluster counts.',
        '[In Progress — Editable in Admin] Document empirical cluster metrics, visualizations, and repository link as milestones complete.',
        JSON.stringify([]),
        '',
        '',
        true,
        2,
      ]
    );
  }

  // 7. Seed Certifications & Achievements Gallery (editable placeholders, zero fabricated dates)
  const existingCerts = await db.query<{ count: number | string }>(
    'SELECT COUNT(*) AS count FROM certifications'
  );
  if (Number(existingCerts.rows[0]?.count ?? 0) === 0) {
    const certs = [
      [
        'CodeWithHarry Data Science Course',
        'Course',
        'CodeWithHarry',
        '[Add Issue Date]',
        '',
        '',
        'Completed structured Data Science coursework covering Python, Pandas, NumPy, Matplotlib, and data analysis workflows.',
        1,
      ],
      [
        'Web Development Internship Certificate',
        'Internship',
        'Lawazia Tech',
        '[Add Issue Date]',
        '',
        '',
        'Internship certificate for Web Development (HTML, CSS, JavaScript). Upload certificate PDF/image in Admin.',
        2,
      ],
      [
        'AI/ML Internship Certificate',
        'Internship',
        'Ardent',
        '[Add Issue Date]',
        '',
        '',
        'Internship certificate for AI/ML. Upload certificate PDF/image in Admin.',
        3,
      ],
    ] as const;

    for (const c of certs) {
      await db.query(
        `INSERT INTO certifications (
          title, category, issuer, issue_date, document_url, verification_url, description, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]]
      );
    }
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  seedDatabase()
    .then(async () => {
      console.log('[seed] Ritesh Kumar portfolio database migrated and seeded.');
      await db.close();
    })
    .catch(async (err) => {
      console.error('[seed] Failed:', err);
      await db.close();
      process.exit(1);
    });
}
