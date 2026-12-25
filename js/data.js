// All portfolio content lives here. Edit this file to change what the site says.

export const PROFILE = {
  name: "Ziad Mohamed",
  role: "AI & ML engineer",
  tagline: "I build models that read brain signals, medical images and documents, and agents that check their own answers.",
  location: "Egypt",
  status: "Open to AI/ML roles and research collaborations",
  email: "ziad66elsayed@gmail.com",
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/ziad-mohamed777" },
    { label: "GitHub", url: "https://github.com/ziadmohamdd" },
    { label: "Google Scholar", url: "https://scholar.google.com/citations?user=SkpgHOAAAAAJ&hl=en" },
    { label: "IEEE", url: "https://authorprofile.ieee.org/author/141350858055407/dashboard" },
  ],
  bio: [
    "I'm studying Computer Science and Information Technology at the Egypt-Japan University of Science and Technology (E-JUST), with a minor in AI and data science, graduating in 2027.",
    "Most of my work sits where machine learning meets the body: decoding EEG into sentences, detecting seizures, classifying blood cells, and testing whether post-quantum cryptography can run on a cardiac patch.",
    "The rest is about making language models trustworthy: retrieval systems that cite their sources, and multi-agent pipelines that verify evidence before they recommend anything.",
    "I led an intern team building data pipelines at IBM, and trained at the University of Tokyo's Matsuo-Iwasawa Lab and at ITI. Away from the keyboard: table tennis, table football and chess.",
  ],
  facts: [
    ["Studying", "B.Sc. Computer Science and IT, minor in AI and data science, E-JUST, 2023 to 2027"],
    ["Focus", "EEG and biosignal deep learning, medical imaging, RAG, multi-agent LLM systems"],
    ["Research", "6 AI papers, 47 citations, h-index 3"],
    ["English", "C2 (EF SET, 2025), C1 (IELTS Academic 8.0, 2024)"],
  ],
  resume: "assets/Ziad_Mohamed_Resume.pdf",
};

export const SKILLS = [
  ["Languages", "Python, C++, C, SQL, R, MATLAB, Bash"],
  ["ML and AI", "PyTorch, TensorFlow, Keras, scikit-learn, Hugging Face, OpenCV, YOLO, LangGraph, LLM fine-tuning, RAG"],
  ["Data and backend", "ETL/ELT, pandas, NumPy, FastAPI, Power BI, MongoDB, PostgreSQL, MySQL, ChromaDB, BigQuery"],
  ["Cloud and tools", "AWS, GCP, Docker, Git, MLflow, Linux, LaTeX"],
];

export const PAPERS = [
  {
    title: "Enhancing Hydroponic Farming with Machine Learning: Growth Prediction and Anomaly Detection",
    authors: "A. Métwalli, O. Shalash, A. Elhefny, N. Rezk, F. El Gohary, O. El Hennawy, F. Akrab, A. Shawky, Z. Mohamed, et al.",
    venue: "Engineering Applications of Artificial Intelligence, vol. 157, 2025",
    cites: 33,
  },
  {
    title: "Bridging Gender Disparities in Mental Health: A Bilingual Large Language Model for Multilingual Therapeutic Chatbots",
    authors: "A. T. Elboardy, Z. Mohamed, G. Khoriba, T. Arafa, E. A. Rashed",
    venue: "22nd International Learning and Technology Conference (L&T), IEEE, 2025",
    cites: 11,
  },
  {
    title: "Epileptic Seizure Detection on CHB-MIT: Benchmarking Six Deep Architectures",
    authors: "Z. Mohamed, et al.",
    venue: "Accepted at the International Japan-Africa Conference on Electronics, Communications and Computations (JAC-ECC), 2026",
    cites: 0,
    note: "accepted",
  },
  {
    title: "Potato Leaf Diseases Detection Model for Precision Agriculture Using an Enhanced YOLO",
    authors: "S. Elghamrawy, Z. Mohamed",
    venue: "Innovative AI Technologies Driving Sustainable Farming (book chapter), 2026",
    cites: 3,
  },
  {
    title: "Securing the Heartbeat: An Estimation Study on the Feasibility of NIST Post-Quantum Cryptography on a Wearable Cardiac Patch",
    authors: "A. Tahan, E. Salah, O. Elnazly, Z. Mohamed, S. A. Elsagheer",
    venue: "Int. Conf. Advancements in Smart, Secure and Intelligent Computing (ASSIC), IEEE, 2026",
    cites: 0,
  },
  {
    title: "An Auto-Generated XAI-Based Lexicon Approach for Pseudo-Labeling Datasets in Sentiment Analysis Tasks",
    authors: "A. El-Sayed, A. Magdy, M. A. E. Haliem, Z. Mohamed, Z. Ahmed, A. Abdelmalak, et al.",
    venue: "Language Resources and Evaluation 60(3), 2026",
    cites: 0,
  },
];

