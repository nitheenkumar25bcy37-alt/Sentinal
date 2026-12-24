# 🛡️ SENTINEL

### AI-Assisted Secure Software Development Lifecycle & Threat Modelling Platform

**Build Secure. From the First Requirement.**




\


---

## 📌 Overview

**SENTINEL** is an AI-assisted Secure Software Engineering platform designed to integrate security practices throughout the Software Development Life Cycle (SDLC).

Traditional software development often treats security as a final-stage activity, resulting in vulnerabilities, increased remediation costs and inadequate security requirements.

SENTINEL addresses this challenge by providing a centralized platform that helps developers identify security requirements, visualize software architectures, detect potential design-level threats, assess risks and manage security mitigations from the earliest stages of development.

The platform combines established security engineering methodologies with AI-assisted recommendations to encourage a **Security-by-Design** approach.

## 🎯 Problem Statement

Security vulnerabilities frequently originate during the requirements and design phases of software development. However, development teams often lack an integrated environment to identify threats, prioritize security requirements and evaluate architectural risks before implementation.

SENTINEL aims to bridge this gap by integrating security requirements engineering, threat modelling, risk assessment and security governance into a unified development platform.

## ✨ Key Features

### 1. 🔐 Project Management

- Create and manage software development projects.
- Maintain project-specific security information.
- Organize security requirements and architecture designs.
- Track project security progress.

### 2. 🤖 AI-Assisted Security Requirements Engineering

- Generate security requirements from project descriptions.
- Incorporate concepts from the SQUARE methodology.
- Categorize requirements based on security objectives.
- Prioritize requirements according to their importance.
- Allow users to review, modify and approve AI-generated suggestions.

### 3. 🏗️ Visual Software Architecture Designer

- Create software architecture diagrams using drag-and-drop components.
- Represent frontend applications, APIs, databases and external services.
- Define component relationships and data flows.
- Identify trust boundaries.
- Store and manage architecture designs.

### 4. 🔍 STRIDE-Based Threat Modelling

Identify potential architectural security threats using the STRIDE framework.

| Threat Category        | Description                                 |
| ---------------------- | ------------------------------------------- |
| Spoofing               | Impersonating legitimate users or systems   |
| Tampering              | Unauthorized modification of information    |
| Repudiation            | Denying actions without sufficient evidence |
| Information Disclosure | Exposure of sensitive information           |
| Denial of Service      | Disrupting system availability              |
| Elevation of Privilege | Obtaining unauthorized permissions          |

The platform provides potential threats and corresponding security control recommendations for developer review.

### 5. 📊 Security Risk Assessment

- Evaluate identified threats based on likelihood and impact.
- Calculate risk scores.
- Categorize risks according to severity.
- Prioritize critical security issues.
- Recommend appropriate mitigation strategies.

**Risk Calculation:**

Risk Score = Likelihood × Impact

Both parameters are evaluated on a scale of 1–5.

| Score | Risk Level |
| ----- | ---------- |
| 1–4   | Low        |
| 5–9   | Medium     |
| 10–16 | High       |
| 17–25 | Critical   |

### 6. 📈 Security Dashboard & Reporting

- Visualize project security status.
- Monitor identified threats and risk levels.
- Track security requirement approvals.
- Monitor mitigation progress.
- Generate downloadable security assessment reports.
- Maintain project security documentation.

## 🏛️ System Architecture

The proposed platform follows a modular client-server architecture.

```mermaid
flowchart TD
    A[User] --> B[Next.js Frontend]
    B --> C[FastAPI Backend]
    B --> D[Supabase Authentication]

    C --> E[Project Management]
    C --> F[Security Engine]
    C --> G[AI Integration]
    C --> H[Report Generator]

    F --> I[SQUARE Requirements]
    F --> J[STRIDE Threat Modelling]
    F --> K[Risk Assessment]

    G --> L[LLM API]

    E --> M[(PostgreSQL Database)]
    F --> M
    H --> N[PDF Reports]
```

## 🔄 Workflow

1. **Create Project:** Developers provide the software project description and technical details.
2. **Generate Requirements:** SENTINEL assists in identifying and prioritizing security requirements.
3. **Design Architecture:** Developers construct a visual representation of the software system.
4. **Identify Threats:** The threat modelling engine evaluates architectural components using STRIDE.
5. **Assess Risks:** Identified threats are evaluated according to likelihood and impact.
6. **Apply Mitigations:** Developers review and track recommended security controls.
7. **Generate Reports:** A consolidated security assessment report is generated.

