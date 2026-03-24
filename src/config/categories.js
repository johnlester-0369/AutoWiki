// Tech detection categories — each group covers related concepts so a single article title
// can match multiple dimensions (e.g., "AI programming tutorial" hits both AI and Programming).
// Kept in its own module so adding/removing a keyword or category never touches detection logic.
export const TECH_CATEGORIES = {
    "AI & Machine Learning": [
        "artificial intelligence", "machine learning", "deep learning", "neural network",
        "large language model", "llm", "generative ai", "chatbot", "computer vision",
        "natural language processing", "nlp", "reinforcement learning", "transformer"
    ],
    "Programming & Software": [
        "programming", "software", "algorithm", "compiler", "interpreter", "framework",
        "library", "api", "sdk", "open source", "developer", "coding", "debugger",
        "version control", "git", "devops", "continuous integration",
        "computer science", "software engineer"
    ],
    "Hardware & Systems": [
        "processor", "gpu", "cpu", "semiconductor", "microchip", "quantum computing",
        "embedded system", "fpga", "robotics", "autonomous",
        "tech", "computer", "electronic", "digital", "information technology"
    ],
    "Web & Cloud": [
        "cloud computing", "kubernetes", "docker", "serverless", "microservices",
        "web3", "blockchain", "cryptocurrency", "decentralized", "database", "cybersecurity"
    ],
    "Data Science": [
        "data science", "big data", "data engineering", "analytics", "visualization",
        "statistical model", "pandas", "tensorflow", "pytorch"
    ]
};
