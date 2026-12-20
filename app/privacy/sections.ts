/**
 * The privacy policy, section by section. Body paragraphs are trusted HTML
 * written here. `simple` is the section "in simple terms": a few plain points,
 * each a bold lead and a sentence, answering what a reader would ask. They
 * summarize the body, including the parts people may not like, and must never
 * say more than it does; when the body changes, check them too. A section that
 * is already that short has none.
 */
export const privacySections: {
  id: string;
  heading: string;
  simple?: [string, string][];
  body: string[];
}[] = [
  {
    id: "short",
    heading: "The short version",
    body: [
      "Ask, Ai and Diffuse don’t send your code or prompts to Aro. They go to the AI provider you choose, or the one chosen by the app you’re using. We don’t track you on this site, sell your information, or train AI on what you send us.",
      "We do get basic visit logs, the emails you send us and, if you use Diffuse’s GitHub App, details of who is posting a review and where.",
    ],
  },
  {
    id: "software",
    heading: "Your code and prompts",
    simple: [
      [
        "We don’t see them.",
        "Your AI provider does, and its rules decide what happens next.",
      ],
      ["Ask can search the web.", "Those searches go to a search engine."],
      [
        "Diffuse can read a second project.",
        "Only one you’ve approved, and only for the AI models you chose.",
      ],
      [
        "Posted reviews go to GitHub.",
        "Anyone who can see the pull request can read them.",
      ],
    ],
    body: [
      "<strong>Ask</strong> runs on your computer. It keeps its settings, the provider keys you enter, your sessions, and the copies of code its tasks work in there. It sends no telemetry or session content to Aro.",
      "To do its work, Ask sends your prompts and whatever the task needs, such as source files, images, and command output, to the AI provider you choose. If you run a task through another program, such as Claude Code or Codex, that program handles it under its own terms. Web searches go to DuckDuckGo and, if it returns nothing, to Mwmbl and then Wikipedia. Ask also downloads a public list of models from models.dev. Tools and extensions you add may send information to the services they connect to.",
      "<strong>Ai</strong> is a library that developers build into their own apps. It sends what the app gives it, such as messages and tool results, to the AI provider the app chooses. It sends nothing to Aro and doesn’t store conversations. The app’s developer decides what to keep, and their privacy policy applies. Ai can also download the list from models.dev when an app asks it to.",
      "<strong>Diffuse</strong> runs on your computer, or in the continuous integration system you choose. It keeps its settings, the provider keys you enter, and its reviews there. Reviews quote the code they mention. It sends no telemetry or reviews to Aro.",
      "To review a change, Diffuse sends your AI provider the change, other files from the same code, your rules and instructions, and earlier findings. If you turn on browser checks, it also sends text from your test site’s pages. It holds back some files that often contain passwords or keys, but it can miss them. It downloads the list from models.dev when you refresh it, and contacts GitHub when you update it or use it with pull requests.",
      "<strong>Linked repositories.</strong> A project can ask Diffuse to look at a related one, such as the app that uses its API. Diffuse reads it only if you’ve approved that copy on your computer, the project asking, and each AI model that may see it. It then treats the linked code like the rest: files can go to those models, and some are held back. A review can describe what it found there, so if you post it, people who can see the pull request may learn about the linked code. Removing your approval stops future reviews from reading it, but doesn’t change reviews you’ve already made.",
      "If you have Diffuse post a review, the review goes to GitHub. If you post through the Diffuse GitHub App, our service first checks that you’re allowed to, then gives Diffuse a temporary GitHub token for that repository. That check doesn’t send us your code, findings, provider keys, or personal GitHub tokens.",
      'AI providers, and other services you connect, handle what they receive under their own terms, including how long they keep it and whether they train on it. This policy doesn’t cover them. The <a target="_blank" rel="noopener noreferrer" href="https://github.com/arocomputer/ask/tree/HEAD/docs">Ask</a> and <a href="/diffuse/docs/privacy">Diffuse</a> docs explain what each feature sends, where files are kept, and how to delete them.',
    ],
  },
  {
    id: "collection",
    heading: "What we receive",
    simple: [
      ["Visit logs.", "Such as your IP address and the page you asked for."],
      ["What you email us.", "Including anything you attach."],
      [
        "More if you use Diffuse’s GitHub App.",
        "The repository, your IP address, and the GitHub account involved. GitHub can also send us pull request text, which we don’t keep.",
      ],
    ],
    body: [
      "<strong>When you visit.</strong> Our host receives what it needs to deliver and protect our sites: your IP address, the address you asked for, your browser’s details, and the time. Our download address, get.aro.computer, sends you on to GitHub, so GitHub receives that request too. In our code reader, blob.aro.computer, pictures and downloads can come straight from GitHub or another site the file points to.",
      "<strong>When you write to us.</strong> We receive your contact details, your message, and anything you attach. The people handling your request can read all of it, so take out passwords, keys, and anything private we don’t need. You choose what to include, though we may not be able to help without enough detail.",
      "<strong>If you’re on our mailing list.</strong> We hold your email address, your name if you gave it, and whether you’re subscribed. This site has no signup or contact forms at the moment.",
      "<strong>If you use Diffuse’s GitHub App.</strong> To confirm that a review may be posted, our service receives the repository’s name and identifiers and your IP address. A machine also sends a signed request with its public key, and the GitHub username, account number, and public signing key of the administrator who approved it. A workflow instead sends GitHub’s identity token, which describes the repository, the run, and the account that started it. GitHub can also notify us about activity in connected repositories, which may include pull request titles, descriptions, and comments.",
    ],
  },
  {
    id: "use",
    heading: "How we use it",
    simple: [
      ["To run things and reply to you.", "And to send updates you asked for."],
      [
        "We don’t train AI on it.",
        "We’d ask you first if that ever changed, and you could say no.",
      ],
    ],
    body: [
      "We use this information to run and protect our sites and services, confirm that Diffuse reviews may be posted, fix problems, answer you, send updates you asked for, respect your email choices, and meet legal duties. We don’t use it for anything unrelated unless the law allows it and we’ve given any notice or got any consent it requires. We don’t use it to make automated decisions about you.",
      "<strong>AI training.</strong> We don’t use what you send us, including code and logs, to train or improve AI models. If we ever want to, we’ll ask you to opt in first. Saying no won’t affect your access.",
      "<strong>Legal bases.</strong> Where European or similar law applies, we rely on our legitimate interests in running secure, reliable services and helping the people who use them, unless your rights outweigh those interests. We rely on a contract where we need the information to keep an agreement with you, on your consent for marketing where it’s required, and on legal obligation where the law makes us keep or disclose records.",
    ],
  },
  {
    id: "cookies",
    heading: "Tracking and cookies",
    simple: [
      [
        "None.",
        "No analytics, ads, or tracking cookies, here or in our emails.",
      ],
    ],
    body: [
      "Our sites have no analytics, advertising, or session recording, and set no cookies to track you. No other company tracks visitors through them. Because we don’t track you across sites, a “Do Not Track” signal changes nothing. Our emails don’t record whether you open them or what you click.",
      "The homepage remembers that you’ve seen its opening animation until you close the tab. That note stays in your browser. Our host may set technical cookies needed to deliver or protect the sites.",
      "If we ever add optional tracking, we’ll update this policy first and ask for consent where it’s required.",
    ],
  },
  {
    id: "sharing",
    heading: "Who else sees it",
    simple: [
      [
        "Cloudflare, Resend, and GitHub.",
        "For hosting, email, and Diffuse’s App.",
      ],
      [
        "Others only when needed.",
        "Such as when the law requires it, or if the business changes hands.",
      ],
      ["Never sold.", "And never shared for advertising."],
    ],
    body: [
      '<a target="_blank" rel="noopener noreferrer" href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a> hosts and protects our sites and services. <a target="_blank" rel="noopener noreferrer" href="https://resend.com/legal/privacy-policy">Resend</a> keeps our mailing list, sends our email, and handles unsubscribes. Messages between us also pass through your email provider and ours. Companies that work for us are bound by contract and data-protection law.',
      'If you use Diffuse’s GitHub App, we send <a target="_blank" rel="noopener noreferrer" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub</a> the repository and, for a machine an administrator approved, that administrator’s username, to confirm the review may be posted. GitHub handles this under its own terms.',
      "We may also share relevant information with professional advisers, to follow the law or a valid legal request, to deal with fraud or security incidents, to protect people’s rights and safety, or to make or defend legal claims. If the business is merged, sold, or transferred, information may move with it, subject to privacy law.",
      "We don’t sell personal information or share it for cross-context behavioral advertising, which means ads based on what you do across different sites.",
    ],
  },
  {
    id: "retention",
    heading: "How long we keep it",
    simple: [
      [
        "Our site logs: up to 7 days.",
        "Cloudflare may keep its own for longer.",
      ],
      ["Your emails: 2 years.", "Counted from the last message."],
      ["What’s on your computer: up to you.", "It stays until you delete it."],
    ],
    body: [
      "<strong>Logs.</strong> Our request logs are kept for up to 7 days. Cloudflare may keep its own security records for longer, under its policy.",
      "<strong>Emails you send us.</strong> We delete them 2 years after the last message in the conversation.",
      "<strong>Mailing list.</strong> We keep your details while you’re subscribed. If you unsubscribe, we keep only what we need to make sure we don’t email you again.",
      "<strong>Diffuse’s GitHub App.</strong> We don’t keep requests to post a review or the notifications GitHub sends. We keep a single-use identifier for each request for about ten minutes, so it can’t be used twice. If you ask us to approve a machine ourselves, we keep the repository’s and owner’s identifiers and the machine’s public key until that approval is removed.",
      "We may keep a particular record for longer if the law or a legal claim requires it. Files on your computer are yours to manage. Deleting them doesn’t delete copies held by an AI provider, in a backup, or by anyone you shared them with.",
    ],
  },
  {
    id: "rights",
    heading: "Your choices and rights",
    simple: [
      [
        "Ask to see, fix, or delete it.",
        "Anyone can, wherever you live. Email legal@aro.computer.",
      ],
      ["Unsubscribe any time.", "Every marketing email has a link."],
    ],
    body: [
      'Wherever you live, you can ask us what we hold about you, get a copy, correct it, or have it deleted. Email <a href="mailto:legal@aro.computer">legal@aro.computer</a> and tell us how you’ve been in touch with us, so we can find it. Don’t send passwords or keys. We may need to check that it’s really you, or that someone acting for you has your permission. If the law means we can’t do all of what you ask, we’ll tell you why.',
      "Depending on where you live, you may also have the right to limit or object to how we use your information, receive it in a portable form, withdraw consent, or appeal our answer. To appeal, reply with the details of your request. Withdrawing consent doesn’t undo what was lawful before. We answer within the time the law sets, and we won’t treat you worse for asking. You can also complain to your local data-protection authority.",
      "Where the California Consumer Privacy Act applies, California residents have the right to know about, access, correct, delete, and receive a portable copy of their information, and to opt out of its sale or sharing. We do neither.",
      "You can unsubscribe from marketing with the link in any message or by writing to us. We may still reply to your requests and send necessary service or legal messages.",
    ],
  },
  {
    id: "security",
    heading: "Security",
    simple: [
      [
        "Don’t send us passwords or keys.",
        "Take them out of logs and screenshots first.",
      ],
      ["Found a security problem?", "Email security@aro.computer."],
    ],
    body: [
      "Our sites use HTTPS, and only the people and companies who need your information can reach it. No way of sending or storing information is completely secure.",
      "What’s on your computer is as safe as your device, accounts, and backups. Ask runs tools with your own permissions, so isolate it when you work with code you don’t trust.",
      'If you find a security problem, tell us privately at <a href="mailto:security@aro.computer">security@aro.computer</a>. Don’t put passwords, keys, or other sensitive details in a public issue.',
    ],
  },
  {
    id: "more",
    heading: "Children, countries, and changes",
    simple: [
      ["Not for children under 13.", "Tell us if one has written to us."],
      [
        "Handled in the US and elsewhere.",
        "With the protections the law requires.",
      ],
      ["Changes are public.", "You can see every edit."],
    ],
    body: [
      "<strong>Children.</strong> Our sites and support aren’t meant for children under 13, and we don’t knowingly collect their information without the permission the law requires. If you think a child has sent us some, tell us and we’ll look into it and remove it as appropriate.",
      "<strong>Other countries.</strong> The companies we use may handle information in the United States and other countries. Where the law limits that, we use the safeguards it requires. Ask us which countries and safeguards apply to your information, and how to get a copy of them.",
      '<strong>Changes.</strong> When what we do changes, we update this policy and its date. If a change is important, we’ll post a notice on this site, or tell you another suitable way, before it takes effect where that’s required. If it needs your consent, we’ll ask; carrying on using our products doesn’t count as a yes. You can see <a target="_blank" rel="noopener noreferrer" href="https://github.com/arocomputer/www/commits/main/app/privacy/sections.ts">how this policy has changed</a>.',
    ],
  },
  {
    id: "questions",
    heading: "Contact",
    body: [
      'For privacy questions, requests, or complaints, email <a href="mailto:legal@aro.computer">legal@aro.computer</a>.',
    ],
  },
];
