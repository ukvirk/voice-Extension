// ELITE TRICK: Context Menus need to be created only once on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "titan-start",
    title: "🎙️ Start Dictation",
    contexts: ["editable"] // Only appears on text boxes
  });
});

// Handle Right-Click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "titan-start") {
    sendMessageToTab(tab.id, "toggle");
  }
});

// Handle Alt+R Shortcut
chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "toggle-voice") {
    sendMessageToTab(tab.id, "toggle");
  }
});

// Helper to handle "Tab Dead" errors
function sendMessageToTab(tabId, action) {
  chrome.tabs.sendMessage(tabId, { action: action }).catch(() => {
    // If content script isn't loaded (e.g., on chrome:// pages), inject it dynamically
    // or alert the user. For now, we assume standard web pages.
    console.log("Cannot dictate on this page (System Page or Restricted).");
  });
}