import type { Metadata } from "next";
import { DocArticle } from "../article";
import { CodeBlock } from "../code-block";

export const metadata: Metadata = {
  title: "Models / AI Agent Harness",
  description:
    "Use a hosted provider, a local server, or an endpoint you configure yourself.",
  alternates: { canonical: "https://e.intuitum.sh/docs/models" },
  openGraph: {
    title: "Models / AI Agent Harness",
    description:
      "Use a hosted provider, a local server, or an endpoint you configure yourself.",
    url: "https://e.intuitum.sh/docs/models",
  },
};

/** Use a hosted provider, a local server, or an endpoint you configure yourself. */
export default function GuidePage() {
  return (
    <DocArticle
      title="Models & providers"
      lead="Use a hosted provider, a local server, or an endpoint you configure yourself."
      next={{ href: "/e/docs/sessions", title: "Sessions" }}
      previous={{ href: "/e/docs", title: "Getting started" }}
      sections={[
        {
          id: "sign-in",
          title: "Connect a provider",
          content: (
            <>
              <p>
                Open <code>/login</code>, choose a provider, and follow its
                authentication flow. Use <code>/models</code> to switch models
                after connecting.
              </p>
              <p>
                e stores credentials in <code>~/.e/auth.json</code>. Supported
                providers can also read their conventional environment
                variables, such as <code>OPENAI_API_KEY</code> or{" "}
                <code>ANTHROPIC_API_KEY</code>. Stored credentials take
                precedence.
              </p>
              <p>
                e does not include a model subscription. Your provider&apos;s
                billing and usage limits apply.
              </p>
            </>
          ),
        },
        {
          id: "local",
          title: "Run a local model",
          content: (
            <>
              <p>
                Ollama at <code>localhost:11434</code> and LM Studio at{" "}
                <code>localhost:1234</code> do not need a stored credential.
                Start the server and load a model; e discovers its models when
                the endpoint responds.
              </p>
              <p>
                A model needs tool-calling support to use e&apos;s file and
                shell tools. Configure its context window to match the model and
                server.
              </p>
            </>
          ),
        },
        {
          id: "custom-endpoint",
          title: "Add a custom endpoint",
          content: (
            <>
              <p>
                Create <code>~/.e/models.json</code>. This example describes a
                local OpenAI-compatible server; replace the endpoint, model ID,
                and context window with your server&apos;s values.
              </p>
              <CodeBlock label="~/.e/models.json">
                {
                  '{\n  "providers": {\n    "local": {\n      "base_url": "http://localhost:8080/v1",\n      "api": "openai-completions",\n      "context_window": 64000,\n      "supports_tools": true,\n      "models": [\n        "your-model-id"\n      ]\n    }\n  }\n}'
                }
              </CodeBlock>
              <p>
                The <code>api</code> field selects the request format. Supported
                formats include OpenAI Completions and Responses, Anthropic
                Messages, and Google Generative AI. A new provider requires an
                explicit <code>base_url</code>.
              </p>
            </>
          ),
        },
        {
          id: "catalog",
          title: "Model discovery",
          content: (
            <>
              <p>
                e refreshes the model catalog at launch, after sign-in, and when
                you open <code>/models</code>. An entry in{" "}
                <code>models.json</code> with the same provider and model ID
                overrides the built-in entry.
              </p>
              <p>
                Use <code>/scoped-models</code> to choose a shortlist.{" "}
                <kbd>Ctrl</kbd> + <kbd>P</kbd> cycles through it. For the
                complete configuration format, run <code>e docs models</code>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