## 🛠️ Technology Stack

| Component                  | Technology      |
| -------------------------- | --------------- |
| Frontend                   | Next.js         |
| Programming Language       | TypeScript      |
| UI Styling                 | Tailwind CSS    |
| UI Components              | shadcn/ui       |
| Architecture Visualization | React Flow      |
| Data Visualization         | Recharts        |
| Backend                    | Python, FastAPI |
| Database                   | PostgreSQL      |
| Authentication             | Supabase Auth   |
| AI Integration             | LLM API         |
| Data Validation            | Pydantic        |
| PDF Generation             | ReportLab       |
| Testing                    | Pytest, Postman |
| Version Control            | Git & GitHub    |
| Deployment                 | Vercel, Render  |

## 🔒 Security Principles

SENTINEL itself follows secure software engineering practices.

- Authentication and authorization.
- Role-based access control.
- Input validation and sanitization.
- Secure API communication using HTTPS.
- Secure database access and query handling.
- Environment-based secret management.
- Audit logging and accountability.
- Error handling without exposing sensitive information.
- Rate limiting and abuse prevention.
- Human validation of AI-generated security recommendations.

## 📂 Project Structure

```text
SENTINEL/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   │
│   ├── tests/
│   └── requirements.txt
│
├── docs/
│   ├── SRS.md
│   ├── architecture.md
│   ├── threat-model.md
│   └── diagrams/
│
├── .gitignore
└── README.md
```

*The directory structure represents the proposed organization and may evolve during development.*

## 🚀 Getting Started

### Prerequisites

Ensure that the following tools are installed:

- Node.js (LTS)
- Python 3.11+
- Git
- PostgreSQL or Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/SENTINEL.git

cd SENTINEL
```

### 2. Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

**Windows:**

```bash
venv\Scripts\activate
```

**Linux/macOS:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

### 4. Environment Configuration

Create a `.env` file using the following example:

```env
DATABASE_URL=your_database_url

SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key

LLM_API_KEY=your_llm_api_key

SECRET_KEY=your_secret_key
```

Never commit actual API keys, database credentials or other secrets to GitHub.

*Setup instructions will be updated as the implementation evolves.*

## 🗓️ Development Roadmap

The project follows an Agile development approach with four development sprints.

- [x] Project identification and planning
- [x] Initial technology stack selection
- [ ] SRS and security requirements documentation
- [ ] User authentication and project management
- [ ] AI-assisted security requirements generation
- [ ] Visual architecture designer
- [ ] STRIDE-based threat modelling
- [ ] Security risk assessment engine
- [ ] Mitigation tracking
- [ ] Security dashboard
- [ ] PDF security report generation
- [ ] Unit and integration testing
- [ ] Deployment and final evaluation

## 👥 Team Members

**Project Team – 4 Members**

| Member        | Role                                |
| ------------- | ----------------------------------- |
| Nitheen Kumar | Project Lead & Security Engineering |
| Member 2      | Frontend & UI/UX Development        |
| Member 3      | Backend & Database Development      |
| Member 4      | AI Integration & Quality Assurance  |

## 🎓 Academic Information

| Detail               | Description                 |
| -------------------- | --------------------------- |
| Course Code          | ICS226                      |
| Course Name          | Secure Software Engineering |
| Project Name         | SENTINEL                    |
| Development Approach | Agile                       |
| Team Size            | 4 Members                   |
| Development Duration | 30 Days                     |

## 🔮 Future Enhancements

- GitHub repository integration.
- Automated security scanning through established tools.
- Software Bill of Materials (SBOM) integration.
- CI/CD security validation.
- Dependency vulnerability analysis.
- Collaborative threat modelling.
- Advanced security analytics.
- Security compliance mapping.

## 🤝 Contributions

Contributions, suggestions and improvements are welcome.

For team development:

1. Create a feature branch.
2. Implement the assigned functionality.
3. Test the implementation.
4. Submit a pull request.
5. Review and merge after approval.

## 📄 License

This project is intended for academic and educational purposes.

Unless otherwise specified, it is distributed under the MIT License.

---

\<p align="center">   \<b>SENTINEL — Build Secure. From the First Requirement.\</b>   \<br>   Securing Software, One Design Decision at a Time. 🛡️ \</p>