const GH = "https://github.com/ziadmohamdd/";
const MAP = (repo) => `https://ziadmohamdd.github.io/${repo}/map/`;

export const PROJECT_GROUPS = [
  {
    name: "Brain and body",
    projects: [
      { name: "Neurotext", line: "Turning EEG recordings back into the sentences people were reading",
        body: "A reproducible EEG-to-sentence retrieval study on ZuCo 1.0 and 2.0, comparing statistical, CNN, self-supervised and frozen LaBraM representations. Built as one tested Python package that runs on a 4 GB GPU, CPU or Colab, with matched negative controls and robustness checks across 79 evaluation reports, and near-chance results reported honestly.",
        tags: ["PyTorch", "Pytest", "LaBraM", "ZuCo"], repo: "Neurotext-EEG-Representation-Learning", map: true },
      { name: "EEG seizure detection", line: "Six deep architectures, 664 recordings, 198 seizures",
        body: "Converted 664 multi-channel EDF recordings (256 Hz, 22 patients, 198 seizures) into band-power features across 18 bipolar channels, then benchmarked CNN, Conformer, BiLSTM and three hybrids across 36 trials, plus a paired ECG-input test. Paper accepted at JAC-ECC 2026.",
        tags: ["TensorFlow", "Keras", "MNE", "Conformer"], repo: "EEG-Seizure-Detection-CHB-MIT-Multi-Model-Pipeline", map: true },
      { name: "EEG person identification", line: "Recognising whose brain recording it is, across 109 people",
        body: "Band-pass filtering, 4-second windows turned into spectrograms, and a CNN + LSTM in PyTorch trained on the PhysioNet Motor Movement/Imagery dataset.",
        tags: ["PyTorch", "MNE", "CNN", "LSTM"], repo: "NN-project-EEG-Person-Identification-" },
      { name: "Blood cell anomaly detection", line: "CNN features fused with handcrafted texture features",
        body: "A preprocessing pipeline of CLAHE, median filtering, an FFT Butterworth high-pass filter and custom Otsu segmentation. Deep features from VGG16, ResNet50 and EfficientNetB0 fused with LBP and GLCM texture features, reduced with PCA and SelectKBest, and classified into four cell types with SVM, KNN and Random Forest.",
        tags: ["Keras", "OpenCV", "scikit-learn"], repo: "Hybrid-CNN-and-Handcrafted-Feature-Fusion-for-Blood-Cell-Anomaly-Detection" },
      { name: "PimaLens", line: "Diabetes screening from four routine measurements, without leakage",
        body: "A data-provenance audit, nested cross-validation, 11 dimensionality-reduction methods, and genetic-algorithm vs binary PSO feature selection checked against the exhaustive optimum. Cross-validated AUC 0.846.",
        tags: ["scikit-learn", "Genetic algorithms", "PSO", "UMAP"], repo: "PimaLens" },
      { name: "Post-quantum crypto on a cardiac patch", line: "NIST FIPS 203, 204 and 205 on a Cortex-M4 heart monitor",
        body: "With my co-authors, evaluated ML-KEM-768, ML-DSA-65 and SLH-DSA-128s for a BLE cardiac patch on a Nordic nRF52840 running on a coin cell. Latency, energy, RAM and bandwidth estimated with liboqs and a pqm4-calibrated model over 1,000 trials per algorithm. ML-DSA-65 signs a packet in about 148 ms; SLH-DSA-128s needs 61 s. Published at IEEE ASSIC 2026.",
        tags: ["C", "Python", "liboqs", "nRF52840"], repo: "nist-pqc-evaluation", map: true },
    ],
  },
  {
    name: "LLMs and agents",
    projects: [
      { name: "EGX evidence verification", line: "An evidence verifier for LLM stock advice: in pilot runs, no wrong cited figure got past it",
        body: "Tests whether an evidence verifier cuts wrong financial claims in LLM advice on Egyptian Exchange stocks, across four LangGraph setups: one agent or a three-agent team, each with the verifier on or off. The verifier checks every cited figure, allows one revision, then drops unsupported claims. Includes a reader for Arabic and English financial PDFs. In pilot runs on 12 cases, no wrong cited figure got past the verifier, while a single agent without it got up to 18.6% wrong.",
        tags: ["LangGraph", "Gemini", "OpenRouter", "EasyOCR", "Pytest"], repo: "EGX-Evidence-Verification", map: true },
      { name: "AskMIT", line: "A university assistant that answers from 1,264 documents, with citations",
        body: "Collected, cleaned and chunked 1,264 documents, embedded them with Sentence Transformers into a persistent ChromaDB store, and answers with a local LLM through Ollama, showing the sources behind every answer. Retrieval and generation run as services behind FastAPI, with health monitoring, a Streamlit chat interface and Pytest API tests.",
        tags: ["RAG", "ChromaDB", "FastAPI", "Ollama", "Pytest"], repo: "AskMIT-RAG-Assistant-for-MIT-Documents.", map: true },
    ],
  },
  {
    name: "Decision making",
    projects: [
      { name: "Graph RL job-shop scheduling", line: "A scheduler that adapts when machines break down",
        body: "Self-adaptive graph reinforcement learning, a heterogeneous GNN with PPO, for dynamic job-shop scheduling under breakdowns, uncertain processing times and urgent arrivals.",
        tags: ["PyTorch Geometric", "PPO", "GNN"], repo: "Graph-RL-Dynamic-Job-Shop-Scheduling" },
      { name: "Snakes and ladders RL", line: "Tabular vs deep RL on a game with chosen dice and shields",
        body: "Q-Learning, SARSA, DQN, PPO and A2C on a custom Gymnasium environment with chosen or random dice, a snake shield, two-player races and dynamic boards, benchmarked against BFS and value iteration.",
        tags: ["Gymnasium", "Stable-Baselines3", "PyTorch"], repo: "snakes-ladders-rl", map: true },
      { name: "Adversarial attacks", line: "Fooling CIFAR-10 classifiers with evolved black-box attacks",
        body: "Black-box adversarial attacks and robustness evaluation using genetic algorithms, genetic programming and ensemble learning.",
        tags: ["TensorFlow", "Genetic programming"], repo: "Adversarial-Attacks-and-Robustness-Evaluation" },
      { name: "CSP timetable", line: "University timetabling as a constraint satisfaction problem",
        body: "Assigns courses to time slots, rooms and instructors while respecting every physical limit and rule, with a Streamlit interface.",
        tags: ["Python", "CSP", "Streamlit"], repo: "CSP-timetable-project" },
    ],
  },
  {
    name: "Computer vision",
    projects: [
      { name: "Cornea", line: "Real-time aerial tracking at 12.57 ms per frame (team, Kaggle)",
        body: "Fine-tuned ORTrack, an occlusion-robust vision transformer tracker, in three stages on the MTC-AIC4 competition data, VisDrone-SOT and UAV123, reaching 0.7538 on the public leaderboard. Small enough for real time: 8.08M parameters, 2.39 GFLOPs, 12.57 ms per frame on a laptop RTX 3050 Ti. Packaged in Docker.",
        tags: ["PyTorch", "ORTrack", "Docker"], repo: "Cornea", map: true },
      { name: "Handwritten digits", line: "A CNN for MNIST with augmentation and error analysis",
        body: "Preprocessing, augmentation, early stopping, and evaluation with a confusion matrix. Built for the CodeAlpha ML internship.",
        tags: ["TensorFlow", "CNN"], repo: "Handwritten-Character-Recognition" },
    ],
  },
  {
    name: "Data pipelines",
    projects: [
      { name: "IMDb Top 250 pipeline", line: "Scrape, clean, store and mine the IMDb Top 250",
        body: "requests and BeautifulSoup scraping, SQLite storage, then Apriori association rules, K-Means clustering and a Random Forest, with visual reports.",
        tags: ["BeautifulSoup", "SQLite", "scikit-learn"], repo: "End-to-End-Web-Scraping-Data-Mining-Pipeline-IMDB-movies-" },
      { name: "Books to Scrape pipeline", line: "The same pipeline on a book catalogue, predicting price bands",
        body: "Scraping, cleaning and SQLite storage, then association rules, clustering and a Random Forest that predicts each book's price band.",
        tags: ["BeautifulSoup", "SQLite", "pandas"], repo: "End-to-End-Web-Scraping-Data-Mining-Pipeline-Books.ToScrape-" },
      { name: "Solar energy potential", line: "Which classifier best predicts solar potential in Aswan?",
        body: "Logistic regression, KNN, decision trees, naive Bayes and an MLP compared on Aswan weather data.",
        tags: ["scikit-learn", "Classification"], repo: "Predicting-Solar-Energy-Potential-Using-Machine-Learning" },
    ],
  },
].map((g) => ({
  ...g,
  projects: g.projects.map((p) => ({ ...p, code: GH + p.repo, mapUrl: p.map ? MAP(p.repo) : null })),
}));

