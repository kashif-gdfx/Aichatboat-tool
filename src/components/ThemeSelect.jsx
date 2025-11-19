// import { useState, useEffect } from "react";

// export default function ThemeSelect() {
//   const [darkMode, setDarkMode] = useState(() => {
//     // initial load from localStorage
//     return localStorage.getItem("theme") || "dark";
//   });

// useEffect(() => {
//   console.log("[ThemeSelect] effect running, darkMode =", darkMode);
//   const html = document.documentElement;

//   if (darkMode === "dark") {
//     html.classList.add("dark");
//     // console.log("[ThemeSelect] added .dark ->", html.className);
//   } else {
//     html.classList.remove("dark");
//     // console.log("[ThemeSelect] removed .dark ->", html.className);
//   }
//   localStorage.setItem("theme", darkMode);

//   // optional: return cleanup just to log unmounts
// //   return () => console.log("[ThemeSelect] unmount/cleanup");
// }, [darkMode]);

//   return (
//     <select
//       value={darkMode}
//       onChange={(e) => setDarkMode(e.target.value)}
//       className="fixed bottom-4 left-4 p-2 rounded bg-zinc-700 text-white"
//     >
//       <option value="dark">Dark</option>
//       <option value="light">Light</option>
//     </select>
//   );
// }
