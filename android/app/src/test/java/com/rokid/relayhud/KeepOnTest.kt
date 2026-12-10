package com.rokid.relayhud

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class KeepOnTest {
    private fun on(recording: Boolean = false, running: Boolean = false, choice: Boolean = false,
                   blanked: Boolean = false, now: Long = 100_000, lastActivity: Long = 0) =
        shouldKeepScreenOn(recording, running, choice, blanked, now, lastActivity)

    @Test fun activeStatesKeepScreenOn() {
        assertTrue(on(recording = true)); assertTrue(on(running = true)); assertTrue(on(choice = true))
    }
    @Test fun idleWithinLingerAfterActivityKeepsScreenOn() =
        assertTrue(on(now = 100_000, lastActivity = 100_000 - KEEP_ON_LINGER_MS + 1))
    @Test fun idlePastLingerLetsScreenSleep() =
        assertFalse(on(now = 100_000, lastActivity = 100_000 - KEEP_ON_LINGER_MS))
    @Test fun manualBlankAlwaysWins() =
        assertFalse(on(running = true, blanked = true, now = 1, lastActivity = 1))
}