export const EXPERIENCE = [
  { when: "Jul to Sep 2025", role: "Data engineer intern, team lead", org: "IBM", where: "Egypt", media: ["ibm-verification", "ibm-orientation"],
    text: "Led a cross-functional intern team on a data integration project. Built ETL/ELT pipelines in Python and SQL feeding one reporting layer, designed and ran a NoSQL database, added data-quality checks and logging, and built Power BI dashboards for the marketing and software teams." },
  { when: "Aug to Sep 2026", role: "AI engineer intern", org: "Information Technology Institute (ITI)", where: "Alexandria, Egypt (remote)", media: ["iti-certificate", "iti-ceremony"],
    text: "Intensive applied AI program: Python pipelines, YOLO object detection, NLP applications, LLMs and RAG, finished with an end-to-end capstone project." },
  { when: "Apr to Aug 2026", role: "Data science program", org: "Matsuo-Iwasawa Lab, University of Tokyo", where: "Remote, GCI World", media: ["utokyo-gci"],
    text: "A five-month program from the lab at the Graduate School of Engineering, covering the theory and practice of data science. Passed the final assessment." },
  { when: "Jul 2025", role: "Summer intern, The Green Leap", org: "CIB Egypt", where: "Hybrid", media: ["cib-green-leap"],
    text: "One-month summer internship on sustainable finance and ESG, focused on using data for social good and on how AI can power new solutions in the field." },
  { when: "Nov 2024 to May 2025", role: "Data scientist trainee", org: "Digital Egypt Pioneers Initiative (DEPI)", where: "Ministry of Communications and IT", media: ["depi-certificate"],
    text: "National program covering data science, machine learning and applied AI." },
];

