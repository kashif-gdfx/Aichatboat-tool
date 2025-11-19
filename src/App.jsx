import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import { URL } from "./constants";
import Answers from "./components/Answers";
// import ThemeSelect from "./components/ThemeSelect";

export default function App() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState("");
  const scrollToAns = useRef();
  const [loader, setLoader] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile toggle

  const [recentHistory, setRecentHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("History") || "[]");
    } catch (e) {
      console.error("Failed to parse History:", e);
      return [];
    }
  });

  const askQuestion = async () => {
    if (!question.trim() && !selectedHistory) return; // don't send empty

    // Save to localStorage if there's a typed question
    if (question.trim()) {
      try {
        const existing = JSON.parse(localStorage.getItem("History") || "[]");
        const filtered = existing.filter((i) => i !== question.trim());
        const newHistory = [question.trim(), ...filtered].slice(0, 50);
        localStorage.setItem("History", JSON.stringify(newHistory));
        setRecentHistory(newHistory);
      } catch (e) {
        console.error("Failed to update history:", e);
        const fallback = [question.trim()];
        localStorage.setItem("History", JSON.stringify(fallback));
        setRecentHistory(fallback);
      }
    }

    setLoader(true);
    const payloadData = question ? question : selectedHistory;

    const payload = {
      contents: [
        {
          parts: [{ text: payloadData }],
          role: "user",
        },
      ],
    };

    try {
      const res = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        setResult([]);
        setLoader(false);
        return;
      }

      const response = await res.json();
      const rawText = response?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!rawText) {
        setResult([]);
        setLoader(false);
        return;
      }

      let dataString = rawText
        .split("* ")
        .map((item) => item.trim())
        .filter(Boolean);

      setResult((prev) => [
        ...prev,
        { type: "q", text: payloadData },
        { type: "a", text: dataString },
      ]);

      setQuestion("");
      setSelectedHistory("");

      // scroll to bottom after answer appended
      setTimeout(() => {
        if (scrollToAns.current) {
          scrollToAns.current.scrollTop = scrollToAns.current.scrollHeight;
        }
      }, 300);

      setLoader(false);
    } catch (err) {
      console.error(err);
      setResult([]);
      setLoader(false);
    }
  };

  const clearHistory = () => {
    localStorage.removeItem("History");
    setRecentHistory([]);
  };

  const isEnter = (e) => {
    if (e.key === "Enter") {
      askQuestion();
    }
  };

  useEffect(() => {
    setQuestion(selectedHistory);
  }, [selectedHistory]);

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-5 bg-zinc-900">
      {/* Sidebar - on mobile it's collapsible and sits above content */}
      <aside
        className={`${sidebarOpen ? "block" : "hidden"} md:block md:col-span-1 bg-zinc-600 text-center pt-6 border-r border-zinc-700 md:pt-10`}
        style={{ transition: "all 160ms ease-in-out" }}
      >
        <div className="flex items-center justify-between px-4 mb-2">
          <h2 className="text-white text-lg">Recent Search</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={clearHistory}
              title="Clear history"
              className="p-1 rounded-md hover:bg-zinc-700"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
                fill="#d4d4d4"
              >
                <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
              </svg>
            </button>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1 rounded-md hover:bg-zinc-700"
              aria-label="Close sidebar"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="px-2 pb-6 overflow-auto max-h-[45vh] md:max-h-[70vh]">
          <ul className="text-left">
            {recentHistory && recentHistory.length ? (
              recentHistory.map((item, index) => (
                <li
                  onClick={() => {
                    setSelectedHistory(item);
                    setSidebarOpen(false); // close on mobile after pick
                  }}
                  key={index}
                  className="px-4 truncate p-2 text-zinc-200 hover:text-zinc-100 cursor-pointer hover:bg-zinc-500 rounded-md mb-1"
                >
                  {item}
                </li>
              ))
            ) : (
              <li className="px-4 py-2 text-zinc-300">No history yet</li>
            )}
          </ul>
        </div>
      </aside>

      {/* Main content area */}
      <div className="col-span-1 md:col-span-4 flex flex-col p-4 md:p-6">
        <header className="max-w-3xl w-full mx-auto flex items-center justify-between text-white mb-4">
          <h1 className="text-2xl md:text-4xl bg-clip-text text-transparent bg-linear-to-r from-pink-700 to-violet-700 text-center w-full">
            Hello, Ask me anything...
          </h1>
          {/* mobile sidebar toggle */}
          <div className="relative md:hidden ml-2">
            <button
              onClick={() => setSidebarOpen((s) => !s)}
              className="p-2 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-200"
              aria-label="Toggle history"
            >
              ☰
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto pr-1 md:pr-4">
          <div className="max-w-3xl mx-auto text-white">
            {loader ? (
              <div className="flex justify-center items-center mb-4" role="status">
                <svg
                  aria-hidden="true"
                  className="inline w-8 h-8 animate-spin text-[rgb(212,0,255)] fill-[rgb(255,0,200)]"
                  viewBox="0 0 100 101"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 
      0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 
      0.59082C77.6142 0.59082 100 22.9766 100 
      50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 
      91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 
      90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 
      9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                    fill="currentColor"
                    className="opacity-25"
                  />
                  <path
                    d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 
      97.0079 33.5539C95.2932 28.8227 92.871 24.3692 
      89.8167 20.348C85.8452 15.1192 80.8826 10.7238 
      75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 
      56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 
      41.7345 1.27873C39.2613 1.69328 37.813 4.19778 
      38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 
      44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 
      55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 
      70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 
      82.5849 25.841C84.9175 28.9121 86.7997 32.2913 
      88.1811 35.8758C89.083 38.2158 91.5421 39.6781 
      93.9676 39.0409Z"
                    fill="currentFill"
                    className="opacity-75"
                  />
                </svg>
              </div>
            ) : null}

            <div ref={scrollToAns} className="space-y-3">
              <ul>
                {result.map((item, index) => (
                  <div key={`res-${index}`} className={item.type === "q" ? "flex justify-end" : ""}>
                    {item.type === "q" ? (
                      <li className="text-right p-1 border-zinc-700 border-8 bg-zinc-700 rounded-tl-3xl rounded-br-3xl rounded-bl-3xl w-fit max-w-[85%]">
                        <Answers ans={item.text} itemIndex={index} type={item.type} />
                      </li>
                    ) : (
                      item.text.map((ansItem, ansIndex) => (
                        <li className="ml-4 text-left" key={`ans-${index}-${ansIndex}`}>
                          <Answers ans={ansItem} itemIndex={ansIndex} type={item.type} />
                        </li>
                      ))
                    )}
                  </div>
                ))}
              </ul>
            </div>
          </div>
        </main>

        <div className="mt-3">
          <div className="w-full max-w-3xl mx-auto">
            <div
              className="bg-zinc-800 p-2 rounded-3xl border border-zinc-700 
                         flex items-center gap-2 sticky bottom-2 md:bottom-4"
            >
              <input
                type="text"
                className="flex-1 px-4 py-3 text-white bg-transparent outline-none overflow-hidden text-base placeholder-zinc-400"
                placeholder="Ask me anything"
                value={question}
                onKeyDown={isEnter}
                onChange={(e) => setQuestion(e.target.value)}
                aria-label="Question input"
              />

              <button
                type="button"
                onClick={askQuestion}
                className="text-white text-sm md:text-base px-2 py-2 rounded-md bg-gradient-to-r from-pink-600 to-violet-600 hover:opacity-95"
              >
                Ask
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
