
import { useState } from "react";
import {
  Bot, Code2, Github, Home, Folder,
  Send, Download, Save, Sparkles, Menu
} from "lucide-react";

const initialCode = `function saudacao(nome) {
  return "Olá, " + nome;
}

console.log(saudacao("mundo"));`;

export default function App() {
  const [page, setPage] = useState("home");
  const [code, setCode] = useState(initialCode);
  const [file, setFile] = useState("projeto.js");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Olá! Sou o CodeX AI. O que vamos programar hoje?"
    }
  ]);

  async function sendMessage() {
    if (!prompt.trim() || loading) return;

    const question = prompt;
    const history = [
      ...messages,
      { role: "user", content: question }
    ];

    setMessages(history);
    setPrompt("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro na comunicação.");
      }

      setMessages([
        ...history,
        { role: "assistant", content: data.reply }
      ]);
    } catch (error) {
      setMessages([
        ...history,
        {
          role: "assistant",
          content: "Erro: " + error.message
        }
      ]);
    }

    setLoading(false);
  }

  function saveProject() {
    setProjects([
      ...projects,
      { name: file, code }
    ]);
    alert("Projeto salvo!");
  }

  function downloadCode() {
    const blob = new Blob([code], {
      type: "text/javascript"
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = file;
    a.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo"><Code2 /></div>
          <div>
            <h2>CodeX <span>AI</span></h2>
            <small>DEVELOPER STUDIO</small>
          </div>
        </div>

        <p className="caption">WORKSPACE</p>

        <nav>
          <button onClick={() => setPage("home")}>
            <Home /> Visão geral
          </button>

          <button onClick={() => setPage("chat")}>
            <Bot /> Assistente IA
          </button>

          <button onClick={() => setPage("editor")}>
            <Code2 /> Editor de código
          </button>

          <button onClick={() => setPage("projects")}>
            <Folder /> Projetos
          </button>

          <button onClick={() => setPage("github")}>
            <Github /> GitHub
          </button>
        </nav>

        <div className="sidebar-bottom">
          <Sparkles />
          <b>CodeX AI v1.0</b>
          <small>Transformando ideias em código.</small>
        </div>
      </aside>

      <main>
        <header>
          <button
            className="mobile-menu"
            onClick={() => setPage("home")}
          >
            <Menu />
          </button>
          <span>Workspace / {page}</span>
          <span className="status">● SISTEMA ONLINE</span>
        </header>

        {page === "home" && (
          <section className="content">
            <div className="eyebrow">✦ SEU ESPAÇO DE CRIAÇÃO</div>

            <h1>
              Bem-vindo ao <span>CodeX AI.</span>
            </h1>

            <p className="subtitle">
              Suas ideias merecem virar realidade.
            </p>

            <div className="hero">
              <div>
                <span className="eyebrow">INTELIGÊNCIA ARTIFICIAL</span>
                <h2>Crie algo<br /><span>incrível.</span></h2>
                <p>
                  Seu novo laboratório de programação.
                  Desenvolva projetos com inteligência artificial.
                </p>
                <button className="primary"
                  onClick={() => setPage("chat")}>
                  Conversar com IA <Send size={16}/>
                </button>
              </div>
              <div className="hero-logo"><Code2 size={65}/></div>
            </div>

            <h3>Acesso rápido</h3>

            <div className="cards">
              <button onClick={() => setPage("chat")}>
                <Bot />
                <b>Assistente IA</b>
                <small>Programação inteligente</small>
              </button>

              <button onClick={() => setPage("editor")}>
                <Code2 />
                <b>Editor</b>
                <small>Escreva seus códigos</small>
              </button>

              <button onClick={() => setPage("projects")}>
                <Folder />
                <b>Projetos</b>
                <small>{projects.length} projetos salvos</small>
              </button>
            </div>
          </section>
        )}

        {page === "chat" && (
          <section className="content">
            <div className="eyebrow">✦ CODEX ASSISTANT</div>
            <h1>Assistente <span>IA.</span></h1>

            <div className="chat-box">
              <div className="chat-title">
                <Bot /> CodeX Assistant
                <span>ONLINE</span>
              </div>

              <div className="messages">
                {messages.map((m, i) => (
                  <div className={"message " + m.role} key={i}>
                    <b>{m.role === "assistant" ? "CODEX" : "VOCÊ"}</b>
                    <p>{m.content}</p>
                  </div>
                ))}

                {loading && <p>CodeX está pensando...</p>}
              </div>

              <div className="composer">
                <textarea
                  placeholder="Digite sua ideia ou código..."
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                />

                <button onClick={sendMessage} disabled={loading}>
                  <Send />
                </button>
              </div>
            </div>
          </section>
        )}

        {page === "editor" && (
          <section className="content">
            <div className="eyebrow">✦ CODE EDITOR</div>
            <h1>Editor de <span>código.</span></h1>

            <div className="editor-toolbar">
              <input
                value={file}
                onChange={e => setFile(e.target.value)}
              />

              <button onClick={saveProject}>
                <Save size={15}/> Salvar
              </button>

              <button onClick={downloadCode}>
                <Download size={15}/> Exportar
              </button>
            </div>

            <textarea
              className="code-editor"
              spellCheck="false"
              value={code}
              onChange={e => setCode(e.target.value)}
            />
          </section>
        )}

        {page === "projects" && (
          <section className="content">
            <div className="eyebrow">✦ PROJECT LIBRARY</div>
            <h1>Meus <span>projetos.</span></h1>

            {projects.length === 0 && (
              <p className="subtitle">
                Seus projetos salvos aparecerão aqui.
              </p>
            )}

            <div className="cards">
              {projects.map((project, i) => (
                <button key={i} onClick={() => {
                  setFile(project.name);
                  setCode(project.code);
                  setPage("editor");
                }}>
                  <Code2 />
                  <b>{project.name}</b>
                  <small>Abrir projeto</small>
                </button>
              ))}
            </div>
          </section>
        )}

        {page === "github" && (
          <section className="content">
            <div className="eyebrow">✦ GITHUB INTEGRATION</div>
            <h1>Seu <span>GitHub.</span></h1>

            <div className="github-card">
              <Github size={45}/>
              <h2>CodeX AI + GitHub</h2>
              <p>
                Acesse seu repositório e acompanhe
                seus projetos.
              </p>

              <a
                className="primary"
                href="https://github.com/Dragontbdoipf/codex-ai"
                target="_blank"
                rel="noreferrer"
              >
                Abrir meu repositório <Github size={16}/>
              </a>
            </div>
          </section>
        )}

        <footer>
          CODEX AI © 2026 <span>IDEIAS EM CÓDIGO ✦</span>
        </footer>
      </main>
    </div>
  );
}
