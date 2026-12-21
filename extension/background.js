// ─────────────────────────────────────────────────────────────────────────────
// background.js: the toolbar button.
//
// Click the Name That Part button (or press Alt+Shift+N) to switch the hover
// signs on or off for the tab you are looking at. The extension only touches
// a page when you click: it asks for "activeTab", not for every website, so
// it can't read pages in the background.
// ─────────────────────────────────────────────────────────────────────────────
const FILES = ['terms.js', 'glossary.js', 'fonts.js', 'guess.js', 'codename.js', 'content.js']

function showState(tabId, on) {
  chrome.action.setBadgeText({ tabId, text: on ? 'ON' : '' })
  chrome.action.setTitle({ tabId, title: on ? 'Name That Part is on: click to turn it off' : 'Name That Part: click, then point at anything' })
}

chrome.action.setBadgeBackgroundColor({ color: '#e3412b' })
chrome.action.setBadgeTextColor?.({ color: '#ffffff' })

async function toggle(tab) {
  if (!tab.id) return
  const target = { tabId: tab.id }
  try {
    // Already on this page? Then just flip it.
    const [{ result }] = await chrome.scripting.executeScript({
      target,
      func: () => (typeof window.__ntpToggle === 'function' ? window.__ntpToggle() : 'missing'),
    })
    if (result !== 'missing') return showState(tab.id, result)
    // bridge.js runs inside the page itself, to read React/Vue component names.
    await chrome.scripting.executeScript({ target, files: ['bridge.js'], world: 'MAIN' }).catch(() => {})
    await chrome.scripting.executeScript({ target, files: FILES })
    showState(tab.id, true)
  } catch {
    // Chrome keeps extensions out of its own pages (chrome://, the Web Store,
    // the new-tab page) and, unless you allow it, local files.
    chrome.action.setBadgeText({ tabId: tab.id, text: '×' })
    chrome.action.setTitle({ tabId: tab.id, title: "Name That Part can't run on this page. Try a normal website." })
  }
}
chrome.action.onClicked.addListener(toggle)

// Esc or the × on the board turns it off from inside the page.
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === 'ntp-state' && sender.tab?.id) showState(sender.tab.id, message.on)
})

// Loading a new page removes the signs, so clear the badge too.
chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (change.status === 'loading') showState(tabId, false)
})