export const HONORS = [
  ["Research Science Institute", "Research scholar at MIT", "2022"],
  ["MIT $100K Entrepreneurship Competition", "International finalist", "2024"],
  ["Intel ISEF", "National finalist", "2022", "esef"],
  ["Diamond Challenge", "3rd place internationally", "2022"],
  ["Yale Young Global Scholars", "Ambassador", "2022", "yygs"],
  ["John Bowman Memorial Contest", "1st place, Harvard Alumni GlobalWE", "2022"],
  ["International Youth Math Challenge", "Bronze honour", "2022", "iymc"],
  ["GRC Social Impact Essay", "Top 10", "2023"],
];

export const BEYOND = [
  { name: "Leading and teaching", items: [
    "Speaker on getting started in AI, CPC E-JUST",
    ["Leadership program, Aspire Institute, 2025", "aspire-leadership"],
    "Organizing committee, IEEE E-JUST Student Branch, 2024",
    ["Mentor and researcher, New York Academy of Sciences, 2021", "nyas-junior-academy"],
  ]},
  { name: "Volunteering", items: [
    "Teaching staff, UNICEF",
    "Childcare, Go Overseas",
    "Volunteer, Resala Charity Organization",
  ]},
  { name: "Building ventures", items: [
    ["Startup from idea to MVP, LaunchX, 2022", "launchx"],
    ["Investment banking job simulation, Forage, 2025", "forage-investment-banking"],
  ]},
  { name: "Writing and culture", items: [
    ["International Japanese Studies summer program, Meijo University, 2025", "meijo-summer"],
    "Scientific and creative writing program, Scrivener, 2024",
    "Competitive College Club, EducationUSA, 2022",
  ]},
  { name: "Courses and certificates", items: [
    ["IELTS Academic, overall band 8.0, English level C1, 2024", "ielts"],
    ["EF SET English Certificate, C2, 2025", "efset-english"],
    ["Algebra 4.5 Level 4, AwesomeMath, 2025", "algebra"],
    ["Introduction to Modern AI, Cisco, 2025", "cisco-ai"],
    ["Introduction to Data Science, Cisco, 2025", "cisco-data-science"],
    ["Python Essentials 1, Cisco, 2025", "cisco-python"],
    ["Python Programming Basics, MaharaTech (ITI), 2025", "mahara-python"],
    ["PowerPoint Specialist, Microsoft Office Training, 2022", "microsoft-powerpoint"],
    ["TOFAS Mathematics, Level 3, 2021", "tofas"],
    ["International Online Physics Brawl, Charles University, 2020", "fykos"],
  ]},
];

