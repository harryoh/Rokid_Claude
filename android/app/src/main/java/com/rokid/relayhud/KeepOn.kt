package com.rokid.relayhud

/** How long the display stays on after the last activity (answer event, gesture), so a reply can be read. */
const val KEEP_ON_LINGER_MS = 60_000L

/** Screen-on rule: active states keep it on, and so does the linger window after activity; a manual blank always wins. */
fun shouldKeepScreenOn(
    recording: Boolean, running: Boolean, choice: Boolean, blanked: Boolean,
    now: Long, lastActivity: Long,
): Boolean {
    if (blanked) return false
    return recording || running || choice || now - lastActivity < KEEP_ON_LINGER_MS
}
