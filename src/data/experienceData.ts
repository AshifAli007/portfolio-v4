// data/experienceData.ts
export type ExperienceItem = {
    id: number;
    company: string;
    jobtitle: string;
    startYear: string;
    endYear: string;
    href?: string;
    summary: string;
    skills: string[];
};

export const experienceData: ExperienceItem[] = [
    {
        id: 0,
        company: "Liberate",
        jobtitle: "AI Agent Engineer",
        startYear: "Oct 2025",
        endYear: "Oct 2026",
        href: "#",
        summary:
            "Technical owner for 7 P&C insurance carrier accounts. Designed, shipped and operated 10+ production voice agents (single- and multi-agent) for FNOL intake, FNOL-to-digital deflection, claim status and policy servicing, handling 1,100+ live calls/day and resolving 45–75% of calls end-to-end with no human handoff. Architected greeter → coordinator → specialist orchestration with LLM tool-calling, XState state-machine routing, slot-filling and compliance guardrails. Gated every release on SimCity, a LiveKit-based simulator where an LLM caller talks to the real agent (20–25 scenario evals per agent), and scored every live call for task success and hallucination with truth guards. Built an LLM-assisted agent-build workflow that cut new-agent build time from 8–10 days to under 1 day (10x), shipped Guidewire ClaimCenter/PolicyCenter integrations, and built RPA browser automation where no API existed.",
        skills: [
            "Multi-Agent Orchestration",
            "LLM Tool-Calling",
            "Voice AI",
            "LLM Evals",
            "Guardrails",
            "MCP",
            "OpenAI Agents SDK",
            "LiveKit",
            "Twilio",
            "ElevenLabs",
            "XState",
            "TypeScript",
            "Python",
            "AWS",
            "Guidewire",
        ],
    },
    {
        id: 1,
        company: "BigCommerce",
        jobtitle: "AWS Integration Engineer",
        startYear: "May 2024",
        endYear: "Dec 2024",
        href: "#",
        summary:
            "Built serverless APIs with API Gateway, Step Functions, Lambda and S3 (plus Route53 and CloudWatch), defined as infrastructure-as-code in AWS CDK (Python), to create and sync records in Salesforce. Implemented bidirectional Salesforce sync with EventBridge, AppFlow and Apex Triggers, improving data consistency and operational reliability by 50%.",
        skills: [
            "AWS Lambda",
            "API Gateway",
            "Step Functions",
            "S3",
            "EventBridge",
            "AppFlow",
            "CloudWatch",
            "AWS CDK",
            "Python",
            "Salesforce (Apex)",
        ],
    },
    {
        id: 2,
        company: "Dell Technologies",
        jobtitle: "Software Engineer",
        startYear: "Jan 2023",
        endYear: "Jul 2023",
        href: "#",
        summary:
            "Built UI components for the microfrontend apps of Dell's customer-facing product, Lightning, contributing to a 40% lift in user engagement. Fixed WCAG accessibility issues across customer-facing components and root-caused 10+ production bugs, shipping fixes within the sprint.",
        skills: [
            "React",
            "TypeScript",
            "Zustand",
            "Web Components",
            "Webpack",
            "Jest",
            "Accessibility (WCAG)",
            "Microfrontends",
        ],
    },
    {
        id: 3,
        company: "Amantya Technologies",
        jobtitle: "Full-stack Software Engineer",
        startYear: "Jan 2021",
        endYear: "Dec 2022",
        href: "#",
        summary:
            "Built frontend and backend applications for telecom clients to analyze cell-tower data and plan stable networks. Optimized PostgreSQL queries for high-volume geospatial inserts and updates, improving database performance by 30%, and built microservices and REST/SOAP web services to monitor tower data, cutting API response time by 60%.",
        skills: [
            "React",
            "TypeScript",
            "Zustand",
            "Python",
            "Django",
            "PostgreSQL",
            "MongoDB",
            "Microservices",
            "REST/SOAP",
        ],
    },
    {
        id: 4,
        company: "Bosler",
        jobtitle: "Front-End Software Engineer (Internship)",
        startYear: "May 2020",
        endYear: "Dec 2020",
        href: "#",
        summary:
            "Built data-heavy visualizations for millions of points and incorporated accessibility feedback, improving usability ~15% for key workflows.",
        skills: ["React", "Redux", "JavaScript", "Three.js", "D3", "Accessibility"],
    },
    {
        id: 5,
        company: "Global IT Staffing (GITS)",
        jobtitle: "Node.js Back-End Developer (Contract)",
        startYear: "May 2018",
        endYear: "Apr 2020",
        href: "#",
        summary:
            "Owned high-throughput APIs with a robust auth model and a test suite reaching ~95% coverage, cutting bug rates and keeping releases steady.",
        skills: ["Node.js", "Express", "Fastify", "REST APIs", "Passport.js", "JWT", "Jest", "Mocha"],
    },
];