// Certificates and photos from LinkedIn, in assets/certificates (<id>.webp, <id>-thumb.webp).
// kind "photo" is a picture of the moment rather than the paper itself.
export const CERT_GROUPS = [
  { name: "Internships and programs", items: [
    { id: "iti-certificate", title: "Applied AI Development, Level 2", by: "Information Technology Institute", when: "Sep 2026" },
    { id: "iti-ceremony", title: "Receiving the ITI certificate", by: "Information Technology Institute", when: "Sep 2026", kind: "photo" },
    { id: "utokyo-gci", title: "GCI World, data science", by: "Matsuo-Iwasawa Lab, University of Tokyo", when: "Aug 2026" },
    { id: "ibm-verification", title: "Internship verification letter, Data Engineer, Data Integration Intern", by: "IBM Egypt", when: "Sep 2025", label: "View verification letter" },
    { id: "ibm-orientation", title: "Orientation day at IBM", by: "IBM Egypt", when: "Jul 2025", kind: "photo" },
    { id: "cib-green-leap", title: "The Green Leap summer internship", by: "CIB Egypt", when: "Jul 2025" },
    { id: "aspire-leadership", title: "Aspire Leaders Program", by: "Aspire Institute", when: "Aug 2025" },
    { id: "meijo-summer", title: "Online Summer Program", by: "Meijo University", when: "Aug 2025" },
    { id: "depi-certificate", title: "DEPI Data scientist", by: "Digital Egypt Pioneers Initiative (DEPI)", when: "Nov 2024 to May 2025" }
  ]},
  { name: "Courses and tests", items: [
    { id: "ielts", title: "IELTS Academic, overall 8.0 (C1)", by: "British Council", when: "Oct 2024" },
    { id: "cisco-ai", title: "Introduction to Modern AI", by: "Cisco Networking Academy", when: "Jul 2025" },
    { id: "cisco-data-science", title: "Introduction to Data Science", by: "Cisco Networking Academy", when: "Jul 2025" },
    { id: "cisco-python", title: "Python Essentials 1", by: "Cisco and OpenEDG Python Institute", when: "Mar 2025" },
    { id: "mahara-python", title: "Python Programming Basics", by: "Mahara-Tech, ITI", when: "Aug 2025" },
    { id: "forage-investment-banking", title: "Investment Banking Job Simulation", by: "J.P. Morgan on Forage", when: "Aug 2025" },
    { id: "algebra", title: "Algebra 4.5, Level 4", by: "AwesomeMath", when: "Aug 2025" },
    { id: "microsoft-powerpoint", title: "Microsoft Office Specialist, PowerPoint", by: "Microsoft", when: "Mar 2022" },
    { id: "efset-english", title: "EF SET English, C2 Proficient", by: "EF SET", when: "Jun 2025" },
  ]},
  { name: "Programs before university", items: [
    { id: "yygs", title: "Yale Young Global Scholars", by: "Yale University", when: "Jul 2022" },
    { id: "launchx", title: "LaunchX summer program, cofounder of Attuned", by: "LaunchX", when: "2022" },
    { id: "nyas-junior-academy", title: "Mentor, The Junior Academy", by: "The New York Academy of Sciences", when: "2021 to 2022" },
  ]},
  { name: "Competitions", items: [
    { id: "esef", title: "Egypt Science and Engineering Fair, the national ISEF round", by: "Ministry of Education, Egypt", when: "2022" },
    { id: "iymc", title: "International Youth Math Challenge, Bronze Honour", by: "IYMC", when: "Dec 2022" },
    { id: "tofas", title: "TOFAS Mathematics, Level 3", by: "SPRIX", when: "Jun 2021" },
    { id: "fykos", title: "Online Physics Brawl, team certificate", by: "FYKOS, Charles University", when: "Nov 2020" },
  ]},
];
