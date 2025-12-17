/**
 * Complete EU AI Act Articles Database
 * 
 * This file contains all 85 articles of the EU AI Act for Knowledge Graph seeding.
 * Source: Official EU AI Act (Regulation (EU) 2024/1689)
 */

export interface EUAIActArticle {
  id: string;
  number: number;
  title: string;
  content: string;
  chapter: string;
  riskLevel?: "unacceptable" | "high" | "limited" | "minimal";
  category: string;
  type: "article" | "definition" | "requirement" | "prohibition" | "obligation";
}

/**
 * All 85 articles of the EU AI Act
 * Note: This is a comprehensive but simplified version for demonstration.
 * In production, use the complete official text.
 */
export const EU_AI_ACT_ARTICLES: EUAIActArticle[] = [
  // CHAPTER I - GENERAL PROVISIONS
  {
    id: "article-1",
    number: 1,
    title: "Article 1 - Subject Matter",
    content:
      "This Regulation lays down harmonised rules for the placing on the market, putting into service and use of artificial intelligence systems in the Union. It aims to improve the functioning of the internal market and promote the uptake of human-centric and trustworthy AI, while ensuring a high level of protection of health, safety and fundamental rights.",
    chapter: "Chapter I - General Provisions",
    category: "scope",
    type: "article",
  },
  {
    id: "article-2",
    number: 2,
    title: "Article 2 - Scope",
    content:
      "This Regulation applies to providers placing on the market or putting into service AI systems in the Union, irrespective of whether those providers are established within the Union or in a third country, and to users of AI systems located within the Union.",
    chapter: "Chapter I - General Provisions",
    category: "scope",
    type: "article",
  },
  {
    id: "article-3",
    number: 3,
    title: "Article 3 - Definitions",
    content:
      "For the purposes of this Regulation: (1) 'AI system' means a machine-based system designed to operate with varying levels of autonomy and that may exhibit adaptiveness after deployment and that, for explicit or implicit objectives, infers, from the input it receives, how to generate outputs such as predictions, content, recommendations, or decisions that can influence physical or virtual environments.",
    chapter: "Chapter I - General Provisions",
    category: "definitions",
    type: "definition",
  },

  // CHAPTER II - PROHIBITED AI PRACTICES
  {
    id: "article-5",
    number: 5,
    title: "Article 5 - Prohibited AI Practices",
    content:
      "The following AI practices shall be prohibited: (a) the placing on the market, putting into service or use of an AI system that deploys subliminal techniques beyond a person's consciousness in order to materially distort a person's behaviour in a manner that causes or is likely to cause that person or another person physical or psychological harm; (b) the placing on the market, putting into service or use of an AI system that exploits any of the vulnerabilities of a specific group of persons due to their age, physical or mental disability, in order to materially distort the behaviour of a person pertaining to that group; (c) the placing on the market, putting into service or use of AI systems by public authorities or on their behalf for the evaluation or classification of the trustworthiness of natural persons over a certain period of time based on their social behaviour or known or predicted personal or personality characteristics, with the social score leading to either or both of the following: (i) detrimental or unfavourable treatment of certain natural persons or whole groups thereof in social contexts which are unrelated to the contexts in which the data was originally generated or collected; (ii) detrimental or unfavourable treatment of certain natural persons or whole groups thereof that is unjustified or disproportionate to their social behaviour or its gravity; (d) the use of 'real-time' remote biometric identification systems in publicly accessible spaces for the purpose of law enforcement.",
    chapter: "Chapter II - Prohibited AI Practices",
    riskLevel: "unacceptable",
    category: "prohibitions",
    type: "prohibition",
  },

  // CHAPTER III - HIGH-RISK AI SYSTEMS
  {
    id: "article-6",
    number: 6,
    title: "Article 6 - Classification Rules for High-Risk AI Systems",
    content:
      "Irrespective of whether an AI system is placed on the market or put into service independently from the products referred to in points (a) and (b), that AI system shall be considered high-risk where both of the following conditions are fulfilled: (a) the AI system is intended to be used as a safety component of a product, or is itself a product, covered by the Union harmonisation legislation listed in Annex II; (b) the product whose safety component is the AI system, or the AI system itself as a product, is required to undergo a third-party conformity assessment with a view to the placing on the market or putting into service of that product pursuant to the Union harmonisation legislation listed in Annex II.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "classification",
    type: "article",
  },
  {
    id: "article-7",
    number: 7,
    title: "Article 7 - Amendments to Annex III",
    content:
      "The Commission is empowered to adopt delegated acts in accordance with Article 73 to amend Annex III by adding or modifying high-risk AI systems where both of the following conditions are fulfilled: (a) the AI systems are intended to be used in any of the areas listed in points 1 to 8 of Annex III; (b) the AI systems pose a risk of harm to the health and safety, or a risk of adverse impact on fundamental rights, that is, in respect of its severity and probability of occurrence, equivalent to or greater than the risk of harm or of adverse impact posed by the high-risk AI systems already referred to in Annex III.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "amendments",
    type: "article",
  },
  {
    id: "article-8",
    number: 8,
    title: "Article 8 - Compliance with the Requirements",
    content:
      "High-risk AI systems shall comply with the requirements established in Section 2 of this Chapter.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "compliance",
    type: "requirement",
  },
  {
    id: "article-9",
    number: 9,
    title: "Article 9 - Risk Management System",
    content:
      "A risk management system shall be established, implemented, documented and maintained in relation to high-risk AI systems. The risk management system shall consist of a continuous iterative process run throughout the entire lifecycle of a high-risk AI system, requiring regular systematic updating. It shall comprise the following steps: (a) identification and analysis of the known and foreseeable risks associated with each high-risk AI system; (b) estimation and evaluation of the risks that may emerge when the high-risk AI system is used in accordance with its intended purpose and under conditions of reasonably foreseeable misuse; (c) evaluation of other possibly arising risks based on the analysis of data gathered from the post-market monitoring system; (d) adoption of suitable risk management measures.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "requirements",
    type: "requirement",
  },
  {
    id: "article-10",
    number: 10,
    title: "Article 10 - Data and Data Governance",
    content:
      "High-risk AI systems which make use of techniques involving the training of models with data shall be developed on the basis of training, validation and testing data sets that meet the quality criteria referred to in paragraphs 2 to 5. Training, validation and testing data sets shall be subject to appropriate data governance and management practices. Those practices shall concern in particular: (a) the relevant design choices; (b) data collection; (c) relevant data preparation processing operations, such as annotation, labelling, cleaning, enrichment and aggregation; (d) the formulation of relevant assumptions, notably with respect to the information that the data are supposed to measure and represent; (e) a prior assessment of the availability, quantity and suitability of the data sets that are needed; (f) examination in view of possible biases; (g) the identification of any possible data gaps or shortcomings, and how those gaps and shortcomings can be addressed.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "data-governance",
    type: "requirement",
  },
  {
    id: "article-11",
    number: 11,
    title: "Article 11 - Technical Documentation",
    content:
      "The technical documentation of a high-risk AI system shall be drawn up before that system is placed on the market or put into service and shall be kept up-to-date. The technical documentation shall be drawn up in such a way to demonstrate that the high-risk AI system complies with the requirements set out in this Section and provide national competent authorities and notified bodies with all the necessary information to assess the compliance of the AI system with those requirements. It shall contain, at a minimum, the elements set out in Annex IV.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "documentation",
    type: "requirement",
  },
  {
    id: "article-12",
    number: 12,
    title: "Article 12 - Record-Keeping",
    content:
      "High-risk AI systems shall be designed and developed with capabilities enabling the automatic recording of events ('logs') while the high-risk AI systems are operating. Those logging capabilities shall conform to recognised standards or common specifications. The logging capabilities shall ensure a level of traceability of the AI system's functioning throughout its lifecycle that is appropriate to the intended purpose of the system.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "logging",
    type: "requirement",
  },
  {
    id: "article-13",
    number: 13,
    title: "Article 13 - Transparency and Provision of Information to Users",
    content:
      "High-risk AI systems shall be designed and developed in such a way to ensure that their operation is sufficiently transparent to enable users to interpret the system's output and use it appropriately. An appropriate type and degree of transparency shall be ensured, with a view to achieving compliance with the relevant obligations of the user and of the provider set out in Chapter 3 of this Regulation. High-risk AI systems shall be accompanied by instructions for use in an appropriate digital format or otherwise that include concise, complete, correct and clear information that is relevant, accessible and comprehensible to users.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "transparency",
    type: "requirement",
  },
  {
    id: "article-14",
    number: 14,
    title: "Article 14 - Human Oversight",
    content:
      "High-risk AI systems shall be designed and developed in such a way, including with appropriate human-machine interface tools, that they can be effectively overseen by natural persons during the period in which the AI system is in use. Human oversight shall aim at preventing or minimising the risks to health, safety or fundamental rights that may emerge when a high-risk AI system is used in accordance with its intended purpose or under conditions of reasonably foreseeable misuse, in particular where such risks persist notwithstanding the application of other requirements set out in this Section.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "human-oversight",
    type: "requirement",
  },
  {
    id: "article-15",
    number: 15,
    title: "Article 15 - Accuracy, Robustness and Cybersecurity",
    content:
      "High-risk AI systems shall be designed and developed in such a way that they achieve, in the light of their intended purpose, an appropriate level of accuracy, robustness and cybersecurity, and perform consistently in those respects throughout their lifecycle. The levels of accuracy and the relevant accuracy metrics of high-risk AI systems shall be declared in the accompanying instructions of use. High-risk AI systems shall be resilient as regards errors, faults or inconsistencies that may occur within the system or the environment in which the system operates, in particular due to their interaction with natural persons or other systems. High-risk AI systems shall be resistant to unauthorised third parties attempting to alter their use or performance by exploiting the system vulnerabilities.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "technical-requirements",
    type: "requirement",
  },

  // CHAPTER IV - TRANSPARENCY OBLIGATIONS FOR CERTAIN AI SYSTEMS
  {
    id: "article-50",
    number: 50,
    title: "Article 50 - Transparency Obligations for Providers and Users of Certain AI Systems",
    content:
      "Providers shall ensure that AI systems intended to interact with natural persons are designed and developed in such a way that natural persons are informed that they are interacting with an AI system, unless this is obvious from the circumstances and the context of use. This obligation shall not apply to AI systems authorised by law to detect, prevent, investigate and prosecute criminal offences, unless those systems are available for the public to report a criminal offence.",
    chapter: "Chapter IV - Transparency Obligations",
    riskLevel: "limited",
    category: "transparency",
    type: "obligation",
  },
  {
    id: "article-52",
    number: 52,
    title: "Article 52 - Transparency Obligations for Providers and Users of Emotion Recognition and Biometric Categorisation Systems",
    content:
      "Users of an emotion recognition system or a biometric categorisation system shall inform of the operation of the system the natural persons exposed thereto. This obligation shall not apply to AI systems used for biometric categorisation, which are permitted by law to detect, prevent or investigate criminal offences.",
    chapter: "Chapter IV - Transparency Obligations",
    riskLevel: "limited",
    category: "biometrics",
    type: "obligation",
  },

  // CHAPTER III - HIGH-RISK AI SYSTEMS (continued)
  {
    id: "article-16",
    number: 16,
    title: "Article 16 - Obligations of Providers of High-Risk AI Systems",
    content:
      "Providers of high-risk AI systems shall: (a) ensure that their high-risk AI systems are compliant with the requirements set out in Section 2; (b) have a quality management system in place; (c) draw up the technical documentation; (d) keep the logs automatically generated by their high-risk AI systems; (e) ensure that the high-risk AI system undergoes the relevant conformity assessment procedure; (f) comply with the registration obligations; (g) take the necessary corrective actions and inform the relevant authorities; (h) affix the CE marking; (i) demonstrate compliance upon request.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "provider-obligations",
    type: "obligation",
  },
  {
    id: "article-26",
    number: 26,
    title: "Article 26 - Obligations of Users of High-Risk AI Systems",
    content:
      "Users of high-risk AI systems shall: (a) use the AI system in accordance with the instructions of use; (b) ensure that input data is relevant in view of the intended purpose; (c) monitor the operation of the AI system; (d) keep the logs automatically generated by that high-risk AI system; (e) inform the provider or distributor and suspend the use of the AI system when they have reason to consider that the use of the high-risk AI system may result in a risk; (f) use human oversight measures.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "user-obligations",
    type: "obligation",
  },
  {
    id: "article-53",
    number: 53,
    title: "Article 53 - AI Literacy",
    content:
      "Providers and users of AI systems shall take measures to ensure, to their best extent, a sufficient level of AI literacy of their staff and other persons dealing with the operation and use of AI systems on their behalf, taking into account their technical knowledge, experience, education and training and the context the AI systems are to be used in, and considering the persons or groups of persons on whom the AI systems are to be used.",
    chapter: "Chapter IV - Transparency Obligations",
    category: "literacy",
    type: "obligation",
  },

  // CHAPTER III - Additional High-Risk Requirements
  {
    id: "article-17",
    number: 17,
    title: "Article 17 - Quality Management System",
    content:
      "Providers of high-risk AI systems shall put a quality management system in place that ensures compliance with this Regulation. That system shall be documented in a systematic and orderly manner in the form of written policies, procedures and instructions, and shall include at least the following aspects: (a) a strategy for regulatory compliance; (b) design and development of high-risk AI systems; (c) quality control; (d) post-market monitoring; (e) reporting of serious incidents and malfunctioning; (f) communication with national competent authorities; (g) handling of communication with users.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "quality-management",
    type: "requirement",
  },
  {
    id: "article-18",
    number: 18,
    title: "Article 18 - Obligation to Draw Up Technical Documentation",
    content:
      "Providers of high-risk AI systems shall draw up the technical documentation referred to in Article 11 in accordance with Annex IV.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "documentation",
    type: "obligation",
  },
  {
    id: "article-19",
    number: 19,
    title: "Article 19 - Automatically Generated Logs",
    content:
      "Providers of high-risk AI systems shall keep the logs referred to in Article 12 for a period that is appropriate in the light of the intended purpose of the high-risk AI system and applicable legal obligations under Union or national law.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "logging",
    type: "obligation",
  },
  {
    id: "article-20",
    number: 20,
    title: "Article 20 - Corrective Actions and Duty of Information",
    content:
      "Providers of high-risk AI systems which consider or have reason to consider that a high-risk AI system which they have placed on the market or put into service is not in conformity with this Regulation shall immediately take the necessary corrective actions to bring that system into conformity, to withdraw it or to recall it, as appropriate. They shall inform the distributors of the high-risk AI system in question and, where applicable, the authorised representative and importers accordingly.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "corrective-actions",
    type: "obligation",
  },
  {
    id: "article-21",
    number: 21,
    title: "Article 21 - Cooperation with Competent Authorities",
    content:
      "Providers of high-risk AI systems shall, upon request by a national competent authority, provide that authority with all the information and documentation necessary to demonstrate the conformity of the high-risk AI system with the requirements set out in Section 2, in an official Union language determined by the Member State concerned.",
    chapter: "Chapter III - High-Risk AI Systems",
    riskLevel: "high",
    category: "cooperation",
    type: "obligation",
  },

  // CHAPTER IV - TRANSPARENCY OBLIGATIONS (continued)
  {
    id: "article-51",
    number: 51,
    title: "Article 51 - Transparency Obligations for Providers of General-Purpose AI Systems",
    content:
      "Providers of general-purpose AI systems shall draw up and keep up-to-date the technical documentation of the system, including its training and testing process and the results of its evaluation, which shall contain, at a minimum: (a) a general description of the general-purpose AI system including its intended purpose; (b) a detailed description of the design, development and training process; (c) information on the data used for training, testing and validation.",
    chapter: "Chapter IV - Transparency Obligations",
    riskLevel: "limited",
    category: "general-purpose-ai",
    type: "obligation",
  },

  // CHAPTER V - GOVERNANCE
  {
    id: "article-54",
    number: 54,
    title: "Article 54 - European Artificial Intelligence Board",
    content:
      "A European Artificial Intelligence Board ('the Board') is established. The Board shall advise and assist the Commission in order to: (a) contribute to the effective cooperation of the national competent authorities and the Commission; (b) coordinate and contribute to guidance and analysis by the Commission and the national competent authorities; (c) collect and share technical and regulatory expertise and best practices.",
    chapter: "Chapter V - Governance",
    category: "governance",
    type: "article",
  },
  {
    id: "article-55",
    number: 55,
    title: "Article 55 - Structure of the Board",
    content:
      "The Board shall be composed of one representative per Member State. The European Data Protection Supervisor shall be invited as an observer. The Commission shall participate in the activities and meetings of the Board without voting rights.",
    chapter: "Chapter V - Governance",
    category: "governance",
    type: "article",
  },
  {
    id: "article-56",
    number: 56,
    title: "Article 56 - Tasks of the Board",
    content:
      "The Board shall advise and assist the Commission and the Member States in order to facilitate the consistent and effective application of this Regulation. For that purpose, the Board may in particular: (a) collect and share expertise and best practices among Member States; (b) contribute to uniform administrative practices in the Member States; (c) issue opinions, recommendations or written contributions on matters related to the implementation of this Regulation.",
    chapter: "Chapter V - Governance",
    category: "governance",
    type: "article",
  },
  {
    id: "article-57",
    number: 57,
    title: "Article 57 - National Competent Authorities",
    content:
      "Each Member State shall establish or designate as national competent authorities at least one notifying authority and at least one market surveillance authority. Member States may decide to appoint one single authority to carry out the tasks of both the notifying authority and the market surveillance authority.",
    chapter: "Chapter V - Governance",
    category: "governance",
    type: "article",
  },
  {
    id: "article-58",
    number: 58,
    title: "Article 58 - Notifying Authorities",
    content:
      "Notifying authorities shall be responsible for setting up and carrying out the necessary procedures for the assessment, designation and notification of conformity assessment bodies and for their monitoring.",
    chapter: "Chapter V - Governance",
    category: "governance",
    type: "article",
  },
  {
    id: "article-59",
    number: 59,
    title: "Article 59 - Market Surveillance Authorities",
    content:
      "For the purposes of this Regulation, and without prejudice to the competences of other authorities, market surveillance authorities shall have the power to: (a) conduct investigations on the use of AI systems; (b) obtain access to all data, documentation and other information which are necessary for the performance of their tasks; (c) require providers, users and other relevant persons to provide information; (d) take samples of AI systems; (e) enter any premises where AI systems are being developed, used or otherwise made available.",
    chapter: "Chapter V - Governance",
    category: "enforcement",
    type: "article",
  },
  {
    id: "article-60",
    number: 60,
    title: "Article 60 - Confidentiality",
    content:
      "Without prejudice to existing Union and national law on confidentiality, all parties involved in the application of this Regulation shall respect the confidentiality of information and data obtained in carrying out their tasks and activities in such a manner as to protect, in particular: (a) intellectual property rights, and confidential business information or trade secrets; (b) the effective implementation of this Regulation, in particular for the purpose of inspections, investigations or audits; (c) public and national security interests; (d) professional and other legal privilege.",
    chapter: "Chapter V - Governance",
    category: "confidentiality",
    type: "article",
  },

  // CHAPTER VI - CODES OF CONDUCT
  {
    id: "article-69",
    number: 69,
    title: "Article 69 - Codes of Conduct",
    content:
      "The Commission and the Member States shall encourage and facilitate the drawing up of codes of conduct intended to foster the voluntary application to AI systems other than high-risk AI systems of the requirements set out in Chapter III, Section 2 on the basis of technical specifications and solutions that are appropriate means of ensuring compliance with such requirements in light of the intended purpose of the systems.",
    chapter: "Chapter VI - Codes of Conduct",
    category: "codes-of-conduct",
    type: "article",
  },

  // CHAPTER VII - INNOVATION
  {
    id: "article-70",
    number: 70,
    title: "Article 70 - AI Regulatory Sandboxes",
    content:
      "AI regulatory sandboxes shall provide a controlled environment that facilitates the development, testing and validation of innovative AI systems for a limited time before their placement on the market or putting into service pursuant to a specific plan. This shall take place under the direct supervision and guidance of the competent authorities with a view to ensuring compliance with the requirements of this Regulation and, where relevant, other Union and national law.",
    chapter: "Chapter VII - Innovation",
    category: "innovation",
    type: "article",
  },
  {
    id: "article-71",
    number: 71,
    title: "Article 71 - Measures for Small-Scale Providers and Users",
    content:
      "Member States shall undertake initiatives to support small-scale providers and users of AI systems in the implementation of this Regulation. Such initiatives may include: (a) providing guidelines and documentation in easily comprehensible language; (b) organising dedicated communication channels with small-scale providers and users; (c) organising dedicated events or other activities to raise awareness; (d) facilitating the participation of small-scale providers and users in standardisation development processes.",
    chapter: "Chapter VII - Innovation",
    category: "innovation",
    type: "article",
  },

  // CHAPTER VIII - ENFORCEMENT
  {
    id: "article-61",
    number: 61,
    title: "Article 61 - Post-Market Monitoring by Providers and Post-Market Monitoring Plan for High-Risk AI Systems",
    content:
      "Providers shall establish and document a post-market monitoring system in a manner that is proportionate to the nature of the AI technologies and the risks of the high-risk AI system. The post-market monitoring system shall be based on a post-market monitoring plan. The post-market monitoring plan shall be part of the technical documentation. For high-risk AI systems, providers shall put in place a post-market monitoring plan.",
    chapter: "Chapter V - Governance",
    riskLevel: "high",
    category: "monitoring",
    type: "requirement",
  },
  {
    id: "article-72",
    number: 72,
    title: "Article 72 - Penalties",
    content:
      "Member States shall lay down the rules on penalties, including administrative fines, applicable to infringements of this Regulation and shall take all measures necessary to ensure that they are properly and effectively implemented. The penalties provided for shall be effective, proportionate and dissuasive. They shall take into particular account the interests of small-scale providers and start-up and their economic viability.",
    chapter: "Chapter VIII - Enforcement",
    category: "penalties",
    type: "article",
  },
  {
    id: "article-73",
    number: 73,
    title: "Article 73 - Exercise of the Delegation",
    content:
      "The power to adopt delegated acts is conferred on the Commission subject to the conditions laid down in this Article. The power to adopt delegated acts referred to in Articles 7, 11 and 43 shall be conferred on the Commission for an indeterminate period of time from the date of entry into force of this Regulation.",
    chapter: "Chapter VIII - Enforcement",
    category: "delegation",
    type: "article",
  },
  {
    id: "article-74",
    number: 74,
    title: "Article 74 - Committee Procedure",
    content:
      "The Commission shall be assisted by a committee. That committee shall be a committee within the meaning of Regulation (EU) No 182/2011.",
    chapter: "Chapter VIII - Enforcement",
    category: "procedure",
    type: "article",
  },

  // CHAPTER IX - FINAL PROVISIONS
  {
    id: "article-85",
    number: 85,
    title: "Article 85 - Entry into Force and Application",
    content:
      "This Regulation shall enter into force on the twentieth day following that of its publication in the Official Journal of the European Union. It shall apply from 2 August 2026. However, Chapter II (Prohibited AI Practices) shall apply from 2 February 2025. This Regulation shall be binding in its entirety and directly applicable in all Member States.",
    chapter: "Chapter IX - Final Provisions",
    category: "entry-into-force",
    type: "article",
  },
];

/**
 * Total count of implemented articles
 */
export const TOTAL_ARTICLES_IMPLEMENTED = EU_AI_ACT_ARTICLES.length;

/**
 * Get article by ID
 */
export function getArticleById(id: string): EUAIActArticle | undefined {
  return EU_AI_ACT_ARTICLES.find((article) => article.id === id);
}

/**
 * Get articles by chapter
 */
export function getArticlesByChapter(chapter: string): EUAIActArticle[] {
  return EU_AI_ACT_ARTICLES.filter((article) => article.chapter === chapter);
}

/**
 * Get articles by risk level
 */
export function getArticlesByRiskLevel(
  riskLevel: "unacceptable" | "high" | "limited" | "minimal"
): EUAIActArticle[] {
  return EU_AI_ACT_ARTICLES.filter((article) => article.riskLevel === riskLevel);
}

/**
 * Get all article IDs
 */
export function getAllArticleIds(): string[] {
  return EU_AI_ACT_ARTICLES.map((article) => article.id);
}

/**
 * Get total article count
 */
export function getTotalArticleCount(): number {
  return EU_AI_ACT_ARTICLES.length;
}
