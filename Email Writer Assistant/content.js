console.log("✅ Email Writer Extension - Content Script Loaded");

//   Find Gmail's compose toolbar (right side near send button)

function findComposeToolbar() {
  const selectors = [".btC .dC", ".btA .dC", ".gU.Up", "[role='toolbar']"];
  for (const selector of selectors) {
    const toolbar = document.querySelector(selector);
    if (toolbar) return toolbar;
  }
  return null;
}

// Create main AI Reply button

function createAIButton() {
  const button = document.createElement("div");
  button.className = "T-I J-J5-Ji v7 T-I-atl L3 ai-reply-button";
  button.innerText = "AI Reply";
  button.setAttribute("role", "button");
  button.setAttribute("data-tooltip", "Generate AI Reply");
  button.style.marginRight = "0px";
  button.style.cursor = "pointer";
  return button;
}


//   Create Gmail-style arrow dropdown trigger
 
function createDropdownArrow() {
  const arrow = document.createElement("div");
  arrow.className = "T-I J-J5-Ji hG T-I-atl L3 ai-dropdown-trigger";
  arrow.setAttribute("role", "button");
  arrow.setAttribute("data-tooltip", "Select Tone");
  arrow.setAttribute("aria-expanded", "false");
  arrow.setAttribute("aria-haspopup", "true");
  arrow.style.userSelect = "none";
  arrow.style.marginLeft = "0px";

  // Gmail down arrow icon
  const icon = document.createElement("div");
  icon.className = "G-asx";
  arrow.appendChild(icon);

  return arrow;
}


//  * Create tone selection dropdown menu
 
function createDropdownMenu() {
  const menu = document.createElement("div");
  menu.className = "ai-tone-menu";
  Object.assign(menu.style, {
    position: "absolute",
    background: "#fff",
    border: "1px solid #ccc",
    borderRadius: "4px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
    zIndex: "9999",
    display: "none",
    fontSize: "13px",
    minWidth: "140px",
    padding: "4px 0",
  });

  const tones = ["Professional", "Casual", "Friendly", "Polite", "Direct"];
  tones.forEach((tone) => {
    const item = document.createElement("div");
    item.textContent = tone;
    item.style.padding = "8px 12px";
    item.style.cursor = "pointer";
    item.addEventListener(
      "mouseover",
      () => (item.style.background = "#f0f0f0")
    );
    item.addEventListener(
      "mouseout",
      () => (item.style.background = "transparent")
    );
    item.addEventListener("click", () => {
      menu.selectedTone = tone.toLowerCase();
      console.log("🎯 Tone selected:", menu.selectedTone);
      menu.style.display = "none";
    });
    menu.appendChild(item);
  });

  menu.selectedTone = "professional"; // default tone
  return menu;
}


//  * Get content of the currently opened email
 
function getEmailContent() {
  const selectors = [
    ".h7",
    ".a3s.aiL",
    ".gmail_quote",
    "[role='presentation']",
  ];
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) return element.innerText.trim();
  }
  return "";
}


//  * Inject both buttons (AI and arrow)
 
function injectButton() {
  const toolbar = findComposeToolbar();
  if (!toolbar) {
    console.log("⚠️ Toolbar not found");
    return;
  }

  // Cleanup old elements
  toolbar.querySelector(".ai-reply-button")?.remove();
  toolbar.querySelector(".ai-dropdown-trigger")?.remove();
  document.querySelector(".ai-tone-menu")?.remove();

  // Create UI
  const button = createAIButton();
  const arrow = createDropdownArrow();
  const menu = createDropdownMenu();

  // ✅ AI Button click action
  button.addEventListener("click", async () => {
    button.textContent = "Generating...";
    button.style.pointerEvents = "none";

    try {
      const emailContent = getEmailContent();
      const tone = menu.selectedTone;
      const response = await fetch("http://localhost:8080/api/email/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailContent, tone }),
      });

      if (!response.ok) throw new Error("API Request Failed");
      const generatedReply = await response.text();

      const composeBox = document.querySelector(
        '[role="textbox"][g_editable="true"]'
      );
      if (composeBox) {
        composeBox.focus();
        document.execCommand("insertText", false, generatedReply);
      }
    } catch (err) {
      console.error("❌ Failed to generate reply:", err);
      alert("Failed to generate AI reply");
    } finally {
      button.textContent = "AI Reply";
      button.style.pointerEvents = "auto";
    }
  });

  // ⬇️ Dropdown arrow toggle with smart positioning
  arrow.addEventListener("click", (e) => {
    e.stopPropagation();
    const rect = arrow.getBoundingClientRect();
    const menuHeight = menu.offsetHeight || 160; // estimated height of the menu
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Default to below
    let top = rect.bottom + window.scrollY;

    // If not enough space below but enough space above — open upwards
    if (spaceBelow < menuHeight && spaceAbove > menuHeight) {
      top = rect.top - menuHeight + window.scrollY;
    }

    menu.style.top = `${top}px`;
    menu.style.left = `${rect.left + window.scrollX}px`;
    menu.style.display = menu.style.display === "none" ? "block" : "none";
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", () => (menu.style.display = "none"));

  // Insert like Gmail’s schedule send
  toolbar.prepend(arrow);
  toolbar.prepend(button);
  document.body.appendChild(menu);

  console.log("✅ AI Reply & dropdown injected");
}


//  * Watch DOM for compose window opening
 
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    const addedNodes = Array.from(mutation.addedNodes);
    const composeDetected = addedNodes.some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE &&
        (node.matches(".btC .dC") || node.querySelector?.(".btC .dC"))
    );
    if (composeDetected) {
      console.log("📬 Compose window detected");
      setTimeout(injectButton, 800);
    }
  }
});

observer.observe(document.body, { childList: true, subtree: true });
