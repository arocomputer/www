/**
 * The privacy policy, section by section. Body paragraphs are trusted HTML
 * written here. `simple` is the section "in simple terms": a few plain points,
 * each a bold lead and a sentence. They summarize the body and must never say
 * more than it does; when the body changes, check them too.
 */
export const privacySections: {
  id: string;
  heading: string;
  simple: [string, string][];
  body: string[];
}[] = [
  {
    id: "about",
    heading: "About this policy",
    simple: [
      [
        "What it covers.",
        "Our websites, our products, and anything you send us.",
      ],
      [
        "Not other companies’ services.",
        "Model providers and services you connect have their own policies.",
      ],
    ],
    body: [
      "This policy applies to aro.computer and its subdomains, our products, and communications with us. It explains how Aro handles personal information in connection with those activities.",
      "Independent model providers, connected services, and extension developers have their own privacy practices. This policy does not govern information they receive independently of Aro.",
    ],
  },
  {
    id: "collection",
    heading: "Information we collect",
    simple: [
      [
        "Only what you send, and what the site needs.",
        "Messages you send us, basic details from visiting the site, and your email address if you’re on our mailing list.",
      ],
      [
        "Who may post, if you use Diffuse’s GitHub App.",
        "The repository, the machine or workflow, and the GitHub account that approved it.",
      ],
      [
        "No signup forms.",
        "The site doesn’t currently have signup or contact forms.",
      ],
    ],
    body: [
      "<strong>Information you provide.</strong> When you contact us or submit a support or bug report, we receive your contact details, message, and any attachments you include. These may contain logs, screenshots, code, or other personal information. The people handling your request can read this material, so remove credentials and unrelated private information before sending it.",
      "<strong>Website information.</strong> Our hosting and security infrastructure receives information needed to deliver and protect our websites, including IP addresses, requested URLs, browser information, and request times. Operational logs may contain this information.",
      "<strong>Email preferences.</strong> If you are on our mailing list, we hold your email address, any name you provided, and subscription preferences. Our websites do not currently offer subscriber signup or contact forms.",
      "<strong>Diffuse’s GitHub App.</strong> If you connect a repository to the Diffuse GitHub App, our service receives what it needs to confirm that a review may be posted there. That is the repository’s name and identifiers, your IP address, and either a signed request from your machine, with its public key and the GitHub username, account identifier, and public signing key of the administrator who approved it, or the identity token GitHub issues to a workflow, which describes the repository, the workflow run, and the account that started it. GitHub may also send the service notifications about activity in connected repositories, which can include pull request titles, descriptions, and comments.",
    ],
  },
  {
    id: "use",
    heading: "How we use information",
    simple: [
      [
        "To run the site and answer you.",
        "We don’t use it for unrelated purposes.",
      ],
      [
        "You choose what you send.",
        "We may need some details to look into a problem you report.",
      ],
    ],
    body: [
      "We use personal information to operate and secure our websites and services, confirm that a Diffuse review may be posted to a repository, investigate technical problems, respond to requests, send updates you requested, honor communication preferences, and meet legal obligations. We do not use it for unrelated purposes without an appropriate legal basis and any required notice or consent.",
      "Where European or similar data-protection law applies, we rely on our legitimate interests in operating secure, reliable services and supporting users, unless those interests are overridden by your rights. We rely on performance of a contract where processing is necessary to fulfill an agreement with you, consent where required for requested marketing, and legal obligations where records must be retained or disclosed by law.",
      "You choose what to include in a message to us. We may be unable to resolve a request without the information needed to investigate it.",
    ],
  },
  {
    id: "software",
    heading: "Our software and model providers",
    simple: [
      [
        "Ask and Diffuse run on your computer.",
        "They send no telemetry, session content, or reviews to Aro.",
      ],
      [
        "Ai is part of other people’s apps.",
        "It sends what the app gives it to the provider the app chooses, and nothing to Aro.",
      ],
      [
        "Your model provider sees your work.",
        "Prompts, files, and the code under review go to the provider you choose, under its own terms.",
      ],
      [
        "Posting to GitHub is up to you.",
        "With our GitHub App, our service checks permission to post. It isn’t sent your code or findings to do that.",
      ],
    ],
    body: [
      "Ask runs on your computer. It stores its settings, the provider keys you enter, session transcripts, and the checkouts its tasks work in on your computer. It does not send telemetry or session content to Aro. We receive session content or diagnostics only if you choose to send that material to us, for example in a support request.",
      "Ask sends tasks to the model provider you choose. A request can include prompts, source files, images, command output, and other tool results. Running Ask on your computer does not mean the model runs locally; a remote provider processes requests under its own terms and retention and training policies. If you run tasks through another program you installed, such as Claude Code or Codex, that program handles them under its own terms. Ask also downloads a public model catalog from models.dev, and its web search sends your search queries to DuckDuckGo and, if DuckDuckGo returns nothing, to Mwmbl and then Wikipedia. Tools and extensions may send information to services you connect.",
      'You control local files, exports, and backups. Deleting one copy does not delete copies held by another device, a provider, or someone you shared it with. The <a target="_blank" rel="noopener noreferrer" href="https://github.com/arocomputer/ask/tree/main/docs">Ask documentation</a> explains where Ask keeps its records and how to manage them.',
      "Ai is a library that developers build into their own applications. It runs inside those applications and sends what they give it, such as messages and tool results, to the model provider each application chooses. It does not send telemetry or content to Aro, and it does not store conversations. The application’s developer decides what to keep and which providers to use, and that developer’s privacy policy applies to your use of the application. Ai can also download the public model catalog from models.dev when an application asks it to.",
      "Diffuse, our code reviewer, runs on your computer or in a continuous integration system you choose. It stores its settings, the provider keys you enter, and its reviews, which quote the code they mention, where it runs. It does not send telemetry or reviews to Aro.",
      "Diffuse sends code to the model provider you choose. A request can include the change under review, other files from the same code, your rules and instructions, earlier findings, and, if you turn on browser checks, text from the pages of your test site. By default it holds back some files that commonly contain credentials, but it is not a secret scanner and can miss them. Your provider processes requests under its own terms and retention and training policies. Diffuse also downloads the public model catalog from models.dev when you refresh it, and contacts GitHub when you update it or use it with pull requests.",
      "When you have Diffuse post a review, the review goes to GitHub, where anyone who can see the pull request can read it. If you post through the Diffuse GitHub App, our service first checks with GitHub that the repository is connected and that the machine or workflow is allowed to post, then returns a temporary GitHub token limited to that repository. Diffuse then posts to GitHub directly. Your source code, findings, provider keys, and personal GitHub tokens are not sent to our service for this check.",
      'The <a target="_blank" rel="noopener noreferrer" href="/diffuse/docs/privacy">Diffuse documentation</a> lists what each feature sends, where Diffuse keeps its records, and how to delete them.',
    ],
  },
  {
    id: "ai",
    heading: "AI training",
    simple: [
      [
        "No training on your content.",
        "If that ever changes, we’ll ask you to opt in first.",
      ],
    ],
    body: [
      "We do not currently use content you submit to Aro, including code and diagnostic material, to train or improve AI models. Before any such use begins, we will ask for your affirmative opt-in consent. Declining will not affect your access.",
      "This commitment applies to Aro. A model provider or connected service you use independently processes information according to its own policies and your agreement with it.",
    ],
  },
  {
    id: "cookies",
    heading: "Cookies and analytics",
    simple: [
      [
        "No tracking.",
        "No analytics, ad pixels, session recording, or tracking cookies.",
      ],
    ],
    body: [
      "Our websites do not currently use product analytics, advertising pixels, or session recording. Our website application does not set analytics or advertising cookies or store identifiers to track visitors. Hosting and security providers may use technical cookies needed to deliver or protect the websites.",
      "If we introduce optional tracking, we will update this policy and obtain consent where required before enabling it.",
    ],
  },
  {
    id: "sharing",
    heading: "How we share information",
    simple: [
      [
        "Two main providers.",
        "Cloudflare hosts the site and our services, and Resend handles our email.",
      ],
      [
        "GitHub, for Diffuse’s App.",
        "We check with GitHub that a review may be posted.",
      ],
      [
        "Never sold.",
        "We don’t sell personal information or share it for advertising.",
      ],
    ],
    body: [
      'We use service providers to operate our websites, services, and communications. <a target="_blank" rel="noopener noreferrer" href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a> provides hosting and security infrastructure, and <a target="_blank" rel="noopener noreferrer" href="https://resend.com/legal/privacy-policy">Resend</a> manages mailing-list records, email delivery, and unsubscribe updates. Correspondence also passes through the email providers used by the sender and recipient. Providers acting on our behalf are subject to applicable contractual and data-protection obligations.',
      'If you use the Diffuse GitHub App, our service sends <a target="_blank" rel="noopener noreferrer" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub</a> the repository and, for a machine an administrator approved, that administrator’s username, to confirm that the review may be posted. GitHub handles this under its own terms.',
      "We may disclose relevant information to professional advisers, to comply with applicable law or valid legal process, to address fraud or security incidents, to protect rights and safety, or to establish or defend legal claims. Information may also be disclosed in a merger, acquisition, or other business transfer, subject to applicable privacy obligations.",
      "We do not sell personal information or share it for cross-context behavioral advertising. Model providers and extensions you use independently are not Aro’s subprocessors merely because our software supports them.",
    ],
  },
  {
    id: "retention",
    heading: "Retention and deletion",
    simple: [
      [
        "Kept only while needed.",
        "Then deleted or anonymized, unless the law requires us to keep it.",
      ],
      [
        "Your device, your copies.",
        "What Ask and Diffuse store on your computer is yours to manage.",
      ],
    ],
    body: [
      "We retain personal information for the purposes described in this policy and delete or anonymize it when it is no longer needed. Retention depends on the type of record, the request or service involved, security needs, and applicable legal obligations.",
      "Support correspondence is retained while needed to resolve and follow up on a request. Operational records are retained for security and troubleshooting under the provider’s configured retention. Mailing-list details are retained while needed to send requested updates, and limited suppression records while needed to honor opt-outs. Legal obligations or claims may require us to retain particular records longer.",
      "Diffuse’s service does not keep the requests it receives to post a review or the notifications GitHub sends it. It keeps a single-use identifier for each request for about ten minutes, so the request cannot be used twice. If you ask us to approve a machine ourselves, we keep the repository and owner identifiers and the machine’s public key until that approval is removed. Operational logs are handled as described above.",
      "You can contact us about information we hold. Information stored only on your device is managed through your local files and backup controls. For information a provider holds independently, use that provider’s deletion controls or contact it directly.",
    ],
  },
  {
    id: "security",
    heading: "Security",
    simple: [
      [
        "HTTPS, and limited access.",
        "Only the people and providers who need your information can reach it.",
      ],
      ["Report issues privately.", "Email security@aro.computer."],
    ],
    body: [
      "Our websites use HTTPS. Access to personal information we hold is restricted to the people and providers who need it for the purposes described in this policy. No method of transmission or storage is completely secure.",
      "The security of local software and records also depends on your device, connected accounts, and backups. Ask runs tools with your user permissions; use appropriate isolation when working with untrusted code.",
      'If you discover a security issue, report it privately to <a href="mailto:security@aro.computer">security@aro.computer</a>. Do not include credentials or other sensitive information in a public issue.',
    ],
  },
  {
    id: "international",
    heading: "International processing",
    simple: [
      [
        "Processed in other countries.",
        "Our providers may handle information in the United States and elsewhere, with the safeguards the law requires.",
      ],
    ],
    body: [
      "Our service providers may process information in the United States and other countries where they operate. Where applicable law restricts a transfer, we use the safeguards required by that law. Contact us for information about the countries and transfer safeguards applicable to your information and how to obtain a copy where available.",
      "Information sent to a model provider or service you select independently is governed by your arrangement with that provider.",
    ],
  },
  {
    id: "rights",
    heading: "Your rights and choices",
    simple: [
      [
        "See, fix, copy, or delete.",
        "Where the law gives you these rights, email legal@aro.computer.",
      ],
      ["Unsubscribe any time.", "Every marketing email has a link to do it."],
    ],
    body: [
      'Depending on the law that applies, you may have rights to learn about, access, correct, copy, or delete your personal information; restrict or object to processing; and withdraw consent. You may also complain to your local data-protection authority. To make a request, email <a href="mailto:legal@aro.computer">legal@aro.computer</a> with enough context to identify your interaction with us. Do not send passwords or API keys.',
      "We may need to verify your identity or an authorized agent’s authority. We respond within the applicable legal period and explain any lawful limitation or extension. Where you have a right to appeal our response, contact us with the details of your original request. We do not unlawfully discriminate against people for exercising their rights.",
      "Where the California Consumer Privacy Act applies, California residents have the rights it provides, including rights to know, access, correct, delete, obtain a portable copy, and opt out of sale or sharing. We do not sell personal information or share it for cross-context behavioral advertising.",
      "You can unsubscribe from marketing using a message’s link or by contacting us. We may keep a limited suppression record to honor your choice. Unsubscribing does not prevent replies to support requests or necessary service or legal communications. Withdrawing consent applies to future processing and does not affect the lawfulness of earlier processing.",
    ],
  },
  {
    id: "children",
    heading: "Children’s privacy",
    simple: [
      [
        "Not for children under 13.",
        "Tell us if a child has sent us information, and we’ll remove it as appropriate.",
      ],
    ],
    body: [
      "Our websites and support services are not directed to children under 13. We do not knowingly collect their personal information without authorization required by law. If you believe a child has provided us personal information, contact us so we can investigate and remove it as appropriate. Additional requirements may apply under local law or an independent provider’s terms.",
    ],
  },
  {
    id: "changes",
    heading: "Changes to this policy",
    simple: [
      [
        "Dated versions.",
        "Where required, we’ll give notice of material changes before they take effect.",
      ],
    ],
    body: [
      "We update this policy when our practices or applicable requirements change. The date above identifies the current version. We provide notice of material changes through the website or another appropriate channel before they take effect where required. If a change requires consent, we obtain it; continued use is not a substitute for that consent.",
    ],
  },
  {
    id: "questions",
    heading: "Contact",
    simple: [
      [
        "One address.",
        "Privacy questions, requests, and complaints go to legal@aro.computer.",
      ],
    ],
    body: [
      'For privacy questions, requests, or complaints, contact <a href="mailto:legal@aro.computer">legal@aro.computer</a>. Include enough information to help us identify the interaction or records your request concerns.',
    ],
  },
];
