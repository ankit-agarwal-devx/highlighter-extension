
function getCurrentHighlightColor(callback) {
  try {
    chrome.storage.sync.get(["highlightColor"], (result) => {
      const color = result.highlightColor || "#ffff00";
      callback(color);
    });
  } catch (e) {
    console.error("Could not get highlight color:", e);
    callback("#ffff00");
  }
}

async function getSummary(text) {
  // const apiKey = "sk-proj-ClhnJbMJ052ZxSvXYwks_H-PfkeSRp1QIfGo3cxk04A";
  // try {
  //   const res = await fetch("https://api.openai.com/v1/chat/completions", {
  //     method: "POST",
  //     headers: {
  //       "Content-Type": "application/json",
  //       "Authorization": `Bearer ${apiKey}`,
  //     },
  //     body: JSON.stringify({
  //       model: "gpt-4.1",
  //       messages: [
  //         { role: "user", content: `Summarize this text:\n${text}` }
  //       ],
  //     }),
  //   });
  //   const data = await res.json();
  //   return data.choices[0].message.content;
  // } catch (err) {
  //   console.error("Error fetching summary:", err);
  // }

  return "Your Summary will be shown here"
}

  function applyHighlight(text, color) {
      const context = document.querySelector("body");
        if (!context) return;
      const instance = new Mark(context);
      instance.mark(text, {
        "element": "span",
        "className": "custom-highlight",
        "acrossElements": true,
        "separateWordSearch": false,
        "each": function(element) {
          element.style.backgroundColor = color;
        }
      });
    }
    

  function fetchAndApplyHighlights() {
    chrome.runtime.sendMessage({ type: "getHighlights" }, (response) => {
      if (response && response.highlights) {
        response.highlights.forEach((highlight) => {
          applyHighlight(highlight.text, highlight.color);
        });
      }
    });
  }

  function saveHighlight(text, color) {
    sendMessageToBackground(
      { type: "saveHighlight", text, color },
      handleHighlightResponse
    );
  }
  
  function handleHighlightResponse(response) {
    if (response && response.status === "Highlight saved") {
      console.log("Highlight was successfully saved.");
    }
  }
  
  function sendMessageToBackground(message, callback) {
    try{
    chrome.runtime.sendMessage(message, function (response) {
      if (chrome.runtime.lastError) {
        console.error("Error sending message:", chrome.runtime.lastError.message);
        if (callback) callback(null);
      } else if (callback) {
        callback(response);
      }
    });
    } catch (e) {
    console.error("sendMessage error:", e);
    if (callback) callback(null);
  }
  }
  

  let lastSelectedText = "";
  let lastHighlightColor = "";

  document.addEventListener("mouseup", function () {
    const selectedText = window.getSelection();
    if (selectedText.toString().length > 0) {
      lastSelectedText = selectedText.toString();
      getCurrentHighlightColor((color) => {
        lastHighlightColor = color;
      });
    }
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'colorChange') {
      // Update the color for new highlights
      lastHighlightColor = message.color;
    }
  });
  
  document.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
    event.preventDefault();
    if (lastSelectedText) {
      applyHighlight(lastSelectedText, lastHighlightColor);
      saveHighlight(lastSelectedText, lastHighlightColor);
      lastSelectedText = "";
    }
  }
  });
  
  function loadHandler() {
    if (document.readyState === "complete") {
      fetchAndApplyHighlights();
    }
  }
  
  if (document.readyState === "complete") {
    fetchAndApplyHighlights();
  } else {
    window.addEventListener("load", loadHandler);
  }
  
  document.addEventListener("keydown", async function (event) {
  if ((event.ctrlKey || event.metaKey) && event.key === "m") {
    event.preventDefault();
    const selectedText = window.getSelection().toString();
    if (selectedText.length > 0) {
      const summary = await getSummary(selectedText);
      console.log("Summary:", summary);
      alert("Summary:\n" + summary);
    }
  }
});