
document.addEventListener('DOMContentLoaded', function() {
    const colorPicker = document.getElementById('colorPicker');
    const highlightList = document.getElementById('highlightList');

    function loadStoredHighlightColor() {
        chrome.storage.sync.get(['highlightColor'], (result) => {
            if (result.highlightColor) {
                colorPicker.value = result.highlightColor;
            }
        });
    }

    function fetchAndDisplayHighlights() {
        chrome.storage.local.get(['highlights'], (result) => {
            const allHighlights = result.highlights || {};

            if (Object.keys(allHighlights).length === 0) {
                highlightList.textContent = 'No saved highlights.';
                return;
            }

            Object.entries(allHighlights).forEach(([url, highlights]) => {
                const count = highlights.length;
                const entry = createHighlightEntry(url, count);
                highlightList.appendChild(entry);
            });
        });
    }

    function createHighlightEntry(url, count) {
        const entry = document.createElement('div');
        entry.className = 'highlight-entry';
        entry.textContent = `${url} (${count} highlights)`;
        entry.onclick = () => chrome.tabs.create({ url });
        return entry;
    }

    colorPicker.addEventListener('input', function() {
        const chosenColor = colorPicker.value;
        storeSelectedColor(chosenColor);
        sendColorToContentScript(chosenColor);
    });

    function storeSelectedColor(color) {
        chrome.storage.sync.set({'highlightColor': color}, () => {
            console.log('Highlight color saved:', color);
        });
    }

    function sendColorToContentScript(color) {
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs[0] && tabs[0].id) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    type: 'colorChange',
                    color: color
                });
            }
        });
    }

    loadStoredHighlightColor();
    fetchAndDisplayHighlights();
});
