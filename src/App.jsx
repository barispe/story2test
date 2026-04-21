import { useState } from "react";

const FORMAT_OPTIONS = [
  { value: "gherkin", label: "Gherkin (Given/When/Then)" },
  { value: "plain", label: "Plain test cases" },
  { value: "table", label: "Test table (Action / Expected)" },
];

const FOCUS_OPTIONS = [
  { value: "happy+edge", label: "Happy path + edge cases" },
  { value: "happy", label: "Happy path only" },
  { value: "negative", label: "Negative / error cases" },
  { value: "full", label: "Full coverage" },
];

const FORMAT_INSTRUCTIONS = {
  gherkin: "Generate test cases in Gherkin format (Feature, Scenario, Given/When/Then/And). Use proper indentation. Add @tags for scenario types.",
  plain: "Generate numbered test cases with: Test Case ID, Title, Preconditions, Steps, and Expected Result.",
  table: "Generate a markdown-style table with columns: TC ID | Test Action | Input Data | Expected Result | Priority",
};

const FOCUS_INSTRUCTIONS = {
  "happy+edge": "Include happy path scenarios and important edge cases.",
  happy: "Focus only on the happy path (successful flows).",
  negative: "Focus on negative scenarios, invalid inputs, and error handling.",
  full: "Provide comprehensive coverage: happy path, edge cases, negative cases, boundary values.",
};

function highlightGherkin(text) {
  return text.split("\n").map((line, i) => {
    const keyword = line.match(/^(\s*)(Feature:|Scenario:|Scenario Outline:|Background:|Given|When|Then|And|But)(\s|:)/);
    const tag = line.match(/^@/);
    let color = "inherit";
    if (keyword) color = "#9d8fef";
    if (tag) color = "#4ade80";
    return (
      <span key={i} style={{ color, display: "block" }}>
        {line || "\u00a0"}
      </span>
    );
  });
}

export default function App() {
  const [story, setStory] = useState("");
  const [format, setFormat] = useState("gherkin");
  const [focus, setFocus] = useState("happy+edge");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const scenarioCount = output ? (output.match(/Scenario:|Test Case|TC-/gi) || []).length : 0;

  async function generate() {
    if (!story.trim()) { setError("Please enter a user story first."); return; }
    setError(""); setOutput(""); setLoading(true);

    const prompt = `You are a senior QA engineer. Given the following user story, generate test cases.

User Story: "${story}"

Format: ${FORMAT_INSTRUCTIONS[format]}
Coverage: ${FOCUS_INSTRUCTIONS[focus]}

Output ONLY the test cases, no explanation or preamble.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
      const result = data.content?.find((b) => b.type === "text")?.text || "";
      setOutput(result);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }

  function copy() {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f10", color: "#e8e6e1", fontFamily: "'IBM Plex Mono', monospace", padding: "2rem" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        select, textarea { background: #1a1a1c; color: #e8e6e1; border: 1px solid #2e2e32; border-radius: 6px; font-family: 'IBM Plex Sans', sans-serif; font-size: 13px; outline: none; }
        select { height: 36px; padding: 0 10px; width: 100%; cursor: pointer; }
        select:focus { border-color: #5a52b8; }
        textarea { width: 100%; padding: 10px 12px; resize: vertical; line-height: 1.7; }
        textarea:focus { border-color: #5a52b8; }
        .btn { cursor: pointer; border-radius: 6px; font-size: 13px; font-weight: 500; transition: all 0.15s; border: 1px solid #3a3a40; }
        .btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .btn-primary { background: #5a52b8; color: #fff; border-color: #5a52b8; padding: 10px 20px; }
        .btn-primary:hover:not(:disabled) { background: #6b63c8; }
        .btn-ghost { background: transparent; color: #888; padding: 5px 12px; }
        .btn-ghost:hover { color: #e8e6e1; background: #1e1e22; }
        label { font-size: 11px; color: #888; display: block; margin-bottom: 6px; letter-spacing: 0.08em; text-transform: uppercase; font-family: 'IBM Plex Sans', sans-serif; }
      `}</style>

      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <div style={{ marginBottom: "2rem" }}>
          <div style={{ fontSize: 11, color: "#5a52b8", letterSpacing: "0.15em", marginBottom: 6, textTransform: "uppercase" }}>QA Tool</div>
          <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 6px", letterSpacing: "-0.02em" }}>User Story → Test Case Generator</h1>
          <p style={{ fontSize: 13, color: "#666", fontFamily: "'IBM Plex Sans', sans-serif", margin: 0 }}>Powered by Claude · Gherkin, plain text, or table format</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div>
            <label>Output format</label>
            <select value={format} onChange={e => setFormat(e.target.value)}>
              {FORMAT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label>Coverage focus</label>
            <select value={focus} onChange={e => setFocus(e.target.value)}>
              {FOCUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label>User story</label>
          <textarea
            rows={5}
            value={story}
            onChange={e => setStory(e.target.value)}
            placeholder="As a registered user, I want to reset my password via email so that I can regain access to my account if I forget it."
          />
        </div>

        <button className="btn btn-primary" onClick={generate} disabled={loading} style={{ width: "100%", marginBottom: 6 }}>
          {loading ? "Generating..." : "Generate test cases →"}
        </button>

        {error && (
          <div style={{ marginTop: 12, padding: "10px 14px", background: "#1e0f0f", border: "1px solid #4a2020", borderRadius: 6, color: "#f08080", fontSize: 13, fontFamily: "'IBM Plex Sans', sans-serif" }}>
            {error}
          </div>
        )}

        {output && (
          <div style={{ marginTop: 16, border: "1px solid #2e2e32", borderRadius: 8, overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#16161a", borderBottom: "1px solid #2e2e32" }}>
              <div style={{ display: "flex", gap: 16 }}>
                <span style={{ fontSize: 12, color: "#666", fontFamily: "'IBM Plex Sans', sans-serif" }}>
                  <span style={{ color: "#e8e6e1", fontWeight: 500 }}>{scenarioCount}</span> scenarios
                </span>
                <span style={{ fontSize: 12, color: "#5a52b8", fontFamily: "'IBM Plex Sans', sans-serif" }}>
                  {FORMAT_OPTIONS.find(f => f.value === format)?.label}
                </span>
              </div>
              <button className="btn btn-ghost" onClick={copy}>{copied ? "Copied!" : "Copy"}</button>
            </div>
            <div style={{ padding: 16, background: "#0f0f10", overflowX: "auto" }}>
              <pre style={{ margin: 0, fontSize: 12.5, lineHeight: 1.9, fontFamily: "'IBM Plex Mono', monospace" }}>
                {format === "gherkin" ? highlightGherkin(output) : output}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
