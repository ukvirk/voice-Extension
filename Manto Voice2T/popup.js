// Replace your existing requestMicrophone function
async function requestMicrophone() {
  // Open the options page to request permission
  if (chrome.runtime.openOptionsPage) {
    chrome.runtime.openOptionsPage();
  } else {
    window.open(chrome.runtime.getURL('options.html'));
  }
}